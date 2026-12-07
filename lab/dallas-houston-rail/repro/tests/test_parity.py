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


def test_ledger_spec_is_current(tmp_path):
    sys.path.insert(0, str(ROOT / "scripts"))
    import export_g10_spec  # noqa: PLC0415
    assert export_g10_spec.ledger_spec_js() == (ROOT / "site" / "model" / "ledger_spec.js").read_text(), \
        "site/model/ledger_spec.js is stale: rerun scripts/export_g10_spec.py"


@needs_node
def test_ledger_matches_python(tmp_path):
    ref = tmp_path / "ledger_ref.json"
    subprocess.run([sys.executable, "-I", str(ROOT / "scripts" / "ledger_parity_ref.py"), str(ref)], check=True,
                   capture_output=True)
    r = subprocess.run([NODE, str(ROOT / "scripts" / "ledger_parity.mjs"), str(ref)], capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-4000:] + r.stderr[-2000:]
    assert "LEDGER PARITY OK" in r.stdout


@needs_node
def test_ledger_monte_carlo_matches_python(tmp_path):
    """The page's own run (engine draws, ledger draws, default funding) against
    g10.ledger: medians of the net and loss totals within Monte Carlo error."""
    import json as _j
    sys.path.insert(0, str(ROOT / "src"))
    from hsr import g10  # noqa: PLC0415
    n = 4000
    py = g10.ledger(n)
    out = tmp_path / "ledger_mc.json"
    model_dir = (ROOT / "site" / "model").as_uri()
    js = f"""
import {{ readFileSync, writeFileSync }} from "node:fs";
import {{ simulate, Rng, sampleDist }} from "{model_dir}/engine.js";
import {{ drawFunding, fundingRun }} from "{model_dir}/funding.js";
import {{ ledger, LEDGER_SPEC }} from "{model_dir}/ledger.js";
const spec = JSON.parse(readFileSync(new URL("{model_dir}/spec.json")));
const g10 = JSON.parse(readFileSync(new URL("{model_dir}/g10spec.json")));
const n = {n}, seed = 99, res = {{}};
for (const S of ["S1", "S2"]) {{
  const o = simulate(spec, {{ n, seed, structure: S }});
  const f = drawFunding(g10, {{ n, seed, zq: spec.lognormal_q_z }});
  const fr = fundingRun(g10, o.npv_fin_b, o._params, f, f.tax_base_growth, {{ grant: true, rrif: true, pab: true, taxes: {{}} }});
  const ld = {{}};
  for (const p of LEDGER_SPEC.params) ld[p.name] = sampleDist(new Rng(seed, "ledger:" + p.name), p.dist, p.args, n, spec.lognormal_q_z);
  const L = ledger(o, ld, fr);
  res[S] = {{ loss: Array.from(L.totals.loss.pv_m), net: Array.from(L.totals.net_core.pv_m),
             gas: Array.from(L.rows.loss_gas_refining.pv_m) }};
}}
writeFileSync({_j.dumps(str(out))}, JSON.stringify(res));
"""
    subprocess.run([NODE, "--input-type=module", "-e", js], check=True)
    got = _j.loads(out.read_text())
    for S in ("S1", "S2"):
        for key, ref in (("loss", py[S]["totals"]["loss"]["pv_m"]), ("net", py[S]["totals"]["net_core"]["pv_m"]),
                         ("gas", py[S]["rows"]["loss_gas_refining"]["pv_m"])):
            x = np.sort(np.array(got[S][key]))
            c = int(np.ceil(1.5 * np.sqrt(2 * n)))   # +-3 SE of a difference of two medians (see parity.mjs)
            assert x[n // 2 - c - 1] <= ref["median"] <= x[n // 2 + c - 1], (S, key, ref["median"], x[n // 2])
