"""Monte Carlo model of Dallas-Houston high-speed rail.

Everything is vectorized over draws (axis 0) and calendar years (axis 1).
Year index t = 0 is 2025; a flow in year t is discounted by (1+r)^-t.

Demand structures
  S1  diversion model: air O&D x Bayesian air-rail share curve, car person trips
      x a diversion prior, plus induced trips.
  S2  reference class: the sponsor's (L.E.K.) forecast x the ratio of actual to
      forecast ridership seen on rail projects (Flyvbjerg, Holm & Buhl 2005).

Both feed the same fare-response model: a binary logit per origin segment with
one cost coefficient lambda, calibrated so that the aggregate own-fare
elasticity at the reference fare equals the sampled elasticity. Consumer
surplus is the logit log-sum, so the demand curve that sets revenue is the same
curve that sets user benefits.
"""
from __future__ import annotations

import numpy as np

from . import air_curve
from . import tiers as tiers_mod
from .params import AIR_FARE, DAYS, draw as draw_params

HORIZON = 80  # calendar years simulated (2026..2105); covers 6+10+50 ops years
RAMP = np.array([0.50, 0.75, 0.90])  # years 1-3 of operation, then 1.0

LEK = {2029: 6.5, 2050: 13.6}  # M riders, FEIS App J
# Actual/forecast ridership for rail, Flyvbjerg, Holm & Buhl (2005), all 27 projects:
# mean inaccuracy -39.5% (sd 52.4). Excluding two outliers (25 projects): -51.4% (sd 28.1).
# Lognormal with the full-sample mean and sd; the 25-project version is a sensitivity.
FLYV_FULL = (0.605, 0.524)
FLYV_25 = (0.486, 0.281)


def _lognormal_mean_sd(rng, mean, sd, n):
    s2 = np.log(1 + (sd / mean) ** 2)
    return np.exp(rng.normal(np.log(mean) - s2 / 2, np.sqrt(s2), n))


def _lognormal_mean_sd_z(mean, sd, z):
    """The same lognormal at given standard-normal variates z (parity tests)."""
    s2 = np.log(1 + (sd / mean) ** 2)
    return np.exp(np.log(mean) - s2 / 2 + np.sqrt(s2) * np.asarray(z, dtype=float))


def lek_path(years, growth_after=None):
    """The sponsor's path: 6.5M in 2029 to 13.6M in 2050, geometric between. The
    forecast stops in 2050; after that the path grows at `growth_after` (the
    travel market's growth), not at the forecast's own 3.6%."""
    g = (LEK[2050] / LEK[2029]) ** (1 / 21) - 1
    y = np.asarray(years, dtype=float)
    base = LEK[2029] * (1 + g) ** (np.minimum(y, 2050) - 2029)
    if growth_after is None:
        return LEK[2029] * (1 + g) ** (y - 2029)
    return base * (1 + growth_after) ** np.maximum(y - 2050, 0)


# The sponsor's consultant assumed an average Dallas-Houston fare of $130-180
# (FEIS App. J, section 5.2: "with the average fare for Dallas-Houston being
# $130 to $180. These fares were assumed by L.E.K."). Price year not stated.
LEK_FARE = (130.0, 180.0)
CPI_2017_TO_2024 = 313.689 / 245.120


def _softplus(x):
    return np.logaddexp(0.0, x)


def simulate(n=20000, seed=20261202, structure="S1", fare=None, overrides=None,
             overrun=True, social_rate=None, capex_b=None, demand_mult=1.0,
             ops_years_soc=None, air_post=None, ref_ratio=None, ref_class=FLYV_FULL,
             lek_fare_scale=1.0, social_capex_share=1.0, tiers=None, tier_overrides=None,
             extras=None, om_mult=1.0, ref_catchup=0.0, capture_mult=1.0, airline_margin=0.0,
             draws=None):
    """Run the model. Returns a dict of per-draw arrays (length n).

    draws: None (the default) samples every internal random quantity. For the
    browser-engine parity tests it can be a dict injecting some of them, each a
    length-n array: "air_t" the Student-t variate of the S1 air-share predictive,
    "lek_u" the uniform(0, 1) variate behind the S2 sponsor fare, "q_z" the
    standard-normal variate behind the S2 reference-class ratio.

    tiers: None for one fare (the base model), or a dict with F_std, F_low and
    F_first (see tiers.py); `fare` is then ignored. extras: None, or a dict of
    other annual revenue, {"per_rider": (n,) $ per rider, "fixed_m": (n,) $M a
    year}, counted from opening in both tests.

    Robustness levers (all off by default):
      om_mult         scales every recurring operating cost.
      ref_catchup     S2 only: share of the forecast shortfall (1 - q) that closes,
                      linearly, by the tenth year of operation.
      capture_mult    scales the rail shares at the reference fare (riders won from
                      today's markets) instead of the size of the markets.
      airline_margin  share of the airline revenue lost to the train that was
                      surplus to airlines (fare minus avoidable cost); subtracted
                      from social benefits. 1.0 is the zero-avoidable-cost bound.
    """
    d = draw_params(n, seed, overrides)
    rng = d["_rng"]
    inj = draws or {}
    if air_post is None:
        air_post = air_curve.fit(*_air_data())

    t = np.arange(1, HORIZON + 1)[None, :]          # 1..HORIZON
    years = 2025 + t

    # ------------------------------------------------------------ timeline
    ts = np.round(d["start_lag"]).astype(int)[:, None]
    D = np.round(d["build_years"]).astype(int)[:, None]
    to = ts + D                                     # last construction year
    k = t - to                                      # operating year (1 = opening)
    building = (t > ts) & (t <= to)
    ramp = np.where(k <= 0, 0.0, np.where(k <= 3, RAMP[np.clip(k - 1, 0, 2)], 1.0))

    # ---------------------------------------------------------------- markets
    g = d["market_growth"][:, None]
    grow = (1 + g) ** t
    N_air = d["air_od_2025"][:, None] * 1e6 * grow * demand_mult
    N_car = d["car_trips_2025"][:, None] * 1e6 * grow * demand_mult

    F0 = d["ref_fare"][:, None]
    if structure == "S2":
        # The forecast was made at the sponsor's fare, so S2 is calibrated there.
        if "lek_u" in inj:
            F0 = (LEK_FARE[0] + (LEK_FARE[1] - LEK_FARE[0]) * np.asarray(inj["lek_u"], dtype=float))[:, None] * lek_fare_scale
        else:
            F0 = rng.uniform(*LEK_FARE, n)[:, None] * lek_fare_scale
    F = F0 if fare is None else np.broadcast_to(np.asarray(fare, dtype=float), (n,))[:, None]
    rho = d["induced_share"][:, None]

    if structure == "S1":
        T_eff = d["rail_time_h"] + d["access_penalty_h"]
        if "air_t" in inj:
            _, loc_t, sc_t = air_post.predictive(T_eff)
            share0 = air_curve.expit(loc_t + sc_t * np.asarray(inj["air_t"], dtype=float))
        else:
            share0 = air_post.sample_share(T_eff, rng)
        s_air0 = share0[:, None] * np.ones_like(N_air)
        s_car0 = d["car_div_share"][:, None] * np.ones_like(N_car)
    elif structure == "S2":
        if "q_z" in inj:
            q = _lognormal_mean_sd_z(ref_class[0], ref_class[1], inj["q_z"])[:, None]
        else:
            q = _lognormal_mean_sd(rng, ref_class[0], ref_class[1], n)[:, None]
        if ref_ratio is not None:  # e.g. 1.0 = take the sponsor forecast at face value
            q = np.full((n, 1), float(ref_ratio))
        if ref_catchup:
            q = q + (1 - q) * ref_catchup * np.clip(k / 10.0, 0.0, 1.0)
        R = lek_path(years, growth_after=g) * 1e6 * q * demand_mult
        d["_ref_ratio"] = q[:, 0] if q.shape[1] == 1 else q[np.arange(n), np.clip(to[:, 0] + 9, 0, HORIZON - 1)]
        # L.E.K. 2029 sources: 73% auto, 14% air, 13% induced or growth (App J Table 10)
        # The 2025 air market is smaller than L.E.K. assumed (1,800/day vs 2,445 in
        # 2019), so 14% of their riders can exceed every air traveler. Cap air
        # diversion at 97% and move the excess to car, keeping their total.
        R_a = np.minimum(0.14 * R, 0.97 * N_air)
        s_air0 = np.clip(R_a / N_air, 1e-4, 0.97)
        s_car0 = np.clip((0.87 * R - R_a) / N_car, 1e-4, 0.97)
        rho = np.full_like(rho, 0.13)
    else:
        raise ValueError(structure)

    if capture_mult != 1.0:
        # Win more (or fewer) of today's travelers at F0. Air first, capped at 97%;
        # the rest of the scaled total comes from car.
        tot = capture_mult * (N_air * s_air0 + N_car * s_car0)
        s_air0 = np.minimum(0.97, capture_mult * s_air0) * np.ones_like(N_air)
        s_car0 = np.clip((tot - N_air * s_air0) / N_car, 1e-4, 0.97)

    # ---- one cost coefficient; aggregate elasticity at F0 = sampled elasticity
    R_air0, R_car0 = N_air * s_air0, N_car * s_car0
    w = (R_air0 * (1 - s_air0) + R_car0 * (1 - s_car0)) / (R_air0 + R_car0)
    lam = -d["fare_elasticity"][:, None] / (F0 * w)
    a_air = air_curve.logit(s_air0) + lam * F0
    a_car = air_curve.logit(s_car0) + lam * F0

    seg = None
    if tiers is None:
        s_air = air_curve.expit(a_air - lam * F)
        s_car = air_curve.expit(a_car - lam * F)
        R_air, R_car = N_air * s_air, N_car * s_car
        CS_div = (N_air * _softplus(a_air - lam * F) + N_car * _softplus(a_car - lam * F)) / lam
    else:
        tp = tiers_mod.draw(n, seed, tier_overrides)
        seg = tiers_mod.demand({"air": N_air, "car": N_car},
                               {"air": s_air0 * np.ones_like(N_air), "car": s_car0 * np.ones_like(N_car)},
                               F0, lam, tp, tiers)
        R_air, R_car = seg["R_air"], seg["R_car"]
        s_air, s_car = R_air / N_air, R_car / N_car
        CS_div = seg["CS"]
        F = np.broadcast_to(np.asarray(tiers["F_std"], dtype=float), (n,))[:, None]
    R_div = R_air + R_car
    R_ind = R_div * rho / (1 - rho)
    R_mature = R_div + R_ind
    R = R_mature * ramp
    # Induced riders are a fixed multiple of diverted riders at every fare, so the
    # surplus consistent with that demand curve scales by the same multiple
    # (dCS/dF = -R holds for total riders).
    CS = CS_div / (1 - rho) * ramp

    # ------------------------------------------------------------- service
    L = d["route_miles"][:, None]
    seats = d["seats_per_train"][:, None]
    # Tier quantities scale like riders: the induced multiple, then the ramp.
    lift = ramp / (1 - rho)
    R_first = seg["R_first"] * lift if seg is not None else np.zeros_like(R)
    R_low = seg["R_low"] * lift if seg is not None else np.zeros_like(R)
    seat_eq = R + (R_first * (tp["first_space"][:, None] - 1) if seg is not None else 0.0)
    cap = seats
    if seg is not None and tiers.get("F_first") is not None:
        cap = seats * tiers_mod.ALL_ECONOMY_SEATS / 376.0
    trains = np.maximum(d["min_trains_day_dir"][:, None], seat_eq / DAYS / 2 / (cap * d["max_load_factor"][:, None]))
    trains = np.where(k >= 1, trains, 0.0)
    train_miles = 2 * trains * DAYS * L
    om = om_mult * np.where(
        k >= 1,
        d["om_infra_per_mile_m"][:, None] * 1e6 * L
        + d["om_train_mile"][:, None] * train_miles
        + d["om_per_pax"][:, None] * R
        + ((tp["first_extra_cost"][:, None] * R_first + tp["admin_per_trip"][:, None] * R_low)
           if seg is not None else 0.0),
        0.0,
    )
    # Rolling stock as purchases, when they happen. The first 15 trainsets are in
    # the construction cost. More are bought when the timetable needs them, and
    # every trainset is replaced at the end of its life.
    fleet = np.where(k >= 1, 15 * np.maximum(1.0, trains / 36), 0.0)
    held = np.maximum.accumulate(fleet, axis=1)
    bought = np.diff(held, axis=1, prepend=0.0)
    bought = np.where(k == 1, bought - 15.0, bought)          # opening fleet is in K
    life = int(d["trainset_life"][0])
    # Every purchase is replaced at the end of its life, and so is every replacement.
    first = bought + np.where(k == 1, 15.0, 0.0)
    replace = np.zeros_like(bought)
    for j in range(life, bought.shape[1]):
        replace[:, j] = first[:, j - life] + replace[:, j - life]
    rs_capex = (bought + replace) * d["trainset_cost_m"][:, None] * 1e6
    if seg is None:
        fare_rev = R * F                       # what riders pay
        fare_gross = fare_rev                  # the same, before any discount leakage
    else:
        fare_rev = seg["rev_net"] * lift
        fare_gross = seg["rev"] * lift
    revenue = fare_rev * (1 + d["ancillary_share"][:, None])
    extra_rev = np.zeros_like(R)
    if extras is not None:
        extra_rev = np.where(k >= 1, extras["per_rider"][:, None] * R + extras["fixed_m"][:, None] * 1e6, 0.0)
        revenue = revenue + extra_rev

    # --------------------------------------------------------------- capital
    K = (d["capex_estimate_b"] * 1e9) if capex_b is None else np.full(n, capex_b * 1e9)
    if overrun and capex_b is None:
        K = K * (1 + d["capex_overrun"])
    capex = np.where(building, (K[:, None] / D), 0.0)

    # ------------------------------------------------------------- financial
    wacc = d["wacc_real"][:, None]
    dfin = (1 + wacc) ** (-t)
    fin_window = (k >= 1) & (k <= d["ops_years_fin"][:, None])
    pv_nocf = ((revenue - om - rs_capex) * dfin * fin_window).sum(1)
    pv_rev_fin = (revenue * dfin * fin_window).sum(1)
    pv_om_fin = ((om + rs_capex) * dfin * fin_window).sum(1)
    pv_capex_fin = (capex * dfin).sum(1)
    pv_vc = d["value_capture_pv_b"] * 1e9 * ((1 + d["wacc_real"]) ** (-to[:, 0].astype(float)))
    npv_fin = pv_nocf + pv_vc - pv_capex_fin

    # ---------------------------------------------------------------- social
    r = d["social_rate"][:, None] if social_rate is None else np.full((n, 1), social_rate)
    H = d["ops_years_soc"][:, None] if ops_years_soc is None else np.full((n, 1), float(ops_years_soc))
    dsoc = (1 + r) ** (-t)
    soc_window = (k >= 1) & (k <= H)
    veh_miles_avoided = R_car * ramp * d["road_miles"][:, None] / d["car_occupancy"][:, None]
    crash = veh_miles_avoided * d["crash_cost_per_vmt"][:, None]
    wider = CS * d["wider_benefit_share"][:, None]
    pv_cs = (CS * dsoc * soc_window).sum(1)
    # Leakage is a transfer from the operator to the rider who games the discount,
    # so the social test counts the gross fare. Ancillary and other revenue (card
    # deals, naming rights, leases) stay out of the social test, as in the base
    # model: they are mostly payments that would be made somewhere else anyway.
    pv_fare = (fare_gross * dsoc * soc_window).sum(1)
    pv_crash = (crash * dsoc * soc_window).sum(1)
    pv_wider = (wider * dsoc * soc_window).sum(1)
    pv_om_soc = ((om + rs_capex) * dsoc * soc_window).sum(1)
    # social_capex_share < 1 removes financing and transfers that an all-in figure
    # may carry (sensitivity only).
    pv_capex_soc = (capex * dsoc).sum(1) * social_capex_share
    # FEIS: civil and fixed facilities are 14.3 of 16.8 ($B 2019) of CONSTRUCTION;
    # construction is only part of an all-in figure (land, soft costs, contingency).
    civil = 0.85 * d["construction_share"] * K
    resid_frac = np.clip(1 - H[:, 0] / d["civil_life"], 0, 1)
    t_end = (to[:, 0] + H[:, 0]).astype(float)
    pv_resid = civil * resid_frac * (1 + r[:, 0]) ** (-t_end)
    # Airlines lose the fares of diverted flyers; the part that was surplus to them
    # (not avoidable cost) is a social loss the base case leaves out.
    airline_loss = airline_margin * R_air * ramp * AIR_FARE
    pv_airline = (airline_loss * dsoc * soc_window).sum(1)
    benefits = pv_cs + pv_fare + pv_crash + pv_wider + pv_resid - pv_airline
    costs = pv_capex_soc + pv_om_soc
    # USDOT convention (Dec 2025 guidance): operating and maintenance costs are
    # netted from benefits in the numerator; capital is the denominator.
    bcr = (benefits - pv_om_soc) / pv_capex_soc
    npv_soc = benefits - costs

    # ------------------------------------------------------------ year-10 snapshot
    idx = np.clip(to[:, 0] + 10 - 1, 0, HORIZON - 1)
    row = np.arange(n)
    snap = lambda a: a[row, idx]  # noqa: E731

    # ------------------------------------------------------ operating cash, undiscounted
    cash = np.where(k >= 1, revenue - om - rs_capex, 0.0)
    cash_y1 = cash[row, np.clip(to[:, 0], 0, HORIZON - 1)]
    cash_y5 = cash[row, np.clip(to[:, 0] + 4, 0, HORIZON - 1)]
    cum = np.cumsum(cash, axis=1)
    worst_cum = np.minimum(cum.min(1), 0.0)          # working capital the operator must fund
    years_neg_first10 = ((cash < 0) & (k >= 1) & (k <= 10)).sum(1)

    # ----------------------------------------------------------------- energy
    seat_km = train_miles * 1.609344 * seats
    gwh = seat_km * d["kwh_per_seat_km"][:, None] / 1e6
    gen_rev = gwh * 1e3 * d["power_price_mwh"][:, None]
    gasoline_gal = veh_miles_avoided / d["car_mpg"][:, None]
    jet_gal = R_air * ramp * d["jet_gal_per_pax"][:, None]

    return dict(
        riders_y10=snap(R) / 1e6,
        riders_first_y10=snap(R_first) / 1e6,
        riders_low_y10=snap(R_low) / 1e6,
        fare_rev_y10_b=snap(fare_rev) / 1e9,
        extra_rev_y10_m=snap(extra_rev) / 1e6,
        avg_fare_y10=snap(fare_rev) / snap(R),
        fare_ref=F0[:, 0].copy(),
        cs_y10=snap(CS),
        fare_rev_y10=snap(fare_rev),
        riders_air_y10=snap(R_air * ramp) / 1e6,
        riders_car_y10=snap(R_car * ramp) / 1e6,
        riders_ind_y10=snap(R_ind * ramp) / 1e6,
        s_air=snap(s_air), s_car=snap(s_car),
        revenue_y10=snap(revenue) / 1e9,
        om_y10=snap(om) / 1e9,
        om_per_route_mile_y10_m=snap(om) / d["route_miles"] / 1e6,
        op_ratio_y10=snap(revenue) / snap(om),
        cs_per_rider_y10=snap(CS) / snap(R),
        capex_b=K / 1e9,
        opening_year=2025 + to[:, 0] + 1,   # first year of service
        pv_nocf_b=pv_nocf / 1e9,
        pv_rev_fin_b=pv_rev_fin / 1e9,
        pv_om_fin_b=pv_om_fin / 1e9,
        pv_rs_fin_b=(rs_capex * dfin * fin_window).sum(1) / 1e9,
        pv_rs_soc_b=(rs_capex * dsoc * soc_window).sum(1) / 1e9,
        pv_capex_fin_b=pv_capex_fin / 1e9,
        pv_vc_b=pv_vc / 1e9,
        npv_fin_b=npv_fin / 1e9,
        grant_needed_share=np.clip(-npv_fin / pv_capex_fin, 0, None),
        pv_cs_b=pv_cs / 1e9, pv_fare_b=pv_fare / 1e9, pv_crash_b=pv_crash / 1e9,
        pv_wider_b=pv_wider / 1e9, pv_resid_b=pv_resid / 1e9,
        pv_om_soc_b=pv_om_soc / 1e9, pv_capex_soc_b=pv_capex_soc / 1e9,
        bcr=bcr, npv_soc_b=npv_soc / 1e9, pv_airline_b=pv_airline / 1e9,
        pv_netcash_soc_b=((revenue - om - rs_capex) * dsoc * soc_window).sum(1) / 1e9,
        pv_vc_soc_b=d["value_capture_pv_b"] * (1 + r[:, 0]) ** (-to[:, 0].astype(float)),
        cash_y1_m=cash_y1 / 1e6, cash_y5_m=cash_y5 / 1e6, worst_cum_cash_b=worst_cum / 1e9,
        years_neg_first10=years_neg_first10,
        v1=pv_nocf > 0, v2=npv_fin > 0, v3=bcr > 1,
        gwh_y10=snap(gwh), gen_rev_y10_m=snap(gen_rev) / 1e6,
        gasoline_mgal_y10=snap(gasoline_gal) / 1e6, jet_mgal_y10=snap(jet_gal) / 1e6,
        vmt_avoided_y10_m=snap(veh_miles_avoided) / 1e6,
        train_miles_y10_m=snap(train_miles) / 1e6,
        co2_kt_y10_net=(snap(gasoline_gal) * d["gasoline_kg_co2_gal"] + snap(jet_gal) * d["jet_kg_co2_gal"]
                        - snap(gwh) * 1e3 * d["grid_kg_co2_mwh"]) / 1e6,
        co2_kt_y10_rail=snap(gwh) * 1e3 * d["grid_kg_co2_mwh"] / 1e6,
        # Present-value-weighted totals at the social rate over the social window
        # (the same weights as the benefit terms), for the energy-industry ledger.
        pv_riders_soc_m=(R * dsoc * soc_window).sum(1) / 1e6,
        pv_riders_air_soc_m=((R_air * ramp) * dsoc * soc_window).sum(1) / 1e6,
        pv_riders_car_soc_m=((R_car * ramp) * dsoc * soc_window).sum(1) / 1e6,
        pv_riders_ind_soc_m=((R_ind * ramp) * dsoc * soc_window).sum(1) / 1e6,
        pv_vmt_avoided_soc_m=(veh_miles_avoided * dsoc * soc_window).sum(1) / 1e6,
        pv_gasoline_mgal_soc=(gasoline_gal * dsoc * soc_window).sum(1) / 1e6,
        pv_jet_mgal_soc=(jet_gal * dsoc * soc_window).sum(1) / 1e6,
        pv_gwh_soc=(gwh * dsoc * soc_window).sum(1),
        _params=d,
    )


_AIR = None


def _air_data():
    global _AIR
    if _AIR is None:
        from pathlib import Path
        p = Path(__file__).resolve().parents[2] / "data" / "processed" / "air_rail_share.csv"
        df = air_curve.load(p)
        _AIR = (df.rail_time_h.values, df.rail_share_air_rail.values)
    return _AIR
