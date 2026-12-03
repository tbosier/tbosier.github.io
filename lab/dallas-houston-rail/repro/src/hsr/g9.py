"""G9: tiered fares, other revenue, funding taxes and the cost of driving.

The fare-structure scenarios are compared with the segmented model at one fare,
not with the base model, so the comparison isolates the fare structure from the
effect of letting business travelers be less price sensitive (which the
robustness section reports on its own). The funding runs use the base model at
its reference fare and, separately, the segmented model at the $40 proposal.
"""
from __future__ import annotations

import csv
from pathlib import Path

import numpy as np

from . import model
from .analysis import q
from .params import P

ROOT = Path(__file__).resolve().parents[2]
N = 20000

# ------------------------------------------------------------------ other revenue
# Per-rider and fixed annual streams beyond the fare (notes/g9_fares.md). In the
# G9 runs these replace the base model's ancillary share of fare revenue, which
# would shrink with the fare: at $40 a 3-8% share is $1-3 a rider, against
# Brightline's $9.56.
EXTRA_PARAMS = [
    P("anc_per_rider", "observed", "uniform", (4.52, 9.56), "$ per rider",
      "Brightline 2024 audited statements: food and beverage $4.52 a rider; all commercial non-fare "
      "(food, sponsorship and advertising, baggage, parking, other) $9.56."),
    P("card_per_rider", "assumed", "uniform", (0.0, 7.0), "$ per rider, co-brand card",
      "American Airlines received $27.68 per passenger in card and partner cash (2025); Delta at most $41. "
      "A one-line railway's program is assumed to earn 0-25% of an airline's per-passenger amount. "
      "Brightline's Capital One terms are not public."),
    P("fiber_m", "observed", "uniform", (0.12, 4.4), "$M a year, fiber on the right-of-way",
      "240 route-miles times $488 (Vermont, collected) to $18,480 (NCDOT and Maryland rate cards) per mile a year."),
    # Not modeled as streams: a transmission tenant (ERCOT's planned 765-kV path
    # does not follow this alignment, so zero; 240 miles at NCDOT's $7,920 to Iowa
    # DOT's $21,700 per mile would be $1.9-5.2M a year if one appeared) and station
    # naming rights ($0.2-1.0M a year per station in transit deals), which sit
    # inside Brightline's sponsorship and advertising line already counted in
    # anc_per_rider.
]


def draw_extras(n, seed=20261202):
    rng = np.random.default_rng(seed + 11)
    return {p.name: p.sample(rng, n) for p in EXTRA_PARAMS}


def extras_for(e, with_card=True, with_leases=True):
    per = e["anc_per_rider"] + (e["card_per_rider"] if with_card else 0.0)
    fixed = e["fiber_m"] if with_leases else np.zeros_like(e["fiber_m"])
    return {"per_rider": per, "fixed_m": fixed}


def _run(structure, n, tiers, extras, **kw):
    return model.simulate(n, structure=structure, tiers=tiers, extras=extras,
                          overrides={"ancillary_share": 0.0}, **kw)


def _row(o):
    return {
        "riders_y10": q(o["riders_y10"]), "riders_first_y10": q(o["riders_first_y10"]),
        "riders_low_y10": q(o["riders_low_y10"]), "avg_fare_y10": q(o["avg_fare_y10"]),
        "fare_rev_y10_b": q(o["fare_rev_y10_b"]), "extra_rev_y10_m": q(o["extra_rev_y10_m"]),
        "op_ratio_y10": q(o["op_ratio_y10"]), "bcr": q(o["bcr"]), "npv_fin_b": q(o["npv_fin_b"]),
        "grant_needed_share": q(o["grant_needed_share"]),
        "P_V1": float(o["v1"].mean()), "P_V2": float(o["v2"].mean()), "P_V3": float(o["v3"].mean()),
        "cash_y1_m": q(o["cash_y1_m"]), "riders_car_y10": q(o["riders_car_y10"]),
        "riders_air_y10": q(o["riders_air_y10"]), "cs_per_rider": q(o["cs_per_rider_y10"]),
    }


def fare_structures(structure="S1", n=N):
    """C9.3 and C9.4: the proposal against single fares and an optimized structure."""
    e = draw_extras(n)
    ex = extras_for(e)
    base = model.simulate(n, structure=structure)
    F0 = base["fare_ref"]
    out = {}
    scen = {
        "one_fare_reference": {"F_std": F0},
        "one_fare_40": {"F_std": 40.0},
        "proposal_40_20": {"F_std": 40.0, "F_low": 20.0},
        "proposal_40_20_first_75": {"F_std": 40.0, "F_low": 20.0, "F_first": 75.0},
        "proposal_40_20_first_120": {"F_std": 40.0, "F_low": 20.0, "F_first": 120.0},
    }
    for k, t in scen.items():
        out[k] = _row(_run(structure, n, t, ex))
    # The proposal with no extra revenue, to show what the extras are worth.
    out["proposal_first_75_no_extras"] = _row(_run(structure, n, scen["proposal_40_20_first_75"],
                                                   extras_for(e, with_card=False, with_leases=False)))
    # A plain logit for the two cabins (nest parameter 1) invents riders when a
    # second cabin is added; shown as a bound.
    out["proposal_first_75_nest_1"] = _row(_run(structure, n, scen["proposal_40_20_first_75"], ex,
                                                tier_overrides={"cabin_nest": 1.0}))
    # Best structure for the operating test: standard fare, first-class fare as a
    # multiple, income fare at half the standard. Coarse grid, fewer draws.
    m = 3000
    em = draw_extras(m)
    exm = extras_for(em)
    grid = []
    for Fs in (40, 60, 80, 100, 125, 150, 175, 200):
        for r in (1.5, 2.0, 2.5, 3.0):
            o = _run(structure, m, {"F_std": float(Fs), "F_low": Fs / 2, "F_first": Fs * r}, exm)
            grid.append({"F_std": Fs, "first_ratio": r, "P_V1": float(o["v1"].mean()),
                         "pv_nocf_mean_b": float(o["pv_nocf_b"].mean()), "P_V3": float(o["v3"].mean()),
                         "bcr_median": float(np.median(o["bcr"])),
                         "riders_y10_median": float(np.median(o["riders_y10"]))})
    best = max(grid, key=lambda c: (c["P_V1"], c["pv_nocf_mean_b"]))
    out["grid"] = grid
    out["best_for_v1"] = {"F_std": best["F_std"], "F_low": best["F_std"] / 2,
                          "F_first": best["F_std"] * best["first_ratio"],
                          **_row(_run(structure, n, {"F_std": float(best["F_std"]), "F_low": best["F_std"] / 2,
                                                      "F_first": best["F_std"] * best["first_ratio"]}, ex))}
    # What the extra revenue streams are worth, year 10 ($M), at the proposal.
    o = _run(structure, n, scen["proposal_40_20_first_75"], ex)
    r10 = o["riders_y10"] * 1e6
    out["extras_y10_m"] = {
        "ancillary": q(e["anc_per_rider"] * r10 / 1e6), "card": q(e["card_per_rider"] * r10 / 1e6),
        "fiber": q(e["fiber_m"]),
        "card_and_fiber": q(e["card_per_rider"] * r10 / 1e6 + e["fiber_m"]),
        "total": q(o["extra_rev_y10_m"]),
    }
    out["reference_fare"] = q(F0)
    return out


# ------------------------------------------------------------------ inputs
def inputs(path=None):
    """Read data/processed/g9_*_inputs.csv into {key: value}."""
    vals = {}
    for f in sorted((ROOT / "data" / "processed").glob("g9_*_inputs.csv")) if path is None else [path]:
        with open(f, newline="") as fh:
            for row in csv.DictReader(fh):
                try:
                    vals[row["key"]] = float(row["value"])
                except (TypeError, ValueError):
                    continue
    return vals


# ------------------------------------------------------------------ cost of driving
def driving(v=None):
    """C9.2: Houston to Dallas and back in a 2024 non-hybrid Camry (notes/g9_funding.md)."""
    v = v or inputs()
    miles = v["round_trip_miles_downtown"]
    fuel = {k: miles / v[f"trip_mpg_{m}"] * v[f"trip_price_{p}"]
            for k, m, p in (("low", "low_cost", "low"), ("central", "central", "central"),
                            ("high", "high_cost", "high"))}
    marginal = {k: fuel[k] + miles * v["marginal_nonfuel_cost_per_mile"] for k in fuel}
    full = {"aaa": miles * v["aaa_2025_gas_medium_sedan_cost_per_mile_15k"],
            "irs_2025": miles * v["irs_mileage_rate_2025"], "irs_2026_h2": miles * v["irs_mileage_rate_2026_h2"]}
    fares = {"income_qualified_20": 20.0, "standard_40": 40.0, "first_75": 75.0, "reference_125": 125.0,
             "sponsor_low_130": 130.0, "sponsor_high_180": 180.0}
    party = {}
    for p in (1, 2, 4):
        party[str(p)] = {
            "car_fuel_central": fuel["central"], "car_marginal_central": marginal["central"],
            "car_full_irs_2025": full["irs_2025"],
            **{f"rail_{k}": 2 * f * p for k, f in fares.items()},
        }
    return {"round_trip_miles": miles, "round_trip_miles_dfw": v["round_trip_miles_dfw"],
            "fuel": fuel, "fuel_dfw_central": v["camry_round_trip_fuel_dfw_central"],
            "marginal": marginal, "full": full, "party": party,
            "mpg": {"epa_hwy": v["camry_2024_hwy_mpg"], "at_75mph": v["trip_mpg_central"],
                    "at_80mph": v["trip_mpg_high_cost"]},
            "gas_price": {"now": v["tx_regular_price"], "lo_52wk": v["tx_regular_price_52wk_min"],
                          "hi_52wk": v["tx_regular_price_52wk_max"]}}


# ------------------------------------------------------------------ funding taxes
def tax_bases(v=None):
    """Annual yields in $B (static: no change in what people buy), 2025 dollars.
    The grocery base is the Comptroller's food-exemption base less SNAP purchases,
    which federal law keeps untaxed (7 CFR 272.1(b))."""
    v = v or inputs()
    snap_c = v["snap_benefits_tx_annualized_aug2026"] / 1e9
    snap_hi = v["snap_benefits_tx_annualized_aug2025"] / 1e9
    food = v["tx_food_at_home_taxable_base_fy2025"] / 1e3
    groc = 0.02 * (food - snap_c)
    gas = 0.02 * v["tx_gasoline_gallons_per_year"] * v["tx_regular_price"] / 1e9
    share = v["corridor_full_pop_share_of_tx"]
    payroll = v["trimet_payroll_tax_rate"] / 100 * v["qcew_2024_wages_private_two_metros"] / 1e9
    return {
        "grocery_2pct_state": groc, "gasoline_2pct_state": gas, "both_2pct_state": groc + gas,
        "grocery_2pct_corridor": groc * share, "gasoline_2pct_corridor": gas * share,
        "both_2pct_corridor": (groc + gas) * share,
        "franchise_25pct_surcharge": 0.25 * v["tx_franchise_tax_revenue_fy2025"] / 1e9,
        "payroll_trimet_rate_two_metros": payroll,
        # bases, $B, for the rate that would close a gap
        "_base_grocery_state": food - snap_c,
        "_base_gasoline_state": v["tx_gasoline_gallons_per_year"] * v["tx_regular_price"] / 1e9,
        "_base_franchise_revenue": v["tx_franchise_tax_revenue_fy2025"] / 1e9,
        "_base_payroll_two_metros": v["qcew_2024_wages_private_two_metros"] / 1e9,
        "corridor_pop_share": share,
        "snap_carveout_b": snap_c,
        # Intervals: grocery base from the BLS spending survey (low) to the
        # Comptroller (high), less SNAP at its 2025 (low) or 2026 (high) level;
        # gasoline at the 52-week low and high price; payroll on private wages
        # (central) or all wages (high).
        "interval_grocery_2pct_state": [0.02 * (v["tx_food_at_home_ce_based"] / 1e3 - snap_hi), groc,
                                        0.02 * (food - snap_c)],
        "interval_gasoline_2pct_state": [0.02 * v["tx_gasoline_gallons_per_year"] * v["tx_regular_price_52wk_min"] / 1e9,
                                         gas,
                                         0.02 * v["tx_gasoline_gallons_per_year"] * v["tx_regular_price_52wk_max"] / 1e9],
        "interval_payroll_trimet_rate_two_metros": [payroll, payroll, v["trimet_payroll_tax_rate"] / 100 * (
            v["qcew_2024_wages_all_owners_houston_msa"] + v["qcew_2024_wages_all_owners_dfw_msa"]) / 1e9],
    }


def _pv_annuity(rate, growth, start, years):
    t = np.arange(start, start + years)[None, :]
    return (((1 + growth[:, None]) ** (t - start)) * (1 + rate[:, None]) ** (-t)).sum(1)


def funding(n=N, tax_years=30):
    """C9.1: what share of the capital gap each tax covers, the rate that would
    close it, and the social ratio once public money costs more than a dollar."""
    v = inputs()
    y = tax_bases(v)
    rng = np.random.default_rng(20261202 + 13)
    g_tax = rng.uniform(0.01, 0.02, n)      # real growth of the base, assumed (population plus a little)
    out = {"yields_b": {k: val for k, val in y.items() if not k.startswith("_")},
           "tax_years": tax_years, "growth_assumed": [0.01, 0.02]}
    scen = {"reference_fare": None, "proposal": {"F_std": 40.0, "F_low": 20.0, "F_first": 75.0}}
    e = draw_extras(n)
    for S in ("S1", "S2"):
        for sl, spec in scen.items():
            for rl, wacc in (("market", None), ("tax_backed_3_2", 0.032)):
                ov = {"ancillary_share": 0.0} if spec is not None else {}
                if wacc is not None:
                    ov["wacc_real"] = wacc
                if spec is None:
                    o = model.simulate(n, structure=S, overrides=ov or None)
                else:
                    o = model.simulate(n, structure=S, tiers=spec, extras=extras_for(e), overrides=ov)
                gap = np.clip(-o["npv_fin_b"], 0, None)                # $B, PV in 2025
                r = o["_params"]["wacc_real"]
                # Tax collected from 2027 (t = 2) for `tax_years` years, PV in 2025.
                pv1 = _pv_annuity(r, g_tax, 2, tax_years)              # PV of $1B a year
                pv0 = _pv_annuity(r, np.zeros(n), 2, tax_years)       # the same with no real growth
                row = {"gap_b": q(gap), "pv_per_1b_a_year": q(pv1),
                       "P_covers_both_2pct_state_no_growth": float(((y["both_2pct_state"] * pv0) >= gap).mean()),
                       "payroll_rate_needed_pct_no_growth": q(100 * gap / pv0 / y["_base_payroll_two_metros"])}
                for k in ("grocery_2pct_state", "gasoline_2pct_state", "both_2pct_state", "both_2pct_corridor",
                          "franchise_25pct_surcharge", "payroll_trimet_rate_two_metros"):
                    cov = y[k] * pv1 / np.where(gap > 0, gap, np.nan)
                    row[f"coverage_{k}"] = q(np.nan_to_num(cov, nan=np.inf))
                    row[f"P_covers_{k}"] = float(((y[k] * pv1) >= gap).mean())
                need = gap / pv1                                       # $B a year needed
                row["needed_b_a_year"] = q(need)
                row["rate_needed_grocery_pct"] = q(100 * need / y["_base_grocery_state"])
                row["rate_needed_gas_and_grocery_pct"] = q(100 * need / (y["_base_grocery_state"]
                                                                         + y["_base_gasoline_state"]))
                row["franchise_surcharge_needed_pct"] = q(100 * need / y["_base_franchise_revenue"])
                row["payroll_rate_needed_pct"] = q(100 * need / y["_base_payroll_two_metros"])
                # Excess burden on all public money, valued like the ratio's own
                # denominator (social rate, social window): construction plus any
                # operating shortfall, less what operations and value capture repay.
                K = o["pv_capex_soc_b"]
                public = np.clip(K - o["pv_netcash_soc_b"] - o["pv_vc_soc_b"], 0, None)
                row["public_pv_soc_b"] = q(public)
                for m in (1.25, 1.4):
                    b = o["bcr"] * K / (K + (m - 1) * public)
                    row[f"bcr_mcpf_{m:.2f}".replace(".", "_")] = q(b)
                    row[f"P_V3_mcpf_{m:.2f}".replace(".", "_")] = float((b > 1).mean())
                row["bcr"] = q(o["bcr"])
                row["P_V3"] = float(o["v3"].mean())
                row["P_V2"] = float(o["v2"].mean())
                out[f"{S}_{sl}_{rl}"] = row
    out["incidence_pct_income"] = {
        "grocery_2pct": [v[f"food_2pct_burden_q{i}_pct_income"] for i in range(1, 6)],
        "gasoline_2pct": [v[f"gasoline_2pct_burden_q{i}_pct_income"] for i in range(1, 6)],
    }
    return out
