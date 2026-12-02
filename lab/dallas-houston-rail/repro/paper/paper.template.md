# Would high-speed rail between Dallas and Houston pay off?

An independent probabilistic assessment from public data

Taylor Bosier. Draft of December 2, 2026. Not peer reviewed.

## Executive summary

Texas Central's Dallas-Houston high-speed line is about 240 miles, 55% on
viaduct, with an 84-minute timetable. Its federal planning grant was canceled
in April 2025 with a cost estimate of "over $40 billion". This study asks
whether the line is viable, and under what conditions it would become viable,
using only public data.

Viable means three different things, and this study tests each one. The
percentages below are the share of 20,000 simulated futures in which the line
passes, under a diversion model of demand and a reference-class model. They are
conditional on the model's assumptions.

- **Operations.** Do fares and other revenue cover running, maintaining and
  replacing the trains? Probably: {{main.S1_rate_7.P_V1_operating|pct}} and
  {{main.S2_rate_7.P_V1_operating|pct}}.
- **Finance.** Does the line repay its construction cost at a market cost of
  capital with no public money? No: {{main.S1_rate_7.P_V2_financial|pct}} and
  {{main.S2_rate_7.P_V2_financial|pct}}. Fares and station development would fund a
  median {{G6_financing.S1.market_wacc.share_of_capex_fares_can_fund.1|pc0}} to
  {{G6_financing.S2.market_wacc.share_of_capex_fares_can_fund.1|pc0}} of construction.
- **Society.** Do benefits to travelers and the public exceed all costs?
  Unlikely. At the 7% real discount rate USDOT's guidance has required since May 2025:
  {{main.S1_rate_7.P_V3_social|pct}} and {{main.S2_rate_7.P_V3_social|pct}}, with median
  benefit-cost ratios (USDOT convention: benefits net of operating costs over capital)
  of {{main.S1_rate_7.bcr.1|f2}} and {{main.S2_rate_7.bcr.1|f2}}. At the
  3.1% rate of the 2023-24 guidance: {{main.S1_rate_3_1.P_V3_social|pct}} and
  {{main.S2_rate_3_1.P_V3_social|pct}}.

Four findings matter more than the headline:

1. The corridor is a driving market. About {{inputs.air_per_day_2025|f0}} people a day
   flew between the two metro areas in 2025, 0.66 million one-way trips a year
   and 26% fewer than in 2019. Car trips are 9 to 16.5 million a year. Whether
   drivers switch decides almost everything, and no Texas evidence on that exists.
2. The case for the line rests on the sponsor's forecast. Taken at face value,
   with its assumed $130-180 fares, a $30 billion line and no overrun, it gives a
   benefit-cost ratio of {{G2_baselines.sponsor_face_value_30b.bcr.1|f2}} at 7%, passing in
   {{G2_baselines.sponsor_face_value_30b.P_V3_social|pct}} of draws, or
   {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.bcr.1|f2}} and
   {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.P_V3_social|pct}} if those fares are 2017
   dollars. The forecast also assigns more riders to diversion from air than the
   2025 air market contains, and rail forecasts have historically come in about
   40% short.
3. An even chance of passing the social test at 7% needs a travel market where
   median ridership is about {{G6_frontier.S1.thresholds.P_V3_7pct.6.riders_y10_median|f1}} million a year and an as-built cost of
   {{G6_frontier.S1.thresholds.P_V3_7pct.6.max_capex_b_for_half|b1}} or less (diversion model), or about {{G6_frontier.S2.thresholds.P_V3_7pct.6.riders_y10_median|f1}} million at
   {{G6_frontier.S2.thresholds.P_V3_7pct.6.max_capex_b_for_half|b1}} (reference class).
4. Putting the whole line on viaduct adds a median
   {{G6_elevated.premium_share_of_capex.1|pc0}} to capital cost. Traction power
   would earn generators about {{G6_energy.generator_revenue_y10_musd.1|m0}} a year.

Several modeling choices lean toward the railway and two lean against it
(section 5). The financial verdict survives each of them. The social verdict
survives each of them at 7% except the sponsor's own ridership forecast.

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
  value, at the USDOT real discount rate, exceeds 1.

The gates, acceptance criteria and their outcomes are in section 9. Two
criteria (C4.2 and C6.4) were not met as written and are recorded there with
the reasons.

## 2. What is already known

The project is documented in the FRA Final Environmental Impact Statement and
Record of Decision (2020): about 240 miles; 129 miles of viaduct, 79 of
embankment and 27 of cut; no grade crossings; stations at Dallas (by I-30, south
of downtown), Brazos Valley (Roans Prairie) and Houston (Northwest Mall, at US
290 and I-610); an 80-minute simulated run time, 84 with schedule margin;
N700-series Shinkansen technology. The Texas Supreme Court upheld the company's
eminent-domain authority in *Miles v. Texas Central* (2022). About 500 of about
2,000 parcels had been acquired by 2025. USDOT terminated the $63.9 million
Corridor ID grant to Amtrak on April 14, 2025, saying the capital cost "is now
believed to be over $40 billion". In January 2025 the Japanese investors were
bought out and the company renamed. As of September 2026 there is no financing,
no track and no timeline.

Published cost estimates rose from $10 billion (early), $12 billion (2017),
$16-19 billion in 2019 dollars for construction (FEIS), $30 billion all-in
(2020), $33.4 billion (ENR, 2024), to over $40 billion (USDOT, 2025).

The sponsor's ridership forecast (L.E.K. Consulting, paid by Texas Central;
AECOM reviewed the method only) is 6.5 million riders in 2029 and 13.6 million
in 2050, with 73% of 2029 riders drawn from cars, 14% from air and the rest
induced or from growth. Its own sensitivity runs span only ±18%.

The international evidence on air-rail competition is that rail journey time
dominates: rail takes 80-91% of the air-plus-rail market at 2 to 2.25 hours
and about 60% at 3 to 3.5 hours. Evidence on diversion from cars is much
thinner. On Madrid-Seville about 25% of AVE riders came from cars, on
Paris-Lyon about 15%; the sponsor's 73% is far outside both.

De Rus and Nash put the first-year demand that makes a 500 km line socially
viable at 6 million or more passengers in the best cases and 9 million with high
costs, at construction costs of €12-40 million per km and 3-5% discount rates.
Texas sits at about $44 million per km on the FEIS figure and about $104 million
per km on USDOT's.

Flyvbjerg, Holm and Buhl report rail cost overruns averaging 44.7% (SD 38.4,
n = 58). For ridership (2005) they report actual traffic 39.5% below forecast on
average across all 27 rail projects (SD 52.4), or 51.4% below (SD 28.1) for the
25 left after excluding two German outliers; 84% of rail projects were more than
20% short. Brightline Florida, the only modern private intercity line in
the US, carried 2.05, 2.76 and 3.12 million riders in 2023-2025, about 40-60%
of its forecasts. Its parent companies filed for Chapter 11 on September 24,
2026.

**Research gap.** No independent, probabilistic and reproducible model of the
corridor exists. The only full published benefit-cost analysis is a student
practicum (ratio 0.70). The sponsor's $36 billion economic-impact claim was
never released. None of the published work separates operating, financial and
social viability, applies USDOT's 2025 guidance (7%, no carbon value), or says
what ridership and cost combinations would be needed.

## 3. Data

All raw files are stored with a provenance record (URL, query, retrieval time,
SHA-256, size, terms) and can be re-fetched by script.

| Dataset | Use | Notes |
|---|---|---|
| DOT Consumer Airfare Report, Tables 1, 1a, 6 (1996 Q1-2026 Q1) | Air O&D passengers and fares | Both directions summed; Table 1 and 6 agree on all 574 rows; sample moved from 10% to 40% in 2025 Q3 |
| BTS T-100 domestic segment (2010-2026) | Flights, seats, connecting share | Local O&D is 28-31% of on-board passengers |
| TxDOT AADT annuals (2006-2025), 891 stations | Plausibility bound on car trips | Not redistributed under TxDOT terms |
| Census PEP Vintage 2025 | MSA populations | |
| FHWA NextGen NHTS OD (2020-2022) | Car person trips by MSA pair | Air counts unreliable (3.2 times DOT) and not used |
| FRA FEIS and ROD, L.E.K. App. J | Project design, sponsor forecast | |
| 14 published air-rail share observations, 9 pairs | Air diversion curve | |
| Cost benchmarks, 164 rows | Capital, O&M, rolling stock, energy, finance | Each with quote and price year |
| USDOT BCA guidance Dec 2025, FHWA, TxDOT, AAA, EIA, eGRID, FRED | Unit values | |

## 4. Baselines

Before any Bayesian model, three simple baselines.

The sandbox. A $175 million per mile, 240-mile line costs $42.0 billion; 8
million trips at $100 bring $0.80 billion a year; level debt service at 5% over
40 years is $2.45 billion a year, leaving -$1.65 billion before any operating
cost. The code reproduces these exactly (test `test_sandbox_reproduces_user_numbers`).

Air diversion only. If the train took every air traveler it could and no
drivers, ridership in year ten is a median {{G2_baselines.air_diversion_only.riders_y10.1|f2}}
million and the benefit-cost ratio {{G2_baselines.air_diversion_only.bcr.1|f2}}.

Sponsor forecast at face value, $30 billion, no overrun. Ridership in year ten
is {{G2_baselines.sponsor_face_value_30b.riders_y10.1|f1}} million, the operating ratio
{{G2_baselines.sponsor_face_value_30b.op_ratio_y10.1|f2}}, the financial NPV
{{G2_baselines.sponsor_face_value_30b.npv_fin_b.1|b1}} and the benefit-cost ratio
{{G2_baselines.sponsor_face_value_30b.bcr.1|f2}} (90% interval
{{G2_baselines.sponsor_face_value_30b.bcr.0|f2}} to {{G2_baselines.sponsor_face_value_30b.bcr.2|f2}}),
passing the social test at 7% in {{G2_baselines.sponsor_face_value_30b.P_V3_social|pct}} of draws
and the financial test in {{G2_baselines.sponsor_face_value_30b.P_V2_financial|pct}}. The fare is the
sponsor's assumed $130-180 (FEIS App. J: "with the average fare for
Dallas-Houston being $130 to $180. These fares were assumed by L.E.K."). Its
price year is not stated; read as 2017 dollars (times 1.28 to 2024 dollars on
the CPI-U) the ratio is {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.bcr.1|f2}}, passing in
{{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.P_V3_social|pct}} of draws and the financial
test in {{G2_baselines.sponsor_face_value_30b_fare_2017_dollars.P_V2_financial|pct}}. The sponsor's own
case is therefore close to the social break-even; it is the ridership and cost
assumptions, not the method, that separate it from the central estimates.

## 5. Model

The full equations are in the mathematical appendix. In outline:

**Timeline.** Construction begins 3-6 years after 2025 and lasts 6-10 years,
so the first year of service falls between {{main.S1_rate_7.opening_year.0|int}} and
{{main.S1_rate_7.opening_year.2|int}} (90% interval). Ridership ramps up over the
first three years (50, 75, 90%).

**Markets.** Air O&D is observed (2025, read from the processed DOT data). Car
person trips are estimated, lognormal with 90% of mass between 9.0 and 16.5
million a year, anchored on the two independent estimates. Both grow at a real
1.5% a year (SD 0.5 points), below the sponsor's 2.2-2.5%.

**Demand structure S1, diversion.** The air share is a draw from the posterior
predictive of a conjugate Bayesian regression of logit rail share on rail
journey time, at 1.4 hours plus up to 45 minutes for the Houston station's
location. The observed shares are rail's share of the air-plus-rail market
after the line opened, which includes riders who never flew; using them as the
fraction of air travelers who switch is an assumption that favors the railway.
The car share is a Beta(3, 17) prior, mean 0.15, 90% interval about 0.05-0.29;
it does not depend on rail travel time. Induced trips are 8-30% of riders.

**Demand structure S2, reference class.** The sponsor's forecast path times a
ratio of actual to forecast ridership drawn from a lognormal with the
full-sample moments of Flyvbjerg, Holm and Buhl (mean 0.605, SD 0.524, 27
projects). The 25-project version (mean 0.486, SD 0.281) is run as a
sensitivity. The lognormal matches the mean and SD but puts 77% of mass below
0.8, where the record has about 85% of projects more than 20% short, so it is
somewhat kinder to forecasts than the data. The study measured the years after
opening; applying one ratio to the whole forecast path is an assumption. The
path follows the forecast to 2050 and grows with the travel market after. The
sponsor's 2029 source split (73% car, 14% air, 13% induced or growth) is held
for all years, with air capped at 97% of the air market and the excess moved
to car; car diversion is capped at 97% too, which binds in about 5% of draws
by year ten and loses that excess demand. S2 is calibrated at the sponsor's
assumed fare, $130-180, which is also the fare charged.

**Fares.** Each origin segment is a binary logit between the train and its old
mode, with one cost coefficient across segments, calibrated so that the
aggregate own-fare elasticity at the reference fare ($125 in S1, the sponsor's
fare in S2) equals a draw from
Normal(-0.9, 0.42) truncated to [-2, -0.2]. Consumer surplus is the logit
log-sum. Induced trips are a fixed multiple of diverted trips at every fare,
so total surplus scales by the same multiple and the derivative of surplus
with respect to fare equals minus total ridership (tested). Because the
elasticity is fixed, a higher diversion share implies a larger cost
coefficient and a lower surplus per rider; more forecast demand therefore does
not raise benefits proportionally. This restriction matters most in the
frontier grid.

**Costs.** Capital is a uniform draw between $28 and $42 billion, times one
plus an overrun drawn from Normal(0.447, 0.384) truncated to [-0.2, 2.5] (mean
about 0.486 after truncation). The anchors have different scopes: the $30
billion record-of-decision figure includes financing, contingency and
escalation; USDOT stated no basis; the FEIS construction estimate is $28.3
billion in 2024 dollars on the FHWA highway construction cost index. The range
is a judgment, and the overrun may partly repeat contingency inside it, so a
no-overrun run is reported. Operating cost has three parts: infrastructure
maintenance per route-mile ($0.15-0.5 million), train cost per train-mile
($25-65) and cost per passenger. The year-ten total is a median
{{main.S1_rate_7.om_per_route_mile_y10_m.1|f2}} million per route-mile, between California's
projection for a lighter service and Brightline's reported spending, up to
about twice that. The first 15 trainsets are in the capital cost; more are
bought when service needs them and each is replaced after 30 years. Service is
at least 24-36 trains a day each way, more if the load factor would pass 70%.

**Finance.** Real cost of capital 4-8%. The floor is the 30-year TIPS yield
(3.18% on November 30, 2026); the ceiling reflects Brightline's distressed
borrowing. Value capture is $0-2 billion in present value at opening.

**Social benefit-cost.** Benefits are consumer surplus, fares, avoided car
crashes (about $0.18 per vehicle-mile from Texas rural Interstate rates and
USDOT crash values; drivers may already weigh part of their own risk, so this
may overlap the surplus), residual value of civil works (75-year life, on the
civil share of the construction share of capital) and, in a sensitivity, a 20%
wider-economic-benefit uplift. Costs are construction, operation and rolling
stock. The ratio follows USDOT's December 2025 convention: operating and
rolling-stock costs are netted from benefits in the numerator and capital is
the denominator; the pass/fail test (net present value above zero) is the same
under either convention. The capital charged is the all-in figure, which may
include financing and property taxes that are not resource costs; a run that
charges only 75% of it is reported. Carbon is reported in tonnes but not
monetized, following the December 2025 guidance.

**Which way the judgment calls lean.** Toward the railway: the logit
valuation of user benefits (larger than a USDOT value-of-time calculation at
the median, see section 6), a reference-class distribution with fewer large
misses than the record, treating air-plus-rail share as air diversion, residual
value, value capture, and no cost for the station access penalty beyond travel
time. The full-sample reference class itself cuts both ways: it raises
ridership on average but widens the spread. Against it: market growth below the
sponsor's, and a car-diversion prior centered at 15%, below the roughly 20-22%
anchors. Inputs are sampled independently; no correlation between, say,
overrun and delay is modeled.

All {{meta.n_draws|f0}} draws use one seed ({{meta.seed|int}}). Every parameter
is listed with its class and source in section 11. With 20,000 draws a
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
outside the observed range (1.9-3.5 hours). Because the whole air market is
small, these weaknesses barely move the results.

**Brightline Florida.** {{G5_brightline.summary|raw}}

**Valuation diagnostic.** The logit surplus gives a median
{{G5_vtts_check.logit_cs_per_rider.1|d0}} per rider. A rough calculation with USDOT's
average values of time ($28.20 an hour for long-distance personal travel;
$53.50 and $86.00 for personal and business travel on rail competitive with
air), AAA's 2026 operating cost of 29.04 cents a mile and the rule of a half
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
(World Bank 2014, China) and the line itself 45-65% of capital (assumed), moving
from 55% to 100% viaduct adds {{G6_elevated.premium_share_of_capex.1|pc0}}
({{G6_elevated.premium_share_of_capex.0|pc0}}-{{G6_elevated.premium_share_of_capex.2|pc0}}) to
capital cost, about {{G6_elevated.premium_b_at_40b.1|b1}} on a $40 billion line. Land,
crossing and drainage savings would have to match that. No published land cost
for the project exists to test it, so C6.2 is answered as the saving required.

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
Treasury rate of 3.2% (a RRIF-style loan), P(V2) is
{{G6_financing.S1.treasury_real_3_2pct.P_V2|pct}} (S1) and
{{G6_financing.S2.treasury_real_3_2pct.P_V2|pct}} (S2). With capital at no cost at all, it
is {{G6_financing.S1.zero_cost_capital.P_V2|pct}} and {{G6_financing.S2.zero_cost_capital.P_V2|pct}}.
Value capture up to $2 billion is included throughout. Among the structures
tested, only free capital with the reference-class demand gives the line a
meaningful chance of repaying itself; otherwise financing decides who absorbs
the loss.

**Energy (C6.5).** Traction electricity is a median {{G6_energy.gwh_y10.1|f0}}
GWh a year, worth {{G6_energy.generator_revenue_y10_musd.1|m0}} at $34-63.5 per MWh. Net
CO2 avoided is a median {{G6_energy.co2_kt_y10_net_avoided_upper_bound.1|f0}} thousand
tonnes a year on the generous assumption that every diverted air passenger
removes a seat (90% interval {{G6_energy.co2_kt_y10_net_avoided_upper_bound.0|f0}} to
{{G6_energy.co2_kt_y10_net_avoided_upper_bound.2|f0}}), after {{G6_energy.co2_kt_y10_rail_electricity.1|f0}} thousand tonnes for the
train's electricity at the ERCOT average emission rate. Construction emissions
are not counted. Generators have little
to gain from electricity sales; any interest would be in construction or
station development, which this study does not value.

**Texas Triangle screen (C6.6).** Each pair as a stand-alone line, with
highway-distance route lengths, the same cost per mile and fare per mile, NHTS
2022 car trips over 50 miles and 2025 air O&D. Median benefit-cost ratios at
7%: Dallas-Houston {{G6_triangle.Dallas-Houston.bcr.1|f2}}, Dallas-Austin
{{G6_triangle.Dallas-Austin.bcr.1|f2}}, Dallas-San Antonio
{{G6_triangle.Dallas-San Antonio.bcr.1|f2}}, Houston-Austin
{{G6_triangle.Houston-Austin.bcr.1|f2}}, Houston-San Antonio
{{G6_triangle.Houston-San Antonio.bcr.1|f2}}, Austin-San Antonio
{{G6_triangle.Austin-San Antonio.bcr.1|f2}}. The last rests on a car-diversion
prior from 200-300 mile corridors applied to an 80-mile one and should not be
read as a ranking. No segment is a good first build on this evidence.

## 9. Gates and acceptance criteria

{{@gate_log}}

## 10. Adversarial review

{{@g7_review}}

## 11. Limitations and reproducibility

Limitations:

- The car diversion share is a prior that does not respond to rail travel
  time. No Texas or US revealed-preference data on drivers switching to
  200-mph rail exist.
- Capital cost is anchored on top-down totals with different scopes, not a
  line-item estimate. The civil works share is from the 2019 FEIS.
- Operating cost is built from foreign and Californian benchmarks. It decides
  the operating test.
- The logit valuation of user benefits and a USDOT value-of-time diagnostic
  disagree about sixfold at the median.
- The sponsor's fares are taken from its consultant without a price year, and
  the social verdict on the sponsor's own case turns on it.
- Capital is charged all-in; financing and transfers inside it are not removed.
- Brightline's frequency and capacity are not modeled in the Florida check, so
  its shortfall cannot be attributed to the car prior alone.
- Station access, frequency effects on demand and network effects are not
  modeled.
- Inputs are independent; correlated risks (overrun with delay, demand with
  growth) are not modeled.
- Wider economic benefits are a fixed-share sensitivity, not a model.
- The 2025 air figure straddles a change in the DOT sample from 10% to 40%.

Reproducibility: `scripts/run_all.py` regenerates `results/results.json` from
the processed data in about a minute; `scripts/render.py` fills the numbers in
this paper and the web page from that file; `pytest` runs {{meta.n_tests|int}}
tests. The `scripts/fetch_*.py` acquisition scripts rebuild the downloaded
datasets from their sources and re-hash every raw file; raw TxDOT data are not
redistributed. The literature tables (`air_rail_share.csv`,
`cost_benchmarks.csv`) and the Brightline inputs were compiled by hand from the
cited documents, with a verbatim quote for each value, and are not rebuilt by
script. Python 3.11+, numpy, scipy, pandas. Results generated
{{meta.generated_utc|raw}}.

### Parameters

{{@param_table}}

### Sources

The full source list, with verbatim quotes, is in `notes/g0_literature.md`,
`notes/g1_costs.md`, `notes/g1_data.md`, `notes/g3_params.md` and
`notes/g5_brightline.md`.
