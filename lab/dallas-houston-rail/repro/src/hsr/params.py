"""Every model input, with its class, distribution and source.

Classes:
  observed  - measured in an official dataset we downloaded (data/raw, provenance JSON)
  estimated - derived from observed data or published estimates, with uncertainty
  assumed   - a judgment prior; the source says what it is anchored on
  policy    - a choice the analyst or a decision-maker makes (discount rate, fare)

All money is real 2024 US dollars unless the name says otherwise. Time zero is
2025; flows are end-of-year.

Rule applied throughout: where a choice is genuinely uncertain, the base case
takes the side more favorable to the railway. A negative finding then cannot
be blamed on pessimistic assumptions.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np
from scipy import stats


@dataclass(frozen=True)
class P:
    name: str
    cls: str
    dist: str
    args: tuple
    unit: str
    source: str
    note: str = ""

    def sample(self, rng, n):
        d, a = self.dist, self.args
        if d == "fixed":
            return np.full(n, float(a[0]))
        if d == "uniform":
            return rng.uniform(a[0], a[1], n)
        if d == "normal":
            return rng.normal(a[0], a[1], n)
        if d == "truncnormal":  # mean, sd, lo, hi
            lo, hi = (a[2] - a[0]) / a[1], (a[3] - a[0]) / a[1]
            return stats.truncnorm.rvs(lo, hi, loc=a[0], scale=a[1], size=n, random_state=rng)
        if d == "lognormal_q":  # 5th and 95th percentiles
            lo, hi = np.log(a[0]), np.log(a[1])
            mu, sd = (lo + hi) / 2, (hi - lo) / (2 * 1.6448536)
            return np.exp(rng.normal(mu, sd, n))
        if d == "beta":
            return rng.beta(a[0], a[1], n)
        if d == "triangular":  # lo, mode, hi
            return rng.triangular(a[0], a[1], a[2], n)
        raise ValueError(d)

    def summary(self):
        d, a = self.dist, self.args
        if d == "fixed":
            return f"{a[0]:g}"
        if d == "uniform":
            return f"U({a[0]:g}, {a[1]:g})"
        if d == "normal":
            return f"N({a[0]:g}, {a[1]:g})"
        if d == "truncnormal":
            return f"N({a[0]:g}, {a[1]:g}) on [{a[2]:g}, {a[3]:g}]"
        if d == "lognormal_q":
            return f"lognormal, 90% in [{a[0]:g}, {a[1]:g}]"
        if d == "beta":
            m = a[0] / (a[0] + a[1])
            return f"Beta({a[0]:g}, {a[1]:g}), mean {m:.3f}"
        if d == "triangular":
            return f"Tri({a[0]:g}, {a[1]:g}, {a[2]:g})"
        return str(a)


DAYS = 365.0


def _air_2025():
    """Dallas/Fort Worth-Houston 2025 O&D passengers/day and average fare, read from
    the processed DOT Consumer Airfare Report so a data refresh flows through."""
    import csv
    from pathlib import Path
    p = Path(__file__).resolve().parents[2] / "data" / "processed" / "air_car_citypair_annual.csv"
    with open(p, newline="") as fh:
        for r in csv.DictReader(fh):
            if r["pair"] == "DFW-HOU" and r["year"] == "2025":
                return float(r["passengers_per_day_both_dirs"]), float(r["avg_fare_usd_nominal_pax_weighted"])
    raise LookupError("DFW-HOU 2025 not in air_car_citypair_annual.csv")


AIR_PER_DAY, AIR_FARE = _air_2025()

PARAMS: list[P] = [
    # ---------------------------------------------------------------- market
    P("air_od_2025", "observed", "normal", (AIR_PER_DAY * DAYS / 1e6, 0.03 * AIR_PER_DAY * DAYS / 1e6), "M one-way trips/yr",
      "DOT Consumer Airfare Report Table 6 (data.transportation.gov yj5y-b2ir), Dallas/Fort Worth-Houston 2025, "
      "1,800.1 O&D passengers/day both directions; data/processed/air_car_citypair_annual.csv",
      "3% sd covers the 2025 Q3 change from a 10% to a 40% ticket sample. 2019 was 2,445/day; using 2025 is the "
      "smaller, current market."),
    P("air_fare", "observed", "fixed", (AIR_FARE,), "$ each way (nominal 2025)",
      "DOT Consumer Airfare Report, Dallas/Fort Worth-Houston 2025 average fare",
      "Nominal 2025 dollars used as 2024 dollars; the deflator is about 1.03 and does not move any result."),
    P("car_trips_2025", "estimated", "lognormal_q", (9.0, 16.5), "M one-way person trips/yr",
      "Two independent anchors: FHWA NextGen NHTS OD 2022, DFW-HOU vehicle person trips 9.76M/yr "
      "(data/processed/nhts_od_citypair_annual.csv); L.E.K. for Texas Central, 2017 auto market 15.0M (FEIS App J Table 8).",
      "Not observable directly. I-45 rural AADT (median 42,872 veh/day in 2025, ~31% trucks) bounds it from above "
      "at roughly 17-23M person crossings/yr, so neither anchor is implausible."),
    P("market_growth", "assumed", "normal", (0.015, 0.005), "per year, real",
      "Below L.E.K.'s 2.2-2.5% (FEIS App J); Texas metro population growth ~1.5-2%/yr (Census PEP).",
      "Applies to air and car markets alike."),
    # ------------------------------------------------------------ timeline
    P("start_lag", "assumed", "uniform", (3, 6), "years from 2025 to construction start",
      "As of Sept 2026 there is no financing, no federal money and ~25% of parcels acquired (notes/g0_literature.md).",
      "Rounded to whole years in the model."),
    P("build_years", "estimated", "uniform", (6, 10), "years",
      "Texas Central planned ~6; built HSR lines took 7 (Beijing-Shanghai) to 16-17 (Spain, Taiwan) to plan and build "
      "(CHSRA table via notes/g1_costs.md).",
      "Construction only; the optimiztic end of the reference class."),
    # -------------------------------------------------------------- service
    P("route_miles", "observed", "fixed", (240.0,), "miles",
      "FRA Final EIS (2020): approximately 240 miles; ENR and others use 236."),
    P("rail_time_h", "estimated", "fixed", (1.40,), "hours, terminal to terminal",
      "FRA Final EIS: 80 min run time, 84 with schedule margin; ~1.4 h."),
    P("access_penalty_h", "assumed", "uniform", (0.0, 0.75), "hours",
      "Houston station at Northwest Mall (US 290 / I-610), not downtown (FEIS). The international air-rail pairs "
      "mostly have central stations, so the effective rail time is raised by up to 45 minutes.",
      "Zero is the railway-favorable end."),
    P("car_div_share", "assumed", "beta", (3.0, 17.0), "share of car trips diverted at the reference fare",
      "Anchors: Madrid-Seville ~20% of the car market (25% of AVE riders from car, World Bank 2010); L.E.K. 2029 "
      "implies ~22% (73% of 6.5M from auto); Reason (2019) claims 18% is the highest observed anywhere. Texas "
      "destinations are car dependent. Mean 0.15, 90% interval about 0.05-0.29.",
      "The single most influential demand assumption; see the Brightline check in G5."),
    P("induced_share", "estimated", "uniform", (0.08, 0.30), "share of HSR riders who are new trips",
      "Observed 8-35% of riders (Taiwan 8%, Madrid-Seville 15-30%, Eurostar 25-30%); L.E.K. used 12.5%, average of "
      "its 5 comparables 18% (FEIS App J)."),
    P("ref_fare", "policy", "fixed", (125.0,), "$ each way",
      "Analyst choice between the per-person cost of driving (~$40-90) and the average air fare ($212). Revenue-"
      "maximizing fares are solved for separately in G6."),
    P("fare_elasticity", "estimated", "truncnormal", (-0.9, 0.42, -2.0, -0.2), "own-price elasticity of HSR demand",
      "Wardman & Shires 2003, GB inter-urban rail: mean -0.9, SD 0.42 over 456 estimates."),
    P("ramp", "assumed", "fixed", (0.5,), "first-year share of mature demand",
      "Texas Central assumed 50/75/90/100% (FEIS App J); CHSRA 40/55/70/85/100%. The model uses 50/75/90/100%."),
    P("seats_per_train", "observed", "fixed", (376.0,), "seats", "L.E.K., FEIS App J: 376 seats/train, 8 cars."),
    P("max_load_factor", "assumed", "fixed", (0.70,), "average load factor that triggers added trains", "Analyst choice."),
    P("min_trains_day_dir", "assumed", "uniform", (24, 36), "trains per day per direction",
      "FEIS initial service: every 30 min, 5:30-23:30 = 36 per direction. A leaner 24 is allowed."),
    P("ancillary_share", "assumed", "uniform", (0.03, 0.08), "share of fare revenue", "Analyst choice (food, parking, advertising)."),
    # ---------------------------------------------------------------- capex
    P("capex_estimate_b", "estimated", "uniform", (28.0, 42.0), "$B, all-in, scope and price basis mixed",
      "Anchors do not share a scope: ENR $33.4B (2024-03-12, basis not stated); ROD $30B (2020, includes financing, "
      "contingency and escalation); USDOT 'over $40 billion' (2025-04-14, basis unstated). The FEIS $16.8B "
      "construction estimate (2019 $, excl. land and financing) is $28.3B in 2024 $ on the FHWA NHCCI "
      "(x1.6818), which sets the lower bound. No conversion reconciles the others, so the range is a judgment, "
      "and the overrun applied to it may partly repeat contingency already inside it."),
    P("capex_overrun", "estimated", "truncnormal", (0.447, 0.384, -0.2, 2.5), "fractional overrun after decision to build",
      "Flyvbjerg, Holm & Buhl 2002: rail, N=58, mean 44.7%, SD 38.4, constant prices. After truncation to "
      "[-20%, 250%] the sampled mean is about 48.6% and the SD about 34.8 points."),
    P("construction_share", "assumed", "uniform", (0.6, 0.9), "share of all-in capital that is construction",
      "Used only for residual value: FEIS gives civil works as 14.3 of 16.8 construction; the rest of an all-in "
      "figure (land, soft costs, contingency, financing) gets no residual value."),
    P("civil_life", "assumed", "fixed", (75.0,), "years", "Viaduct and earthworks design life; used for residual value only."),
    # ------------------------------------------------------------------ O&M
    P("om_infra_per_mile_m", "estimated", "uniform", (0.15, 0.50), "$M per route-mile per year",
      "Track, structures, signals, power supply and stations. Europe EUR 13-72k per km (route or track, "
      "ambiguous); China CNY 2.3M per route-km (World Bank 2019); ranges chosen with om_train_mile so that total "
      "O&M per route-mile brackets the comparators: CHSRA Merced-Bakersfield ~$0.9-1.0M per route-mile (2033 "
      "dollars, light service) and Brightline Florida's reported ~$211M in nine months of 2025 over ~235 miles "
      "(scope includes items beyond train operations), up to about twice that for denser service."),
    P("om_train_mile", "estimated", "uniform", (25.0, 65.0), "$ per train-mile",
      "Crew, traction energy, rolling-stock maintenance. Europe rolling-stock maintenance ~EUR 2 per train-km; "
      "China train operating cost CNY 0.23 per passenger-km at 75% load (World Bank 2019); Acela $0.436 per "
      "seat-mile excl. depreciation (Eno, secondary) is an upper reference that includes more than train costs."),
    P("om_per_pax", "assumed", "uniform", (4.0, 12.0), "$ per passenger", "Sales, customer service, insurance. Analyst choice."),
    P("trainset_cost_m", "estimated", "uniform", (70.0, 80.0), "$M per trainset",
      "CHSRA ~$77.5M; Avelia Liberty ~$71M incl. support (notes/g1_costs.md)."),
    P("trainset_life", "assumed", "fixed", (30.0,), "years", "Each trainset is replaced 30 years after purchase."),
    # ----------------------------------------------------- financing (real)
    P("wacc_real", "estimated", "uniform", (0.04, 0.08), "real weighted cost of capital",
      "30-year TIPS real yield 3.18% (FRED DFII30, 2026-11-30) is the floor. Brightline 2024 senior bonds yielded "
      "4.2-5.2% nominal (insured 4.45-4.65%), unrated up to ~12%, 2025 remarketing ~10-15%; equity for greenfield "
      "rail costs more. Expected inflation ~2.1% (T10YIE 2.15%, 30y breakeven 2.13%)."),
    P("ops_years_fin", "policy", "fixed", (50.0,), "years of operation in the financial test", "No residual value."),
    # ---------------------------------------------------------- social CBA
    P("social_rate", "policy", "fixed", (0.07,), "real discount rate",
      "USDOT BCA Guidance Dec 2025, per OMB Circular A-94 (1992): 7%. 3.1% (2023-24 editions) run as sensitivity."),
    P("ops_years_soc", "policy", "fixed", (30.0,), "years of operation", "USDOT BCA guidance: at most 30 years plus residual value."),
    P("car_occupancy", "estimated", "uniform", (1.6, 2.1), "persons per vehicle, long-distance",
      "1995 ATS ~1.6 for 100+ mi; 2017 NHTS trips over 100 mi ~2.1 (derived)."),
    P("crash_cost_per_vmt", "estimated", "uniform", (0.12, 0.25), "$ per vehicle-mile",
      "Texas rural Interstate 2024: 0.888 deaths per 100M VMT (FHWA FI-200 tables, derived) and 52.59 crashes per "
      "100M VMT (TxDOT 2024 crash rates); severity mix from TxDOT 2024 statewide (30.6% injury, 65.3% no injury). "
      "Valued at USDOT BCA Dec 2025 crash costs (fatal $15,366,900, injury $342,400, PDO $9,700): about $0.18. "
      "notes/g3_params.md."),
    P("road_miles", "observed", "fixed", (240.0,), "miles by car", "I-45 downtown Dallas to downtown Houston is roughly 240 mi."),
    P("wider_benefit_share", "assumed", "fixed", (0.0,), "uplift on user benefits",
      "Agglomeration benefits excluded from the base case per USDOT practice; 0.2 run as sensitivity."),
    P("value_capture_pv_b", "assumed", "uniform", (0.0, 2.0), "$B PV at opening",
      "Brightline affiliate invested ~$1B in MiamiCentral; no US HSR value-capture stream of this size is "
      "documented. Generous upper bound."),
    # ----------------------------------------------------------------- energy
    P("kwh_per_seat_km", "estimated", "uniform", (0.036, 0.050), "kWh per seat-km",
      "JR Central 90 MJ per seat Tokyo-Shin-Osaka (~0.049 kWh/seat-km); KTH simulation 35.8 Wh at 320 km/h."),
    P("grid_kg_co2_mwh", "observed", "fixed", (332.9,), "kg CO2 per MWh", "EPA eGRID 2023, ERCT subregion: 733.862 lb/MWh."),
    P("gasoline_kg_co2_gal", "observed", "fixed", (8.49,), "kg CO2 per gallon", "EIA: 18.73 lb CO2 per gallon of E10 retail gasoline."),
    P("jet_kg_co2_gal", "observed", "fixed", (9.75,), "kg CO2 per gallon", "EIA: 21.50 lb CO2 per gallon of jet fuel."),
    P("power_price_mwh", "observed", "fixed", (34.0,), "$ per MWh",
      "ERCOT all-in wholesale price, 2024 (independent market monitor): what generators receive. The retail "
      "industrial price (EIA Texas 6.35 c/kWh, 2025) also pays for wires and retail service, so it is not used."),
    P("car_mpg", "observed", "fixed", (23.4,), "mpg", "FHWA 2024 on-road light-duty fleet average."),
    P("gasoline_price", "observed", "fixed", (2.66,), "$ per gallon", "EIA Texas average 2025."),
    P("jet_gal_per_pax", "estimated", "fixed", (6.7,), "gallons per passenger, ~240 mi", "ICCT 2019: 36 passenger-miles per gallon under 500 mi."),
]

BY_NAME = {p.name: p for p in PARAMS}


def draw(n, seed=20261202, overrides=None):
    """Sample every parameter. `overrides` maps name -> fixed value or callable(rng, n)."""
    rng = np.random.default_rng(seed)
    out = {}
    for p in PARAMS:
        out[p.name] = p.sample(rng, n)
    if overrides:
        for k, v in overrides.items():
            if k not in BY_NAME:
                raise KeyError(k)
            out[k] = v(rng, n) if callable(v) else np.full(n, float(v))
    out["_rng"] = rng
    return out
