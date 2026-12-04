"""The browser engine (site/model/engine.js) against the Python model (PLAN C10.5)."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest
from scipy import stats

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")
needs_node = pytest.mark.skipif(NODE is None, reason="node is not installed")


def test_spec_json_is_current(tmp_path):
    out = tmp_path / "spec.json"
    subprocess.run([sys.executable, "-I", str(ROOT / "scripts" / "export_model_spec.py"), str(out)], check=True,
                   capture_output=True)
    assert json.loads(out.read_text()) == json.loads((ROOT / "site" / "model" / "spec.json").read_text()), \
        "site/model/spec.json is stale: rerun scripts/export_model_spec.py"


@needs_node
def test_engine_matches_python(tmp_path):
    ref = tmp_path / "parity_ref.json"
    subprocess.run([sys.executable, "-I", str(ROOT / "scripts" / "parity_ref.py"), str(ref)], check=True,
                   capture_output=True)
    r = subprocess.run([NODE, str(ROOT / "scripts" / "parity.mjs"), str(ref)], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-4000:] + r.stderr[-2000:]
    assert "PARITY OK" in r.stdout


SAMPLER_CASES = [
    ("uniform", [3, 6]), ("normal", [0.015, 0.005]), ("truncnormal", [0.447, 0.384, -0.2, 2.5]),
    ("truncnormal", [-0.9, 0.42, -2.0, -0.2]), ("truncnormal", [0, 1, 1.5, 4]), ("lognormal_q", [9.0, 16.5]),
    ("truncnormal", [0, 1, 6, 8]), ("truncnormal", [2, 1, -40, -36]), ("beta", [3.0, 17.0]), ("beta", [0.5, 0.7]),
    ("beta", [0.05, 0.08]), ("triangular", [1, 2, 5]), ("student_t", [18.0]),
]


def _cdf(dist, a, zq):
    if dist == "uniform":
        return stats.uniform(a[0], a[1] - a[0]).cdf
    if dist == "normal":
        return stats.norm(a[0], a[1]).cdf
    if dist == "truncnormal":
        return stats.truncnorm((a[2] - a[0]) / a[1], (a[3] - a[0]) / a[1], loc=a[0], scale=a[1]).cdf
    if dist == "lognormal_q":
        lo, hi = np.log(a[0]), np.log(a[1])
        return stats.lognorm(s=(hi - lo) / (2 * zq), scale=np.exp((lo + hi) / 2)).cdf
    if dist == "beta":
        return stats.beta(a[0], a[1]).cdf
    if dist == "triangular":
        return stats.triang((a[1] - a[0]) / (a[2] - a[0]), loc=a[0], scale=a[2] - a[0]).cdf
    if dist == "student_t":
        return stats.t(a[0]).cdf
    raise ValueError(dist)


@needs_node
def test_engine_samplers_follow_their_distributions(tmp_path):
    spec = json.loads((ROOT / "site" / "model" / "spec.json").read_text())
    zq = spec["lognormal_q_z"]
    engine = (ROOT / "site" / "model" / "engine.js").as_uri()
    out = tmp_path / "draws.json"
    js = f"""
import {{ writeFileSync }} from "node:fs";
import {{ sampleDist, Rng }} from "{engine}";
const cases = {json.dumps(SAMPLER_CASES)}, n = 100000, res = [];
cases.forEach(([d, a], i) => {{
  const r = new Rng(31 + i, "test:" + d);
  if (d === "student_t") {{ const x = new Float64Array(n); for (let j = 0; j < n; j++) x[j] = r.studentT(a[0]); res.push(Array.from(x)); }}
  else res.push(Array.from(sampleDist(r, d, a, n, {zq})));
}});
writeFileSync({json.dumps(str(out))}, JSON.stringify(res));
"""
    subprocess.run([NODE, "--input-type=module", "-e", js], check=True)
    for (dist, a), x in zip(SAMPLER_CASES, json.loads(out.read_text())):
        if dist == "beta" and min(a) < 0.2:
            # Tiny shapes put mass within 1e-16 of 1, where doubles round to 1.0, so
            # a one-sample test fails numpy's own sampler too. Compare with numpy.
            p = stats.ks_2samp(x, np.random.default_rng(0).beta(a[0], a[1], 200000)).pvalue
        else:
            p = stats.kstest(x, _cdf(dist, a, zq)).pvalue
        assert p > 1e-3, (dist, a, p)
