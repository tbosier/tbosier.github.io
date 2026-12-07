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
            share = np.where(gap > 0, v / np.where(gap > 0, gap, 1), 1.0)
            row[f"{k}_share_of_gap"] = summary(np.where(np.isnan(gap), np.nan, share))
        row["P_grant_any"] = float((f["grant_b"] > 0).mean())
        row["P_stack_covers"] = float((s["total"] >= gap).mean())
        row["rest_b"] = summary(rest)
        row["payroll_rate_for_rest_pct"] = summary(100 * rest / pv1 / y["_base_payroll_two_metros"])
        row["grocery_rate_for_rest_pct"] = summary(100 * rest / pv1 / y["_base_grocery_state"])
        row["P_rest_covered_by_both_2pct_state"] = float((y["both_2pct_state"] * pv1 >= rest).mean())
        out[S] = row
    return out


# ------------------------------------------------------------------ ledger inputs
# Gains side: notes/g10_gains.md. Fuel side: notes/g10_fuel.md (FUEL_PARAMS below).
GAIN_PARAMS = [
    P("biz_share_air", "assumed", "uniform", (0.35, 0.65), "share of air-diverted riders on business",
      "As in the tiered-fare model (tiers.py): no Dallas-Houston air-only survey was found."),
    P("biz_share_car", "assumed", "uniform", (0.18, 0.26), "share of car-diverted riders on business",
      "Assumed around the sponsor's survey (FEIS App. J): business is 23% of North Texas-Houston trips by all "
      "modes in 2017 and 26% in 2050. No car-only figure was found; the low end of 18% is a judgment."),
    P("energy_share_biz", "assumed", "triangular", (0.03, 0.08, 0.15), "energy firms' share of business riders",
      "No source splits these trips by industry. Anchors: oil and gas is 3.6% of Harris County private jobs (QCEW "
      "2024), Houston's energy and mining cluster 9.4% of metro jobs (Dallas Fed), oil and gas extraction 3.8% of "
      "metro GDP (Greater Houston Partnership 2024); energy firms travel more than average."),
    P("web_share", "assumed", "triangular", (0.02, 0.08, 0.20), "wider economic benefits / user benefits",
      "UK TAG: productivity impacts 10-30% of user benefits where relevant; HS2 Phase One 24.2%. A 150-minute "
      "door-to-door trip is past every distance-decay threshold found (45, 80 minutes), so lower here."),
    P("energy_share_web", "assumed", "triangular", (0.02, 0.04, 0.12), "oil and gas share of those wider benefits",
      "Oil and gas extraction is 3.8% of Houston metro GDP and a smaller share of DFW's; the high end allows for "
      "the broader energy cluster."),
    P("hires_per_year", "assumed", "lognormal_q", (1.2, 1175.0), "energy hires a year the train makes possible",
      "Chain: Houston energy jobs x tech share x external hire rate x share of hires who live in DFW and would "
      "not move x share at employers allowing 1-3 office days (notes/g10_gains.md item 4). Every link assumed; "
      "the 5th and 95th percentiles are the chain's low and high products."),
    P("gain_per_hire", "assumed", "lognormal_q", (1200.0, 85466.0), "$ per train-enabled hire, one time",
      "SHRM 2025 median cost per hire $1,200 (non-executive) to Worldwide ERC's $85,466 domestic homeowner "
      "transfer (unverified, site returned 403); Atlas 2024 most common lump sum $10,000-12,499."),
    P("carbon_price", "assumed", "uniform", (0.0, 135.0), "$ per tonne CO2, internal",
      "ConocoPhillips $60 (sensitivity), Occidental $50 shadow, BP $67 (2026) to $135 (2030), Shell $50-230 "
      "(2050), ExxonMobil none where no policy exists; none covers Scope 3 business travel."),
    P("kwh_per_seat_km_ledger", "estimated", "uniform", (0.036, 0.059), "kWh per seat-km, for traction sales",
      "The model's 0.036-0.050 widened to the 0.059 implied by the sponsor's Draft EIS (248,200 MWh a year "
      "for trains alone at 80 trains a day)."),
    P("og_share_franchise", "observed", "triangular", (0.0554, 0.063, 0.1611), "mining share of franchise tax",
      "Comptroller, Tax Exemptions and Tax Incidence 2025, Table 20: mining 6.3% (FY2027 forecast); 5.54% "
      "(2019) to 16.11% (2007)."),
    P("og_share_payroll", "estimated", "uniform", (0.0369, 0.0511), "oil and gas share of private wages, two metros",
      "BLS QCEW 2024, NAICS 211, 213, 324, 486 in the Houston and DFW metros; a floor where counties are suppressed."),
]

# Loss side and consumer rows: notes/g10_fuel.md and data/processed/g10_fuel_inputs.csv.
# Monthly EIA prices 2023-2025 give each margin's median and its 10th and 90th
# percentiles; the triangle (p10, median, p90) is a judgment for a 30-year average.
FUEL_PARAMS = [
    P("gas_refining_margin", "observed", "triangular", (0.28, 0.48, 0.75), "$ per gallon of gasoline",
      "EIA Gulf Coast conventional gasoline spot minus WTI/42, monthly 2023-2025 (p10, median, p90). Gross of "
      "refinery operating cost, so an upper bound on what refiners lose per gallon."),
    P("gas_marketing_margin", "observed", "triangular", (0.12, 0.24, 0.34), "$ per gallon of gasoline",
      "EIA Texas retail minus Gulf Coast spot minus $0.384 of tax, monthly 2023-2025. Goes to wholesalers and "
      "retailers, many of them not oil companies."),
    P("crude_cost_per_gal", "observed", "triangular", (1.50, 1.74, 1.94), "$ per gallon of product",
      "EIA WTI spot / 42, monthly 2023-2025."),
    P("crude_loss_share", "assumed", "uniform", (0.0, 0.2), "share of the crude value producers lose",
      "No sourced elasticity was found. The lost gallons are about 0.1-0.2% of Texas gasoline; Gulf Coast "
      "refiners export much of their output, so producers probably lose little of the crude value."),
    P("jet_refining_margin", "observed", "triangular", (0.41, 0.57, 0.95), "$ per gallon of jet fuel",
      "EIA Gulf Coast kerosene-type jet spot minus WTI/42, monthly 2023-2025."),
    P("jet_gal_per_pax_ledger", "estimated", "triangular", (6.0, 7.5, 9.5), "gallons per Dallas-Houston passenger",
      "FAA fuel burn per block hour (Table 3-8) x 2025 T-100 block times gives about 9.0; ICCT 36 passenger-miles "
      "per gallon over 224 miles gives 6.2. The model uses 6.7 for emissions."),
    P("flight_cut_passthrough", "assumed", "uniform", (0.3, 1.0), "share of diverted flyers' fuel not burned",
      "Airlines cut flights only as loads fall; fewer passengers on the same flights save little fuel."),
    P("tx_retail_gasoline", "observed", "triangular", (2.58, 2.75, 3.21), "$ per gallon, Texas retail",
      "EIA Texas regular, monthly 2023-2025; the January-November 2026 mean was 3.37."),
    P("tx_fuel_tax", "observed", "fixed", (0.20,), "$ per gallon, Texas motor fuel tax",
      "Tax Code 162.102; jet fuel put into aircraft is exempt from it."),
    P("fed_gas_tax", "observed", "fixed", (0.184,), "$ per gallon, federal gasoline excise",
      "IRS Form 720 (Rev. June 2026), line 62."),
    P("fed_jet_tax", "observed", "fixed", (0.044,), "$ per gallon, federal commercial jet fuel excise",
      "IRS Form 720 (Rev. June 2026), line 77."),
    P("henry_hub", "observed", "triangular", (2.2, 2.9, 3.5), "$ per MMBtu",
      "EIA STEO November 2026: $2.88 forecast for 2027; 2024 and 2025 annual spot averages 2.19 and 3.52."),
    P("gas_share_marginal", "assumed", "uniform", (0.44, 0.85), "share of the line's power made from gas",
      "ERCOT's average gas share was 44% in 2021-2025 (EIA). Added load is met more often by gas than the "
      "average, but no measured share of hours with gas at the margin was found."),
    P("gas_heat_rate", "observed", "uniform", (7.689, 7.781), "MMBtu per MWh",
      "EIA Electric Power Annual Table 8.1, natural gas average operating heat rate 2021-2025: 7,689-7,781 "
      "Btu/kWh."),
    P("facilities_mult", "estimated", "uniform", (1.0, 1.88), "whole-system power / train power",
      "Sponsor's DEIS Table 3.9-15: 467,143 MWh a year in all, 248,200 for trains alone."),
    P("jet_spot_price", "observed", "triangular", (2.00, 2.31, 2.84), "$ per gallon of jet fuel",
      "EIA Gulf Coast kerosene-type jet spot, monthly 2023-2025 (p10, median, p90)."),
    P("full_cost_per_mile", "observed", "fixed", (0.664,), "$ per mile, all costs of owning a car",
      "AAA Your Driving Costs 2025, medium sedan (gas), 15,000 miles a year. Saved only by a household that "
      "gives up a car, so an upper bound."),
    P("nonfuel_cost_per_mile", "observed", "fixed", (0.1899,), "$ per mile, maintenance and wear",
      "AAA Your Driving Costs 2025, medium sedan: maintenance 11.91 cents plus the depreciation that varies "
      "with miles (g9 inputs)."),
]

LEDGER_PARAMS = GAIN_PARAMS + FUEL_PARAMS

# side: loss and gain are the energy industry's; info rows are consumers, governments
# and bounds, and stay out of the totals. Every row is $M: y10_m in year 10 of
# service, pv_m the present value at the social rate over the social window,
# except where the note says otherwise.
LEDGER_ROWS = [
    dict(key="loss_gas_refining", side="loss", label="Refiners: margin on gasoline drivers stop buying",
         note="Gallons not burned x the Gulf Coast gasoline crack spread."),
    dict(key="loss_gas_marketing", side="loss", label="Wholesalers and stations: margin on that gasoline",
         note="Gallons x the Texas distribution and marketing margin. Much of it goes to retailers that are not oil companies."),
    dict(key="loss_jet_refining", side="loss", label="Refiners: margin on jet fuel airlines stop buying",
         note="Diverted flyers x gallons per passenger x the share of that fuel actually saved x the jet crack spread."),
    dict(key="loss_crude", side="loss", label="Crude producers: lost value of the oil in those gallons",
         note="Gasoline and jet gallons x the crude cost per gallon x an assumed share producers lose."),
    dict(key="gain_biz_travel", side="gain", label="Energy firms: travel time and money saved by their staff",
         note="Riders' consumer surplus x the business share x the energy firms' share of business trips. Already inside the model's user benefits: an attribution, not an addition."),
    dict(key="gain_web", side="gain", label="Energy firms: their share of wider economic benefits",
         note="Consumer surplus x wider benefits as a share of user benefits x the oil and gas share. The base model counts none."),
    dict(key="gain_gas_power", side="gain", label="Gas producers: gas burned to make the line's power",
         note="Train power x whole-system multiplier x gas share x heat rate x Henry Hub. Gross sales, not margin, so an upper bound."),

    dict(key="info_hiring", side="info", label="Illustration only: energy hires the train makes possible",
         note="Hires a year x one-time gain per hire. No source sizes any link of the chain, so it is not in the totals; it also overlaps the wider benefits."),
    dict(key="info_fuel_spend", side="info", label="Drivers who switch: gasoline no longer bought",
         note="Gallons x the Texas retail price, taxes included."),
    dict(key="info_running_cost", side="info", label="Drivers who switch: maintenance and wear avoided",
         note="Vehicle-miles avoided x 19 cents a mile (AAA). Insurance and registration are fixed and not saved."),
    dict(key="info_full_cost", side="info", label="Drivers who switch: full cost of the car miles avoided (bound)",
         note="Vehicle-miles avoided x AAA's 66 cents a mile. Only a household that gives up a car saves all of it."),
    dict(key="info_fares_drivers", side="info", label="Drivers who switch: fares they pay the railway",
         note="Riders who would have driven x the average fare."),
    dict(key="info_tx_fuel_tax", side="info", label="Texas: motor fuel tax not collected",
         note="Gasoline gallons x 20 cents. The tax is dedicated to roads and schools."),
    dict(key="info_fed_fuel_tax", side="info", label="Federal: fuel excise not collected",
         note="Gasoline x 18.4 cents plus the jet fuel saved x 4.4 cents."),
    dict(key="info_power_sales", side="info", label="Generators: wholesale power sold to the line",
         note="Train power x whole-system multiplier x the ERCOT all-in wholesale price."),
    dict(key="info_carbon_value", side="info", label="Energy firms: internal carbon value of their staff's avoided emissions",
         note="Net CO2 avoided x the business and energy shares x an internal carbon price. No firm applies its price to business travel, so this is on no one's books."),
    dict(key="info_gas_revenue", side="info", label="Fuel sellers: gasoline sales revenue lost, before tax",
         note="Gallons x (Texas retail price - state and federal tax). Revenue, not margin: most of it pays for crude and refining costs."),
    dict(key="info_jet_revenue", side="info", label="Refiners: jet fuel sales revenue lost",
         note="Jet fuel saved x the Gulf Coast jet spot price. Revenue, not margin."),
    dict(key="info_crude_value", side="info", label="Bound: the full crude value of the lost gallons",
         note="What producers would lose if every lost gallon cut crude sales one for one."),
    dict(key="info_tax_payroll_og", side="info", label="If a two-metro payroll tax closes the gap: oil and gas firms' share",
         note="PV at the cost of capital (the gap's basis), not the social rate. Year-10 column is the first year's levy."),
    dict(key="info_tax_franchise_og", side="info", label="If a franchise-tax surcharge closes the gap: the mining sector's share",
         note="As above, with the mining share of franchise tax. Statutory incidence only."),
]

LEDGER_TOTALS = [
    dict(key="loss", label="Energy industry losses", note="Sum of the loss rows."),
    dict(key="gain_core", label="Energy industry gains the base model counts",
         note="Staff travel only: an attribution of user benefits the base model already counts."),
    dict(key="gain_wide", label="Energy industry gains, with the sensitivities",
         note="Adds wider economic benefits (zero in the base model) and gross gas sales (not margin)."),
    dict(key="net_core", label="Net for the energy industry, base-model gains",
         note="Per draw: staff travel minus losses."),
    dict(key="net_wide", label="Net for the energy industry, with the sensitivities",
         note="Per draw: all gain rows minus losses. Gross gas sales make it an upper bound."),
]

# Per-draw inputs the ledger reads from the model (both engines produce them).
LEDGER_O_KEYS = ("cs_y10", "pv_cs_b", "riders_air_y10", "riders_car_y10", "riders_ind_y10",
                 "pv_riders_air_soc_m", "pv_riders_car_soc_m", "pv_riders_ind_soc_m",
                 "gasoline_mgal_y10", "pv_gasoline_mgal_soc", "jet_mgal_y10", "pv_jet_mgal_soc",
                 "gwh_y10", "pv_gwh_soc", "vmt_avoided_y10_m", "pv_vmt_avoided_soc_m", "avg_fare_y10",
                 "opening_year")
LEDGER_P_KEYS = ("social_rate", "ops_years_soc", "kwh_per_seat_km", "jet_gal_per_pax", "power_price_mwh",
                 "gasoline_kg_co2_gal", "jet_kg_co2_gal", "grid_kg_co2_mwh")


def ledger_rows(o, p, ld, fund):
    """The ledger formulas, per draw. site/model/ledger.js is a line-by-line port.

    o: model outputs (LEDGER_O_KEYS); p: model inputs (LEDGER_P_KEYS); ld: LEDGER_PARAMS
    draws; fund: {"gap_b", "nontax_b", "pv1"} per draw. Returns {key: (y10_m, pv_m)}.
    """
    r, H = p["social_rate"], p["ops_years_soc"]
    jet_scale = ld["jet_gal_per_pax_ledger"] / p["jet_gal_per_pax"] * ld["flight_cut_passthrough"]
    pow_scale = ld["kwh_per_seat_km_ledger"] / p["kwh_per_seat_km"] * ld["facilities_mult"]
    G = (o["gasoline_mgal_y10"], o["pv_gasoline_mgal_soc"])                 # million gallons
    J = (o["jet_mgal_y10"] * jet_scale, o["pv_jet_mgal_soc"] * jet_scale)   # million gallons saved
    E = (o["gwh_y10"] * pow_scale, o["pv_gwh_soc"] * pow_scale)             # GWh
    V = (o["vmt_avoided_y10_m"], o["pv_vmt_avoided_soc_m"])                 # million vehicle-miles
    CS = (o["cs_y10"] / 1e6, o["pv_cs_b"] * 1e3)                            # $M

    def biz(a, c, i):
        tot = a + c + i
        return (a * ld["biz_share_air"] + (c + i) * ld["biz_share_car"]) / tot

    B = (biz(o["riders_air_y10"], o["riders_car_y10"], o["riders_ind_y10"]),
         biz(o["pv_riders_air_soc_m"], o["pv_riders_car_soc_m"], o["pv_riders_ind_soc_m"]))
    eb = ld["energy_share_biz"]
    hire_y = ld["hires_per_year"] * ld["gain_per_hire"] / 1e6
    disc_open = (1 + r) ** (-(o["opening_year"] - 2026.0))
    # The model simulates HORIZON calendar years, so its social window ends there.
    H_eff = np.minimum(H, model.HORIZON - (o["opening_year"] - 2026.0))
    hire_pv = hire_y * _annuity(r, H_eff) * disc_open
    gas_mmbtu_per_gwh = 1e3 * ld["gas_share_marginal"] * ld["gas_heat_rate"]

    def co2_t(i):   # tonnes avoided, net of the line's power
        return (G[i] * 1e6 * p["gasoline_kg_co2_gal"] + J[i] * 1e6 * p["jet_kg_co2_gal"]
                - E[i] * 1e3 * p["grid_kg_co2_mwh"]) / 1e3

    rest = np.clip(fund["gap_b"] - fund["nontax_b"], 0, None)
    rows = {}
    two = lambda f: (f(0), f(1))  # noqa: E731
    rows["loss_gas_refining"] = two(lambda i: G[i] * ld["gas_refining_margin"])
    rows["loss_gas_marketing"] = two(lambda i: G[i] * ld["gas_marketing_margin"])
    rows["loss_jet_refining"] = two(lambda i: J[i] * ld["jet_refining_margin"])
    rows["loss_crude"] = two(lambda i: (G[i] + J[i]) * ld["crude_cost_per_gal"] * ld["crude_loss_share"])
    rows["gain_biz_travel"] = two(lambda i: CS[i] * B[i] * eb)
    rows["gain_web"] = two(lambda i: CS[i] * ld["web_share"] * ld["energy_share_web"])
    rows["gain_gas_power"] = two(lambda i: E[i] * gas_mmbtu_per_gwh * ld["henry_hub"] / 1e6)
    rows["info_hiring"] = (hire_y, hire_pv)
    rows["info_fuel_spend"] = two(lambda i: G[i] * ld["tx_retail_gasoline"])
    rows["info_running_cost"] = two(lambda i: V[i] * ld["nonfuel_cost_per_mile"])
    rows["info_full_cost"] = two(lambda i: V[i] * ld["full_cost_per_mile"])
    rows["info_fares_drivers"] = (o["riders_car_y10"] * o["avg_fare_y10"], o["pv_riders_car_soc_m"] * o["avg_fare_y10"])
    rows["info_tx_fuel_tax"] = two(lambda i: G[i] * ld["tx_fuel_tax"])
    rows["info_fed_fuel_tax"] = two(lambda i: G[i] * ld["fed_gas_tax"] + J[i] * ld["fed_jet_tax"])
    rows["info_power_sales"] = two(lambda i: E[i] * 1e3 * p["power_price_mwh"] / 1e6)
    rows["info_carbon_value"] = two(lambda i: co2_t(i) * B[i] * eb * ld["carbon_price"] / 1e6)
    rows["info_gas_revenue"] = two(lambda i: G[i] * (ld["tx_retail_gasoline"] - ld["tx_fuel_tax"] - ld["fed_gas_tax"]))
    rows["info_jet_revenue"] = two(lambda i: J[i] * ld["jet_spot_price"])
    rows["info_crude_value"] = two(lambda i: (G[i] + J[i]) * ld["crude_cost_per_gal"])
    rows["info_tax_payroll_og"] = (rest / fund["pv1"] * 1e3 * ld["og_share_payroll"], rest * 1e3 * ld["og_share_payroll"])
    rows["info_tax_franchise_og"] = (rest / fund["pv1"] * 1e3 * ld["og_share_franchise"],
                                     rest * 1e3 * ld["og_share_franchise"])

    def total(keys):
        return tuple(sum(rows[k][i] for k in keys) for i in (0, 1))

    losses = [x["key"] for x in LEDGER_ROWS if x["side"] == "loss"]
    gains = [x["key"] for x in LEDGER_ROWS if x["side"] == "gain"]
    tot = {"loss": total(losses), "gain_core": total(["gain_biz_travel"]), "gain_wide": total(gains)}
    tot["net_core"] = tuple(tot["gain_core"][i] - tot["loss"][i] for i in (0, 1))
    tot["net_wide"] = tuple(tot["gain_wide"][i] - tot["loss"][i] for i in (0, 1))
    return rows, tot


def draw_ledger(n=N, seed=SEED):
    rng = np.random.default_rng(seed + 31)
    return {p.name: p.sample(rng, n) for p in LEDGER_PARAMS}


def ledger(n=N):
    """C10.1, C10.2: the energy-industry ledger, S1 and S2, mean / median / 95% HDI per row."""
    from .g9 import _pv_annuity
    f = draw_funding(n)
    ld = draw_ledger(n)
    rng = np.random.default_rng(SEED + 13)
    g_tax = rng.uniform(0.01, 0.02, n)
    out = {"params": [dict(name=p.name, cls=p.cls, distribution=p.summary(), unit=p.unit, source=p.source)
                      for p in LEDGER_PARAMS],
           "rows": LEDGER_ROWS, "totals": LEDGER_TOTALS}
    for S, kw in (("S1", {"structure": "S1"}), ("S2", {"structure": "S2"}),
                  ("S2_face", {"structure": "S2", "ref_ratio": 1.0})):
        o = model.simulate(n, **kw)
        p = o["_params"]
        s = stack(o, f)
        fund = {"gap_b": np.clip(-o["npv_fin_b"], 0, None), "nontax_b": s["total"],
                "pv1": _pv_annuity(p["wacc_real"], g_tax, 2, 30)}
        rows, tot = ledger_rows(o, p, ld, fund)
        res = {"rows": {k: {"y10_m": summary(v[0]), "pv_m": summary(v[1])} for k, v in rows.items()},
               "totals": {k: {"y10_m": summary(v[0]), "pv_m": summary(v[1])} for k, v in tot.items()}}
        res["P_net_core_pos_pv"] = float((tot["net_core"][1] > 0).mean())
        res["P_net_wide_pos_pv"] = float((tot["net_wide"][1] > 0).mean())
        # Annual flows, so the tax rows and the fuel losses are compared on one basis:
        # the levy's first year against the loss in year 10 of service, medians.
        loss_y10 = float(np.median(tot["loss"][0]))
        res["ratio_payroll_levy_to_loss_y10"] = float(np.median(rows["info_tax_payroll_og"][0])) / loss_y10
        res["ratio_franchise_levy_to_loss_y10"] = float(np.median(rows["info_tax_franchise_og"][0])) / loss_y10
        res["loss_share_of_tx_gasoline_y10"] = summary(o["gasoline_mgal_y10"] * 1e6 / 14748972000.0)
        out[S] = res
    return out
