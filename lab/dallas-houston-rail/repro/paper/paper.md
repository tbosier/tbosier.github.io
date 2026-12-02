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
  replacing the trains? Probably: 81% and
  91%.
- **Finance.** Does the line repay its construction cost at a market cost of
  capital with no public money? No: under 0.1% and
  0.7%. Fares and station development would fund a
  median 6% to
  15% of construction.
- **Society.** Do benefits to travelers and the public exceed all costs?
  Unlikely. At the 7% real discount rate USDOT's guidance has required since May 2025:
  0.1% and 2%, with median
  benefit-cost ratios (USDOT convention: benefits net of operating costs over capital)
  of 0.18 and 0.31. At the
  3.1% rate of the 2023-24 guidance: 4% and
  24%.

Four findings matter more than the headline:

1. The corridor is a driving market. About 1,800 people a day
   flew between the two metro areas in 2025, 0.66 million one-way trips a year
   and 26% fewer than in 2019. Car trips are 9 to 16.5 million a year. Whether
   drivers switch decides almost everything, and no Texas evidence on that exists.
2. The case for the line rests on the sponsor's forecast. Taken at face value,
   with its assumed $130-180 fares, a $30 billion line and no overrun, it gives a
   benefit-cost ratio of 0.88 at 7%, passing in
   32% of draws, or
   1.16 and
   73% if those fares are 2017
   dollars. The forecast also assigns more riders to diversion from air than the
   2025 air market contains, and rail forecasts have historically come in about
   40% short.
3. An even chance of passing the social test at 7% needs a travel market where
   median ridership is about 9.7 million a year and an as-built cost of
   $20.0B or less (diversion model), or about 14.5 million at
   $35.0B (reference class).
4. Putting the whole line on viaduct adds a median
   17% to capital cost. Traction power
   would earn generators about $7M a year.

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
drivers, ridership in year ten is a median 0.81
million and the benefit-cost ratio 0.00.

Sponsor forecast at face value, $30 billion, no overrun. Ridership in year ten
is 12.2 million, the operating ratio
2.95, the financial NPV
$-7.3B and the benefit-cost ratio
0.88 (90% interval
0.59 to 1.59),
passing the social test at 7% in 32% of draws
and the financial test in 4%. The fare is the
sponsor's assumed $130-180 (FEIS App. J: "with the average fare for
Dallas-Houston being $130 to $180. These fares were assumed by L.E.K."). Its
price year is not stated; read as 2017 dollars (times 1.28 to 2024 dollars on
the CPI-U) the ratio is 1.16, passing in
73% of draws and the financial
test in 30%. The sponsor's own
case is therefore close to the social break-even; it is the ridership and cost
assumptions, not the method, that separate it from the central estimates.

## 5. Model

The full equations are in the mathematical appendix. In outline:

**Timeline.** Construction begins 3-6 years after 2025 and lasts 6-10 years,
so the first year of service falls between 2036 and
2041 (90% interval). Ridership ramps up over the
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
1.48 million per route-mile, between California's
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

All 20,000 draws use one seed (20261202). Every parameter
is listed with its class and source in section 11. With 20,000 draws a
probability near 0.2% carries a Monte Carlo standard error of about 0.03
points.

## 6. Validation

**Air-share curve.** Leave-one-pair-out: each of the 9 city pairs was held
out with all its observations and the curve refitted on the rest. The 90%
predictive interval covered every observation of
89% of the pairs and
86% of observations; criterion C5.1 (7 in 10
pairs) is met. The test is weak: a curve that ignores travel time also covers
78% of pairs. Repeated observations of one
pair are treated as independent in the fit. Dallas-Houston at 1.4 hours is
outside the observed range (1.9-3.5 hours). Because the whole air market is
small, these weaknesses barely move the results.

**Brightline Florida.** Run on Miami-Orlando with that corridor's own inputs (3.0-3.5 h, the actual $75 long-distance fare, 2022 air traffic from before the line reached Orlando, 2025 as the second year of ramp-up), the diversion model predicts a median 3.40 million long-distance riders (90% interval 1.13 to 8.08). Brightline carried 1.89 million in 2025, at the 18th percentile, so the actual is inside the interval but the median over-predicts by 80%. This is a plausibility check, not a test of the mechanism that matters: in the model the car share does not depend on rail travel time, so a slower Florida train cannot test how drivers would respond to a faster Texas one, and the interval is wide enough to accept a large miss. Weighting the car-diversion prior by how well each draw reproduces Brightline gives 0.092 (90% interval 0.048 to 0.167) against the prior's 0.138. The Dallas-Houston prior is left unchanged, so on the one US case available the model errs toward more riders.

**Valuation diagnostic.** The logit surplus gives a median
$128 per rider. A rough calculation with USDOT's
average values of time ($28.20 an hour for long-distance personal travel;
$53.50 and $86.00 for personal and business travel on rail competitive with
air), AAA's 2026 operating cost of 29.04 cents a mile and the rule of a half
gives $19. The two do not value the same
people: the logit includes the unobserved preferences that make some drivers
switch, while the calculation applies average values to average trips and
finds that an average driver would lose $-88
by switching at $125. The disagreement is a diagnostic: at the median the
logit is larger, but not in every draw, and the diagnostic is a year-ten
per-rider value, not a full replacement benefit stream. The study keeps the
logit valuation.

**Structural uncertainty.** S1 and S2 are built on different evidence and
produce medians of 3.9 and 5.7
million riders. Both are reported throughout. With the 25-project reference
class, S2 gives 5.3 million and a median ratio of
0.28.

**Sensitivity.** One-at-a-time tornado over the 5th to 95th percentile of each
sampled input, with all others uncertain, and Spearman rank correlations
(results.json); in S2 the rank correlations include the reference-class ratio
itself. For the benefit-cost ratio the leading inputs are the car
diversion share (median ratio 0.07 to
0.32), fare elasticity and the overrun. For
operating viability they are the car diversion share, the cost of capital,
market size and growth, and the cost per train-mile.

## 7. Results

| Scenario | Riders, year 10 (M) | BCR median (90%) | P(V1) | P(V2) | P(V3) |
|---|---|---|---|---|---|
| S1, 7% | 3.9 | 0.18 (0.06-0.47) | 81% | under 0.1% | 0.1% |
| S2, 7% | 5.7 | 0.31 (0.07-0.82) | 91% | 0.7% | 2% |
| S1, 7%, no overrun | | 0.24 (0.07-0.61) | | under 0.1% | 0.6% |
| S2, 7%, no overrun | | 0.43 (0.09-1.08) | | 2% | 7% |
| S2, 7%, 25-project reference class | 5.3 | 0.28 (0.10-0.75) | 95% | 0.2% | 1% |
| S1, 3.1% | | 0.40 (0.18-0.97) | | | 4% |
| S2, 3.1% | | 0.66 (0.21-1.65) | | | 24% |
| S2, 3.1%, +20% wider benefits | | 0.71 (0.23-1.82) | | | 29% |
| S1, sponsor-favorable ($30B, no overrun, 4% capital, central station) | 3.9 | 0.28 (0.08-0.71) | 84% | under 0.1% | 1% |
| S2, sponsor-favorable | 5.7 | 0.50 (0.10-1.23) | 92% | 12% | 11% |

P(V1) does not depend on the social discount rate or the overrun and is shown
where it differs. Further runs in results.json: S2 with sponsor fares read as
2017 dollars (median ratio 0.40, P(V3)
7%), and 75% of capital charged
(S1 0.23, 0.7%;
S2 0.41, 7%).

Under S1 at 7%, the present value of costs is a median
$28.0B for construction and
$1.9B for operation and rolling stock. Benefits are
$2.7B in consumer surplus, $2.5B in
fares, $0.3B in avoided crashes and
$1.1B in residual value. Year-ten revenue is a median
$0.5B against $0.4B of operating cost.

## 8. Conditions and interventions

**Break-even frontiers (C6.1).** A grid of as-built capital cost ($10-60
billion) and demand multiplier (0.5-4 times the base travel markets), 3,000
draws per cell, for each test and structure. The multiplier scales the travel
market; ridership within a row still varies (in S1 at four times the market,
year-ten riders run 7.2 to
31.8 million), so a cell is not the chance
of passing for a line known to carry its row's median. The largest as-built
cost with at least an even chance:

| Test | S1 riders (median) | S1 cost | S2 riders (median) | S2 cost |
|---|---|---|---|---|
| V3 at 7% | 9.7 | $20.0B | 14.5 | $35.0B |
| V3 at 7% | 15.5 | $32.5B | 23.2 | $57.5B |
| V3 at 3.1% | 3.9 | $15.0B | 5.8 | $30.0B |
| V2 | 15.5 | $15.0B | 14.5 | $20.0B |

Cells near 50% are subject to simulation noise of about one point.

**All-viaduct (C6.2).** With viaduct at 1.4-3.0 times embankment cost per mile
(World Bank 2014, China) and the line itself 45-65% of capital (assumed), moving
from 55% to 100% viaduct adds 17%
(9%-25%) to
capital cost, about $7.0B on a $40 billion line. Land,
crossing and drainage savings would have to match that. No published land cost
for the project exists to test it, so C6.2 is answered as the saving required.

**Fares (C6.3).** The single fare that maximizes the share of draws passing V1
is $140 (S1), passing in 81%,
and $150 (S2), passing in 91%.
Choosing each draw's own best fare with hindsight gives an upper bound of
85% (S1). The revenue-maximizing fare is a
median $140 with a wide spread ($80
to $390). The single fare that maximizes expected net social benefit is
$30, near the marginal cost of a passenger.
The grid runs from $10 to $500.

**Financing (C6.4, partly met).** The criterion asked for grant shares, RRIF
loans against private activity bonds, and value capture. What was done is
narrower: three costs of capital applied to the same cash flows, plus value
capture, giving the share of construction the line's own cash can carry. No
debt schedule, coverage ratio or tax treatment was modeled. At the real
Treasury rate of 3.2% (a RRIF-style loan), P(V2) is
under 0.1% (S1) and
6% (S2). With capital at no cost at all, it
is 3% and 36%.
Value capture up to $2 billion is included throughout. Among the structures
tested, only free capital with the reference-class demand gives the line a
meaningful chance of repaying itself; otherwise financing decides who absorbs
the loss.

**Energy (C6.5).** Traction electricity is a median 141
GWh a year, worth $7M at $34-63.5 per MWh. Net
CO2 avoided is a median 118 thousand
tonnes a year on the generous assumption that every diverted air passenger
removes a seat (90% interval 38 to
257), after 47 thousand tonnes for the
train's electricity at the ERCOT average emission rate. Construction emissions
are not counted. Generators have little
to gain from electricity sales; any interest would be in construction or
station development, which this study does not value.

**Texas Triangle screen (C6.6).** Each pair as a stand-alone line, with
highway-distance route lengths, the same cost per mile and fare per mile, NHTS
2022 car trips over 50 miles and 2025 air O&D. Median benefit-cost ratios at
7%: Dallas-Houston 0.14, Dallas-Austin
0.11, Dallas-San Antonio
0.04, Houston-Austin
0.14, Houston-San Antonio
0.11, Austin-San Antonio
0.29. The last rests on a car-diversion
prior from 200-300 mile corridors applied to an 80-mile one and should not be
read as a ranking. No segment is a good first build on this evidence.

## 9. Gates and acceptance criteria

| Gate | Criteria | Outcome |
|---|---|---|
| G0 Literature | C0.1 project facts from primary documents (critical); C0.2 at least 8 air-rail city pairs; C0.3 written gap | Met. FEIS, ROD and Federal Register read directly; the USDOT April 2025 release was blocked (403) and is taken from a verbatim reprint, labeled secondary. 14 observations on 9 pairs. Gap in section 2. |
| G1 Data | C1.1 official Dallas-Houston air O&D for 2019 and the latest year (critical); C1.2 I-45 counts at 3 or more rural stations; C1.3 provenance and re-fetch scripts; C1.4 unobservables declared | Met. DOT Tables 1, 1a, 6 for 1996-2026; 35 rural I-45 stations; every raw file hashed with a provenance sidecar; car trips declared an estimated parameter. |
| G2 Baselines | C2.1 reproduce the sandbox exactly; C2.2 two baselines before the Bayesian model | Met (section 4; tested). |
| G3 Formulation | C3.1 every parameter classified with source; C3.2 appendix states every equation | Met (parameter table; appendix). |
| G4 Implementation | C4.1 tests pass (critical); C4.2 one command regenerates results from raw data | C4.1 met. C4.2 partly met: one command regenerates results from processed data; downloaded datasets are rebuilt by the acquisition scripts, but the hand-compiled literature tables are not (`notes/criteria_log.md`). |
| G5 Validation | C5.1 LOO covers at least 7 in 10 pairs; C5.2 one US out-of-sample check; C5.3 global sensitivity; C5.4 two demand structures | C5.1 met (8 of 9 pairs), but a curve that ignores travel time also passes, so the test is weak. C5.2 met as a plausibility check only. C5.3 and C5.4 met. |
| G6 Interventions | C6.1-C6.6 | C6.1, C6.3, C6.5 met. C6.2 answered as the saving required, since no project land cost is published. C6.4 partly met (discount-rate ceilings, no debt structuring). C6.6 a coarse screen. |
| G7 Adversarial review | C7.1 independent hostile review, findings verified, fixed or rejected | Met; see section 10. |
| G8 Publication | C8.1 deliverables; C8.2 draft on a branch, nothing pushed or merged | Draft prepared on a local branch of the site repository. Not pushed, deployed or merged. |

## 10. Adversarial review

Two rounds of two independent reviews were run with a different model family (OpenAI Codex,
gpt-6-astra, highest reasoning effort, read-only), one on the methods and claims
and one on the web page. Every finding was checked against the code and sources
before acting. The methods review raised 17 findings, 15 confirmed and 2
suspected. What changed:

- Capital cost scope (confirmed). The anchors mix scopes and price years and the
  label "excluding financing" was wrong. The parameter is relabeled, the FEIS
  construction estimate is converted with the FHWA cost index ($28.3 billion,
  the lower bound), and a no-overrun run is reported because the overrun may
  repeat contingency.
- Reference class (confirmed against the paper). 51.4% excludes two outliers;
  all 27 projects give 39.5% (SD 52.4). The base case now uses all 27 as a
  lognormal, with the 25-project version as a sensitivity, and says the ratio is
  applied beyond the opening years the study measured.
- Distribution descriptions (confirmed). The reference ratio was floored, not
  truncated; it is now lognormal. The overrun's mean after truncation (about
  49%) is stated.
- Induced-trip surplus (confirmed). Surplus did not equal the area under the
  model's own demand curve once induced trips were included. It now does, and
  the test covers induced trips.
- Rolling stock (confirmed). A sinking-fund charge stood in for purchases and
  fleet growth was not bought. Trains are now bought when needed and replaced
  after 30 years.
- Residual value (confirmed). It was applied to all-in capital; it now applies
  to the civil share of a sampled construction share.
- Operating cost (suspected overlap; partly confirmed). One benchmark I had
  derived for Brightline per train-mile was not traceable to a source and was
  removed. The ranges were recalibrated so total O&M per route-mile brackets the
  comparators. This raised the operating-test result from about even odds to
  about four in five, the largest change the review caused.
- Frontier reading (confirmed). The multiplier scales the travel market and
  ridership within a row varies; the text says so and the thresholds are now
  computed, not typed.
- Fare optimization (confirmed). The "best fare" figure used each draw's own
  best fare with hindsight; the single best fare is now reported, the hindsight
  figure is labeled as an upper bound, and the grid runs $10-500.
- Overclaims (confirmed). "Every choice favors the railway", "a probability over
  everything unknown", "the best published case does not pass", "no financing
  structure" were all stronger than the results. Each is rewritten with the
  number.
- Validation (confirmed). The leave-one-out test is weak (a flat curve passes),
  the air-plus-rail share is not the air diversion share, the Brightline check
  cannot test the car response and now uses pre-opening air traffic, and the
  value-of-time comparison is a diagnostic, not proof of a conservative bias.
  Each is now stated.
- Reproducibility (confirmed). C4.2 is recorded as partly met; air inputs are
  read from the processed data; the page's remaining inputs come from the
  results file.
- Crash overlap (suspected). Not resolvable from the data; disclosed with its
  size.

Rejected: none outright. The O&M overlap could not be proven at a specific
dollar amount, but the benchmark it rested on was weak, so the ranges were
redone anyway.

The web review raised 14 findings, all but one confirmed. Fixed: a rebuild path
that could delete its own source; the old feed URL; hard-coded figure inputs;
sandbox handling of empty, tiny and huge inputs; a silent failure when the data
file is missing; figures that did not redraw on resize; invalid list roles; an
Escape key for tooltips; corrupted appendix notation; draft labels in previews;
missing provenance records in the bundle; leftover references in the entrance
text.

The second round, run on the corrected work, found 16 methods issues (14
confirmed, 2 suspected) and 10 web issues. The consequential one: the sponsor's
forecast was made at an assumed average fare of $130-180 (FEIS Appendix J,
verified in the downloaded text), and the reference-class model had attached it
to this study's own $125 reference fare. At the sponsor's fare the sponsor's
face-value case moves from a ratio of 0.75 to about 0.9, and to about 1.2 if
the fares are 2017 dollars, close to the social break-even. The reference-class
model is now calibrated at the sponsor's fare, and the executive summary says
the case for the line rests on the sponsor's forecast. Other fixes: the ratio
now follows USDOT's convention (operating costs netted in the numerator); the
sponsor path stops its own growth after 2050; the first year of service was off
by one; the social fare is the best single fare on average, not a median of
hindsight optima; the carbon figure is a median, not a bound; the S2
sensitivity now includes the reference ratio; a run charging 75% of capital
addresses financing and transfers inside the all-in figure; C6.4 is recorded as
partly met; the sandbox used stale cost coefficients; the heat map lost its
settings on resize; tooltips were not hoverable; the appendix and paper did not
say "draft"; the code link had no landing page. Disclosed without a fix: the
fixed-elasticity calibration lowers surplus per rider as demand rises; the S2
source split is held at its 2029 values; Brightline's frequency is not
modeled; the operating cost benchmarks may still contain depreciation.

Not fixed: the heat map's readout is mouse-only, and the tornado chart has no
readout at all; a table under every figure carries the same numbers. GitHub
Pages may render the bundle's Markdown copies as pages without noindex; that is
left for review before anything is published.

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
this paper and the web page from that file; `pytest` runs 30
tests. The `scripts/fetch_*.py` acquisition scripts rebuild the downloaded
datasets from their sources and re-hash every raw file; raw TxDOT data are not
redistributed. The literature tables (`air_rail_share.csv`,
`cost_benchmarks.csv`) and the Brightline inputs were compiled by hand from the
cited documents, with a verbatim quote for each value, and are not rebuilt by
script. Python 3.11+, numpy, scipy, pandas. Results generated
2026-12-02T16:52:01Z.

### Parameters

| Parameter | Class | Distribution | Unit | Source |
|---|---|---|---|---|
| `air_od_2025` | observed | N(0.657037, 0.0197111) | M one-way trips/yr | DOT Consumer Airfare Report Table 6 (data.transportation.gov yj5y-b2ir), Dallas/Fort Worth-Houston 2025, 1,800.1 O&D passengers/day both directions; data/processed/air_car_citypair_annual.csv |
| `air_fare` | observed | 212.48 | $ each way (nominal 2025) | DOT Consumer Airfare Report, Dallas/Fort Worth-Houston 2025 average fare |
| `car_trips_2025` | estimated | lognormal, 90% in [9, 16.5] | M one-way person trips/yr | Two independent anchors: FHWA NextGen NHTS OD 2022, DFW-HOU vehicle person trips 9.76M/yr (data/processed/nhts_od_citypair_annual.csv); L.E.K. for Texas Central, 2017 auto market 15.0M (FEIS App J Table 8). |
| `market_growth` | assumed | N(0.015, 0.005) | per year, real | Below L.E.K.'s 2.2-2.5% (FEIS App J); Texas metro population growth ~1.5-2%/yr (Census PEP). |
| `start_lag` | assumed | U(3, 6) | years from 2025 to construction start | As of Sept 2026 there is no financing, no federal money and ~25% of parcels acquired (notes/g0_literature.md). |
| `build_years` | estimated | U(6, 10) | years | Texas Central planned ~6; built HSR lines took 7 (Beijing-Shanghai) to 16-17 (Spain, Taiwan) to plan and build (CHSRA table via notes/g1_costs.md). |
| `route_miles` | observed | 240 | miles | FRA Final EIS (2020): approximately 240 miles; ENR and others use 236. |
| `rail_time_h` | estimated | 1.4 | hours, terminal to terminal | FRA Final EIS: 80 min run time, 84 with schedule margin; ~1.4 h. |
| `access_penalty_h` | assumed | U(0, 0.75) | hours | Houston station at Northwest Mall (US 290 / I-610), not downtown (FEIS). The international air-rail pairs mostly have central stations, so the effective rail time is raised by up to 45 minutes. |
| `car_div_share` | assumed | Beta(3, 17), mean 0.150 | share of car trips diverted at the reference fare | Anchors: Madrid-Seville ~20% of the car market (25% of AVE riders from car, World Bank 2010); L.E.K. 2029 implies ~22% (73% of 6.5M from auto); Reason (2019) claims 18% is the highest observed anywhere. Texas destinations are car dependent. Mean 0.15, 90% interval about 0.05-0.29. |
| `induced_share` | estimated | U(0.08, 0.3) | share of HSR riders who are new trips | Observed 8-35% of riders (Taiwan 8%, Madrid-Seville 15-30%, Eurostar 25-30%); L.E.K. used 12.5%, average of its 5 comparables 18% (FEIS App J). |
| `ref_fare` | policy | 125 | $ each way | Analyst choice between the per-person cost of driving (~$40-90) and the average air fare ($212). Revenue-maximizing fares are solved for separately in G6. |
| `fare_elasticity` | estimated | N(-0.9, 0.42) on [-2, -0.2] | own-price elasticity of HSR demand | Wardman & Shires 2003, GB inter-urban rail: mean -0.9, SD 0.42 over 456 estimates. |
| `ramp` | assumed | 0.5 | first-year share of mature demand | Texas Central assumed 50/75/90/100% (FEIS App J); CHSRA 40/55/70/85/100%. The model uses 50/75/90/100%. |
| `seats_per_train` | observed | 376 | seats | L.E.K., FEIS App J: 376 seats/train, 8 cars. |
| `max_load_factor` | assumed | 0.7 | average load factor that triggers added trains | Analyst choice. |
| `min_trains_day_dir` | assumed | U(24, 36) | trains per day per direction | FEIS initial service: every 30 min, 5:30-23:30 = 36 per direction. A leaner 24 is allowed. |
| `ancillary_share` | assumed | U(0.03, 0.08) | share of fare revenue | Analyst choice (food, parking, advertising). |
| `capex_estimate_b` | estimated | U(28, 42) | $B, all-in, scope and price basis mixed | Anchors do not share a scope: ENR $33.4B (2024-03-12, basis not stated); ROD $30B (2020, includes financing, contingency and escalation); USDOT 'over $40 billion' (2025-04-14, basis unstated). The FEIS $16.8B construction estimate (2019 $, excl. land and financing) is $28.3B in 2024 $ on the FHWA NHCCI (x1.6818), which sets the lower bound. No conversion reconciles the others, so the range is a judgment, and the overrun applied to it may partly repeat contingency already inside it. |
| `capex_overrun` | estimated | N(0.447, 0.384) on [-0.2, 2.5] | fractional overrun after decision to build | Flyvbjerg, Holm & Buhl 2002: rail, N=58, mean 44.7%, SD 38.4, constant prices. After truncation to [-20%, 250%] the sampled mean is about 48.6% and the SD about 34.8 points. |
| `construction_share` | assumed | U(0.6, 0.9) | share of all-in capital that is construction | Used only for residual value: FEIS gives civil works as 14.3 of 16.8 construction; the rest of an all-in figure (land, soft costs, contingency, financing) gets no residual value. |
| `civil_life` | assumed | 75 | years | Viaduct and earthworks design life; used for residual value only. |
| `om_infra_per_mile_m` | estimated | U(0.15, 0.5) | $M per route-mile per year | Track, structures, signals, power supply and stations. Europe EUR 13-72k per km (route or track, ambiguous); China CNY 2.3M per route-km (World Bank 2019); ranges chosen with om_train_mile so that total O&M per route-mile brackets the comparators: CHSRA Merced-Bakersfield ~$0.9-1.0M per route-mile (2033 dollars, light service) and Brightline Florida's reported ~$211M in nine months of 2025 over ~235 miles (scope includes items beyond train operations), up to about twice that for denser service. |
| `om_train_mile` | estimated | U(25, 65) | $ per train-mile | Crew, traction energy, rolling-stock maintenance. Europe rolling-stock maintenance ~EUR 2 per train-km; China train operating cost CNY 0.23 per passenger-km at 75% load (World Bank 2019); Acela $0.436 per seat-mile excl. depreciation (Eno, secondary) is an upper reference that includes more than train costs. |
| `om_per_pax` | assumed | U(4, 12) | $ per passenger | Sales, customer service, insurance. Analyst choice. |
| `trainset_cost_m` | estimated | U(70, 80) | $M per trainset | CHSRA ~$77.5M; Avelia Liberty ~$71M incl. support (notes/g1_costs.md). |
| `trainset_life` | assumed | 30 | years | Each trainset is replaced 30 years after purchase. |
| `wacc_real` | estimated | U(0.04, 0.08) | real weighted cost of capital | 30-year TIPS real yield 3.18% (FRED DFII30, 2026-11-30) is the floor. Brightline 2024 senior bonds yielded 4.2-5.2% nominal (insured 4.45-4.65%), unrated up to ~12%, 2025 remarketing ~10-15%; equity for greenfield rail costs more. Expected inflation ~2.1% (T10YIE 2.15%, 30y breakeven 2.13%). |
| `ops_years_fin` | policy | 50 | years of operation in the financial test | No residual value. |
| `social_rate` | policy | 0.07 | real discount rate | USDOT BCA Guidance Dec 2025, per OMB Circular A-94 (1992): 7%. 3.1% (2023-24 editions) run as sensitivity. |
| `ops_years_soc` | policy | 30 | years of operation | USDOT BCA guidance: at most 30 years plus residual value. |
| `car_occupancy` | estimated | U(1.6, 2.1) | persons per vehicle, long-distance | 1995 ATS ~1.6 for 100+ mi; 2017 NHTS trips over 100 mi ~2.1 (derived). |
| `crash_cost_per_vmt` | estimated | U(0.12, 0.25) | $ per vehicle-mile | Texas rural Interstate 2024: 0.888 deaths per 100M VMT (FHWA FI-200 tables, derived) and 52.59 crashes per 100M VMT (TxDOT 2024 crash rates); severity mix from TxDOT 2024 statewide (30.6% injury, 65.3% no injury). Valued at USDOT BCA Dec 2025 crash costs (fatal $15,366,900, injury $342,400, PDO $9,700): about $0.18. notes/g3_params.md. |
| `road_miles` | observed | 240 | miles by car | I-45 downtown Dallas to downtown Houston is roughly 240 mi. |
| `wider_benefit_share` | assumed | 0 | uplift on user benefits | Agglomeration benefits excluded from the base case per USDOT practice; 0.2 run as sensitivity. |
| `value_capture_pv_b` | assumed | U(0, 2) | $B PV at opening | Brightline affiliate invested ~$1B in MiamiCentral; no US HSR value-capture stream of this size is documented. Generous upper bound. |
| `kwh_per_seat_km` | estimated | U(0.036, 0.05) | kWh per seat-km | JR Central 90 MJ per seat Tokyo-Shin-Osaka (~0.049 kWh/seat-km); KTH simulation 35.8 Wh at 320 km/h. |
| `grid_kg_co2_mwh` | observed | 332.9 | kg CO2 per MWh | EPA eGRID 2023, ERCT subregion: 733.862 lb/MWh. |
| `gasoline_kg_co2_gal` | observed | 8.49 | kg CO2 per gallon | EIA: 18.73 lb CO2 per gallon of E10 retail gasoline. |
| `jet_kg_co2_gal` | observed | 9.75 | kg CO2 per gallon | EIA: 21.50 lb CO2 per gallon of jet fuel. |
| `power_price_mwh` | observed | U(34, 63.5) | $ per MWh | ERCOT all-in wholesale $34/MWh (2024, market monitor) to EIA Texas industrial 6.35 c/kWh (2025). |
| `car_mpg` | observed | 23.4 | mpg | FHWA 2024 on-road light-duty fleet average. |
| `gasoline_price` | observed | 2.66 | $ per gallon | EIA Texas average 2025. |
| `jet_gal_per_pax` | estimated | 6.7 | gallons per passenger, ~240 mi | ICCT 2019: 36 passenger-miles per gallon under 500 mi. |

### Sources

The full source list, with verbatim quotes, is in `notes/g0_literature.md`,
`notes/g1_costs.md`, `notes/g1_data.md`, `notes/g3_params.md` and
`notes/g5_brightline.md`.
