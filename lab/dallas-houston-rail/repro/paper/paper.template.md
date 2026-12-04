# Would high-speed rail between Dallas and Houston pay off?

An independent probabilistic assessment from public data

Taylor Bosier. Draft of December 2, 2026. Not peer reviewed.

## Executive summary

Texas Central's Dallas-Houston high-speed line is about 240 miles, 55% on
viaduct, with an 84-minute timetable [@fra_feis_2020_vol1]. Its federal planning grant was canceled
in April 2025 with a cost estimate of "over $40 billion" [@fra_2025_grant_termination]. This study asks
whether the line is viable, and under what conditions it would become viable,
using only public data.

Viable means three different things, and this study tests each one. The
percentages below are the share of 20,000 simulated futures in which the line
passes, under a diversion model of demand and a reference-class model. They are
conditional on the model's assumptions.

- **Operations.** Over 50 years, in present value, do fares and other revenue
  cover running, maintaining and replacing the trains? Probably:
  {{main.S1_rate_7.P_V1_operating|pct}} and {{main.S2_rate_7.P_V1_operating|pct}}. That is
  not cash in hand. The first year of service loses money in
  {{G7_robustness.S1_operating.share_cash_negative_y1|pc0}} of diversion-model draws, and
  with operating costs 50% above the modeled range the operating test passes in
  only {{G7_robustness.S1_operating.P_V1_om_x1_50|pc0}}.
- **Finance.** Does the line repay its construction cost at a market cost of
  capital with no public money? No: {{main.S1_rate_7.P_V2_financial|pct}} and
  {{main.S2_rate_7.P_V2_financial|pct}}. Fares and station development would fund a
  median {{G6_financing.S1.market_wacc.share_of_capex_fares_can_fund.1|pc0}} to
  {{G6_financing.S2.market_wacc.share_of_capex_fares_can_fund.1|pc0}} of construction.
- **Society.** Do benefits to travelers and the public exceed all costs?
  Unlikely. At the 7% real discount rate USDOT's guidance has required since May 2025 [@usdot_bca_2025_05; @usdot_bca_2025_12]:
  {{main.S1_rate_7.P_V3_social|pct}} and {{main.S2_rate_7.P_V3_social|pct}}, with median
  benefit-cost ratios (USDOT convention: benefits net of operating costs over capital [@usdot_bca_2025_12])
  of {{main.S1_rate_7.bcr.1|f2}} and {{main.S2_rate_7.bcr.1|f2}}. At the
  3.1% rate of the 2023-24 guidance [@usdot_bca_2023_12; @usdot_bca_2024_11]: {{main.S1_rate_3_1.P_V3_social|pct}} and
  {{main.S2_rate_3_1.P_V3_social|pct}}.

Five findings matter more than the headline:

1. The corridor is a driving market. About {{inputs.air_per_day_2025|f0}} people a day
   flew between the two metro areas in 2025, 0.66 million one-way trips a year
   and 26% fewer than in 2019 [@dot_airfare_t6]. Car trips are 9 to 16.5 million a year [@nhts_od; @fra_feis_2020_appj]. Whether
   drivers switch decides almost everything. The only Texas evidence is the
   sponsor's own stated-preference survey (2,224 respondents) [@fra_feis_2020_appj], whose microdata
   are not public, so this study uses a prior instead.
2. The case for the line rests on the sponsor's forecast. Taken at face value,
   with its assumed $130-180 fares [@fra_feis_2020_appj], a $30 billion line and no overrun [@fr_2020_tcrr_rule], it gives a
   benefit-cost ratio of {{G2_baselines.sponsor_face_value_30b.bcr.1|f2}} at 7%, passing in
   {{G2_baselines.sponsor_face_value_30b.P_V3_social|pct}} of draws, or
   {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.bcr.1|f2}} and
   {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.P_V3_social|pct}} if those fares are 2017
   dollars. The forecast also assigns more riders to diversion from air than the
   2025 air market contains [@fra_feis_2020_appj; @dot_airfare_t6], and rail forecasts have historically come in about
   40% short [@flyvbjerg_2005].
3. An even chance of passing the social test at 7% needs a travel market where
   median ridership is about {{G6_frontier.S1.thresholds.P_V3_7pct.6.riders_y10_median|f1}} million a year and an as-built cost of
   {{G6_frontier.S1.thresholds.P_V3_7pct.6.max_capex_b_for_half|b1}} or less (diversion model), or about {{G6_frontier.S2.thresholds.P_V3_7pct.6.riders_y10_median|f1}} million at
   {{G6_frontier.S2.thresholds.P_V3_7pct.6.max_capex_b_for_half|b1}} (reference class). These assume travel markets 2.5 times
   today's. Winning the same riders from today's markets instead is worth less
   per rider and passes less often ({{G7_robustness.S1_frontier_20b_2_5x.more_capture.P_V3|pc0}} against
   {{G7_robustness.S1_frontier_20b_2_5x.bigger_markets.P_V3|pc0}} at $20 billion), so these are
   not ridership targets.
4. Putting the whole line on viaduct adds a median
   {{G6_elevated.premium_share_of_capex.1|pc0}} to capital cost. Traction power
   would earn generators about {{G6_energy.generator_revenue_y10_musd.1|m0}} a year at the 2024
   wholesale price [@potomac_2024_som].
5. The dollar value of what riders gain is set by an assumption. The
   logit is calibrated so that an assumed share of travelers switches at an
   assumed reference fare, and that fare sets the dollar value of their
   benefit. Moving it from $75 to $175 leaves ridership unchanged and moves the
   median ratio from {{G7_robustness.S1_ref_fare_75.bcr.1|f2}} to {{G7_robustness.S1_ref_fare_175.bcr.1|f2}}. A
   value-of-time calculation puts the benefit well below the $125 case.

Several modeling choices lean toward the railway and two lean against it
(section 5). The financial verdict survives each of them. At 7% the social
verdict survives each of them and the combinations tried (section 8); the most
favorable, S2 with no overrun and 75% of the capital charged, passes in
{{G7_robustness.S2_capital_low_rate_7.P_V3|pc0}} of draws. At the old 3.1% rate it does not
survive: that same combination passes in {{G7_robustness.S2_capital_low_rate_3_1.P_V3|pc0}} of
draws, and the sponsor's forecast at face value in
{{G7_robustness.S2_q1_rate_3_1.P_V3|pc0}}. The answer at 3.1% depends on the capital
accounting and on whether the forecast shortfall persists, and this study
cannot settle either. This is a screening study, not a decision-grade appraisal.

**Paying for it (sections 9 to 11).** Enough tax money exists; the case does
not change. A statewide 2% tax on groceries (less SNAP purchases, which federal
law keeps untaxed [@ecfr_7cfr272_1]) and gasoline would raise about
{{G9_funding.yields_b.both_2pct_state|b1}} a year, and 30 years of it would match the
construction gap in present value in
{{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_state|pct}} (S1) of draws if the base grows 1-2% a
year in real terms ({{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_state_no_growth|pct}} if it does not grow).
But the constitution sends gasoline taxes to roads and schools [@tx_const_art8], and a grocery
tax costs the poorest households many times what it costs the richest as a
share of income [@txcpa_incidence_2025]. A payroll levy of about
{{G9_funding.S1_reference_fare_tax_backed_3_2.payroll_rate_needed_pct.1|f2}}% in the Houston and DFW metros would close
the median gap, on the precedent of Paris and Portland [@idfm_bp_2026; @trimet_taxinfo]. A tax decides who pays; it
does not raise benefits, and raising public money costs something [@omb_a94_1992], so the
ratio falls (S1 median {{G9_funding.S1_reference_fare_tax_backed_3_2.bcr.1|f2}} to
{{G9_funding.S1_reference_fare_tax_backed_3_2.bcr_mcpf_1_25.1|f2}}). A $40 fare roughly doubles riders but means
the public pays to run the trains too. First class helps the operating test;
the income-qualified card costs it a little; neither touches the construction
gap. Driving the round trip in a non-hybrid Camry [@fueleconomy_47090; @toyota_camry_2025] costs about
{{G9_driving.fuel.central|d0}} in gasoline [@eia_weekly_tx], so the train cannot win families on price at any fare
studied. Station sales, a co-brand card and fiber leases add about
{{G9_fares.S1.extras_y10_m.total.1|m0}} a year, {{G9_fares.S1.extras_y10_m.card_and_fiber.1|m0}} of it from the card and the leases. Houston's energy companies have one strong
structural reason to want the link (the energy jobs are in Houston and the
software and data workers are in Dallas [@bls_qcew_2024_county; @bls_oews_2025]) and several weak ones, and
no public commitment of money from any of them was found.

## 1. Question and tests

The research question is whether a Dallas-Houston high-speed railway is
economically viable, and under which economic, technological and financing
conditions it would become so. Three tests are defined before any results:

- V1, operating: the present value over 50 years of operation of fare and
  ancillary revenue minus operating and maintenance cost and rolling-stock
  purchases after opening, discounted at the sampled real cost of capital, is
  positive.
- V2, financial: V1's net operating cash flow, plus station-area value capture,
  minus the present value of construction, is positive at the same rate.
- V3, social: the benefit-cost ratio over 30 years of operation plus residual
  value, at the USDOT real discount rate [@usdot_bca_2025_12], exceeds 1.

The gates, acceptance criteria and their outcomes are in section 12. Two
criteria (C4.2 and C6.4) were not met as written and are recorded there with
the reasons.

## 2. What is already known

The project is documented in the FRA Final Environmental Impact Statement and
Record of Decision (2020) [@fra_feis_2020_vol1; @fr_2020_tcrr_rule]: about 240 miles; 129 miles of viaduct, 79 of
embankment and 27 of cut; no grade crossings; stations at Dallas (by I-30, south
of downtown), Brazos Valley (Roans Prairie) and Houston (Northwest Mall, at US
290 and I-610); an 80-minute simulated run time, 84 with schedule margin [@fra_feis_2020_vol1];
N700-series Shinkansen technology [@fra_project_page; @fr_2020_tcrr_rule]. The Texas Supreme Court upheld the company's
eminent-domain authority in *Miles v. Texas Central* (2022) [@miles_2022]. About 500 of about
2,000 parcels had been acquired by 2025 [@kbtx_2025_08; @texastribune_2025_04_14]. USDOT terminated the $63.9 million
Corridor ID grant to Amtrak on April 14, 2025, saying the capital cost "is now
believed to be over $40 billion" [@fra_2025_grant_termination]. In January 2025 the Japanese investors were
bought out and the company renamed [@texastribune_2025_04_14; @kprc_2026_09_19]. As of September 2026 there is no financing,
no track and no timeline [@kprc_2026_09_19].

Published cost estimates rose from $10 billion (early) [@reason_2025_04_17; @masstransit_2015_tc], $12 billion (2017) [@texastribune_2017_02_23],
$16-19 billion in 2019 dollars for construction (FEIS) [@fra_feis_2020_vol2], $30 billion all-in
(2020) [@fr_2020_tcrr_rule], $33.4 billion (ENR, 2024) [@enr_2024_texas], to over $40 billion (USDOT, 2025) [@fra_2025_grant_termination].

The sponsor's ridership forecast (L.E.K. Consulting, paid by Texas Central;
AECOM reviewed the method only) is 6.5 million riders in 2029 and 13.6 million
in 2050, with 73% of 2029 riders drawn from cars, 14% from air and the rest
induced or from growth [@fra_feis_2020_appj]. Its own sensitivity runs span only ±18% [@fra_feis_2020_appj].

The international evidence on air-rail competition is that rail journey time
dominates [@clewlow_2013]: rail takes 80-91% of the air-plus-rail market at 2 to 2.25 hours
and about 60% at 3 to 3.5 hours [@borjesson_2012; @txdot_hsr_france]. Evidence on diversion from cars is much
thinner. On Madrid-Seville about 25% of AVE riders came from cars, on
Paris-Lyon about 15% [@worldbank_2010]. The sponsor's 73% of riders from cars is not comparable
to those: those corridors had large rail and air markets to draw from, and
Dallas-Houston has no rail and a small air market [@fra_feis_2020_appj]. As a share of the car
market, the sponsor's diversion is about 22%, near Madrid-Seville's roughly 20% [@fra_feis_2020_appj; @worldbank_2010].

De Rus and Nash put the first-year demand that makes a 500 km line socially
viable at 6 million or more passengers in the best cases and 9 million with high
costs, at construction costs of €12-40 million per km and 3-5% discount rates [@derus_nash_2007].
Texas sits at about $44 million per km on the FEIS figure and about $104 million
per km on USDOT's [@fra_feis_2020_vol2; @fra_2025_grant_termination].

Flyvbjerg, Holm and Buhl report rail cost overruns averaging 44.7% (SD 38.4,
n = 58) [@flyvbjerg_2002]. For ridership (2005) they report actual traffic 39.5% below forecast on
average across all 27 rail projects (SD 52.4), or 51.4% below (SD 28.1) for the
25 left after excluding two German outliers [@flyvbjerg_2005]. Of those 25, 84% were more than
20% short; of all 27, 21 (78%) were [@flyvbjerg_2005]. Brightline Florida, the only modern private intercity line in
the US, carried 2.05, 2.76 and 3.12 million riders in 2023-2025 [@brightline_2024_12; @brightline_2025_12], about 40-60%
of its forecasts [@louis_berger_2018]. Its parent companies filed for Chapter 11 on September 24,
2026 [@masstransit_2026_09_29].

**Research gap.** No independent, probabilistic and reproducible model of the
corridor exists. The only full published benefit-cost analysis is a student
practicum (ratio 0.70) [@ut_austin_2024]. The sponsor's $36 billion economic-impact claim was
never released [@insight_research_2015; @houston_press_insight]. None of the published work separates operating, financial and
social viability, applies USDOT's 2025 guidance (7%, no carbon value [@usdot_bca_2025_05; @usdot_bca_2025_12]), or says
what ridership and cost combinations would be needed.

## 3. Data

All raw files are stored with a provenance record (URL, query, retrieval time,
SHA-256, size, terms) and can be re-fetched by script.

| Dataset | Use | Notes |
|---|---|---|
| DOT Consumer Airfare Report, Tables 1, 1a, 6 (1996 Q1-2026 Q1) [@dot_airfare_t1; @dot_airfare_t1a; @dot_airfare_t6] | Air O&D passengers and fares | Both directions summed; Table 1 and 6 agree on all 574 rows; sample moved from 10% to 40% in 2025 Q3 [@bts_od40; @dot_airfare_report_2026q1] |
| BTS T-100 domestic segment (2010-2026) [@bts_t100] | Flights, seats, connecting share | Local O&D is 28-31% of on-board passengers |
| TxDOT AADT annuals (2006-2025), 891 stations [@txdot_aadt] | Plausibility bound on car trips | Not redistributed under TxDOT terms |
| Census PEP Vintage 2025 [@census_pep_cbsa_2025] | MSA populations | |
| FHWA NextGen NHTS OD (2020-2022) [@nhts_od] | Car person trips by MSA pair | Air counts unreliable (3.2 times DOT) and not used |
| FRA FEIS and ROD, L.E.K. App. J [@fra_feis_2020_vol1; @fra_feis_2020_vol2; @fr_2020_tcrr_rule; @fra_feis_2020_appj] | Project design, sponsor forecast | |
| 14 published air-rail share observations, 9 pairs [@eca_2018; @alg_2024; @borjesson_2012; @txdot_hsr_france; @jrcentral_ir_2025; @jrcentral_about; @txdot_hsr_japan] | Air diversion curve | |
| Cost benchmarks, 164 rows | Capital, O&M, rolling stock, energy, finance | Each with quote and price year |
| USDOT BCA guidance Dec 2025, FHWA, TxDOT, AAA, EIA, eGRID, FRED [@usdot_bca_2025_12; @fhwa_fi20_2024; @fhwa_vm2_2024; @txdot_crash_rates_2024; @aaa_ydc_2026_brochure; @eia_co2_coeff; @epa_egrid2023; @fred_dfii30] | Unit values | |

## 4. Baselines

Before any Bayesian model, three simple baselines.

The sandbox. A $175 million per mile, 240-mile line costs $42.0 billion; 8
million trips at $100 bring $0.80 billion a year; level debt service at 5% over
40 years is $2.45 billion a year, leaving -$1.65 billion before any operating
cost. The code reproduces these exactly (test `test_sandbox_reproduces_user_numbers`).

Air diversion only. If the train took every air traveler it could and no
drivers, ridership in year ten is a median {{G2_baselines.air_diversion_only.riders_y10.1|f2}}
million and the benefit-cost ratio {{G2_baselines.air_diversion_only.bcr.1|f2}}.

Sponsor forecast at face value, $30 billion [@fr_2020_tcrr_rule], no overrun. Ridership in year ten
is {{G2_baselines.sponsor_face_value_30b.riders_y10.1|f1}} million, the operating ratio
{{G2_baselines.sponsor_face_value_30b.op_ratio_y10.1|f2}}, the financial NPV
{{G2_baselines.sponsor_face_value_30b.npv_fin_b.1|b1}} and the benefit-cost ratio
{{G2_baselines.sponsor_face_value_30b.bcr.1|f2}} (90% interval
{{G2_baselines.sponsor_face_value_30b.bcr.0|f2}} to {{G2_baselines.sponsor_face_value_30b.bcr.2|f2}}),
passing the social test at 7% in {{G2_baselines.sponsor_face_value_30b.P_V3_social|pct}} of draws
and the financial test in {{G2_baselines.sponsor_face_value_30b.P_V2_financial|pct}}. The fare is the
sponsor's assumed $130-180 (FEIS App. J: "with the average fare for
Dallas-Houston being $130 to $180. These fares were assumed by L.E.K.") [@fra_feis_2020_appj]. Its
price year is not stated; read as 2017 dollars (times 1.28 to 2024 dollars on
the CPI-U [@bls_cpi_u]) the ratio is {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.bcr.1|f2}}, passing in
{{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.P_V3_social|pct}} of draws and the financial
test in {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.P_V2_financial|pct}}. The sponsor's own
case is therefore close to the social break-even; it is the ridership and cost
assumptions, not the method, that separate it from the central estimates.

## 5. Model

The full equations are in the mathematical appendix. In outline:

**Timeline.** Construction begins 3-6 years after 2025 and lasts 6-10 years,
so the first year of service falls between {{main.S1_rate_7.opening_year.0|int}} and
{{main.S1_rate_7.opening_year.2|int}} (90% interval). Ridership ramps up over the
first three years (50, 75, 90%) [@fra_feis_2020_appj].

**Markets.** Air O&D is observed (2025, read from the processed DOT data [@dot_airfare_t6]). Car
person trips are estimated, lognormal with 90% of mass between 9.0 and 16.5
million a year, anchored on the two independent estimates [@nhts_od; @fra_feis_2020_appj]. Both grow at a real
1.5% a year (SD 0.5 points), below the sponsor's 2.2-2.5% [@fra_feis_2020_appj].

**Demand structure S1, diversion.** The air share is a draw from the posterior
predictive of a conjugate Bayesian regression of logit rail share on rail
journey time, at 1.4 hours plus up to 45 minutes for the Houston station's
location [@fra_feis_2020_vol1]. The observed shares are rail's share of the air-plus-rail market
after the line opened, which includes riders who never flew; using them as the
fraction of air travelers who switch is an assumption that favors the railway.
The car share is a Beta(3, 17) prior, mean 0.15, 90% interval about 0.05-0.29;
it does not depend on rail travel time. Induced trips are 8-30% of riders [@txdot_hsr_taiwan; @worldbank_2010; @borjesson_2012; @fra_feis_2020_appj].

**Demand structure S2, reference class.** The sponsor's forecast path times a
ratio of actual to forecast ridership drawn from a lognormal with the
full-sample moments of Flyvbjerg, Holm and Buhl (mean 0.605, SD 0.524, 27
projects) [@flyvbjerg_2005]. The 25-project version (mean 0.486, SD 0.281) is run as a
sensitivity. The lognormal matches the mean and SD and puts 77% of mass below
0.8; in the record, 21 of 27 projects (78%) were more than 20% short [@flyvbjerg_2005], so the
two agree. The study measured traffic in the first year of operation [@flyvbjerg_2005]; applying
one ratio to the whole forecast path assumes the shortfall never closes.
Section 8 reports the forecast at face value and a case where half the
shortfall closes by year ten. The
path follows the forecast to 2050 and grows with the travel market after. The
sponsor's 2029 source split (73% car, 14% air, 13% induced or growth) [@fra_feis_2020_appj] is held
for all years, with air capped at 97% of the air market and the excess moved
to car; car diversion is capped at 97% too, which binds in about 5% of draws
by year ten and loses that excess demand. S2 is calibrated at the sponsor's
assumed fare, $130-180 [@fra_feis_2020_appj], which is also the fare charged.

**Fares.** Each origin segment is a binary logit between the train and its old
mode, with one cost coefficient across segments, calibrated so that the
aggregate own-fare elasticity at the reference fare ($125 in S1, the sponsor's
fare in S2) equals a draw from
Normal(-0.9, 0.42) truncated to [-2, -0.2] [@wardman_shires_2003]. Consumer surplus is the logit
log-sum. Induced trips are a fixed multiple of diverted trips at every fare,
so total surplus scales by the same multiple and the derivative of surplus
with respect to fare equals minus total ridership (tested). Because the
elasticity is fixed, a higher diversion share implies a larger cost
coefficient and a lower surplus per rider; more forecast demand therefore does
not raise benefits proportionally. This restriction matters most in the
frontier grid.

**Costs.** Capital is a uniform draw between $28 and $42 billion, times one
plus an overrun drawn from Normal(0.447, 0.384) [@flyvbjerg_2002] truncated to [-0.2, 2.5] (mean
about 0.486 after truncation). The anchors have different scopes: the $30
billion record-of-decision figure includes financing, contingency and
escalation [@fr_2020_tcrr_rule]; USDOT stated no basis [@fra_2025_grant_termination]; the FEIS construction estimate is $28.3
billion in 2024 dollars on the FHWA highway construction cost index [@fra_feis_2020_vol2; @fhwa_nhcci]. The range
is a judgment, and the overrun may partly repeat contingency inside it, so a
no-overrun run is reported. Operating cost has three parts: infrastructure
maintenance per route-mile ($0.15-0.5 million), train cost per train-mile
($25-65) and cost per passenger. The year-ten total is a median
{{main.S1_rate_7.om_per_route_mile_y10_m.1|f2}} million per route-mile, between California's
projection for a lighter service and Brightline's reported spending [@chsra_2026_draft_bp; @wusf_2026_01_27], up to
about twice that. The first 15 trainsets are in the capital cost [@fra_feis_2020_vol1]; more are
bought when service needs them and each is replaced after 30 years. Service is
at least 24-36 trains a day each way [@fra_feis_2020_vol1], more if the load factor would pass 70%.

**Finance.** Real cost of capital 4-8%. The floor is the 30-year TIPS yield
(3.18% on November 30, 2026 [@fred_dfii30]); the ceiling reflects Brightline's distressed
borrowing [@brightline_os_2024; @bondbuyer_2024; @trains_2025]. Value capture is $0-2 billion in present value at opening.

**Social benefit-cost.** Benefits are consumer surplus, fares, avoided car
crashes (about $0.18 per vehicle-mile from Texas rural Interstate rates and
USDOT crash values [@fhwa_fi20_2024; @fhwa_vm2_2024; @txdot_crash_rates_2024; @txdot_crash_severity_2024; @usdot_bca_2025_12]; drivers may already weigh part of their own risk, so this
may overlap the surplus), residual value of civil works (75-year life, on the
civil share of the construction share of capital [@fra_feis_2020_vol2]) and, in a sensitivity, a 20%
wider-economic-benefit uplift. Costs are construction, operation and rolling
stock. The ratio follows USDOT's December 2025 convention: operating and
rolling-stock costs are netted from benefits in the numerator and capital is
the denominator [@usdot_bca_2025_12]; the pass/fail test (net present value above zero) is the same
under either convention. The capital charged is the all-in figure, which may
include financing and property taxes that are not resource costs; a run that
charges only 75% of it is reported. Carbon is reported in tonnes but not
monetized, following the December 2025 guidance [@usdot_bca_2025_12].

**Which way the judgment calls lean.** Toward the railway: the logit
valuation of user benefits (larger than a USDOT value-of-time calculation at
the median, see section 6), treating air-plus-rail share as air diversion, residual
value, value capture, and no cost for the station access penalty beyond travel
time. The full-sample reference class cuts both ways: it raises ridership on
average but widens the spread. Against it: market growth below the sponsor's,
a car-diversion prior centered at 15%, below the roughly 20-22% anchors [@worldbank_2010; @fra_feis_2020_appj], and a
forecast shortfall that never closes. Left out entirely, in both directions:
airlines' lost profit (against the railway), road congestion relief for the
drivers who remain (for it) and changes in fuel-tax receipts. Inputs are sampled independently; no correlation between, say,
overrun and delay is modeled.

All {{meta.n_draws|f0}} draws use one seed ({{meta.seed|int}}). Every parameter
is listed with its class and source in section 14. With 20,000 draws a
probability near 0.2% carries a Monte Carlo standard error of about 0.03
points.

## 6. Validation

**Air-share curve.** Leave-one-pair-out: each of the 9 city pairs was held
out with all its observations and the curve refitted on the rest. The 90%
predictive interval covered every observation of
{{G5_air_curve.loo_pairs_all_covered|pc0}} of the pairs and
{{G5_air_curve.loo_coverage_obs|pc0}} of observations; criterion C5.1 (7 in 10
pairs) is met. The test is weak: a curve that ignores travel time also covers
{{G5_air_curve.loo_flat_pairs_all_covered|pc0}} of pairs. Repeated observations of one
pair are treated as independent in the fit. Dallas-Houston at 1.4 hours is
outside the observed range (1.9-3.5 hours) [@txdot_hsr_france]. Because the whole air market is
small, these weaknesses barely move the results.

**Brightline Florida.** {{G5_brightline.summary|raw}}

**Valuation diagnostic.** The logit surplus gives a median
{{G5_vtts_check.logit_cs_per_rider.1|d0}} per rider. A rough calculation with USDOT's
average values of time ($28.20 an hour for long-distance personal travel;
$53.50 and $86.00 for personal and business travel on rail competitive with
air [@usdot_bca_2025_12]), AAA's 2026 operating cost of 29.04 cents a mile [@aaa_ydc_2026_brochure] and the rule of a half
gives {{G5_vtts_check.gc_rule_of_half_per_rider.1|d0}}. The two do not value the same
people: the logit includes the unobserved preferences that make some drivers
switch, while the calculation applies average values to average trips and
finds that an average driver would lose {{G5_vtts_check.gc_car_switcher_full_personal_vot.1|d0}}
by switching at $125. The disagreement is a diagnostic: at the median the
logit is larger, but not in every draw, and the diagnostic is a year-ten
per-rider value, not a full replacement benefit stream. The study keeps the
logit valuation.

**Structural uncertainty.** S1 and S2 are built on different evidence and
produce medians of {{main.S1_rate_7.riders_y10.1|f1}} and {{main.S2_rate_7.riders_y10.1|f1}}
million riders. Both are reported throughout. With the 25-project reference
class, S2 gives {{main.S2_flyv25_rate_7.riders_y10.1|f1}} million and a median ratio of
{{main.S2_flyv25_rate_7.bcr.1|f2}}.

**Sensitivity.** One-at-a-time tornado over the 5th to 95th percentile of each
sampled input, with all others uncertain, and Spearman rank correlations
(results.json); in S2 the rank correlations include the reference-class ratio
itself. For the benefit-cost ratio the leading inputs are the car
diversion share (median ratio {{G5_tornado_bcr.rows.0.outcome_at_lo|f2}} to
{{G5_tornado_bcr.rows.0.outcome_at_hi|f2}}), fare elasticity and the overrun. For
operating viability they are the car diversion share, the cost of capital,
market size and growth, and the cost per train-mile.

## 7. Results

| Scenario | Riders, year 10 (M) | BCR median (90%) | P(V1) | P(V2) | P(V3) |
|---|---|---|---|---|---|
| S1, 7% | {{main.S1_rate_7.riders_y10.1|f1}} | {{main.S1_rate_7.bcr.1|f2}} ({{main.S1_rate_7.bcr.0|f2}}-{{main.S1_rate_7.bcr.2|f2}}) | {{main.S1_rate_7.P_V1_operating|pct}} | {{main.S1_rate_7.P_V2_financial|pct}} | {{main.S1_rate_7.P_V3_social|pct}} |
| S2, 7% | {{main.S2_rate_7.riders_y10.1|f1}} | {{main.S2_rate_7.bcr.1|f2}} ({{main.S2_rate_7.bcr.0|f2}}-{{main.S2_rate_7.bcr.2|f2}}) | {{main.S2_rate_7.P_V1_operating|pct}} | {{main.S2_rate_7.P_V2_financial|pct}} | {{main.S2_rate_7.P_V3_social|pct}} |
| S1, 7%, no overrun | | {{main.S1_no_overrun.bcr.1|f2}} ({{main.S1_no_overrun.bcr.0|f2}}-{{main.S1_no_overrun.bcr.2|f2}}) | | {{main.S1_no_overrun.P_V2_financial|pct}} | {{main.S1_no_overrun.P_V3_social|pct}} |
| S2, 7%, no overrun | | {{main.S2_no_overrun.bcr.1|f2}} ({{main.S2_no_overrun.bcr.0|f2}}-{{main.S2_no_overrun.bcr.2|f2}}) | | {{main.S2_no_overrun.P_V2_financial|pct}} | {{main.S2_no_overrun.P_V3_social|pct}} |
| S2, 7%, 25-project reference class | {{main.S2_flyv25_rate_7.riders_y10.1|f1}} | {{main.S2_flyv25_rate_7.bcr.1|f2}} ({{main.S2_flyv25_rate_7.bcr.0|f2}}-{{main.S2_flyv25_rate_7.bcr.2|f2}}) | {{main.S2_flyv25_rate_7.P_V1_operating|pct}} | {{main.S2_flyv25_rate_7.P_V2_financial|pct}} | {{main.S2_flyv25_rate_7.P_V3_social|pct}} |
| S1, 3.1% | | {{main.S1_rate_3_1.bcr.1|f2}} ({{main.S1_rate_3_1.bcr.0|f2}}-{{main.S1_rate_3_1.bcr.2|f2}}) | | | {{main.S1_rate_3_1.P_V3_social|pct}} |
| S2, 3.1% | | {{main.S2_rate_3_1.bcr.1|f2}} ({{main.S2_rate_3_1.bcr.0|f2}}-{{main.S2_rate_3_1.bcr.2|f2}}) | | | {{main.S2_rate_3_1.P_V3_social|pct}} |
| S2, 3.1%, +20% wider benefits | | {{main.S2_rate_3_1_wider20.bcr.1|f2}} ({{main.S2_rate_3_1_wider20.bcr.0|f2}}-{{main.S2_rate_3_1_wider20.bcr.2|f2}}) | | | {{main.S2_rate_3_1_wider20.P_V3_social|pct}} |
| S1, sponsor-favorable ($30B, no overrun, 4% capital, central station) | {{main.S1_sponsor_favorable.riders_y10.1|f1}} | {{main.S1_sponsor_favorable.bcr.1|f2}} ({{main.S1_sponsor_favorable.bcr.0|f2}}-{{main.S1_sponsor_favorable.bcr.2|f2}}) | {{main.S1_sponsor_favorable.P_V1_operating|pct}} | {{main.S1_sponsor_favorable.P_V2_financial|pct}} | {{main.S1_sponsor_favorable.P_V3_social|pct}} |
| S2, sponsor-favorable | {{main.S2_sponsor_favorable.riders_y10.1|f1}} | {{main.S2_sponsor_favorable.bcr.1|f2}} ({{main.S2_sponsor_favorable.bcr.0|f2}}-{{main.S2_sponsor_favorable.bcr.2|f2}}) | {{main.S2_sponsor_favorable.P_V1_operating|pct}} | {{main.S2_sponsor_favorable.P_V2_financial|pct}} | {{main.S2_sponsor_favorable.P_V3_social|pct}} |

P(V1) does not depend on the social discount rate or the overrun and is shown
where it differs. Further runs in results.json: S2 with sponsor fares read as
2017 dollars (median ratio {{main.S2_fare_2017_dollars_rate_7.bcr.1|f2}}, P(V3)
{{main.S2_fare_2017_dollars_rate_7.P_V3_social|pct}}), and 75% of capital charged
(S1 {{main.S1_social_capex_75_rate_7.bcr.1|f2}}, {{main.S1_social_capex_75_rate_7.P_V3_social|pct}};
S2 {{main.S2_social_capex_75_rate_7.bcr.1|f2}}, {{main.S2_social_capex_75_rate_7.P_V3_social|pct}}).

Under S1 at 7%, the present value of costs is a median
{{main.S1_rate_7.pv_capex_soc_b.1|b1}} for construction and
{{main.S1_rate_7.pv_om_soc_b.1|b1}} for operation and rolling stock. Benefits are
{{main.S1_rate_7.pv_cs_b.1|b1}} in consumer surplus, {{main.S1_rate_7.pv_fare_b.1|b1}} in
fares, {{main.S1_rate_7.pv_crash_b.1|b1}} in avoided crashes and
{{main.S1_rate_7.pv_resid_b.1|b1}} in residual value. Year-ten revenue is a median
{{main.S1_rate_7.revenue_y10.1|b1}} against {{main.S1_rate_7.om_y10.1|b1}} of operating cost.

## 8. Conditions and interventions

**Break-even frontiers (C6.1).** A grid of as-built capital cost ($10-60
billion) and demand multiplier (0.5-4 times the base travel markets), 3,000
draws per cell, for each test and structure. The multiplier scales the travel
market; ridership within a row still varies (in S1 at four times the market,
year-ten riders run {{G6_frontier.S1.row_rider_spread.8.riders_y10.0|f1}} to
{{G6_frontier.S1.row_rider_spread.8.riders_y10.2|f1}} million), so a cell is not the chance
of passing for a line known to carry its row's median. The largest as-built
cost with at least an even chance:

| Test | S1 riders (median) | S1 cost | S2 riders (median) | S2 cost |
|---|---|---|---|---|
| V3 at 7% | {{G6_frontier.S1.thresholds.P_V3_7pct.6.riders_y10_median|f1}} | {{G6_frontier.S1.thresholds.P_V3_7pct.6.max_capex_b_for_half|b1}} | {{G6_frontier.S2.thresholds.P_V3_7pct.6.riders_y10_median|f1}} | {{G6_frontier.S2.thresholds.P_V3_7pct.6.max_capex_b_for_half|b1}} |
| V3 at 7% | {{G6_frontier.S1.thresholds.P_V3_7pct.8.riders_y10_median|f1}} | {{G6_frontier.S1.thresholds.P_V3_7pct.8.max_capex_b_for_half|b1}} | {{G6_frontier.S2.thresholds.P_V3_7pct.8.riders_y10_median|f1}} | {{G6_frontier.S2.thresholds.P_V3_7pct.8.max_capex_b_for_half|b1}} |
| V3 at 3.1% | {{G6_frontier.S1.thresholds.P_V3_3_1pct.2.riders_y10_median|f1}} | {{G6_frontier.S1.thresholds.P_V3_3_1pct.2.max_capex_b_for_half|b1}} | {{G6_frontier.S2.thresholds.P_V3_3_1pct.2.riders_y10_median|f1}} | {{G6_frontier.S2.thresholds.P_V3_3_1pct.2.max_capex_b_for_half|b1}} |
| V2 | {{G6_frontier.S1.thresholds.P_V2.8.riders_y10_median|f1}} | {{G6_frontier.S1.thresholds.P_V2.8.max_capex_b_for_half|b1}} | {{G6_frontier.S2.thresholds.P_V2.6.riders_y10_median|f1}} | {{G6_frontier.S2.thresholds.P_V2.6.max_capex_b_for_half|b1}} |

Cells near 50% are subject to simulation noise of about one point.

**All-viaduct (C6.2).** With viaduct at 1.4-3.0 times embankment cost per mile
(World Bank 2014, China [@worldbank_2014]) and the line itself 45-65% of capital (assumed), moving
from 55% to 100% viaduct adds {{G6_elevated.premium_share_of_capex.1|pc0}}
({{G6_elevated.premium_share_of_capex.0|pc0}}-{{G6_elevated.premium_share_of_capex.2|pc0}}) to
capital cost, about {{G6_elevated.premium_b_at_40b.1|b1}} on a $40 billion line. Land,
crossing and drainage savings would have to match that. No published land cost
for the project exists to test it, so C6.2 is answered as the saving required.

**Robustness (third review round).** An outside reviewer asked for checks
the first two rounds did not run. Each is a sensitivity; the base case is
unchanged.

| Check | Median ratio at 7% | P(V3) at 7% | At 3.1% |
|---|---|---|---|
| S1, reference fare $75 | {{G7_robustness.S1_ref_fare_75.bcr.1|f2}} | {{G7_robustness.S1_ref_fare_75.P_V3|pct}} | |
| S1, reference fare $125 (base) | {{G7_robustness.S1_ref_fare_125.bcr.1|f2}} | {{G7_robustness.S1_ref_fare_125.P_V3|pct}} | |
| S1, reference fare $175 | {{G7_robustness.S1_ref_fare_175.bcr.1|f2}} | {{G7_robustness.S1_ref_fare_175.P_V3|pct}} | |
| S1, no overrun and 75% of capital | {{G7_robustness.S1_capital_low_rate_7.bcr.1|f2}} | {{G7_robustness.S1_capital_low_rate_7.P_V3|pct}} | {{G7_robustness.S1_capital_low_rate_3_1.P_V3|pct}} (ratio {{G7_robustness.S1_capital_low_rate_3_1.bcr.1|f2}}) |
| S2, no overrun and 75% of capital | {{G7_robustness.S2_capital_low_rate_7.bcr.1|f2}} | {{G7_robustness.S2_capital_low_rate_7.P_V3|pct}} | {{G7_robustness.S2_capital_low_rate_3_1.P_V3|pct}} (ratio {{G7_robustness.S2_capital_low_rate_3_1.bcr.1|f2}}) |
| S2, forecast at face value (ratio 1), base capital | {{G7_robustness.S2_q1_rate_7.bcr.1|f2}} | {{G7_robustness.S2_q1_rate_7.P_V3|pct}} | {{G7_robustness.S2_q1_rate_3_1.P_V3|pct}} (ratio {{G7_robustness.S2_q1_rate_3_1.bcr.1|f2}}) |
| S2, half the shortfall closes by year 10 | {{G7_robustness.S2_catchup50_rate_7.bcr.1|f2}} | {{G7_robustness.S2_catchup50_rate_7.P_V3|pct}} | {{G7_robustness.S2_catchup50_rate_3_1.P_V3|pct}} (ratio {{G7_robustness.S2_catchup50_rate_3_1.bcr.1|f2}}) |
| S1, airlines lose all fare revenue as profit (bound) | {{G7_robustness.S1_airline_margin_100.bcr.1|f2}} | {{G7_robustness.S1_airline_margin_100.P_V3|pct}} | |
| S1, business travelers less price sensitive | {{G7_robustness.S1_heterogeneous.bcr.1|f2}} | {{G7_robustness.S1_heterogeneous.P_V3|pct}} | |

The reference fare does not change ridership; it sets the dollar scale of
surplus per rider (a median {{G7_robustness.S1_ref_fare_75.cs_per_rider.1|d0}} at $75,
{{G7_robustness.S1_ref_fare_175.cs_per_rider.1|d0}} at $175). Letting business travelers be
less price sensitive than leisure travelers, with the same riders and the same
aggregate elasticity, raises surplus per rider from
{{G7_robustness.S1_heterogeneous.cs_per_rider_base.1|d0}} to {{G7_robustness.S1_heterogeneous.cs_per_rider.1|d0}}.

Operating cash: in S1 the first year of service loses money in
{{G7_robustness.S1_operating.share_cash_negative_y1|pc0}} of draws (median
{{G7_robustness.S1_operating.cash_y1_m.1|m0}}) and the fifth year in
{{G7_robustness.S1_operating.share_cash_negative_y5|pc0}}; in S2,
{{G7_robustness.S2_operating.share_cash_negative_y1|pc0}} and
{{G7_robustness.S2_operating.share_cash_negative_y5|pc0}}. The operator's worst cumulative cash
position, which someone must finance, reaches
{{G7_robustness.S1_operating.worst_cum_cash_b.0|b1}} at the 5th percentile in S1. With all
operating costs 25% higher, P(V1) falls from
{{G7_robustness.S1_operating.P_V1_base|pc0}} to {{G7_robustness.S1_operating.P_V1_om_x1_25|pc0}} (S1); with
50% higher, to {{G7_robustness.S1_operating.P_V1_om_x1_50|pc0}}. The operating cost ranges were
set to bracket California's and Brightline's figures [@chsra_2026_draft_bp; @wusf_2026_01_27], so this is the most
fragile of the three tests.

**Fares (C6.3).** The single fare that maximizes the share of draws passing V1
is {{G6_fares.S1.best_common_fare|d0}} (S1), passing in {{G6_fares.S1.P_V1_at_best_common_fare|pct}},
and {{G6_fares.S2.best_common_fare|d0}} (S2), passing in {{G6_fares.S2.P_V1_at_best_common_fare|pct}}.
Choosing each draw's own best fare with hindsight gives an upper bound of
{{G6_fares.S1.P_V1_perfect_information_bound|pct}} (S1). The revenue-maximizing fare is a
median {{G6_fares.S1.revenue_max_fare.1|d0}} with a wide spread ({{G6_fares.S1.revenue_max_fare.0|d0}}
to {{G6_fares.S1.revenue_max_fare.2|d0}}). The single fare that maximizes expected net social benefit is
{{G6_fares.S1.social_best_common_fare|d0}}, near the marginal cost of a passenger.
The grid runs from $10 to $500.

**Financing (C6.4, partly met).** The criterion asked for grant shares, RRIF
loans against private activity bonds, and value capture. What was done is
narrower: three costs of capital applied to the same cash flows, plus value
capture, giving the share of construction the line's own cash can carry. No
debt schedule, coverage ratio or tax treatment was modeled. At the real
Treasury rate of 3.2% (a RRIF-style loan) [@fred_dfii30; @fr_2024_rrif], P(V2) is
{{G6_financing.S1.treasury_real_3_2pct.P_V2|pct}} (S1) and
{{G6_financing.S2.treasury_real_3_2pct.P_V2|pct}} (S2). With capital at no cost at all, it
is {{G6_financing.S1.zero_cost_capital.P_V2|pct}} and {{G6_financing.S2.zero_cost_capital.P_V2|pct}}.
Value capture up to $2 billion is included throughout. Among the structures
tested, only free capital with the reference-class demand gives the line a
meaningful chance of repaying itself; otherwise financing decides who absorbs
the loss.

**Energy (C6.5).** Traction electricity is a median {{G6_energy.gwh_y10.1|f0}}
GWh a year, worth {{G6_energy.generator_revenue_y10_musd.1|m0}} at the 2024 ERCOT wholesale price
of $34 per MWh [@potomac_2024_som] (the retail industrial price also pays for wires and is not
what generators receive). Net
CO2 avoided is a median {{G6_energy.co2_kt_y10_net_avoided_upper_bound.1|f0}} thousand
tonnes a year on the generous assumption that every diverted air passenger
removes a seat (90% interval {{G6_energy.co2_kt_y10_net_avoided_upper_bound.0|f0}} to
{{G6_energy.co2_kt_y10_net_avoided_upper_bound.2|f0}}), after {{G6_energy.co2_kt_y10_rail_electricity.1|f0}} thousand tonnes for the
train's electricity at the ERCOT average emission rate [@epa_egrid2023]. Construction emissions
are not counted. Generators have little
to gain from electricity sales; any interest would be in construction or
station development, which this study does not value.

**Texas Triangle screen (C6.6).** Each pair as a stand-alone line, with
highway-distance route lengths, the same cost per mile and fare per mile, NHTS
2022 car trips over 50 miles and 2025 air O&D [@nhts_od; @dot_airfare_t6]. Median benefit-cost ratios at
7%: Dallas-Houston {{G6_triangle.Dallas-Houston.bcr.1|f2}}, Dallas-Austin
{{G6_triangle.Dallas-Austin.bcr.1|f2}}, Dallas-San Antonio
{{G6_triangle.Dallas-San Antonio.bcr.1|f2}}, Houston-Austin
{{G6_triangle.Houston-Austin.bcr.1|f2}}, Houston-San Antonio
{{G6_triangle.Houston-San Antonio.bcr.1|f2}}, Austin-San Antonio
{{G6_triangle.Austin-San Antonio.bcr.1|f2}}. The last rests on a car-diversion
prior from 200-300 mile corridors applied to an 80-mile one and should not be
read as a ranking. This screen scales one design's cost and demand model to
other routes; it cannot say which line, station plan or speed would be the
best first build, and it compares no cheaper, slower alternative.

## 9. Paying for it: driving costs, fares, other revenue and taxes

This section was added after the first eight, at the author's request, with
its criteria (G9) written before the numbers. It asks whether the line could be
paid for in other ways, and who would pay.

### 9.1 What driving costs (C9.2)

A 2024 Toyota Camry LE with the 2.5-liter engine, the last model year sold
without a hybrid, is rated 39 mpg on the highway. At 75 mph that is about
{{G9_driving.mpg.at_75mph|f1}} mpg, from rescaling fueleconomy.gov's speed curve on the assumption
(not from a source) that the label holds at 65 mph. The round trip
from downtown Houston to downtown Dallas is {{G9_driving.round_trip_miles|f0}} miles by road (OSRM
routing on OpenStreetMap; no TxDOT figure was found). With Texas regular at
${{G9_driving.gas_price.now|f2}} a gallon (EIA, week of November 30, 2026):

| Round trip, one car | Low | Central | High |
|---|---|---|---|
| Gasoline only | {{G9_driving.fuel.low|d0}} | {{G9_driving.fuel.central|d0}} | {{G9_driving.fuel.high|d0}} |
| Gasoline, wear and extra depreciation | {{G9_driving.marginal.low|d0}} | {{G9_driving.marginal.central|d0}} | {{G9_driving.marginal.high|d0}} |
| Full cost at the IRS 2025 rate (70 cents a mile) | | {{G9_driving.full.irs_2025|d0}} | |

The low column is 39 mpg at the year's lowest price ($2.32); the high column is
80 mph at the year's highest ($3.96). To DFW Airport instead of downtown Dallas
the gasoline is about {{G9_driving.fuel_dfw_central|d0}}.

Most people decide on the gasoline. Against {{G9_driving.fuel.central|d0}}, a $40 fare is $80
round trip for one person, $160 for two and $320 for a family of four. On
full cost a solo traveler comes out ahead on the train at any fare up to about
$165 each way; on gasoline alone, a party of two is better off driving at any
fare above about $11, and a family of four above about $6. The
train's market is the solo business or weekend traveler who values two hours of
free time, and the person who would otherwise fly; families driving to see
relatives are mostly out of reach. The model does not use this calculation
directly (its car diversion is a prior), but it agrees in direction: at $40 the
diversion model draws a median {{G9_fares.S1.one_fare_40.riders_car_y10.1|f1}} million riders from cars in year ten,
against {{G9_fares.S1.one_fare_reference.riders_car_y10.1|f1}} million at $125.

### 9.2 Tiered fares (C9.3)

Riders are split into business, leisure and income-qualified travelers, each
with its own price sensitivity, and first class is offered as an upgrade
inside the train. The split is calibrated so that, at one common fare, riders
and the overall fare elasticity equal the main model's exactly (tested). The
anchors are sourced: business is 23-26% of the corridor's trips (the sponsor's
survey), leisure travelers are 1.8 to 3 times as price sensitive as business
travelers (UK rail and short-haul air reviews), Brightline sells Premium to 17%
of long-distance riders at about $56 over its standard fare (while its Premium
cars sold out, so that share understates demand), 15-41% of eligible people
enroll in income-qualified transit fares (ORCA LIFT, NYC Fair Fares),
administration runs about $18 a year per enrollee (NYC Fair Fares) to $87 (King
County's subsidized annual pass), spread here over an assumed 3-6 intercity
trips a year, and a first-class seat takes the room of 1.77 standard seats in
Texas Central's car layout. With a first-class fare the operator is assumed to
size the premium cabin to demand, so capacity is counted against an
all-economy train of 424 seats instead of the planned 376. How closely
riders treat the two cabins as substitutes has no source and is a labeled
assumption; treating them as unrelated products invents riders and is shown
as a bound. Non-fare revenue is per rider here (Brightline's $4.52 to $9.56)
instead of a share of the fare, so a $40 fare does not shrink it.

| Diversion model (S1) | Riders, yr 10 | First class | Avg fare | Running costs covered | Ratio | P(V3) |
|---|---|---|---|---|---|---|
| One fare, $125 | {{G9_fares.S1.one_fare_reference.riders_y10.1|f1}}M | | {{G9_fares.S1.one_fare_reference.avg_fare_y10.1|d0}} | {{G9_fares.S1.one_fare_reference.P_V1|pct}} | {{G9_fares.S1.one_fare_reference.bcr.1|f2}} | {{G9_fares.S1.one_fare_reference.P_V3|pct}} |
| One fare, $40 | {{G9_fares.S1.one_fare_40.riders_y10.1|f1}}M | | {{G9_fares.S1.one_fare_40.avg_fare_y10.1|d0}} | {{G9_fares.S1.one_fare_40.P_V1|pct}} | {{G9_fares.S1.one_fare_40.bcr.1|f2}} | {{G9_fares.S1.one_fare_40.P_V3|pct}} |
| $40, $20 income card | {{G9_fares.S1.proposal_40_20.riders_y10.1|f1}}M | | {{G9_fares.S1.proposal_40_20.avg_fare_y10.1|d0}} | {{G9_fares.S1.proposal_40_20.P_V1|pct}} | {{G9_fares.S1.proposal_40_20.bcr.1|f2}} | {{G9_fares.S1.proposal_40_20.P_V3|pct}} |
| $40, $20 card, first class $75 | {{G9_fares.S1.proposal_40_20_first_75.riders_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_75.riders_first_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_75.avg_fare_y10.1|d0}} | {{G9_fares.S1.proposal_40_20_first_75.P_V1|pct}} | {{G9_fares.S1.proposal_40_20_first_75.bcr.1|f2}} | {{G9_fares.S1.proposal_40_20_first_75.P_V3|pct}} |
| $40, $20 card, first class $120 | {{G9_fares.S1.proposal_40_20_first_120.riders_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_120.riders_first_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_120.avg_fare_y10.1|d0}} | {{G9_fares.S1.proposal_40_20_first_120.P_V1|pct}} | {{G9_fares.S1.proposal_40_20_first_120.bcr.1|f2}} | {{G9_fares.S1.proposal_40_20_first_120.P_V3|pct}} |
| Best tested for running costs: {{G9_fares.S1.best_for_v1.F_std|d0}}, half price card, first {{G9_fares.S1.best_for_v1.F_first|d0}} | {{G9_fares.S1.best_for_v1.riders_y10.1|f1}}M | {{G9_fares.S1.best_for_v1.riders_first_y10.1|f1}}M | {{G9_fares.S1.best_for_v1.avg_fare_y10.1|d0}} | {{G9_fares.S1.best_for_v1.P_V1|pct}} | {{G9_fares.S1.best_for_v1.bcr.1|f2}} | {{G9_fares.S1.best_for_v1.P_V3|pct}} |

| Reference class (S2) | Riders, yr 10 | First class | Avg fare | Running costs covered | Ratio | P(V3) |
|---|---|---|---|---|---|---|
| One fare, sponsor's $130-180 | {{G9_fares.S2.one_fare_reference.riders_y10.1|f1}}M | | {{G9_fares.S2.one_fare_reference.avg_fare_y10.1|d0}} | {{G9_fares.S2.one_fare_reference.P_V1|pct}} | {{G9_fares.S2.one_fare_reference.bcr.1|f2}} | {{G9_fares.S2.one_fare_reference.P_V3|pct}} |
| One fare, $40 | {{G9_fares.S2.one_fare_40.riders_y10.1|f1}}M | | {{G9_fares.S2.one_fare_40.avg_fare_y10.1|d0}} | {{G9_fares.S2.one_fare_40.P_V1|pct}} | {{G9_fares.S2.one_fare_40.bcr.1|f2}} | {{G9_fares.S2.one_fare_40.P_V3|pct}} |
| $40, $20 card, first class $75 | {{G9_fares.S2.proposal_40_20_first_75.riders_y10.1|f1}}M | {{G9_fares.S2.proposal_40_20_first_75.riders_first_y10.1|f1}}M | {{G9_fares.S2.proposal_40_20_first_75.avg_fare_y10.1|d0}} | {{G9_fares.S2.proposal_40_20_first_75.P_V1|pct}} | {{G9_fares.S2.proposal_40_20_first_75.bcr.1|f2}} | {{G9_fares.S2.proposal_40_20_first_75.P_V3|pct}} |
| Best tested for running costs: {{G9_fares.S2.best_for_v1.F_std|d0}}, half price card, first {{G9_fares.S2.best_for_v1.F_first|d0}} | {{G9_fares.S2.best_for_v1.riders_y10.1|f1}}M | {{G9_fares.S2.best_for_v1.riders_first_y10.1|f1}}M | {{G9_fares.S2.best_for_v1.avg_fare_y10.1|d0}} | {{G9_fares.S2.best_for_v1.P_V1|pct}} | {{G9_fares.S2.best_for_v1.bcr.1|f2}} | {{G9_fares.S2.best_for_v1.P_V3|pct}} |

"Running costs covered" is the operating test (V1). Construction is repaid in
none of these structures (P(V2) below 1% in every row). What the tables say:

- A $40 fare roughly doubles ridership and lifts the social ratio a little,
  because a cheaper ticket serves more people at nearly the same cost. It also
  turns the operating test from likely to unlikely. At $40 the public would be
  paying to run the trains as well as to build them.
- The $20 income-qualified card adds about {{G9_fares.S1.proposal_40_20.riders_low_y10.1|f1}} million discounted trips a year
  in S1. It barely moves ridership or the social ratio, and it costs the
  operating test ({{G9_fares.S1.one_fare_40.P_V1|pct}} to {{G9_fares.S1.proposal_40_20.P_V1|pct}} of draws), through the
  discount itself, leakage to people who are not eligible, and administration
  (an assumed $3-30 a discounted trip).
- First class earns its space. Added to the $40 and $20 fares at $75, it
  carries about a quarter of riders and lifts the operating test from
  {{G9_fares.S1.proposal_40_20.P_V1|pct}} to {{G9_fares.S1.proposal_40_20_first_75.P_V1|pct}} of draws. At $120 it carries
  fewer and brings in less fare revenue, but the operating test does better still,
  because each first-class seat takes the room of 1.77 standard seats and
  costs more to serve. Price discrimination at a higher standard fare helps
  the operating and social tests a little at once: the best structure tested
  ({{G9_fares.S1.best_for_v1.F_std|d0}} standard, half price with the income card, {{G9_fares.S1.best_for_v1.F_first|d0}} first class)
  covers running costs in {{G9_fares.S1.best_for_v1.P_V1|pct}} of S1 draws against {{G9_fares.S1.one_fare_reference.P_V1|pct}} for one fare.
  It does not touch the construction gap.
- If the two cabins are treated as unrelated products, the $75 first-class
  case gains {{G9_fares.S1.proposal_first_75_nest_1.riders_y10.1|f1}} million riders against {{G9_fares.S1.proposal_40_20_first_75.riders_y10.1|f1}} million; that
  gap is a modeling artifact, not evidence.
- Ratios in this section come from a model in which business travelers are
  less price sensitive, so they sit a little above the main results (section
  8); compare rows within a table, not across sections. The first-class
  calibration uses Brightline's sales while its Premium cars were full, so
  first-class demand here is, if anything, understated.

### 9.3 Other revenue (C9.4)

Year-ten revenue beyond tickets at the $40/$20/$75 structure, S1 medians:
food, parking, sponsorship, advertising and other station sales
{{G9_fares.S1.extras_y10_m.ancillary.1|m0}} (Brightline's $4.52-9.56 per rider; station naming
deals, $0.2-1.0 million a year each in transit, would sit inside its
sponsorship line and are not added again); a co-brand credit card
{{G9_fares.S1.extras_y10_m.card.1|m0}} (assumed 0-25% of what American Airlines receives per
passenger from its card partner, $27.68; Brightline's Capital One terms are not
public; part of an airline's card income buys award seats that displace paid
fares, and that is not deducted, so this is an upper range); fiber on the
right-of-way {{G9_fares.S1.extras_y10_m.fiber.1|m0}} (state DOT and MBTA rate cards,
$488-18,480 a mile a year). A transmission tenant is set to zero: ERCOT's
planned 765-kV path to Houston does not follow this alignment (if one
appeared, 240 miles at $7,920-21,700 a mile would be $1.9-5.2 million a year).
The total is about {{G9_fares.S1.extras_y10_m.total.1|m0}} a year. It matters for the operating
test: without the card and the fiber lease the $40 proposal covers running
costs in {{G9_fares.S1.proposal_first_75_no_extras.P_V1|pct}} of draws instead of {{G9_fares.S1.proposal_40_20_first_75.P_V1|pct}}. Against a construction
gap of tens of billions it is a rounding error. The social test leaves these
payments out, as it leaves out the ancillary revenue in the main model: most
of them are transfers that would be spent elsewhere.

A card program is worth more if the railway is part of a larger loyalty
network (an airline partner, a hotel group) than as a single 240-mile line.
None of the airline figures transfer directly.

### 9.4 Taxes (C9.1)

Annual yields at today's prices, assuming no one changes what they buy (an
upper bound):

| Tax | A year |
|---|---|
| 2% on groceries, statewide, less SNAP purchases | {{G9_funding.yields_b.grocery_2pct_state|b1}} ({{G9_funding.yields_b.interval_grocery_2pct_state.0|b1}}-{{G9_funding.yields_b.interval_grocery_2pct_state.2|b1}}) |
| 2% on gasoline, statewide | {{G9_funding.yields_b.gasoline_2pct_state|b1}} ({{G9_funding.yields_b.interval_gasoline_2pct_state.0|b1}}-{{G9_funding.yields_b.interval_gasoline_2pct_state.2|b1}}) |
| Both, statewide | {{G9_funding.yields_b.both_2pct_state|b1}} |
| Both, only in the 22 Houston, DFW and Brazos counties ({{G9_funding.yields_b.corridor_pop_share|pc0}} of Texans) | {{G9_funding.yields_b.both_2pct_corridor|b1}} |
| A 25% surcharge on the franchise (business margins) tax | {{G9_funding.yields_b.franchise_25pct_surcharge|b1}} |
| Portland TriMet's 0.82% payroll tax on private wages in the Houston and DFW metros | {{G9_funding.yields_b.payroll_trimet_rate_two_metros|b1}} ({{G9_funding.yields_b.interval_payroll_trimet_rate_two_metros.2|b1}} on all wages) |

The grocery base is the Comptroller's own valuation of the food exemption
($4.30 billion of state tax in fiscal 2025, so about $68.8 billion of
spending) less SNAP purchases, which federal rules keep untaxed (about
{{G9_funding.yields_b.snap_carveout_b|b1}} a year, USDA, August 2026 times twelve); the low end
uses the BLS spending survey instead. Gasoline is FHWA's 14.08 billion gallons at the current price, with the
year's lowest and highest prices as the range; the
franchise tax raised $7.08 billion in fiscal 2025; private wages in the two
metros were $527 billion in 2024 (BLS QCEW).

Collected for 30 years from 2027, growing 1-2% a year in real terms
(assumed), and discounted at a 3.2% real rate, the tax's present value is set
against the construction gap net of 50 years of operating cash. This is a
present-value match, not a bond plan: no debt-service schedule or coverage
test was built. At the study's main fares:

| | S1 | S2 |
|---|---|---|
| Construction gap (present value, 2025) | {{G9_funding.S1_reference_fare_tax_backed_3_2.gap_b.1|b0}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.gap_b.1|b0}} |
| Share of draws in which statewide 2% on both covers it | {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_state|pct}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.P_covers_both_2pct_state|pct}} |
| Same, if the base does not grow | {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_state_no_growth|pct}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.P_covers_both_2pct_state_no_growth|pct}} |
| Same, corridor counties only | {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_corridor|pct}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.P_covers_both_2pct_corridor|pct}} |
| Grocery-only rate that closes the median gap | {{G9_funding.S1_reference_fare_tax_backed_3_2.rate_needed_grocery_pct.1|f1}}% | {{G9_funding.S2_reference_fare_tax_backed_3_2.rate_needed_grocery_pct.1|f1}}% |
| Franchise tax surcharge that closes it | {{G9_funding.S1_reference_fare_tax_backed_3_2.franchise_surcharge_needed_pct.1|f0}}% | {{G9_funding.S2_reference_fare_tax_backed_3_2.franchise_surcharge_needed_pct.1|f0}}% |
| Payroll tax rate in the two metros that closes it | {{G9_funding.S1_reference_fare_tax_backed_3_2.payroll_rate_needed_pct.1|f2}}% | {{G9_funding.S2_reference_fare_tax_backed_3_2.payroll_rate_needed_pct.1|f2}}% |
| Median ratio, with each public dollar (construction and operating shortfall, at the social rate) costing $1.25 | {{G9_funding.S1_reference_fare_tax_backed_3_2.bcr_mcpf_1_25.1|f2}} (from {{G9_funding.S1_reference_fare_tax_backed_3_2.bcr.1|f2}}) | {{G9_funding.S2_reference_fare_tax_backed_3_2.bcr_mcpf_1_25.1|f2}} (from {{G9_funding.S2_reference_fare_tax_backed_3_2.bcr.1|f2}}) |

With the $40 proposal the gap grows to {{G9_funding.S1_proposal_tax_backed_3_2.gap_b.1|b0}} (S1), because the public also
covers operating losses.

So enough money exists. Thirty years of a statewide 2% tax on groceries and
gasoline would match the gap in most draws; a payroll tax in the two metros of
about a quarter to a third of a percent closes the median gap, and Portland's
0.82% closes it in every draw. That answers a different question from the one this study
asks. A tax decides who pays. It does not make the benefits larger than the
costs; raising public money has its own cost (OMB Circular A-94 uses 25 cents
on the dollar), so the ratio falls. Three practical problems follow:

- Gasoline money cannot go to rail. Article 8, Section 7-a of the Texas
  Constitution dedicates all taxes on motor fuels to roads and schools, and the
  Comptroller reads a sales tax on fuel the same way. It would take a
  constitutional amendment.
- Groceries and motor fuel are exempt from sales tax today. Taxing groceries
  may need a two-thirds vote under Article 8, Section 19 (untested), SNAP
  purchases must stay untaxed under federal rules, and Houston and Dallas
  already sit at the 8.25% cap.
- Who pays. A 2% grocery tax would cost the poorest fifth of Texas households
  about {{G9_funding.incidence_pct_income.grocery_2pct.0|f2}}% of income and the richest fifth
  {{G9_funding.incidence_pct_income.grocery_2pct.4|f2}}% (scaled from the Comptroller's incidence study
  of the food exemption, which includes SNAP purchases, so the poorest fifth's
  figure is an upper bound); gasoline,
  {{G9_funding.incidence_pct_income.gasoline_2pct.0|f2}}% and {{G9_funding.incidence_pct_income.gasoline_2pct.4|f2}}%. The households that would
  carry the heaviest burden relative to income are the least likely to ride,
  and a $20 fare for the poorest riders does not offset that.

A business tax is the better-precedented route. London paid for part of
Crossrail with a 2% supplement on larger business properties (about £4
billion), Paris funds its transit with a payroll tax of up to 3.2%, Portland's
TriMet with 0.82%, and Washington's Silver Line put 14% of its first phase on a
commercial property district. A payroll levy of about a quarter to a third of a
percent in the two metro areas closes the median gap; at Portland's 0.82% it
covers the gap in {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_payroll_trimet_rate_two_metros|pct}} of draws. The
standard result in public finance is that a payroll tax is paid largely by
workers through lower wages; no income incidence was computed here for the
payroll or franchise options. Texas has no general payroll tax (employers pay
state unemployment tax on the first $9,000 of each worker's wages) and no law
letting a county or transit authority levy one, and whether the 2019
constitutional ban on a personal income tax would reach a tax on wages is a
question for counsel.

## 10. Why Houston's energy industry might want it (C9.5)

The full evidence memo is `notes/g9_energy.md`. The case, from strongest to
weakest:

- The two metros are specialized in opposite directions. Harris County has
  34,059 oil and gas extraction jobs; Dallas, Tarrant and Collin together have
  5,368. Dallas and Collin have 97,920 computer systems design jobs to Harris
  County's 31,144, and the DFW metro has 2.9 times Houston's software
  developers and 2.5 times its data scientists (BLS, 2024-2025; Austin adds
  more but has no station on this line; these count jobs where people work).
  Energy companies want software and data people; most of those jobs are up
  the road. That complementarity is the
  structural reason for a fast link, and it is real.
- The author's hypothesis, that tech workers who moved to Dallas or Austin from
  California and New York will not move again to Houston and would commute
  some days a week, fits the evidence without being tested by it. About 91,000
  Houston-area jobs are held by DFW residents in Census LEHD records (home and
  work addresses, not commuters); 12% of employees hired since 2020 live more
  than 50 miles from their employer, fully remote workers included, and 30% in
  the information sector (Bloom and coauthors, 2025). Against it: ExxonMobil
  has expected headquarters staff in the office five days a week since 2021,
  which a 240-mile commute cannot meet; Exxon and Chevron are also building
  large engineering and data science centers in Bengaluru; and IRS records show
  fewer Californians moving to the DFW counties in 2023-24 than in 2021-22
  (the IRS changed its matching method between those years).
  Whether firms still expect people to prove commitment by moving is not
  something this study found a source for; the five-day attendance policy is
  the documented fact. As illustration only: 2,000 workers riding twice a week would be about 370,000
  trips a year, under 6% of the sponsor's first-year forecast.
- Business travel. About 3.7 million business trips a year cross between the
  two regions (2017, all modes). An air day trip costs about $450 with
  parking; at the sponsor's assumed fare a rail day trip is $260-360 before
  station parking and saves about an hour each way (the fares are in different
  price years, so the gap is indicative). How many of those trips are energy business is
  not measured.
- Headquarters consolidation. Exxon left Irving for Spring, Chevron is moving
  from California, and others followed in 2026. Consolidation raises the value
  of a link for staff left in North Texas after mergers, and also shows that
  the largest firms have chosen to bring people to Houston rather than run two
  headquarters.
- Eminent domain. The Texas Pipeline Association filed in support of Texas
  Central's legal position in *Miles* (2022), because the same condemnation
  rules let pipelines cross private land. This is the best-documented energy
  interest in the project, and it is an interest in the law, not the train.
- Weak or negative: energy finance in Dallas (the largest upstream private
  equity fund family checked is in Houston, and the new Dallas exchanges are
  electronic); construction contracts (the named winners were civil and
  electrical contractors, not energy firms); traction electricity (about $5
  million a year to all generators); a transmission line on the right-of-way
  (ERCOT's planned path runs through East Texas). Lost gasoline sales would be
  about 0.2% of Texas gasoline at the sponsor's ridership, a weak reason to
  oppose the line. Organized landowner opposition is the real one.

One more reason, argued here rather than found in a source: the strongest
version of the talent argument is the household. A data scientist whose spouse
works in Dallas, or whose children are in school there, may be a hire a
Houston firm cannot make today, and a 90-minute train would let that household keep
two jobs in two cities on a two- or three-day office schedule. No source sizes
it. If energy firms believe it, the test is cheap: commit to a corporate pass
program or a station sponsorship before construction. This study found no
public record of any doing so.

{{@panel}}

## 12. Gates and acceptance criteria

{{@gate_log}}

## 13. Adversarial review

{{@g7_review}}

## 14. Limitations and reproducibility

Limitations:

- The car diversion share is a prior that does not respond to rail travel
  time, frequency or station location. No US revealed-preference data on
  drivers switching to 200-mph rail exist, and the sponsor's Texas
  stated-preference survey is not public. A real mode-choice model by origin,
  purpose and party size could change the verdict.
- The dollar scale of user benefits is set by the assumed reference fare
  (section 8), not measured.
- The reference-class ratio is measured in the first year of operation and
  applied to every later year.
- Operating viability is a present value; early-year losses and the working
  capital to cover them are reported but not financed. Renewal of track,
  signals and power is inside the per-mile maintenance allowance, not a
  separate schedule.
- Airlines' lost profit, congestion relief for remaining drivers and
  government tax receipts are not in the social test.
- Capital cost is anchored on top-down totals with different scopes, not a
  line-item estimate. The civil works share is from the 2019 FEIS [@fra_feis_2020_vol2].
- Operating cost is built from foreign and Californian benchmarks [@worldbank_2019; @campos_2007_review; @campos_2007_cost; @chsra_2026_draft_bp]. It decides
  the operating test.
- The logit valuation of user benefits and a USDOT value-of-time diagnostic
  disagree about sixfold at the median.
- The sponsor's fares are taken from its consultant without a price year [@fra_feis_2020_appj], and
  the social verdict on the sponsor's own case turns on it.
- Capital is charged all-in; financing and transfers inside it are not removed.
- Brightline's frequency and capacity are not modeled in the Florida check, so
  its shortfall cannot be attributed to the car prior alone.
- Station access, frequency effects on demand and network effects are not
  modeled.
- Inputs are independent; correlated risks (overrun with delay, demand with
  growth) are not modeled.
- Wider economic benefits are a fixed-share sensitivity, not a model.
- Section 9's fare tiers rest on transferred evidence: business shares from
  the sponsor's survey [@fra_feis_2020_appj], elasticity ratios from UK rail and air [@wardman_shires_2003; @trl593; @gillen_finance_canada], first-class
  take-up from Brightline [@brightline_2025_04; @brightline_2025_05; @brightline_2025_06; @brightline_2025_07; @brightline_2025_08; @brightline_2025_09; @brightline_2025_10; @brightline_2025_11; @brightline_2025_12], and an assumed nesting of the two cabins. Ridership
  is by city pair, not by station, and the Dallas station's last mile is not
  priced.
- Tax yields are static (no change in what people buy) and use statewide
  bases scaled by population for the corridor counties. The legal readings
  are the Comptroller's and the constitution's text [@txcpa_incidence_2025; @tx_const_art8], not counsel's.
- Section 11's panel is role-play by a language model from one fact sheet.
- The 2025 air figure straddles a change in the DOT sample from 10% to 40% [@bts_od40].

Reproducibility: `scripts/run_all.py` regenerates `results/results.json` from
the processed data in about five minutes; `scripts/render.py` fills the numbers in
this paper and the web page from that file; `pytest` runs {{meta.n_tests|int}}
tests. The `scripts/fetch_*.py` acquisition scripts rebuild the downloaded
datasets from their sources and re-hash every raw file; raw TxDOT data are not
redistributed. The literature tables (`air_rail_share.csv`,
`cost_benchmarks.csv`) and the Brightline inputs were compiled by hand from the
cited documents, with a verbatim quote for each value, and are not rebuilt by
script. The section 9 and 10 input tables (`g9_*_inputs.csv`) were compiled
from downloaded files with provenance records; their builder scripts are kept
in `scripts/g9_builders/` but are not part of the one-command rebuild, and the
BLS wage table is rebuilt by `scripts/fetch_g9_qcew.py`. Python 3.11+, numpy, scipy, pandas. Results generated
{{meta.generated_utc|raw}}.

### Parameters

{{@param_table}}

### References

{{@references}}

Verbatim quotes for each source are in the notes/ folder of the reproduction package.
