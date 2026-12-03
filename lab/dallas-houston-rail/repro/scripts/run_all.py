"""Regenerate every result file from the processed data. Usage: .venv/bin/python -I scripts/run_all.py"""
import json
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

import numpy as np  # noqa: E402

from hsr import analysis as A, model  # noqa: E402
from hsr.params import PARAMS  # noqa: E402

OUT = ROOT / "results"
OUT.mkdir(exist_ok=True)


def main():
    t0 = time.time()
    res = {"meta": {"generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "n_draws": A.N,
                    "seed": 20261202, "dollars": "real 2024 USD", "time_zero": 2025}}
    res["parameters"] = [dict(name=p.name, cls=p.cls, distribution=p.summary(), unit=p.unit, source=p.source,
                              note=p.note) for p in PARAMS]
    res["G2_baselines"] = A.baselines()
    res["G5_air_curve"] = A.air_curve_report()
    main_runs = {}
    for S in ("S1", "S2"):
        for label, kw in (("rate_7", {}), ("rate_3_1", {"social_rate": 0.031}),
                          ("sponsor_favorable", {"overrun": False,
                                                  "overrides": {"capex_estimate_b": 30.0, "access_penalty_h": 0.0,
                                                                "wacc_real": 0.04}}),
                          ("rate_3_1_wider20", {"social_rate": 0.031, "overrides": {"wider_benefit_share": 0.2}}),
                          ("no_overrun", {"overrun": False})):
            main_runs[f"{S}_{label}"] = A.summarise(model.simulate(A.N, structure=S, **kw))
    from hsr.model import FLYV_25
    main_runs["S2_flyv25_rate_7"] = A.summarise(model.simulate(A.N, structure="S2", ref_class=FLYV_25))
    from hsr.model import CPI_2017_TO_2024
    main_runs["S2_fare_2017_dollars_rate_7"] = A.summarise(model.simulate(A.N, structure="S2", lek_fare_scale=CPI_2017_TO_2024))
    for S in ("S1", "S2"):
        main_runs[f"{S}_social_capex_75_rate_7"] = A.summarise(model.simulate(A.N, structure=S, social_capex_share=0.75))
    res["main"] = main_runs
    res["inputs"] = A.inputs()
    res["G5_sensitivity_spearman"] = {S: A.sensitivity(S) for S in ("S1", "S2")}
    res["G5_vtts_check"] = A.vtts_check()
    res["G5_brightline"] = A.brightline_check()
    res["G5_tornado_bcr"] = A.tornado("bcr")
    res["G5_tornado_pv_nocf"] = A.tornado("pv_nocf_b")
    res["G7_robustness"] = A.robustness()
    res["G6_frontier"] = {S: A.frontier(S) for S in ("S1", "S2")}
    res["G6_fares"] = {S: A.fares(S) for S in ("S1", "S2")}
    res["G6_financing"] = {S: A.financing(S) for S in ("S1", "S2")}
    res["G6_elevated"] = A.elevated()
    res["G6_energy"] = A.energy()
    res["G6_triangle"] = A.triangle()
    from hsr import g9
    from hsr.tiers import TIER_PARAMS
    res["G9_fares"] = {S: g9.fare_structures(S) for S in ("S1", "S2")}
    res["G9_funding"] = g9.funding()
    res["G9_driving"] = g9.driving()
    res["G9_parameters"] = [dict(name=p.name, cls=p.cls, distribution=p.summary(), unit=p.unit, source=p.source,
                                 note=p.note) for p in TIER_PARAMS + g9.EXTRA_PARAMS]
    import subprocess
    col = subprocess.run([sys.executable, "-m", "pytest", "--collect-only", "-q", str(ROOT / "tests")],
                         capture_output=True, text=True, cwd=ROOT)
    res["meta"]["n_tests"] = sum(1 for line in col.stdout.splitlines() if "::" in line)
    res["meta"]["runtime_s"] = round(time.time() - t0, 1)

    def clean(x):
        if isinstance(x, dict):
            return {k: clean(v) for k, v in x.items()}
        if isinstance(x, (list, tuple)):
            return [clean(v) for v in x]
        if isinstance(x, (np.floating, np.integer)):
            return x.item()
        if isinstance(x, np.bool_):
            return bool(x)
        if isinstance(x, float) and not np.isfinite(x):
            return None
        return x

    (OUT / "results.json").write_text(json.dumps(clean(res), indent=1))
    print("wrote", OUT / "results.json", "in", res["meta"]["runtime_s"], "s")


if __name__ == "__main__":
    main()
