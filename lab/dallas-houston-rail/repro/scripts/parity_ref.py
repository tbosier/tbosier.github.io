"""Reference outputs from the Python model for the browser-engine parity test.

Every input is fixed at a point value (as a per-draw array passed through
`overrides`), and every internal random draw of simulate is injected through
`draws`, so the outputs are deterministic. scripts/parity.mjs runs the browser
engine on the same values and compares.

Value sets (u is the quantile of each input's own distribution):
  median  u = 0.5 for every input (3 draws, different injected internal draws)
  low     u = 0.15 for every input (3 draws)
  high    u = 0.85 for every input (3 draws)
  spread  u drawn independently per input and per draw in [0.03, 0.97] (24 draws)
Each set runs for S1 and S2 at the reference fare and at $90 and $175, and a
few more cases exercise simulate's levers.

Usage: .venv/bin/python -I scripts/parity_ref.py [out.json]   (default $TMPDIR/hsr_parity_ref.json)
"""
from __future__ import annotations

import json
import math
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(ROOT / "scripts"))

import numpy as np  # noqa: E402
from scipy import stats  # noqa: E402

from hsr import model, params  # noqa: E402
from export_model_spec import lognormal_q_z  # noqa: E402

ZQ = lognormal_q_z()


def ppf(p, u):
    """Quantile u of input p's distribution, as P.sample defines it."""
    d, a = p.dist, p.args
    u = np.asarray(u, dtype=float)
    if d == "fixed":
        return np.full(u.shape, float(a[0]))
    if d == "uniform":
        return a[0] + (a[1] - a[0]) * u
    if d == "normal":
        return stats.norm.ppf(u, a[0], a[1])
    if d == "truncnormal":
        lo, hi = (a[2] - a[0]) / a[1], (a[3] - a[0]) / a[1]
        return stats.truncnorm.ppf(u, lo, hi, loc=a[0], scale=a[1])
    if d == "lognormal_q":
        lo, hi = np.log(a[0]), np.log(a[1])
        return np.exp((lo + hi) / 2 + (hi - lo) / (2 * ZQ) * stats.norm.ppf(u))
    if d == "beta":
        return stats.beta.ppf(u, a[0], a[1])
    if d == "triangular":
        c = (a[1] - a[0]) / (a[2] - a[0])
        return stats.triang.ppf(u, c, loc=a[0], scale=a[2] - a[0])
    raise ValueError(d)


def value_sets():
    rng = np.random.default_rng(424242)
    sets = {}
    for name, u, n in (("median", 0.5, 3), ("low", 0.15, 3), ("high", 0.85, 3)):
        sets[name] = {p.name: ppf(p, np.full(n, u)) for p in params.PARAMS}
    n = 24
    sets["spread"] = {p.name: ppf(p, rng.uniform(0.03, 0.97, n)) for p in params.PARAMS}
    return sets


def internal_draws(n, k):
    """Deterministic stand-ins for simulate's internal draws."""
    r = np.random.default_rng(1000 + k)
    return {"air_t": r.standard_t(18.0, n), "lek_u": r.uniform(0, 1, n), "q_z": r.normal(0, 1, n)}


def clean(a):
    a = np.asarray(a)
    if a.dtype == bool:
        return [int(x) for x in a]
    # JSON has no NaN or infinity, so they travel as strings the checker reads back.
    return [float(x) if math.isfinite(float(x)) else ("nan" if math.isnan(float(x)) else ("inf" if x > 0 else "-inf"))
            for x in a.astype(float)]


def run_case(name, structure, fare, values, levers, k):
    n = len(next(iter(values.values())))
    draws = internal_draws(n, k)
    ov = {nm: (lambda rng, nn, v=v: np.array(v, dtype=float)) for nm, v in values.items()}
    o = model.simulate(n, seed=1, structure=structure, fare=fare, overrides=ov, draws=draws, **levers)
    outs = {key: clean(v) for key, v in o.items() if not key.startswith("_")}
    if structure == "S2":
        outs["_ref_ratio"] = clean(o["_params"]["_ref_ratio"])
    return {"name": name, "structure": structure, "fare": fare, "levers": levers, "n": n,
            "values": {nm: [float(x) for x in v] for nm, v in values.items()},
            "draws": {kk: [float(x) for x in v] for kk, v in draws.items()},
            "outputs": outs}


def cases():
    sets = value_sets()
    out, k = [], 0
    for S in ("S1", "S2"):
        for fare in (None, 90.0, 175.0):
            for sname, vals in sets.items():
                out.append(run_case(f"{S}_{sname}_fare_{'ref' if fare is None else int(fare)}", S, fare, vals, {}, k))
                k += 1
    sp = sets["spread"]
    lever_cases = [
        ("S1", None, {"social_rate": 0.031}),
        ("S1", None, {"capex_b": 20.0, "capture_mult": 2.5}),
        ("S1", 150.0, {"om_mult": 1.3, "airline_margin": 0.5, "ops_years_soc": 40}),
        ("S1", None, {"demand_mult": 2.5, "social_capex_share": 0.75, "overrun": False}),
        ("S2", None, {"ref_catchup": 0.5}),
        ("S2", None, {"ref_ratio": 1.0, "capex_b": 30.0, "overrun": False}),
        ("S2", None, {"ref_class": list(model.FLYV_25), "lek_fare_scale": model.CPI_2017_TO_2024}),
        ("S2", 120.0, {"demand_mult": 2.5, "capture_mult": 1.5, "social_rate": 0.031}),
    ]
    for j, (S, fare, lv) in enumerate(lever_cases):
        kw = dict(lv)
        if "ref_class" in kw:
            kw["ref_class"] = tuple(kw["ref_class"])
        c = run_case(f"{S}_levers_{j}", S, fare, sp, kw, k)
        c["levers"] = lv
        out.append(c)
        k += 1
    # A short trainset life, so the opening fleet and trainsets bought for growth are
    # replaced inside the financial and social windows. (simulate replaces each
    # purchase once; replacements are not themselves replaced.)
    short = dict(sp)
    short["trainset_life"] = np.full(len(sp["route_miles"]), 12.0)
    for S in ("S1", "S2"):
        out.append(run_case(f"{S}_trainset_life_12_demand_x3", S, None, short, {"demand_mult": 3.0}, k))
        k += 1
    # A sponsor forecast so small that the 1e-4 share floors bind.
    out.append(run_case("S2_share_floor_binds", "S2", None, sp, {"ref_ratio": 1e-5}, k))
    k += 1
    # Degenerate inputs: zero elasticity and zero load factor give infinities and
    # NaNs, which must propagate the same way.
    bad = dict(sp)
    bad["fare_elasticity"] = np.where(np.arange(len(sp["route_miles"])) % 3 == 0, 0.0, sp["fare_elasticity"])
    bad["max_load_factor"] = np.where(np.arange(len(sp["route_miles"])) % 4 == 1, 0.0, sp["max_load_factor"])
    with np.errstate(all="ignore"):
        for S in ("S1", "S2"):
            out.append(run_case(f"{S}_degenerate_inputs", S, None, bad, {}, k))
            k += 1
    return out


def main(path=None):
    path = Path(path or Path(os.environ.get("TMPDIR", "/tmp")) / "hsr_parity_ref.json")
    data = {"about": "Python reference outputs for scripts/parity.mjs; generated by scripts/parity_ref.py",
            "cases": cases()}
    path.write_text(json.dumps(data))
    print("wrote", path, len(data["cases"]), "cases")


if __name__ == "__main__":
    main(*sys.argv[1:])
