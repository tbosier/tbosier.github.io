"""The browser page's funding arithmetic (site/model/funding.js) against the Python it ports
(PLAN C10.3, C10.5).

1. Draw by draw: funding.js and hsr.g10.stack / hsr.g9._pv_annuity / hsr.g9.tax_bases get the
   same per-draw arrays (including edge cases and draws the model cannot value) and must agree
   to a relative 1e-9, with an absolute floor of 1e-12 ($B, a tenth of a cent) for values that
   cancel to near zero.
2. End to end: hsr.g10.funding_by_mechanism and hsr.g9.funding themselves are run with the
   simulator and the funding draws replaced by fixed arrays, and their reported summaries must
   equal the page's summaries of the same draws, to the same tolerance.
3. Sampling: funding.js draws the funding inputs with its own random numbers, so its draws are
   compared with hsr.g10.draw_funding in distribution (mean of each input and the chance of a
   grant, within 5 standard errors).
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from hsr import g9, g10, model  # noqa: E402

NODE = shutil.which("node")
needs_node = pytest.mark.skipif(NODE is None, reason="node is not installed")
RTOL, ATOL = 1e-9, 1e-12


def test_g10spec_json_is_current(tmp_path):
    out = tmp_path / "g10spec.json"
    subprocess.run([sys.executable, "-I", str(ROOT / "scripts" / "export_g10_spec.py"), str(out)], check=True,
                   capture_output=True)
    assert json.loads(out.read_text()) == json.loads((ROOT / "site" / "model" / "g10spec.json").read_text()), \
        "site/model/g10spec.json is stale: rerun scripts/export_g10_spec.py"


def _jsonable(x):
    """Arrays to lists, NaN to None (JSON has no NaN)."""
    if isinstance(x, dict):
        return {k: _jsonable(v) for k, v in x.items()}
    if isinstance(x, np.ndarray):
        return [None if not np.isfinite(v) else float(v) for v in x.astype(float)]
    return x


def _node(tmp_path, payload):
    inp, out = tmp_path / "in.json", tmp_path / "out.json"
    inp.write_text(json.dumps(_jsonable(payload)))
    r = subprocess.run([NODE, str(ROOT / "tests" / "browser_funding.mjs"), str(inp), str(out)],
                       capture_output=True, text=True)
    assert r.returncode == 0, r.stdout[-2000:] + r.stderr[-2000:]
    return json.loads(out.read_text())


def _close(got, want, what):
    got = np.array([np.nan if v is None else v for v in np.atleast_1d(got)], dtype=float)
    want = np.asarray(want, dtype=float)
    assert got.shape == np.atleast_1d(want).shape, what
    np.testing.assert_allclose(got, np.atleast_1d(want), rtol=RTOL, atol=ATOL, err_msg=what)  # NaN == NaN


def _arrays(n, seed, edge=True):
    rng = np.random.default_rng(seed)
    p = {"wacc_real": rng.uniform(0.0, 0.09, n), "start_lag": rng.uniform(3, 6, n),
         "build_years": rng.uniform(6, 10, n)}
    f = {"grant_award_b": rng.uniform(1, 4, n), "grant_prob": np.full(n, 0.3),
         "rrif_loan_b": rng.triangular(0, 6, 12, n), "rrif_rate_real": np.full(n, 0.0325),
         "rrif_term": np.full(n, 35.0), "pab_b": rng.triangular(0, 2, 5, n), "pab_saving_share": rng.uniform(0, 0.217, n)}
    f["grant_b"] = np.where(rng.uniform(size=n) < f["grant_prob"], f["grant_award_b"], 0.0)
    npv = rng.normal(-28, 12, n)
    npv = np.minimum(npv, -0.5)  # every draw has a gap unless an edge case below says otherwise
    if edge:
        # A zero and a near-zero cost of capital (the annuity's |r| < 1e-12 branch), and one equal to
        # the RRIF rate (no saving); a zero RRIF term (0/0); no gap, gaps at the edge of zero, and
        # draws the model could not value.
        p["wacc_real"][:3] = [0.0, 1e-13, 0.0325]
        f["rrif_term"][3] = 0.0
        npv[4:11] = [5.0, 0.0, -0.0, 1e-9, -1e-9, np.nan, np.nan]
    return p, f, npv


@needs_node
def test_funding_js_matches_python_draw_by_draw(tmp_path):
    n = 600
    p, f, npv = _arrays(n, 7)
    g = np.random.default_rng(8).uniform(0.01, 0.02, n)
    v = g9.inputs()
    y = g9.tax_bases(v)
    cases = {
        "g10_stack": {"grant": True, "rrif": True, "pab": True, "taxes": {}},
        "nothing": {"grant": False, "rrif": False, "pab": False, "taxes": {}},
        "both_2pct_state": {"taxes": {"grocery_pct": 2.0, "gasoline_pct": 2.0}},
        "both_2pct_corridor": {"taxes": {"grocery_pct": 2.0, "gasoline_pct": 2.0, "corridor_only": True}},
        "franchise_25pct_surcharge": {"taxes": {"franchise_pct": 25.0}},
        "payroll_trimet_rate_two_metros": {"taxes": {"payroll_pct": v["trimet_payroll_tax_rate"]}},
        "everything": {"grant": True, "rrif": True, "pab": True,
                       "taxes": {"grocery_pct": 2.0, "gasoline_pct": 2.0, "franchise_pct": 25.0,
                                 "payroll_pct": v["trimet_payroll_tax_rate"]}},
    }
    js = _node(tmp_path, {"params": p, "funding": f, "npv_fin_b": npv, "g_tax": g, "cases": cases})

    # g10.stack, mechanism by mechanism
    with np.errstate(invalid="ignore", divide="ignore"):
        s = g10.stack({"_params": p}, f)
    for k in ("grant", "rrif", "pab", "total"):
        _close(js["stack"][k], s[k], f"stack {k}")
    assert np.isnan(s["rrif"][3]) and js["stack"]["rrif"][3] is None, "a zero RRIF term gives NaN in both"

    pv1 = g9._pv_annuity(p["wacc_real"], g, 2, 30)
    _close(js["pv1"], pv1, "pv1")

    gap = np.clip(-npv, 0, None)
    with np.errstate(invalid="ignore"):
        pos = gap > 0

    def share(x):  # g10: v / gap where gap > 0, NaN where the gap is NaN, else 1
        with np.errstate(invalid="ignore", divide="ignore"):
            return np.where(np.isnan(gap), np.nan, np.where(pos, x / np.where(pos, gap, 1), 1.0))

    c = js["cases"]["g10_stack"]
    _close(c["gap"], gap, "gap (NaN kept, as np.clip keeps it)")
    for k in ("grant", "rrif", "pab"):
        _close(c["mech"][k], s[k], f"g10 case {k}")
        _close(c["share"][k], share(s[k]), f"g10 case share {k}")
    _close(c["share"]["total"], share(s["total"]), "g10 case share total")
    rest = np.clip(gap - s["total"], 0, None)
    _close(c["rest"], rest, "rest")
    _close(c["payroll_rate_for_rest_pct"], 100 * rest / pv1 / y["_base_payroll_two_metros"], "payroll_rate_for_rest_pct")
    _close(c["grocery_rate_for_rest_pct"], 100 * rest / pv1 / y["_base_grocery_state"], "grocery_rate_for_rest_pct")
    with np.errstate(invalid="ignore"):
        assert c["covered"] == (s["total"] >= gap).astype(int).tolist(), "P_stack_covers"

    c = js["cases"]["nothing"]
    assert c["mech"] == {}
    _close(c["rest"], gap, "nothing: rest is the gap")
    _close(c["grocery_rate_for_rest_pct"], 100 * (gap / pv1) / y["_base_grocery_state"], "rate_needed_grocery_pct")
    _close(c["payroll_rate_for_rest_pct"], 100 * (gap / pv1) / y["_base_payroll_two_metros"], "payroll_rate_needed_pct")

    for name in ("both_2pct_state", "both_2pct_corridor", "franchise_25pct_surcharge",
                 "payroll_trimet_rate_two_metros"):
        c = js["cases"][name]
        want = y[name] * pv1
        _close(c["total"], want, f"{name} PV")
        _close(sum(c["yields_b"].values()), y[name], f"{name} yield")
        with np.errstate(invalid="ignore", divide="ignore"):
            _close(np.asarray(c["share"]["total"], dtype=float)[pos], (want / np.where(pos, gap, np.nan))[pos],
                   f"coverage_{name}")
            assert c["covered"] == (want >= gap).astype(int).tolist(), f"P_covers_{name}"
    for k, yk in (("grocery", "grocery_2pct_state"), ("gasoline", "gasoline_2pct_state")):
        _close(js["cases"]["both_2pct_state"]["mech"][k], y[yk] * pv1, f"{k} 2% state")

    c = js["cases"]["everything"]
    want = s["total"] + (y["both_2pct_state"] + y["franchise_25pct_surcharge"] + y["payroll_trimet_rate_two_metros"]) * pv1
    _close(c["total"], want, "everything total")


@needs_node
def test_funding_js_matches_the_python_funding_functions(tmp_path, monkeypatch):
    """g10.funding_by_mechanism and g9.funding, run on fixed draws, against the page's summaries."""
    n = 400
    p, f, npv = _arrays(n, 11, edge=False)
    o = {"npv_fin_b": npv, "_params": p, "pv_vc_b": np.zeros(n), "pv_capex_soc_b": np.full(n, 30.0),
         "pv_netcash_soc_b": np.ones(n), "pv_vc_soc_b": np.zeros(n), "bcr": np.full(n, 0.2),
         "v2": np.zeros(n, bool), "v3": np.zeros(n, bool)}
    monkeypatch.setattr(model, "simulate", lambda *a, **k: o)
    monkeypatch.setattr(g10, "draw_funding", lambda *a, **k: f)
    r10 = g10.funding_by_mechanism(n)["S1"]
    r9 = g9.funding(n)["S1_reference_fare_market"]
    # The growth of the tax bases both functions draw (g9.funding and g10.funding_by_mechanism each
    # use default_rng(20261202 + 13).uniform(0.01, 0.02, n)); if either changes, the comparison fails.
    g = np.random.default_rng(g10.SEED + 13).uniform(0.01, 0.02, n)
    v = g9.inputs()
    cases = {"g10": {"grant": True, "rrif": True, "pab": True, "taxes": {}},
             "nothing": {"taxes": {}},
             "g10_plus_both": {"grant": True, "rrif": True, "pab": True, "taxes": {"grocery_pct": 2.0, "gasoline_pct": 2.0}},
             "both_2pct_state": {"taxes": {"grocery_pct": 2.0, "gasoline_pct": 2.0}},
             "both_2pct_corridor": {"taxes": {"grocery_pct": 2.0, "gasoline_pct": 2.0, "corridor_only": True}},
             "grocery_2pct_state": {"taxes": {"grocery_pct": 2.0}},
             "gasoline_2pct_state": {"taxes": {"gasoline_pct": 2.0}},
             "franchise_25pct_surcharge": {"taxes": {"franchise_pct": 25.0}},
             "payroll_trimet_rate_two_metros": {"taxes": {"payroll_pct": v["trimet_payroll_tax_rate"]}}}
    js = _node(tmp_path, {"params": p, "funding": f, "npv_fin_b": npv, "g_tax": g, "cases": cases})["cases"]

    def same_summary(got, want, what):  # hsr.hdi.summary against funding.js summary
        for k in ("mean", "median", "hdi_lo", "hdi_hi"):
            _close(got[k], want[k], f"{what} {k}")

    s = js["g10"]["summ"]
    same_summary(s["gap"], r10["gap_b"], "g10 gap_b")
    for k in ("grant", "rrif", "pab"):
        same_summary(s["mech"][k]["pv"], r10[f"{k}_pv_b"], f"g10 {k}_pv_b")
        same_summary(s["mech"][k]["share"], r10[f"{k}_share_of_gap"], f"g10 {k}_share_of_gap")
    same_summary(s["total"], r10["total_pv_b"], "g10 total_pv_b")
    same_summary(s["share_total"], r10["total_share_of_gap"], "g10 total_share_of_gap")
    same_summary(s["rest"], r10["rest_b"], "g10 rest_b")
    same_summary(s["payroll"], r10["payroll_rate_for_rest_pct"], "g10 payroll_rate_for_rest_pct")
    same_summary(s["grocery"], r10["grocery_rate_for_rest_pct"], "g10 grocery_rate_for_rest_pct")
    _close(s["P_cover"], r10["P_stack_covers"], "g10 P_stack_covers")
    _close(js["g10_plus_both"]["summ"]["P_cover"], r10["P_rest_covered_by_both_2pct_state"],
           "g10 P_rest_covered_by_both_2pct_state")

    _close(js["nothing"]["q"]["gap"], r9["gap_b"], "g9 gap_b")
    _close(js["nothing"]["q"]["pv1"], r9["pv_per_1b_a_year"], "g9 pv_per_1b_a_year")
    _close(js["nothing"]["q"]["grocery"], r9["rate_needed_grocery_pct"], "g9 rate_needed_grocery_pct")
    _close(js["nothing"]["q"]["payroll"], r9["payroll_rate_needed_pct"], "g9 payroll_rate_needed_pct")
    for k in ("grocery_2pct_state", "gasoline_2pct_state", "both_2pct_state", "both_2pct_corridor",
              "franchise_25pct_surcharge", "payroll_trimet_rate_two_metros"):
        _close(js[k]["q"]["share_total"], r9[f"coverage_{k}"], f"g9 coverage_{k}")
        _close(js[k]["summ"]["P_cover"], r9[f"P_covers_{k}"], f"g9 P_covers_{k}")


@needs_node
def test_funding_js_draws_follow_g10(tmp_path):
    n = 200_000
    js = _node(tmp_path, {"draw": {"n": n, "seed": 5}})["draw"]
    py = g10.draw_funding(n)
    for k in [p.name for p in g10.FUND_PARAMS] + ["grant_b"]:
        x = np.asarray(py[k], dtype=float)
        se = np.sqrt(2 / n) * max(x.std(), 1e-12)
        # 5 standard errors, plus rounding of a sum of n values for an input that is fixed
        assert abs(js[k]["mean"] - x.mean()) <= 5 * se + 1e-9 * abs(x.mean()), (k, js[k]["mean"], x.mean())
    p_py = (py["grant_b"] > 0).mean()
    se = np.sqrt(2 * p_py * (1 - p_py) / n)
    assert abs(js["grant_b"]["p_pos"] - p_py) <= 5 * se, ("P(grant)", js["grant_b"]["p_pos"], p_py)
    # tax_base_growth comes from g10spec (U(0.01, 0.02)): mean 0.015, sd 0.01 / sqrt(12)
    assert abs(js["tax_base_growth"]["mean"] - 0.015) <= 5 * 0.01 / np.sqrt(12) / np.sqrt(n)
