"""G10: funding by mechanism (C10.3) and the energy-industry ledger (C10.1, C10.2).

Funding. The capital gap is the base model's: the present value in 2025, at the
draw's private cost of capital, of construction not repaid by 50 years of
operating cash (gap = max(0, -npv_fin)). Value capture at stations is already
inside that gap (value_capture_pv_b in params.py, U(0, 2) $B, which is wider than
the evidence in notes/g10_funding_more.md supports; kept, because the base case
takes the railway's side). This module adds what non-tax mechanisms could
contribute, each as a present value on the same basis as the gap:

  grant   a federal grant paid at mid-construction
  rrif    the interest saving on a federal RRIF loan at the Treasury rate
  pab     the interest saving on tax-exempt private activity bonds

The RRIF and PAB savings are applied to separate slices of debt and assume the
two slices together stay under the construction cost (they do: at most 12 + 5
$B against 28-42). They overlap with the model's all-Treasury sensitivity and
must not be added to it.

Ledger. Each row is a flow in year 10 of service and its present value at the
social rate over the social window, computed from the same draws as the main
model. See LEDGER_ROWS for formulas and sources.
"""
from __future__ import annotations

import numpy as np

from . import model
from .hdi import summary
from .params import P

N = 20000
SEED = 20261202

# ------------------------------------------------------------------ funding inputs
FUND_PARAMS = [
    P("grant_award_b", "assumed", "uniform", (1.0, 4.0), "$B, if an award is made",
      "FSP-National's two largest HSR awards were $3.07B (California, terminated July 2025) and $3.0B "
      "(Brightline West), December 2023. The corridor's $63.9M grant was terminated April 14, 2025; the "
      "FY2027 budget requests $0 for FSP (notes/g10_funding_more.md)."),
    P("grant_prob", "assumed", "fixed", (0.30,), "probability that any award is made",
      "Judgment given the 2025 termination and a zeroed FY2027 request."),
    P("rrif_loan_b", "assumed", "triangular", (0.0, 6.0, 12.0), "$B RRIF loan",
      "Brightline West has a $6B RRIF request pending (October 2026); RRIF outstanding cap $35B."),
    P("rrif_rate_real", "observed", "fixed", (0.0325,), "real rate on the loan",
      "RRIF loans are at the Treasury rate of like maturity; 30-year TIPS 3.25% on 2026-12-01 (FRED DFII30)."),
    P("rrif_term", "observed", "fixed", (35.0,), "years of repayment",
      "RRIF allows up to 75 years after substantial completion; 35 used (TIFIA's maximum), the smaller saving."),
    P("pab_b", "assumed", "triangular", (0.0, 2.0, 5.0), "$B tax-exempt private activity bonds",
      "Brightline West $3.5B, Brightline Florida $1.15B (2017) and $2.2B (2024). USDOT cap $30B, "
      "$5.19B left in January 2024."),
    P("pab_saving_share", "assumed", "uniform", (0.0, 0.217), "PV saving per $ of bonds",
      "8% taxable yield against a tax-exempt yield 20-30% lower over 30 years saves 14.7-21.7% of principal; "
      "no published spread for comparable bonds was found, so the low end is zero."),
]


def _annuity(r, T):
    r = np.asarray(r, dtype=float)
    return np.where(np.abs(r) < 1e-12, T, (1 - (1 + r) ** (-T)) / np.where(np.abs(r) < 1e-12, 1, r))


def draw_funding(n=N, seed=SEED):
    rng = np.random.default_rng(seed + 21)
    d = {p.name: p.sample(rng, n) for p in FUND_PARAMS}
    d["grant_b"] = np.where(rng.uniform(size=n) < d["grant_prob"], d["grant_award_b"], 0.0)
    return d


def stack(o, f):
    """Present value (2025, at the draw's WACC) of each non-tax mechanism, $B."""
    p = o["_params"]
    wacc = p["wacc_real"]
    t_mid = p["start_lag"] + p["build_years"] / 2.0
    disc = (1 + wacc) ** (-t_mid)
    grant = f["grant_b"] * disc
    rrif = f["rrif_loan_b"] * np.clip(1 - _annuity(wacc, f["rrif_term"]) / _annuity(f["rrif_rate_real"], f["rrif_term"]),
                                      0, None) * disc
    pab = f["pab_b"] * f["pab_saving_share"] * disc
    return {"grant": grant, "rrif": rrif, "pab": pab, "total": grant + rrif + pab}


def funding_by_mechanism(n=N):
    from .g9 import inputs, tax_bases, _pv_annuity
    y = tax_bases(inputs())
    f = draw_funding(n)
    rng = np.random.default_rng(SEED + 13)
    g_tax = rng.uniform(0.01, 0.02, n)
    out = {"params": [dict(name=p.name, cls=p.cls, distribution=p.summary(), unit=p.unit, source=p.source)
                      for p in FUND_PARAMS]}
    for S in ("S1", "S2"):
        o = model.simulate(n, structure=S)
        gap = np.clip(-o["npv_fin_b"], 0, None)
        s = stack(o, f)
        rest = np.clip(gap - s["total"], 0, None)
        pv1 = _pv_annuity(o["_params"]["wacc_real"], g_tax, 2, 30)
        row = {"gap_b": summary(gap), "vc_in_gap_b": summary(o["pv_vc_b"])}
        for k, v in s.items():
            row[f"{k}_pv_b"] = summary(v)
            row[f"{k}_share_of_gap"] = summary(np.where(gap > 0, v / np.where(gap > 0, gap, 1), 1.0))
        row["P_grant_any"] = float((f["grant_b"] > 0).mean())
        row["P_stack_covers"] = float((s["total"] >= gap).mean())
        row["rest_b"] = summary(rest)
        row["payroll_rate_for_rest_pct"] = summary(100 * rest / pv1 / y["_base_payroll_two_metros"])
        row["grocery_rate_for_rest_pct"] = summary(100 * rest / pv1 / y["_base_grocery_state"])
        row["P_rest_covered_by_both_2pct_state"] = float((y["both_2pct_state"] * pv1 >= rest).mean())
        out[S] = row
    return out
