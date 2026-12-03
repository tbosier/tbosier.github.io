"""Gate G2, G5 and G6 analyses. Each function returns plain JSON-able data."""
from __future__ import annotations

import numpy as np
from scipy import stats

from . import air_curve, finance, model
from .params import AIR_FARE, AIR_PER_DAY, PARAMS

N = 20000


def q(a, ps=(5, 50, 95)):
    a = np.asarray(a, dtype=float)
    return [float(x) for x in np.percentile(a, ps)]


def summarise(o):
    keys = ["riders_y10", "riders_air_y10", "riders_car_y10", "riders_ind_y10", "revenue_y10", "om_y10",
            "op_ratio_y10", "om_per_route_mile_y10_m", "cs_per_rider_y10", "capex_b", "opening_year", "pv_nocf_b", "pv_vc_b",
            "pv_capex_fin_b", "npv_fin_b", "grant_needed_share", "pv_cs_b", "pv_fare_b", "pv_crash_b",
            "pv_resid_b", "pv_om_soc_b", "pv_capex_soc_b", "bcr", "npv_soc_b", "gwh_y10", "gen_rev_y10_m",
            "gasoline_mgal_y10", "jet_mgal_y10", "vmt_avoided_y10_m", "train_miles_y10_m"]
    out = {k: q(o[k]) for k in keys}
    out["P_V1_operating"] = float(o["v1"].mean())
    out["P_V2_financial"] = float(o["v2"].mean())
    out["P_V3_social"] = float(o["v3"].mean())
    return out


# ------------------------------------------------------------------ G2

def baselines():
    sb = finance.sandbox()
    air = model.simulate(N, structure="S1", overrides={"car_div_share": 0.0, "induced_share": 0.0})
    face = model.simulate(N, structure="S2", ref_ratio=1.0, capex_b=30.0, overrun=False)
    face17 = model.simulate(N, structure="S2", ref_ratio=1.0, capex_b=30.0, overrun=False,
                            lek_fare_scale=model.CPI_2017_TO_2024)
    return {
        "sandbox": sb,
        "air_diversion_only": summarise(air),
        "sponsor_face_value_30b": summarise(face),
        "sponsor_face_value_30b_fare_2017_dollars": summarise(face17),
    }


# ------------------------------------------------------------------ G5

def air_curve_report():
    df = air_curve.load(model.__file__.replace("src/hsr/model.py", "data/processed/air_rail_share.csv"))
    post = air_curve.fit(df.rail_time_h, df.rail_share_air_rail)
    grid = np.linspace(1.2, 3.8, 53)
    lo, mid, hi = post.interval(grid, 0.9)
    loo = air_curve.leave_one_pair_out(df)
    # The same check for a curve that ignores travel time (slope prior pinned at 0):
    # if it passes too, the gate says little about the time effect.
    flat = dict(air_curve.PRIOR, V0=np.diag([4.0, 1e-10]))
    rows = []
    for pair in df.city_pair.unique():
        tr, te = df[df.city_pair != pair], df[df.city_pair == pair]
        post0 = air_curve.fit(tr.rail_time_h, tr.rail_share_air_rail, prior=flat)
        lo0, _, hi0 = post0.interval(te.rail_time_h.values, 0.9)
        rows += [(pair, bool(l <= v <= h)) for l, h, v in zip(lo0, hi0, te.rail_share_air_rail)]
    import pandas as pd
    flat_df = pd.DataFrame(rows, columns=["pair", "covered"])
    return {
        "loo_flat_coverage_obs": float(flat_df.covered.mean()),
        "loo_flat_pairs_all_covered": float(flat_df.groupby("pair").covered.all().mean()),
        "posterior_mean_a_b": post.m.tolist(),
        "sigma_post_mean": float(np.sqrt(post.b / (post.a - 1))),
        "curve": {"T": grid.tolist(), "lo": lo.tolist(), "mid": mid.tolist(), "hi": hi.tolist()},
        "points": df.assign(year=df.year.astype(str)).to_dict("records"),
        "loo": loo.assign(year=loo.year.astype(str)).to_dict("records"),
        "loo_coverage_obs": float(loo.covered.mean()),
        "loo_pairs_all_covered": float(loo.groupby("city_pair").covered.all().mean()),
        "at_dallas_houston": {f"T{T:.2f}".replace(".", "_"): [float(x[0]) for x in post.interval([T], 0.9)] for T in (1.40, 1.775, 2.15)},
    }


def sensitivity(structure="S1"):
    """Spearman rank correlation of each sampled input with each outcome."""
    o = model.simulate(N, structure=structure)
    d = o["_params"]
    outs = {"pv_nocf_b": o["pv_nocf_b"], "npv_fin_b": o["npv_fin_b"], "bcr": o["bcr"], "riders_y10": o["riders_y10"]}
    res = {}
    for name, x in d.items():
        if name.startswith("_") or np.ptp(x) == 0:
            continue
        res[name] = {k: float(stats.spearmanr(x, y).statistic) for k, y in outs.items()}
    if "_ref_ratio" in d:
        res["reference_ratio_draw"] = {k: float(stats.spearmanr(d["_ref_ratio"], y).statistic) for k, y in outs.items()}
    if structure == "S1":
        res["air_share_draw"] = {k: float(stats.spearmanr(o["s_air"], y).statistic) for k, y in outs.items()}
    return res


def tornado(outcome="bcr", structure="S1"):
    """Median outcome with one input pinned at its 5th and 95th percentile."""
    base = model.simulate(N // 4, structure=structure)
    med = float(np.median(base[outcome]))
    rows = []
    for p in PARAMS:
        if p.dist == "fixed":
            continue
        x = base["_params"][p.name]
        lo_v, hi_v = np.percentile(x, [5, 95])
        r = []
        for v in (lo_v, hi_v):
            o = model.simulate(N // 4, structure=structure, overrides={p.name: v})
            r.append(float(np.median(o[outcome])))
        rows.append({"param": p.name, "lo_value": float(lo_v), "hi_value": float(hi_v),
                     "outcome_at_lo": r[0], "outcome_at_hi": r[1], "swing": abs(r[1] - r[0])})
    rows.sort(key=lambda z: -z["swing"])
    return {"outcome": outcome, "median": med, "rows": rows}


# ------------------------------------------------------------------ G6

def frontier(structure="S1", n=3000):
    capex = np.arange(10, 62.5, 2.5)
    mult = np.array([0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4])
    cells = []
    for m in mult:
        for K in capex:
            o7 = model.simulate(n, structure=structure, capex_b=float(K), demand_mult=float(m))
            o3 = model.simulate(n, structure=structure, capex_b=float(K), demand_mult=float(m), social_rate=0.031)
            cells.append({
                "capex_b": float(K), "demand_mult": float(m),
                "riders_y10_median": float(np.median(o7["riders_y10"])),
                "P_V1": float(o7["v1"].mean()), "P_V2": float(o7["v2"].mean()),
                "P_V3_7pct": float(o7["v3"].mean()), "P_V3_3_1pct": float(o3["v3"].mean()),
                "bcr7_median": float(np.median(o7["bcr"])), "bcr3_median": float(np.median(o3["bcr"])),
            })
    thresholds = {}
    for key in ("P_V1", "P_V2", "P_V3_7pct", "P_V3_3_1pct"):
        rows = []
        for m in mult:
            row = [c for c in cells if c["demand_mult"] == m]
            ok = [c["capex_b"] for c in row if c[key] >= 0.5]
            rows.append({"demand_mult": float(m), "riders_y10_median": row[0]["riders_y10_median"],
                         "max_capex_b_for_half": max(ok) if ok else None})
        thresholds[key] = rows
    spread = []
    for m in mult:
        o = model.simulate(n, structure=structure, capex_b=30.0, demand_mult=float(m))
        spread.append({"demand_mult": float(m), "riders_y10": q(o["riders_y10"])})
    return {"structure": structure, "capex_b": capex.tolist(), "demand_mult": mult.tolist(), "cells": cells,
            "thresholds": thresholds, "row_rider_spread": spread}


def fares(structure="S1", n=4000):
    grid = np.arange(10, 501, 10)
    rev, nsb, rid, v1 = [], [], [], []
    for F in grid:
        o = model.simulate(n, structure=structure, fare=float(F))
        rev.append(o["revenue_y10"])
        nsb.append(o["npv_soc_b"])
        rid.append(o["riders_y10"])
        v1.append(o["pv_nocf_b"])
    rev, nsb, rid, v1 = map(np.array, (rev, nsb, rid, v1))
    best_rev = grid[rev.argmax(0)]
    best_nsb = grid[nsb.argmax(0)]                 # each draw with hindsight
    best_nsb_common = float(grid[nsb.mean(1).argmax()])   # one fare, best on average
    best_op = grid[v1.argmax(0)]
    return {
        "grid": grid.tolist(),
        "median_revenue_y10_b": np.median(rev, 1).tolist(),
        "median_riders_y10": np.median(rid, 1).tolist(),
        "median_npv_soc_b": np.median(nsb, 1).tolist(),
        "P_V1_by_fare": (v1 > 0).mean(1).tolist(),
        "revenue_max_fare": q(best_rev), "social_max_fare": q(best_nsb), "operating_max_fare": q(best_op),
        "best_common_fare": float(grid[(v1 > 0).mean(1).argmax()]),
        "social_best_common_fare": best_nsb_common,
        "P_V1_at_best_common_fare": float((v1 > 0).mean(1).max()),
        "P_V1_perfect_information_bound": float((v1.max(0) > 0).mean()),
    }


def financing(structure="S1"):
    out = {}
    for label, w in [("market_wacc", None), ("treasury_real_3_2pct", 0.032), ("zero_cost_capital", 0.0)]:
        ov = None if w is None else {"wacc_real": w}
        o = model.simulate(N, structure=structure, overrides=ov)
        supportable = (o["pv_nocf_b"] + o["pv_vc_b"]) / o["pv_capex_fin_b"]
        out[label] = {"P_V2": float(o["v2"].mean()), "share_of_capex_fares_can_fund": q(supportable),
                      "npv_fin_b": q(o["npv_fin_b"])}
    return out


def elevated(n=N, seed=11):
    """All-viaduct vs the reference design (55% viaduct). Shares of total capex.

    guideway share g: fraction of capex that is the line itself (structures and
    earthworks), the rest being stations, systems, rolling stock, land, soft costs.
    r: viaduct cost per mile / embankment cost per mile (World Bank 2014 China: ~1.4-3.0).
    """
    rng = np.random.default_rng(seed)
    f_ref = 129 / 235  # FEIS: 129 viaduct miles of 235
    r = rng.uniform(1.4, 3.0, n)
    g = rng.uniform(0.45, 0.65, n)     # assumed; FEIS civil and fixed facilities are 85% of construction
    cost_ref = f_ref * r + (1 - f_ref)
    premium = g * (r / cost_ref - 1)    # extra capex share for all-viaduct
    return {
        "viaduct_share_reference": f_ref,
        "premium_share_of_capex": q(premium),
        "premium_b_at_40b": q(premium * 40),
        "note": "Savings that must offset the premium: land (only part of a corridor ROW is saved under a "
                "viaduct), road crossings on the embankment sections, drainage and flood works. The required "
                "saving is the premium itself, expressed as a share of total capex.",
    }


def energy(structure="S1"):
    o = model.simulate(N, structure=structure)
    return {
        "gwh_y10": q(o["gwh_y10"]),
        "generator_revenue_y10_musd": q(o["gen_rev_y10_m"]),
        "co2_kt_y10_net_avoided_upper_bound": q(o["co2_kt_y10_net"]),
        "co2_kt_y10_rail_electricity": q(o["co2_kt_y10_rail"]),
        "gasoline_mgal_y10": q(o["gasoline_mgal_y10"]),
        "jet_fuel_mgal_y10_upper_bound": q(o["jet_mgal_y10"]),
        "vmt_avoided_y10_m": q(o["vmt_avoided_y10_m"]),
    }


TRIANGLE = {
    # pair: (NHTS pair code, route miles, DOT air O&D/day 2025 both directions)
    "Dallas-Houston": ("DFW-HOU", 240.0, 1800.1),
    "Dallas-Austin": ("DFW-AUS", 195.0, 629.7),
    "Dallas-San Antonio": ("DFW-SAT", 275.0, 965.6),
    "Houston-Austin": ("HOU-AUS", 165.0, 185.1),
    "Houston-San Antonio": ("HOU-SAT", 200.0, 232.5),
    "Austin-San Antonio": ("AUS-SAT", 80.0, 0.0),
}
# Route miles other than Dallas-Houston are rough highway distances (I-35, US-290, I-10),
# an assumption for screening only.


def _nhts_car_trips_50mi(code, year=2022):
    import pandas as pd
    from pathlib import Path
    p = Path(__file__).resolve().parents[2] / "data" / "processed" / "nhts_od_citypair_annual.csv"
    r = pd.read_csv(p).query("pair == @code and year == @year").iloc[0]
    bins = ["distance_50_75", "distance_75_100", "distance_100_150", "distance_150_300", "distance_gt300"]
    share50 = sum(r[b] for b in bins) / r["annual_total_trips"]
    return float(r["mode_vehicle"] * min(share50, 1.0))


def triangle(n=6000):
    """Coarse screen of each Texas Triangle pair as a stand-alone line, same model as Dallas-Houston."""
    out = {}
    for pair, (code, miles, air_day) in TRIANGLE.items():
        car_m = _nhts_car_trips_50mi(code) / 1e6
        scale = miles / 240.0
        ov = {
            "route_miles": miles, "road_miles": miles,
            "rail_time_h": miles / 170.0 + 0.1,
            "air_od_2025": max(air_day * 365 / 1e6, 1e-6),
            "car_trips_2025": (lambda c: (lambda rng, n_: np.exp(rng.normal(np.log(c), 0.25, n_))))(car_m),
            "capex_estimate_b": (lambda s_: (lambda rng, n_: rng.uniform(28 * s_, 42 * s_, n_)))(scale),
            "ref_fare": 125.0 * scale,   # same price per mile as Dallas-Houston
        }
        o = model.simulate(n, structure="S1", overrides=ov)
        out[pair] = {"route_miles": miles, "air_od_m": air_day * 365 / 1e6, "car_trips_50mi_m_nhts2022": car_m,
                     "riders_y10": q(o["riders_y10"]), "bcr": q(o["bcr"]), "P_V1": float(o["v1"].mean()),
                     "P_V3": float(o["v3"].mean()), "capex_b": q(o["capex_b"]),
                     "npv_soc_b": q(o["npv_soc_b"]),
                     "riders_per_route_mile_k": q(o["riders_y10"] * 1e3 / miles)}
    return out


def vtts_check(n=N, seed=5):
    """Value the same trips a second way: USDOT values of travel time and money
    costs, rule of a half for people who switch. Compared with the logit
    consumer surplus the model uses. All values per one-way trip."""
    o = model.simulate(n)
    rng = np.random.default_rng(seed)
    F = 125.0
    # door-to-door hours (notes/g3_params.md): airports ask for 2 h before departure,
    # block 57-86 min, plus access and egress; rail 1.4 h plus access, egress, boarding
    t_air = rng.uniform(0.4, 0.8, n) + rng.uniform(1.0, 2.0, n) + rng.uniform(1.0, 1.4, n) + rng.uniform(0.3, 0.7, n)
    t_rail = rng.uniform(0.3, 0.75, n) + 0.25 + 1.4 + rng.uniform(0.3, 0.75, n) + o["_params"]["access_penalty_h"]
    t_car = rng.uniform(3.5, 4.0, n)
    biz = rng.uniform(0.3, 0.5, n)
    vot_hsr = biz * 86.0 + (1 - biz) * 53.5          # USDOT, HSR competitive with air
    vot_car = 28.20                                   # USDOT, long-distance intercity personal
    air_extra = rng.uniform(0, 25, n)                 # parking or ride to the airport, net of the same for rail
    gc_air = vot_hsr * (t_air - t_rail) + (AIR_FARE + air_extra - F)
    occ = o["_params"]["car_occupancy"]
    car_cost_pp = 240 * 0.2904 / occ                  # AAA 2026 operating cost per mile, shared by occupants
    dest = rng.uniform(0, 40, n)                      # getting around at the far end without a car
    gc_car_hsrvot = vot_hsr * (t_car - t_rail) + car_cost_pp - F - dest
    gc_car = vot_car * (t_car - t_rail) + car_cost_pp - F - dest
    half = lambda x: 0.5 * np.clip(x, 0, None)  # noqa: E731
    wa, wc = o["riders_air_y10"], o["riders_car_y10"]
    per_rider = (wa * half(gc_air) + wc * half(gc_car)) / (wa + wc)
    per_rider_generous = (wa * half(gc_air) + wc * half(gc_car_hsrvot)) / (wa + wc)
    return {
        "logit_cs_per_rider": q(o["cs_per_rider_y10"]),
        "gc_rule_of_half_per_rider": q(per_rider),
        "gc_rule_of_half_per_rider_hsr_vot_for_all": q(per_rider_generous),
        "gc_air_switcher_full": q(gc_air),
        "gc_car_switcher_full_personal_vot": q(gc_car),
        "share_car_switchers_with_positive_gc": float((gc_car > 0).mean()),
        "note": "A diagnostic, not a second valuation of the same people: average values of time applied to "
                "average trips, rule of a half, negative savings floored at zero. The two methods disagree; "
                "the logit surplus is kept and is the larger.",
    }


def brightline_check(n=N):
    """C5.2: run the S1 diversion model, unchanged, on Miami-Orlando and compare
    with Brightline's actual 2025 long-distance ridership (notes/g5_brightline.md).

    Inputs: air O&D 2025 162,441 (DOT, MIA+FLL to MCO+ORL); vehicle person trips
    12.9M (2020), 15.8M (2022) NHTS and 25.8M (Louis Berger AirSage 2016), taken
    as lognormal with 90% in [12, 26]M; rail 3.0-3.5 h; Orlando station at the
    airport, so access penalty U(0, 0.5) h; actual long-distance ticket fare
    $74.74 against the same $125 reference; no market growth (a 2025 snapshot);
    2025 is the second full year of service, ramp 0.75.
    """
    actual = 1.889125
    ov = {
        "route_miles": 235.0, "road_miles": 235.0,
        "rail_time_h": (lambda rng, n_: rng.uniform(3.0, 3.5, n_)),
        "access_penalty_h": (lambda rng, n_: rng.uniform(0.0, 0.5, n_)),
        "air_od_2025": 0.278490,   # 2022, before Brightline reached Orlando (Sept 2023)
        "car_trips_2025": (lambda rng, n_: np.exp(rng.normal(np.log(np.sqrt(12 * 26)),
                                                            (np.log(26) - np.log(12)) / (2 * 1.6448536), n_))),
        "market_growth": 0.0,
    }
    o = model.simulate(n, structure="S1", overrides=ov, fare=74.74)
    pred = o["riders_y10"] * 0.75
    d = o["_params"]
    # Importance weights: how well each car-share draw reproduces the actual,
    # with a lognormal discrepancy of sd 0.3 for everything the comparison cannot hold fixed.
    w = np.exp(-0.5 * ((np.log(pred) - np.log(actual)) / 0.3) ** 2)
    w = w / w.sum()
    s = d["car_div_share"]
    order = np.argsort(s)
    cdf = np.cumsum(w[order])
    post_q = [float(s[order][np.searchsorted(cdf, p)]) for p in (0.05, 0.5, 0.95)]
    pit = float((pred < actual).mean())
    res = {
        "actual_long_distance_2025_m": actual,
        "predicted_m": q(pred),
        "pit_actual_percentile": pit,
        "inside_90pct": bool(0.05 <= pit <= 0.95),
        "car_share_prior": q(s),
        "car_share_posterior_florida": post_q,
        "ess": float(1 / (w ** 2).sum()),
    }
    res["summary"] = (
        f"Run on Miami-Orlando with that corridor's own inputs (3.0-3.5 h, the actual $75 long-distance fare, "
        f"2022 air traffic from before the line reached Orlando, 2025 as the second year of ramp-up), the "
        f"diversion model predicts a median {res['predicted_m'][1]:.2f} million long-distance riders (90% interval "
        f"{res['predicted_m'][0]:.2f} to {res['predicted_m'][2]:.2f}). Brightline carried {actual:.2f} million in "
        f"2025, at the {pit * 100:.0f}th percentile, so the actual is inside the interval but the median "
        f"over-predicts by {res['predicted_m'][1] / actual * 100 - 100:.0f}%. This is a plausibility check, not "
        f"a test of the mechanism that matters: in the model the car share does not depend on rail travel time, "
        f"so a slower Florida train cannot test how drivers would respond to a faster Texas one, and the interval "
        f"is wide enough to accept a large miss. Weighting the car-diversion prior by how well each draw "
        f"reproduces Brightline gives {post_q[1]:.3f} (90% interval {post_q[0]:.3f} to {post_q[2]:.3f}) against "
        f"the prior's {res['car_share_prior'][1]:.3f}. The Dallas-Houston prior is left unchanged, so on the one "
        f"US case available the model errs toward more riders."
    )
    return res


def inputs():
    """Values the web page draws that are inputs, not outputs, so it reads them from here."""
    from .params import BY_NAME
    car = BY_NAME["car_trips_2025"].args
    from .model import LEK_FARE
    beta = BY_NAME["car_div_share"].args
    return {"car_div_mean": beta[0] / (beta[0] + beta[1]), "lek_fare_lo": LEK_FARE[0], "lek_fare_hi": LEK_FARE[1],
            "air_per_day_2025": AIR_PER_DAY, "air_fare_2025": AIR_FARE,
            "air_od_m_2025": AIR_PER_DAY * 365 / 1e6, "car_trips_m_q05": car[0], "car_trips_m_q95": car[1],
            "car_trips_m_median": float(np.sqrt(car[0] * car[1])),
            "car_per_day_lo": car[0] * 1e6 / 365, "car_per_day_hi": car[1] * 1e6 / 365}


def robustness(n=N):
    """G7 round 3: the checks an outside reviewer asked for. Each is a sensitivity,
    not a correction; the base case is unchanged."""
    out = {}
    # 1. The reference fare sets the dollar scale of user benefits (logit lambda).
    for f in (75.0, 125.0, 175.0):
        o = model.simulate(n, structure="S1", overrides={"ref_fare": f})
        out[f"S1_ref_fare_{int(f)}"] = {"riders_y10": q(o["riders_y10"]), "cs_per_rider": q(o["cs_per_rider_y10"]),
                                        "bcr": q(o["bcr"]), "P_V3": float(o["v3"].mean()),
                                        "P_V1": float(o["v1"].mean())}
    # 2. Capital: no overrun and only 75% of the all-in figure charged, together.
    for S in ("S1", "S2"):
        for lab, rate in (("7", 0.07), ("3_1", 0.031)):
            o = model.simulate(n, structure=S, overrun=False, social_capex_share=0.75, social_rate=rate)
            out[f"{S}_capital_low_rate_{lab}"] = {"bcr": q(o["bcr"]), "P_V3": float(o["v3"].mean())}
    # 3. The forecast shortfall: at face value, or closing half the gap by year 10.
    for lab, kw in (("q1", {"ref_ratio": 1.0}), ("catchup50", {"ref_catchup": 0.5})):
        for rl, rate in (("7", 0.07), ("3_1", 0.031)):
            o = model.simulate(n, structure="S2", social_rate=rate, **kw)
            out[f"S2_{lab}_rate_{rl}"] = {"bcr": q(o["bcr"]), "P_V3": float(o["v3"].mean()),
                                          "P_V1": float(o["v1"].mean()), "riders_y10": q(o["riders_y10"])}
    # 4. Operating cost level and cash in the early years.
    for S in ("S1", "S2"):
        base = model.simulate(n, structure=S)
        row = {"P_V1_base": float(base["v1"].mean()),
               "share_cash_negative_y1": float((base["cash_y1_m"] < 0).mean()),
               "share_cash_negative_y5": float((base["cash_y5_m"] < 0).mean()),
               "cash_y1_m": q(base["cash_y1_m"]), "cash_y5_m": q(base["cash_y5_m"]),
               "worst_cum_cash_b": q(base["worst_cum_cash_b"]),
               "share_v1_pass_with_y1_loss": float(((base["cash_y1_m"] < 0) & base["v1"]).sum()
                                                   / max(base["v1"].sum(), 1))}
        for m in (1.25, 1.5):
            o = model.simulate(n, structure=S, om_mult=m)
            row[f"P_V1_om_x{m:.2f}".replace(".", "_")] = float(o["v1"].mean())
            row[f"P_V3_om_x{m:.2f}".replace(".", "_")] = float(o["v3"].mean())
        out[f"{S}_operating"] = row
    # 5. Airline surplus lost to the train.
    for S in ("S1", "S2"):
        for m in (0.15, 1.0):
            o = model.simulate(n, structure=S, airline_margin=m)
            out[f"{S}_airline_margin_{int(m * 100)}"] = {"bcr": q(o["bcr"]), "pv_airline_b": q(o["pv_airline_b"]),
                                                          "P_V3": float(o["v3"].mean())}
    # 6. The frontier scales the markets. Reach the same riders by winning more of
    #    today's travelers instead, at the frontier's $20B and 2.5x point.
    for S in ("S1", "S2"):
        big = model.simulate(n, structure=S, capex_b=20.0, demand_mult=2.5)
        cap = model.simulate(n, structure=S, capex_b=20.0, capture_mult=2.5)
        out[f"{S}_frontier_20b_2_5x"] = {
            "bigger_markets": {"riders_y10": q(big["riders_y10"]), "bcr": q(big["bcr"]),
                               "P_V3": float(big["v3"].mean()), "cs_per_rider": q(big["cs_per_rider_y10"])},
            "more_capture": {"riders_y10": q(cap["riders_y10"]), "bcr": q(cap["bcr"]),
                             "P_V3": float(cap["v3"].mean()), "cs_per_rider": q(cap["cs_per_rider_y10"])},
        }
    # 7. Traveler heterogeneity: business riders less price sensitive, same riders
    #    and aggregate elasticity at the reference fare (tiers.py, one fare).
    for S in ("S1", "S2"):
        b = model.simulate(n, structure=S)
        t = model.simulate(n, structure=S, tiers={"F_std": b["fare_ref"]})
        out[f"{S}_heterogeneous"] = {"bcr": q(t["bcr"]), "P_V3": float(t["v3"].mean()),
                                     "cs_per_rider": q(t["cs_per_rider_y10"]),
                                     "bcr_base": q(b["bcr"]), "cs_per_rider_base": q(b["cs_per_rider_y10"])}
    return out
