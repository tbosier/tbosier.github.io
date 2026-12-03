"""Tiered fares: business, leisure and income-qualified riders, plus first class.

The base model has one fare and one cost coefficient lambda per draw. This
module splits each origin market (air, car) into traveler types with different
price sensitivity, and lets the operator charge

  F_std    the standard fare,
  F_low    an income-qualified fare for enrolled low-income riders,
  F_first  a first-class fare, an upsell inside the train.

Calibration keeps the base model intact. At the reference fare F0 every type
has the base model's rail share, and the rider-weighted mean of the type
multipliers kappa is 1, so riders and the aggregate own-fare elasticity at F0
are exactly the base model's. A test checks this.

Rail utility for type tau, with first class offered, is the log-sum over the
two cabins (a nested choice with nest parameter mu):

  V = alpha - lambda kappa F_std                                 (no first class)
  V = alpha + mu log(exp(-lambda kappa F_std / mu) + exp((beta - lambda kappa F_first) / mu))

beta is the value of the first-class cabin in fare units times lambda. It is
calibrated per draw so that, at Brightline's dollar premium, the first-class
share of riders equals Brightline's.

Draws here use their own random stream, so the base model's draws (and every
earlier result) are unchanged when tiers are switched on.
"""
from __future__ import annotations

import numpy as np

from . import air_curve
from .params import P

# Ranges are set from notes/g9_fares.md; see the source text on each.
TIER_PARAMS = [
    P("biz_share_air", "assumed", "uniform", (0.35, 0.65), "share of air travelers on business",
      "No Dallas-Houston air-only survey was found (NCTCOG 2015 airport surveys unavailable). Wide prior, "
      "above the all-mode share below."),
    P("biz_share_car", "estimated", "uniform", (0.18, 0.26), "share of car travelers on business",
      "L.E.K. (FEIS App. J): business is 23% of all North Texas-Houston trips in 2017 and 26% in 2050; car "
      "is most of that market."),
    P("elig_share_air", "assumed", "uniform", (0.02, 0.06), "share of air travelers income-eligible",
      "ACS 2024: 25.0% (DFW) and 31.5% (Houston) of people are below 200% of the poverty line; few fly."),
    P("elig_share_car", "assumed", "uniform", (0.08, 0.18), "share of car travelers income-eligible",
      "Same ACS shares times an assumed 0.3-0.6 rate of long-distance trips relative to other households."),
    P("takeup", "estimated", "uniform", (0.15, 0.41), "share of eligible riders who enroll",
      "ORCA LIFT about 15% (2019); NYC Fair Fares 41% (FY2026). Clipper START's 1.2% is below the range."),
    P("leak_share", "assumed", "uniform", (0.0, 0.03),
      "share of standard tickets bought at the discount without eligibility",
      "NYC MTA Inspector General found 0.10% misuse of one kind; LA LIFE had 13.6% duplicate enrollments, "
      "which are not all fraud. Analyst range."),
    P("admin_per_trip", "assumed", "uniform", (3.0, 30.0), "$ per discounted trip",
      "Administration $18 (NYC Fair Fares) to $87 (King County) per enrollee a year, over an assumed 3-6 "
      "intercity trips per enrollee."),
    P("leis_biz_elast_ratio", "estimated", "uniform", (1.8, 3.0), "leisure / business fare elasticity",
      "Wardman and Shires UK intercity 250 mi long run -1.50 / -0.81 = 1.85; Kroes et al. -1.5 / -0.5 = 3.0; "
      "Gillen et al. short-haul air medians -1.52 / -0.73 = 2.1."),
    P("low_leis_elast_ratio", "assumed", "uniform", (1.0, 1.5), "low-income / leisure fare elasticity",
      "No source found; analyst range."),
    P("first_share_ref", "estimated", "uniform", (0.15, 0.20), "first-class share of riders at the reference premium",
      "Brightline long-distance Premium: 17.1% of riders (Apr-Dec 2025), 19.3% (2024), while capacity-limited."),
    P("first_premium_ref", "estimated", "uniform", (48.0, 67.0), "$ first-class premium at which that share was seen",
      "Brightline long-distance, Apr-Dec 2025: Premium $121.38 against Smart $65.34 (difference $56); the "
      "monthly fare ratio ran 1.74-2.03, i.e. $48-67 over Smart. Brightline's 235-mile trip is the same "
      "length, so the dollar premium is carried over, not the ratio."),
    P("cabin_nest", "assumed", "uniform", (0.2, 0.5), "nest parameter of the two cabins",
      "No source. A plain logit (1.0) treats a second cabin on the same train as a new product and invents "
      "riders; values near 0 treat the cabins as one product at two prices. 1.0 is run as a sensitivity."),
    P("first_space", "observed", "fixed", (53.0 / 30.0,), "standard seats displaced per first-class seat",
      "Texas Central plan (L.E.K., FEIS App. J): 30 premium or 53 economy seats per car."),
    P("first_extra_cost", "assumed", "uniform", (5.0, 15.0), "$ extra service cost per first-class trip",
      "Meal and service; Brightline food and beverage revenue is $4.52 per rider across all classes."),
]
TIER_BY_NAME = {p.name: p for p in TIER_PARAMS}

# Texas Central's 376 seats per train already include two premium cars (30 seats
# each) among six economy cars (53 each). With a first-class fare the operator
# sizes the premium cabin to demand, so capacity is counted in standard-seat
# equivalents against an all-economy train of 8 x 53 = 424.
ALL_ECONOMY_SEATS = 8 * 53


def draw(n, seed, overrides=None):
    rng = np.random.default_rng(seed + 9)
    out = {p.name: p.sample(rng, n) for p in TIER_PARAMS}
    for k, v in (overrides or {}).items():
        if k not in TIER_BY_NAME:
            raise KeyError(k)
        out[k] = np.full(n, float(v))
    return out


def _rail_value(lk, F, beta, F_first, mu):
    """Log-sum utility of the train net of alpha. lk = lambda*kappa; mu is the
    nest parameter of the two cabins (1 = unrelated options, near 0 = the same
    product at two prices)."""
    if F_first is None:
        return -lk * F
    return mu * np.logaddexp(-lk * F / mu, (beta - lk * F_first) / mu)


def _first_prob(lk, F, beta, F_first, mu):
    if F_first is None:
        return np.zeros(np.broadcast(lk, F).shape)
    return air_curve.expit(((beta - lk * F_first) - (-lk * F)) / mu)


def _calibrate_beta(lks, weights, F0, premium, target, mu):
    """Find beta (per draw) so the weighted first-class share at F_first = F0 +
    premium, F_std = F0, equals target. Bisection; shares are monotone in beta.
    Only the fare difference enters the cabin choice, so F0 sets nothing here."""
    lo = np.full(np.broadcast(F0, lks[0]).shape, -200.0)
    hi = np.full(lo.shape, 200.0)
    dF = premium + 0.0 * F0
    for _ in range(100):
        mid = (lo + hi) / 2
        share = sum(w * air_curve.expit((mid - lk * dF) / mu) for lk, w in zip(lks, weights))
        too_high = share > target
        hi = np.where(too_high, mid, hi)
        lo = np.where(too_high, lo, mid)
    return (lo + hi) / 2


def demand(N, s0, F0, lam, tp, spec):
    """Segmented demand for diverted travelers.

    N, s0: dicts over origin {"air", "car"} of (n, T) arrays (market size, rail
    share at F0). F0, lam: (n, 1). tp: tier parameter draws. spec: dict with
    F_std, F_low (None = no income tier) and F_first (None = no first class).

    Returns per-origin diverted riders, riders by cabin and tier, fare revenue
    (gross and net of discount leakage) and the log-sum consumer surplus, all
    (n, T) and before the induced-trip multiple and the ramp.
    """
    col = lambda a: np.asarray(a, dtype=float)[:, None]  # noqa: E731

    def fare(x):  # scalar or per-draw fare -> (n, 1)
        if x is None:
            return None
        return np.broadcast_to(np.asarray(x, dtype=float).reshape(-1, 1), F0.shape)

    F_std, F_low, F_first = fare(spec["F_std"]), fare(spec.get("F_low")), fare(spec.get("F_first"))

    # Type shares by origin. Income-eligible riders split into enrolled and not.
    biz = {"air": col(tp["biz_share_air"]), "car": col(tp["biz_share_car"])}
    elig = {"air": col(tp["elig_share_air"]), "car": col(tp["elig_share_car"])}
    u = col(tp["takeup"]) if F_low is not None else 0.0
    types = {}
    for m in ("air", "car"):
        types[m] = {
            "biz": biz[m],
            "leis": 1.0 - biz[m] - elig[m],
            "low_enr": elig[m] * u,
            "low_not": elig[m] * (1 - u) if F_low is not None else elig[m],
        }
    # Unnormalized sensitivity multipliers, then scaled (per draw and per year) so the rider-weighted
    # mean (with the base model's (1 - s) weights) is exactly 1 at F0.
    k_raw = {"biz": 1.0 / col(tp["leis_biz_elast_ratio"]), "leis": 1.0,
             "low_enr": col(tp["low_leis_elast_ratio"]), "low_not": col(tp["low_leis_elast_ratio"])}
    num = sum((N[m] * s0[m] * (1 - s0[m])) for m in N)
    den = sum((N[m] * s0[m] * (1 - s0[m])) * types[m][tau] * k_raw[tau]
              for m in N for tau in types[m])
    c = num / den
    kappa = {tau: k_raw[tau] * c for tau in k_raw}

    # First-class value beta, calibrated on riders who pay the standard fare.
    beta = None
    mu = col(tp["cabin_nest"])
    if F_first is not None:
        lks, ws = [], []
        tot = sum((N[m] * s0[m]) for m in N)
        for tau in ("biz", "leis", "low_not"):
            w = sum((N[m] * s0[m]) * types[m][tau] for m in N)
            lks.append(lam * kappa[tau])
            ws.append(w / tot)
        wsum = sum(ws)
        ws = [w / wsum for w in ws]
        beta = _calibrate_beta(lks, ws, F0, col(tp["first_premium_ref"]), col(tp["first_share_ref"]), mu)

    out: dict = {k: 0.0 for k in ("R_air", "R_car", "R_std", "R_first", "R_low", "rev", "leak", "CS")}
    for m in ("air", "car"):
        for tau, share in types[m].items():
            lk = lam * kappa[tau]
            alpha = air_curve.logit(s0[m]) + lk * F0
            F = F_low if (tau == "low_enr" and F_low is not None) else F_std
            V = alpha + _rail_value(lk, F, beta, F_first, mu)
            s = air_curve.expit(V)
            R = N[m] * share * s
            pf = _first_prob(lk, F, beta, F_first, mu)
            R_first = R * pf
            R_rest = R - R_first
            out["R_" + m] = out["R_" + m] + R
            out["R_first"] = out["R_first"] + R_first
            if tau == "low_enr":
                out["R_low"] = out["R_low"] + R_rest
            else:
                out["R_std"] = out["R_std"] + R_rest
            out["rev"] = out["rev"] + R_rest * F + (R_first * F_first if F_first is not None else 0.0)
            out["CS"] = out["CS"] + N[m] * share * np.logaddexp(0.0, V) / lk
    if F_low is not None:
        # Riders who are not eligible but obtain the discount pay F_low on a
        # standard ticket. A transfer: lost revenue to the operator, a gain to them.
        leak = col(tp["leak_share"]) * out["R_std"] * np.clip(F_std - F_low, 0, None)
        out["leak"] = leak
    out["rev_net"] = out["rev"] - out["leak"]
    out["beta"] = beta
    out["kappa"] = kappa
    return out
