# Would high-speed rail between Dallas and Houston pay off?

An independent probabilistic assessment from public data

Taylor Bosier. Draft of December 2, 2026. Not peer reviewed.

## Executive summary

Texas Central's Dallas-Houston high-speed line is about 240 miles, 55% on
viaduct, with an 84-minute timetable [[1](#ref-1)]. Its federal planning grant was canceled
in April 2025 with a cost estimate of "over $40 billion" [[2](#ref-2)]. This study asks
whether the line is viable, and under what conditions it would become viable,
using only public data.

Viable means three different things, and this study tests each one. The
percentages below are the share of 20,000 simulated futures in which the line
passes, under a diversion model of demand and a reference-class model. They are
conditional on the model's assumptions.

- **Operations.** Over 50 years, in present value, do fares and other revenue
  cover running, maintaining and replacing the trains? Probably:
  81% and 91%. That is
  not cash in hand. The first year of service loses money in
  77% of diversion-model draws, and
  with operating costs 50% above the modeled range the operating test passes in
  only 51%.
- **Finance.** Does the line repay its construction cost at a market cost of
  capital with no public money? No: under 0.1% and
  0.6%. Fares and station development would fund a
  median 6% to
  15% of construction.
- **Society.** Do benefits to travelers and the public exceed all costs?
  Unlikely. At the 7% real discount rate USDOT's guidance has required since May 2025 [[3](#ref-3), [4](#ref-4)]:
  0.2% and 2%, with median
  benefit-cost ratios (USDOT convention: benefits net of operating costs over capital [[4](#ref-4)])
  of 0.18 and 0.31. At the
  3.1% rate of the 2023-24 guidance [[5](#ref-5), [6](#ref-6)]: 4% and
  24%.

Five findings matter more than the headline:

1. The corridor is a driving market. About 1,800 people a day
   flew between the two metro areas in 2025, 0.66 million one-way trips a year
   and 26% fewer than in 2019 [[7](#ref-7)]. Car trips are 9 to 16.5 million a year [[8](#ref-8), [9](#ref-9)]. Whether
   drivers switch decides almost everything. The only Texas evidence is the
   sponsor's own stated-preference survey (2,224 respondents) [[9](#ref-9)], whose microdata
   are not public, so this study uses a prior instead.
2. The case for the line rests on the sponsor's forecast. Taken at face value,
   with its assumed $130-180 fares [[9](#ref-9)], a $30 billion line and no overrun [[10](#ref-10)], it gives a
   benefit-cost ratio of 0.88 at 7%, passing in
   32% of draws, or
   1.16 and
   73% if those fares are 2017
   dollars. The forecast also assigns more riders to diversion from air than the
   2025 air market contains [[9](#ref-9), [7](#ref-7)], and rail forecasts have historically come in about
   40% short [[11](#ref-11)].
3. An even chance of passing the social test at 7% needs a travel market where
   median ridership is about 9.7 million a year and an as-built cost of
   $20.0B or less (diversion model), or about 14.2 million at
   $35.0B (reference class). These assume travel markets 2.5 times
   today's. Winning the same riders from today's markets instead is worth less
   per rider and passes less often (41% against
   53% at $20 billion), so these are
   not ridership targets.
4. Putting the whole line on viaduct adds a median
   17% to capital cost. Traction power
   would earn generators about $5M a year at the 2024
   wholesale price [[12](#ref-12)].
5. The dollar value of what riders gain is set by an assumption. The
   logit is calibrated so that an assumed share of travelers switches at an
   assumed reference fare, and that fare sets the dollar value of their
   benefit. Moving it from $75 to $175 leaves ridership unchanged and moves the
   median ratio from 0.10 to 0.25. A
   value-of-time calculation puts the benefit well below the $125 case.

Several modeling choices lean toward the railway and two lean against it
(section 5). The financial verdict survives each of them. At 7% the social
verdict survives each of them and the combinations tried (section 8); the most
favorable, S2 with no overrun and 75% of the capital charged, passes in
18% of draws. At the old 3.1% rate it does not
survive: that same combination passes in 60% of
draws, and the sponsor's forecast at face value in
62%. The answer at 3.1% depends on the capital
accounting and on whether the forecast shortfall persists, and this study
cannot settle either. This is a screening study, not a decision-grade appraisal.

**Paying for it (sections 9 to 11).** Enough tax money exists; the case does
not change. A statewide 2% tax on groceries (less SNAP purchases, which federal
law keeps untaxed [[13](#ref-13)]) and gasoline would raise about
$2.1B a year, and 30 years of it would match the
construction gap in present value in
86% (S1) of draws if the base grows 1-2% a
year in real terms (66% if it does not grow).
But the constitution sends gasoline taxes to roads and schools [[14](#ref-14)], and a grocery
tax costs the poorest households many times what it costs the richest as a
share of income [[15](#ref-15)]. A payroll levy of about
0.29% in the Houston and DFW metros would close
the median gap, on the precedent of Paris and Portland [[16](#ref-16), [17](#ref-17)]. A tax decides who pays; it
does not raise benefits, and raising public money costs something [[18](#ref-18)], so the
ratio falls (S1 median 0.18 to
0.14). A $40 fare roughly doubles riders but means
the public pays to run the trains too. First class helps the operating test;
the income-qualified card costs it a little; neither touches the construction
gap. Driving the round trip in a non-hybrid Camry [[19](#ref-19), [20](#ref-20)] costs about
$44 in gasoline [[21](#ref-21)], so the train cannot win families on price at any fare
studied. Station sales, a co-brand card and fiber leases add about
$83M a year, $27M of it from the card and the leases. Houston's energy companies have one strong
structural reason to want the link (the energy jobs are in Houston and the
software and data workers are in Dallas [[22](#ref-22), [23](#ref-23)]) and several weak ones, and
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
  value, at the USDOT real discount rate [[4](#ref-4)], exceeds 1.

The gates, acceptance criteria and their outcomes are in section 12. Two
criteria (C4.2 and C6.4) were not met as written and are recorded there with
the reasons.

## 2. What is already known

The project is documented in the FRA Final Environmental Impact Statement and
Record of Decision (2020) [[1](#ref-1), [10](#ref-10)]: about 240 miles; 129 miles of viaduct, 79 of
embankment and 27 of cut; no grade crossings; stations at Dallas (by I-30, south
of downtown), Brazos Valley (Roans Prairie) and Houston (Northwest Mall, at US
290 and I-610); an 80-minute simulated run time, 84 with schedule margin [[1](#ref-1)];
N700-series Shinkansen technology [[24](#ref-24), [10](#ref-10)]. The Texas Supreme Court upheld the company's
eminent-domain authority in *Miles v. Texas Central* (2022) [[25](#ref-25)]. About 500 of about
2,000 parcels had been acquired by 2025 [[26](#ref-26), [27](#ref-27)]. USDOT terminated the $63.9 million
Corridor ID grant to Amtrak on April 14, 2025, saying the capital cost "is now
believed to be over $40 billion" [[2](#ref-2)]. In January 2025 the Japanese investors were
bought out and the company renamed [[27](#ref-27), [28](#ref-28)]. As of September 2026 there is no financing,
no track and no timeline [[28](#ref-28)].

Published cost estimates rose from $10 billion (early) [[29](#ref-29), [30](#ref-30)], $12 billion (2017) [[31](#ref-31)],
$16-19 billion in 2019 dollars for construction (FEIS) [[32](#ref-32)], $30 billion all-in
(2020) [[10](#ref-10)], $33.4 billion (ENR, 2024) [[33](#ref-33)], to over $40 billion (USDOT, 2025) [[2](#ref-2)].

The sponsor's ridership forecast (L.E.K. Consulting, paid by Texas Central;
AECOM reviewed the method only) is 6.5 million riders in 2029 and 13.6 million
in 2050, with 73% of 2029 riders drawn from cars, 14% from air and the rest
induced or from growth [[9](#ref-9)]. Its own sensitivity runs span only ±18% [[9](#ref-9)].

The international evidence on air-rail competition is that rail journey time
dominates [[34](#ref-34)]: rail takes 80-91% of the air-plus-rail market at 2 to 2.25 hours
and about 60% at 3 to 3.5 hours [[35](#ref-35), [36](#ref-36)]. Evidence on diversion from cars is much
thinner. On Madrid-Seville about 25% of AVE riders came from cars, on
Paris-Lyon about 15% [[37](#ref-37)]. The sponsor's 73% of riders from cars is not comparable
to those: those corridors had large rail and air markets to draw from, and
Dallas-Houston has no rail and a small air market [[9](#ref-9)]. As a share of the car
market, the sponsor's diversion is about 22%, near Madrid-Seville's roughly 20% [[9](#ref-9), [37](#ref-37)].

De Rus and Nash put the first-year demand that makes a 500 km line socially
viable at 6 million or more passengers in the best cases and 9 million with high
costs, at construction costs of €12-40 million per km and 3-5% discount rates [[38](#ref-38)].
Texas sits at about $44 million per km on the FEIS figure and about $104 million
per km on USDOT's [[32](#ref-32), [2](#ref-2)].

Flyvbjerg, Holm and Buhl report rail cost overruns averaging 44.7% (SD 38.4,
n = 58) [[39](#ref-39)]. For ridership (2005) they report actual traffic 39.5% below forecast on
average across all 27 rail projects (SD 52.4), or 51.4% below (SD 28.1) for the
25 left after excluding two German outliers [[11](#ref-11)]. Of those 25, 84% were more than
20% short; of all 27, 21 (78%) were [[11](#ref-11)]. Brightline Florida, the only modern private intercity line in
the US, carried 2.05, 2.76 and 3.12 million riders in 2023-2025 [[40](#ref-40), [41](#ref-41)], about 40-60%
of its forecasts [[42](#ref-42)]. Its parent companies filed for Chapter 11 on September 24,
2026 [[43](#ref-43)].

**Research gap.** No independent, probabilistic and reproducible model of the
corridor exists. The only full published benefit-cost analysis is a student
practicum (ratio 0.70) [[44](#ref-44)]. The sponsor's $36 billion economic-impact claim was
never released [[45](#ref-45), [46](#ref-46)]. None of the published work separates operating, financial and
social viability, applies USDOT's 2025 guidance (7%, no carbon value [[3](#ref-3), [4](#ref-4)]), or says
what ridership and cost combinations would be needed.

## 3. Data

All raw files are stored with a provenance record (URL, query, retrieval time,
SHA-256, size, terms) and can be re-fetched by script.

| Dataset | Use | Notes |
|---|---|---|
| DOT Consumer Airfare Report, Tables 1, 1a, 6 (1996 Q1-2026 Q1) [[47](#ref-47), [48](#ref-48), [7](#ref-7)] | Air O&D passengers and fares | Both directions summed; Table 1 and 6 agree on all 574 rows; sample moved from 10% to 40% in 2025 Q3 [[49](#ref-49), [50](#ref-50)] |
| BTS T-100 domestic segment (2010-2026) [[51](#ref-51)] | Flights, seats, connecting share | Local O&D is 28-31% of on-board passengers |
| TxDOT AADT annuals (2006-2025), 891 stations [[52](#ref-52)] | Plausibility bound on car trips | Not redistributed under TxDOT terms |
| Census PEP Vintage 2025 [[53](#ref-53)] | MSA populations | |
| FHWA NextGen NHTS OD (2020-2022) [[8](#ref-8)] | Car person trips by MSA pair | Air counts unreliable (3.2 times DOT) and not used |
| FRA FEIS and ROD, L.E.K. App. J [[1](#ref-1), [32](#ref-32), [10](#ref-10), [9](#ref-9)] | Project design, sponsor forecast | |
| 14 published air-rail share observations, 9 pairs [[54](#ref-54), [55](#ref-55), [35](#ref-35), [36](#ref-36), [56](#ref-56), [57](#ref-57), [58](#ref-58)] | Air diversion curve | |
| Cost benchmarks, 164 rows | Capital, O&M, rolling stock, energy, finance | Each with quote and price year |
| USDOT BCA guidance Dec 2025, FHWA, TxDOT, AAA, EIA, eGRID, FRED [[4](#ref-4), [59](#ref-59), [60](#ref-60), [61](#ref-61), [62](#ref-62), [63](#ref-63), [64](#ref-64), [65](#ref-65)] | Unit values | |

## 4. Baselines

Before any Bayesian model, three simple baselines.

The sandbox. A $175 million per mile, 240-mile line costs $42.0 billion; 8
million trips at $100 bring $0.80 billion a year; level debt service at 5% over
40 years is $2.45 billion a year, leaving -$1.65 billion before any operating
cost. The code reproduces these exactly (test `test_sandbox_reproduces_user_numbers`).

Air diversion only. If the train took every air traveler it could and no
drivers, ridership in year ten is a median 0.81
million and the benefit-cost ratio 0.00.

Sponsor forecast at face value, $30 billion [[10](#ref-10)], no overrun. Ridership in year ten
is 12.2 million, the operating ratio
2.94, the financial NPV
$-7.3B and the benefit-cost ratio
0.88 (90% interval
0.59 to 1.61),
passing the social test at 7% in 32% of draws
and the financial test in 4%. The fare is the
sponsor's assumed $130-180 (FEIS App. J: "with the average fare for
Dallas-Houston being $130 to $180. These fares were assumed by L.E.K.") [[9](#ref-9)]. Its
price year is not stated; read as 2017 dollars (times 1.28 to 2024 dollars on
the CPI-U [[66](#ref-66)]) the ratio is 1.16, passing in
73% of draws and the financial
test in 30%. The sponsor's own
case is therefore close to the social break-even; it is the ridership and cost
assumptions, not the method, that separate it from the central estimates.

## 5. Model

The full equations are in the mathematical appendix. In outline:

**Timeline.** Construction begins 3-6 years after 2025 and lasts 6-10 years,
so the first year of service falls between 2036 and
2041 (90% interval). Ridership ramps up over the
first three years (50, 75, 90%) [[9](#ref-9)].

**Markets.** Air O&D is observed (2025, read from the processed DOT data [[7](#ref-7)]). Car
person trips are estimated, lognormal with 90% of mass between 9.0 and 16.5
million a year, anchored on the two independent estimates [[8](#ref-8), [9](#ref-9)]. Both grow at a real
1.5% a year (SD 0.5 points), below the sponsor's 2.2-2.5% [[9](#ref-9)].

**Demand structure S1, diversion.** The air share is a draw from the posterior
predictive of a conjugate Bayesian regression of logit rail share on rail
journey time, at 1.4 hours plus up to 45 minutes for the Houston station's
location [[1](#ref-1)]. The observed shares are rail's share of the air-plus-rail market
after the line opened, which includes riders who never flew; using them as the
fraction of air travelers who switch is an assumption that favors the railway.
The car share is a Beta(3, 17) prior, mean 0.15, 90% interval about 0.05-0.29;
it does not depend on rail travel time. Induced trips are 8-30% of riders [[67](#ref-67), [37](#ref-37), [35](#ref-35), [9](#ref-9)].

**Demand structure S2, reference class.** The sponsor's forecast path times a
ratio of actual to forecast ridership drawn from a lognormal with the
full-sample moments of Flyvbjerg, Holm and Buhl (mean 0.605, SD 0.524, 27
projects) [[11](#ref-11)]. The 25-project version (mean 0.486, SD 0.281) is run as a
sensitivity. The lognormal matches the mean and SD and puts 77% of mass below
0.8; in the record, 21 of 27 projects (78%) were more than 20% short [[11](#ref-11)], so the
two agree. The study measured traffic in the first year of operation [[11](#ref-11)]; applying
one ratio to the whole forecast path assumes the shortfall never closes.
Section 8 reports the forecast at face value and a case where half the
shortfall closes by year ten. The
path follows the forecast to 2050 and grows with the travel market after. The
sponsor's 2029 source split (73% car, 14% air, 13% induced or growth) [[9](#ref-9)] is held
for all years, with air capped at 97% of the air market and the excess moved
to car; car diversion is capped at 97% too, which binds in about 5% of draws
by year ten and loses that excess demand. S2 is calibrated at the sponsor's
assumed fare, $130-180 [[9](#ref-9)], which is also the fare charged.

**Fares.** Each origin segment is a binary logit between the train and its old
mode, with one cost coefficient across segments, calibrated so that the
aggregate own-fare elasticity at the reference fare ($125 in S1, the sponsor's
fare in S2) equals a draw from
Normal(-0.9, 0.42) truncated to [-2, -0.2] [[68](#ref-68)]. Consumer surplus is the logit
log-sum. Induced trips are a fixed multiple of diverted trips at every fare,
so total surplus scales by the same multiple and the derivative of surplus
with respect to fare equals minus total ridership (tested). Because the
elasticity is fixed, a higher diversion share implies a larger cost
coefficient and a lower surplus per rider; more forecast demand therefore does
not raise benefits proportionally. This restriction matters most in the
frontier grid.

**Costs.** Capital is a uniform draw between $28 and $42 billion, times one
plus an overrun drawn from Normal(0.447, 0.384) [[39](#ref-39)] truncated to [-0.2, 2.5] (mean
about 0.486 after truncation). The anchors have different scopes: the $30
billion record-of-decision figure includes financing, contingency and
escalation [[10](#ref-10)]; USDOT stated no basis [[2](#ref-2)]; the FEIS construction estimate is $28.3
billion in 2024 dollars on the FHWA highway construction cost index [[32](#ref-32), [69](#ref-69)]. The range
is a judgment, and the overrun may partly repeat contingency inside it, so a
no-overrun run is reported. Operating cost has three parts: infrastructure
maintenance per route-mile ($0.15-0.5 million), train cost per train-mile
($25-65) and cost per passenger. The year-ten total is a median
1.48 million per route-mile, between California's
projection for a lighter service and Brightline's reported spending [[70](#ref-70), [71](#ref-71)], up to
about twice that. The first 15 trainsets are in the capital cost [[1](#ref-1)]; more are
bought when service needs them and each is replaced after 30 years. Service is
at least 24-36 trains a day each way [[1](#ref-1)], more if the load factor would pass 70%.

**Finance.** Real cost of capital 4-8%. The floor is the 30-year TIPS yield
(3.18% on November 30, 2026 [[65](#ref-65)]); the ceiling reflects Brightline's distressed
borrowing [[72](#ref-72), [73](#ref-73), [74](#ref-74)]. Value capture is $0-2 billion in present value at opening.

**Social benefit-cost.** Benefits are consumer surplus, fares, avoided car
crashes (about $0.18 per vehicle-mile from Texas rural Interstate rates and
USDOT crash values [[59](#ref-59), [60](#ref-60), [61](#ref-61), [75](#ref-75), [4](#ref-4)]; drivers may already weigh part of their own risk, so this
may overlap the surplus), residual value of civil works (75-year life, on the
civil share of the construction share of capital [[32](#ref-32)]) and, in a sensitivity, a 20%
wider-economic-benefit uplift. Costs are construction, operation and rolling
stock. The ratio follows USDOT's December 2025 convention: operating and
rolling-stock costs are netted from benefits in the numerator and capital is
the denominator [[4](#ref-4)]; the pass/fail test (net present value above zero) is the same
under either convention. The capital charged is the all-in figure, which may
include financing and property taxes that are not resource costs; a run that
charges only 75% of it is reported. Carbon is reported in tonnes but not
monetized, following the December 2025 guidance [[4](#ref-4)].

**Which way the judgment calls lean.** Toward the railway: the logit
valuation of user benefits (larger than a USDOT value-of-time calculation at
the median, see section 6), treating air-plus-rail share as air diversion, residual
value, value capture, and no cost for the station access penalty beyond travel
time. The full-sample reference class cuts both ways: it raises ridership on
average but widens the spread. Against it: market growth below the sponsor's,
a car-diversion prior centered at 15%, below the roughly 20-22% anchors [[37](#ref-37), [9](#ref-9)], and a
forecast shortfall that never closes. Left out entirely, in both directions:
airlines' lost profit (against the railway), road congestion relief for the
drivers who remain (for it) and changes in fuel-tax receipts. Inputs are sampled independently; no correlation between, say,
overrun and delay is modeled.

All 20,000 draws use one seed (20261202). Every parameter
is listed with its class and source in section 14. With 20,000 draws a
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
outside the observed range (1.9-3.5 hours) [[36](#ref-36)]. Because the whole air market is
small, these weaknesses barely move the results.

**Brightline Florida.** Run on Miami-Orlando with that corridor's own inputs (3.0-3.5 h, the actual $75 long-distance fare, 2022 air traffic from before the line reached Orlando, 2025 as the second year of ramp-up), the diversion model predicts a median 3.42 million long-distance riders (90% interval 1.14 to 8.15). Brightline carried 1.89 million in 2025, at the 18th percentile, so the actual is inside the interval but the median over-predicts by 81%. This is a plausibility check, not a test of the mechanism that matters: in the model the car share does not depend on rail travel time, so a slower Florida train cannot test how drivers would respond to a faster Texas one, and the interval is wide enough to accept a large miss. Weighting the car-diversion prior by how well each draw reproduces Brightline gives 0.091 (90% interval 0.048 to 0.166) against the prior's 0.138. The Dallas-Houston prior is left unchanged, so on the one US case available the model errs toward more riders.

**Valuation diagnostic.** The logit surplus gives a median
$128 per rider. A rough calculation with USDOT's
average values of time ($28.20 an hour for long-distance personal travel;
$53.50 and $86.00 for personal and business travel on rail competitive with
air [[4](#ref-4)]), AAA's 2026 operating cost of 29.04 cents a mile [[62](#ref-62)] and the rule of a half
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
| S1, 7% | 3.9 | 0.18 (0.06-0.47) | 81% | under 0.1% | 0.2% |
| S2, 7% | 5.7 | 0.31 (0.07-0.83) | 91% | 0.6% | 2% |
| S1, 7%, no overrun | | 0.24 (0.07-0.61) | | under 0.1% | 0.6% |
| S2, 7%, no overrun | | 0.43 (0.09-1.08) | | 2% | 7% |
| S2, 7%, 25-project reference class | 5.3 | 0.28 (0.10-0.75) | 95% | 0.1% | 1% |
| S1, 3.1% | | 0.40 (0.18-0.96) | | | 4% |
| S2, 3.1% | | 0.66 (0.21-1.65) | | | 24% |
| S2, 3.1%, +20% wider benefits | | 0.72 (0.23-1.83) | | | 28% |
| S1, sponsor-favorable ($30B, no overrun, 4% capital, central station) | 3.9 | 0.28 (0.08-0.71) | 84% | under 0.1% | 1% |
| S2, sponsor-favorable | 5.7 | 0.50 (0.10-1.21) | 92% | 12% | 10% |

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
31.9 million), so a cell is not the chance
of passing for a line known to carry its row's median. The largest as-built
cost with at least an even chance:

| Test | S1 riders (median) | S1 cost | S2 riders (median) | S2 cost |
|---|---|---|---|---|
| V3 at 7% | 9.7 | $20.0B | 14.2 | $35.0B |
| V3 at 7% | 15.5 | $32.5B | 22.7 | $57.5B |
| V3 at 3.1% | 3.9 | $15.0B | 5.7 | $30.0B |
| V2 | 15.5 | $15.0B | 14.2 | $20.0B |

Cells near 50% are subject to simulation noise of about one point.

**All-viaduct (C6.2).** With viaduct at 1.4-3.0 times embankment cost per mile
(World Bank 2014, China [[76](#ref-76)]) and the line itself 45-65% of capital (assumed), moving
from 55% to 100% viaduct adds 17%
(9%-25%) to
capital cost, about $7.0B on a $40 billion line. Land,
crossing and drainage savings would have to match that. No published land cost
for the project exists to test it, so C6.2 is answered as the saving required.

**Robustness (third review round).** An outside reviewer asked for checks
the first two rounds did not run. Each is a sensitivity; the base case is
unchanged.

| Check | Median ratio at 7% | P(V3) at 7% | At 3.1% |
|---|---|---|---|
| S1, reference fare $75 | 0.10 | under 0.1% | |
| S1, reference fare $125 (base) | 0.18 | 0.2% | |
| S1, reference fare $175 | 0.25 | 1.0% | |
| S1, no overrun and 75% of capital | 0.32 | 2% | 24% (ratio 0.70) |
| S2, no overrun and 75% of capital | 0.57 | 18% | 60% (ratio 1.20) |
| S2, forecast at face value (ratio 1), base capital | 0.54 | 7% | 62% (ratio 1.11) |
| S2, half the shortfall closes by year 10 | 0.43 | 4% | 41% (ratio 0.91) |
| S1, airlines lose all fare revenue as profit (bound) | 0.14 | 0.1% | |
| S1, business travelers less price sensitive | 0.21 | 0.5% | |

The reference fare does not change ridership; it sets the dollar scale of
surplus per rider (a median $77 at $75,
$179 at $175). Letting business travelers be
less price sensitive than leisure travelers, with the same riders and the same
aggregate elasticity, raises surplus per rider from
$128 to $169.

Operating cash: in S1 the first year of service loses money in
77% of draws (median
$-95M) and the fifth year in
23%; in S2,
47% and
13%. The operator's worst cumulative cash
position, which someone must finance, reaches
$-4.4B at the 5th percentile in S1. With all
operating costs 25% higher, P(V1) falls from
81% to 66% (S1); with
50% higher, to 51%. The operating cost ranges were
set to bracket California's and Brightline's figures [[70](#ref-70), [71](#ref-71)], so this is the most
fragile of the three tests.

**Fares (C6.3).** The single fare that maximizes the share of draws passing V1
is $130 (S1), passing in 81%,
and $150 (S2), passing in 91%.
Choosing each draw's own best fare with hindsight gives an upper bound of
84% (S1). The revenue-maximizing fare is a
median $140 with a wide spread ($80
to $380). The single fare that maximizes expected net social benefit is
$30, near the marginal cost of a passenger.
The grid runs from $10 to $500.

**Financing (C6.4, partly met).** The criterion asked for grant shares, RRIF
loans against private activity bonds, and value capture. What was done is
narrower: three costs of capital applied to the same cash flows, plus value
capture, giving the share of construction the line's own cash can carry. No
debt schedule, coverage ratio or tax treatment was modeled. At the real
Treasury rate of 3.2% (a RRIF-style loan) [[65](#ref-65), [77](#ref-77)], P(V2) is
under 0.1% (S1) and
6% (S2). With capital at no cost at all, it
is 3% and 36%.
Value capture up to $2 billion is included throughout. Among the structures
tested, only free capital with the reference-class demand gives the line a
meaningful chance of repaying itself; otherwise financing decides who absorbs
the loss.

**Energy (C6.5).** Traction electricity is a median 140
GWh a year, worth $5M at the 2024 ERCOT wholesale price
of $34 per MWh [[12](#ref-12)] (the retail industrial price also pays for wires and is not
what generators receive). Net
CO2 avoided is a median 118 thousand
tonnes a year on the generous assumption that every diverted air passenger
removes a seat (90% interval 38 to
257), after 47 thousand tonnes for the
train's electricity at the ERCOT average emission rate [[64](#ref-64)]. Construction emissions
are not counted. Generators have little
to gain from electricity sales; any interest would be in construction or
station development, which this study does not value.

**Texas Triangle screen (C6.6).** Each pair as a stand-alone line, with
highway-distance route lengths, the same cost per mile and fare per mile, NHTS
2022 car trips over 50 miles and 2025 air O&D [[8](#ref-8), [7](#ref-7)]. Median benefit-cost ratios at
7%: Dallas-Houston 0.15, Dallas-Austin
0.11, Dallas-San Antonio
0.04, Houston-Austin
0.14, Houston-San Antonio
0.11, Austin-San Antonio
0.29. The last rests on a car-diversion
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
32.5 mpg, from rescaling fueleconomy.gov's speed curve on the assumption
(not from a source) that the label holds at 65 mph. The round trip
from downtown Houston to downtown Dallas is 478 miles by road (OSRM
routing on OpenStreetMap; no TxDOT figure was found). With Texas regular at
$3.01 a gallon (EIA, week of November 30, 2026):

| Round trip, one car | Low | Central | High |
|---|---|---|---|
| Gasoline only | $28 | $44 | $65 |
| Gasoline, wear and extra depreciation | $119 | $135 | $155 |
| Full cost at the IRS 2025 rate (70 cents a mile) | | $334 | |

The low column is 39 mpg at the year's lowest price ($2.32); the high column is
80 mph at the year's highest ($3.96). To DFW Airport instead of downtown Dallas
the gasoline is about $48.

Most people decide on the gasoline. Against $44, a $40 fare is $80
round trip for one person, $160 for two and $320 for a family of four. On
full cost a solo traveler comes out ahead on the train at any fare up to about
$165 each way; on gasoline alone, a party of two is better off driving at any
fare above about $11, and a family of four above about $6. The
train's market is the solo business or weekend traveler who values two hours of
free time, and the person who would otherwise fly; families driving to see
relatives are mostly out of reach. The model does not use this calculation
directly (its car diversion is a prior), but it agrees in direction: at $40 the
diversion model draws a median 5.1 million riders from cars in year ten,
against 2.3 million at $125.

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
| One fare, $125 | 3.9M | | $125 | 83% | 0.21 | 0.5% |
| One fare, $40 | 7.4M | | $40 | 13% | 0.25 | 0.5% |
| $40, $20 income card | 7.5M | | $39 | 10% | 0.25 | 0.5% |
| $40, $20 card, first class $75 | 7.9M | 2.0M | $48 | 19% | 0.27 | 0.8% |
| $40, $20 card, first class $120 | 7.6M | 0.7M | $46 | 27% | 0.27 | 0.7% |
| Best tested for running costs: $125, half price card, first $188 | 4.2M | 0.6M | $130 | 87% | 0.23 | 0.6% |

| Reference class (S2) | Riders, yr 10 | First class | Avg fare | Running costs covered | Ratio | P(V3) |
|---|---|---|---|---|---|---|
| One fare, sponsor's $130-180 | 5.7M | | $155 | 92% | 0.34 | 4% |
| One fare, $40 | 10.5M | | $40 | 15% | 0.39 | 5% |
| $40, $20 card, first class $75 | 11.0M | 2.7M | $48 | 20% | 0.43 | 7% |
| Best tested for running costs: $150, half price card, first $225 | 6.2M | 0.7M | $154 | 93% | 0.37 | 5% |

"Running costs covered" is the operating test (V1). Construction is repaid in
none of these structures (P(V2) below 1% in every row). What the tables say:

- A $40 fare roughly doubles ridership and lifts the social ratio a little,
  because a cheaper ticket serves more people at nearly the same cost. It also
  turns the operating test from likely to unlikely. At $40 the public would be
  paying to run the trains as well as to build them.
- The $20 income-qualified card adds about 0.3 million discounted trips a year
  in S1. It barely moves ridership or the social ratio, and it costs the
  operating test (13% to 10% of draws), through the
  discount itself, leakage to people who are not eligible, and administration
  (an assumed $3-30 a discounted trip).
- First class earns its space. Added to the $40 and $20 fares at $75, it
  carries about a quarter of riders and lifts the operating test from
  10% to 19% of draws. At $120 it carries
  fewer and brings in less fare revenue, but the operating test does better still,
  because each first-class seat takes the room of 1.77 standard seats and
  costs more to serve. Price discrimination at a higher standard fare helps
  the operating and social tests a little at once: the best structure tested
  ($125 standard, half price with the income card, $188 first class)
  covers running costs in 87% of S1 draws against 83% for one fare.
  It does not touch the construction gap.
- If the two cabins are treated as unrelated products, the $75 first-class
  case gains 8.5 million riders against 7.9 million; that
  gap is a modeling artifact, not evidence.
- Ratios in this section come from a model in which business travelers are
  less price sensitive, so they sit a little above the main results (section
  8); compare rows within a table, not across sections. The first-class
  calibration uses Brightline's sales while its Premium cars were full, so
  first-class demand here is, if anything, understated.

### 9.3 Other revenue (C9.4)

Year-ten revenue beyond tickets at the $40/$20/$75 structure, S1 medians:
food, parking, sponsorship, advertising and other station sales
$55M (Brightline's $4.52-9.56 per rider; station naming
deals, $0.2-1.0 million a year each in transit, would sit inside its
sponsorship line and are not added again); a co-brand credit card
$25M (assumed 0-25% of what American Airlines receives per
passenger from its card partner, $27.68; Brightline's Capital One terms are not
public; part of an airline's card income buys award seats that displace paid
fares, and that is not deducted, so this is an upper range); fiber on the
right-of-way $2M (state DOT and MBTA rate cards,
$488-18,480 a mile a year). A transmission tenant is set to zero: ERCOT's
planned 765-kV path to Houston does not follow this alignment (if one
appeared, 240 miles at $7,920-21,700 a mile would be $1.9-5.2 million a year).
The total is about $83M a year. It matters for the operating
test: without the card and the fiber lease the $40 proposal covers running
costs in 11% of draws instead of 19%. Against a construction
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
| 2% on groceries, statewide, less SNAP purchases | $1.3B ($1.0B-$1.3B) |
| 2% on gasoline, statewide | $0.8B ($0.7B-$1.1B) |
| Both, statewide | $2.1B |
| Both, only in the 22 Houston, DFW and Brazos counties (52% of Texans) | $1.1B |
| A 25% surcharge on the franchise (business margins) tax | $1.8B |
| Portland TriMet's 0.82% payroll tax on private wages in the Houston and DFW metros | $4.3B ($4.9B on all wages) |

The grocery base is the Comptroller's own valuation of the food exemption
($4.30 billion of state tax in fiscal 2025, so about $68.8 billion of
spending) less SNAP purchases, which federal rules keep untaxed (about
$5.9B a year, USDA, August 2026 times twelve); the low end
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
| Construction gap (present value, 2025) | $34B | $26B |
| Share of draws in which statewide 2% on both covers it | 86% | 93% |
| Same, if the base does not grow | 66% | 81% |
| Same, corridor counties only | 20% | 45% |
| Grocery-only rate that closes the median gap | 2.4% | 1.9% |
| Franchise tax surcharge that closes it | 21% | 17% |
| Payroll tax rate in the two metros that closes it | 0.29% | 0.22% |
| Median ratio, with each public dollar (construction and operating shortfall, at the social rate) costing $1.25 | 0.14 (from 0.18) | 0.25 (from 0.31) |

With the $40 proposal the gap grows to $40B (S1), because the public also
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
  about 0.45% of income and the richest fifth
  0.03% (scaled from the Comptroller's incidence study
  of the food exemption, which includes SNAP purchases, so the poorest fifth's
  figure is an upper bound); gasoline,
  0.17% and 0.03%. The households that would
  carry the heaviest burden relative to income are the least likely to ride,
  and a $20 fare for the poorest riders does not offset that.

A business tax is the better-precedented route. London paid for part of
Crossrail with a 2% supplement on larger business properties (about £4
billion), Paris funds its transit with a payroll tax of up to 3.2%, Portland's
TriMet with 0.82%, and Washington's Silver Line put 14% of its first phase on a
commercial property district. A payroll levy of about a quarter to a third of a
percent in the two metro areas closes the median gap; at Portland's 0.82% it
covers the gap in over 99.9% of draws. The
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

## 11. A role-played panel (C9.6)

The five judges below are role-play written by a language model, one
independent run per judge, from the same fact sheet
(`notes/g9_panel_factsheet.md`). They are not survey evidence and not the
views of any real person; no real names were used. They share one model and
one sheet, so they agree with each other more than real people would. Their
use is to show how the same numbers read from five positions, and to surface
questions the study should answer. Full answers are in `notes/g9_panel/`.

Scores, 1 (strongly oppose) to 5 (strongly support):

| Proposal | Oil exec | Gas exec | Council member | River Oaks | Middle class |
|---|---|---|---|---|---|
| Build it with public money | 2 | 2 | 3 | 2 | 2 |
| 2% on groceries and gas, statewide | 1 | 1 | 1 | 1 | 1 |
| Same, corridor counties only | 1 | 1 | 1 | 1 | 1 |
| 25% franchise tax surcharge | 1 | 1 | 3 | 1 | 2 |
| About 0.3% payroll tax, two metros | 1 | 1 | 2 | 2 | 2 |
| $40 / $20 income card / $75 first class | 2 | 2 | 3 | 2 | 2 |
| Card deal, naming rights, leases | 4 | 4 | 4 | 4 | 4 |
| Their own commitment (question differed by role, see below) | 2 | 2 | 2 | 3 | 2 |

The last row is not one question. The executives were asked whether their
company would back the line or put money in, the council member what the city
would put in, the River Oaks resident whether they would ride it and invest
(ride yes, invest no), and the middle-class resident whether the family would
ride instead of driving.

Every judge rejected the grocery and gasoline tax, for the same two reasons:
the gasoline half cannot legally go to rail, and the grocery half falls
hardest on the poorest households. Every judge welcomed the extra revenue and
said in the same breath that it does not close the gap. The council member
was the only one near neutral on building the line, because a station at
Northwest Mall would be in the district. The River Oaks resident would ride
first class four to six round trips a year and still not invest. The
middle-class judge would not switch a family of four: $320 in tickets against
$44 of gasoline, and no car at the Dallas end. The oil and gas executives
would stay publicly quiet, sharing the pipelines' interest in eminent-domain
law but not wanting to cross the landowners whose easements they need; both
would consider a corporate pass program only after the line opens.

The judges' questions, with what this study can say:

- Council member: how many riders board at Northwest Mall, and what does the
  station do for nearby jobs and land? Not modeled. Ridership is by city pair,
  not station, and station-area development appears only as $0-2 billion of
  value capture.
- Gas executive: what sits behind the lease and power figures? Right-of-way
  rents are state DOT rate cards ($488-18,480 a mile a year for fiber, up to
  $21,700 for a transmission cable); power is the 2024 ERCOT wholesale price.
  ERCOT's planned 765-kV path does not follow this alignment, so a
  transmission tenant is unlikely.
- Middle-class resident: what does the last mile cost at the Dallas end? The
  model charges up to 45 minutes for the Houston station's location and
  nothing explicit for the Dallas end; the car-diversion prior absorbs it.
  It is a real gap for family trips.
- Oil executive: how many of the 3.7 million business trips are energy, and
  how many would move at $125-155? Unknown; no public data split business
  travel by industry.
- River Oaks resident: why not a value-capture district like the Silver
  Line's? The model already credits $0-2 billion. A district that paid the
  Silver Line's 14% of capital would be about $7 billion on a $51 billion
  line, roughly a fifth of the gap. Tysons is a dense office market; whether
  land around these three stations could carry that is untested.

## 12. Gates and acceptance criteria

| Gate | Criteria | Outcome |
|---|---|---|
| G0 Literature | C0.1 project facts from primary documents (critical); C0.2 at least 8 air-rail city pairs; C0.3 written gap | Met. FEIS, ROD and Federal Register read directly; the USDOT April 2025 release was blocked (403) and is taken from a verbatim reprint, labeled secondary. 14 observations on 9 pairs. Gap in section 2. |
| G1 Data | C1.1 official Dallas-Houston air O&D for 2019 and the latest year (critical); C1.2 I-45 counts at 3 or more rural stations; C1.3 provenance and re-fetch scripts; C1.4 unobservables declared | Met. DOT Tables 1, 1a, 6 for 1996-2026; 35 rural I-45 stations; every raw file hashed with a provenance sidecar; car trips declared an estimated parameter. |
| G2 Baselines | C2.1 reproduce the sandbox exactly; C2.2 two baselines before the Bayesian model | Met (section 4; tested). |
| G3 Formulation | C3.1 every parameter classified with source; C3.2 appendix states every equation | Met (parameter table; appendix). |
| G4 Implementation | C4.1 tests pass (critical); C4.2 one command regenerates results from raw data | C4.1 met. C4.2 partly met: one command regenerates results from processed data; downloaded datasets are rebuilt by the acquisition scripts, but the hand-compiled literature tables are not (`notes/criteria_log.md`). |
| G5 Validation | C5.1 LOO covers at least 7 in 10 pairs; C5.2 one US out-of-sample check; C5.3 global sensitivity; C5.4 two demand structures | C5.1 met (8 of 9 pairs), but a curve that ignores travel time also passes, so the test is weak. C5.2 met as a plausibility check only. C5.3 and C5.4 met. |
| G6 Interventions | C6.1-C6.6 | C6.1, C6.3, C6.5 met. C6.2 answered as the saving required, since no project land cost is published. C6.4 partly met (discount-rate ceilings, no debt structuring). C6.6 a coarse screen. |
| G7 Adversarial review | C7.1 independent hostile review, findings verified, fixed or rejected | Met, in three rounds; see section 13. |
| G8 Publication | C8.1 deliverables; C8.2 draft on a branch, nothing pushed or merged | Draft prepared on a local branch of the site repository. Not pushed, deployed or merged. |
| G9 Funding, fares, stakeholders | C9.1 taxes with yields, coverage, legal barriers, incidence and the cost of public funds; C9.2 cost of driving; C9.3 tiered fares, reproducing the base model at one fare (critical); C9.4 other revenue sized; C9.5 energy-industry memo; C9.6 five-judge panel labeled as role-play; C9.7 hostile review | C9.1 partly met: yields with ranges, coverage, legal barriers and the cost of public funds are reported, and grocery and gasoline incidence by income, but no income incidence was computed for the franchise or payroll options; yields are static upper bounds, coverage is a present-value match without a debt schedule, and the legal readings are not counsel's. C9.2 met; the road distance is a routing-engine figure because no TxDOT distance was found. C9.3 met (tested: riders and fare revenue equal the base model to 1e-12, the aggregate elasticity to 1e-4); segment shares and the cabin nesting are partly assumptions. C9.4 met; the card deal and the transmission lease are assumption ranges. C9.5 and C9.6 met. C9.7: see section 13. |

## 13. Adversarial review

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

The third round (December 3, 2026) reviewed the paper alone, at the author's
request, with a different model (OpenAI gpt-6-astra at maximum reasoning; the
requested gpt-6.2-astra is not available on this account). It found 13 issues,
all labeled confirmed, and judged the work a screening analysis rather than a
decision-grade one. Every number it reported was reproduced here before
anything changed. What it found and what was done:

- The reference fare sets the dollar value of user benefits. Moving it from
  $75 to $175 leaves ridership unchanged and moves the median S1 ratio from
  0.10 to 0.25. Reported in section 7 and the executive summary; not fixable
  without a real mode-choice model.
- Capital is all-in and mixed in scope. Already disclosed; the paper now
  says so more plainly.
- Combining no overrun with 75% of capital charged reverses the social
  verdict at 3.1% (S2 passes in about 60% of draws). Added to section 7; the
  executive summary no longer claims the verdict survives every choice.
- The frontier scales the travel markets, so its ridership thresholds are not
  targets. Winning the same riders from today's markets passes less often.
  Added and quantified.
- The operating test is a present value. Most S1 draws lose money in the first
  year, and 25% or 50% higher operating costs cut P(V1) sharply. Added.
- The reference-class ratio is a first-year measure applied forever. Added a
  face-value run and a half-catch-up run.
- The Texas Triangle screen cannot pick a first build. Wording changed.
- Airlines' lost profit and congestion relief are omitted. An airline-margin
  bound was added; the omissions are listed.
- "No Texas evidence" was wrong: the sponsor ran a stated-preference survey
  of 2,224 people. Corrected.
- The Madrid-Seville and Paris-Lyon comparison used shares of rail riders
  against the sponsor's share of riders, which are not comparable. Corrected.
- The 85% figure in Flyvbjerg's Table 1 is the share outside plus or minus
  20%, not the share short. Checked against the downloaded paper: 21 of 27
  (78%) were more than 20% short, which matches the lognormal's 77%. Corrected;
  the claim that the distribution is kind to forecasts was removed.
- The appendix said the calibration fare was $125 in both structures. Fixed.
- Generator revenue mixed wholesale and retail prices. Now wholesale only.

Rejected: none. The reviewer also judged that the 7% social verdict is hard to
rescue with the checks it ran; the added runs agree.

The fourth round (December 3, 2026) reviewed the new sections 9 to 11 (taxes,
fares, other revenue, the energy industry and the panel) with the same model
at maximum reasoning. It found 18 issues; each was checked against the code,
results and sources before anything changed. Fixed:

- The cost of public funds mixed a financially discounted share with a
  socially discounted ratio and capped away operating subsidies. It is now
  the excess burden on all public money (construction plus any operating
  shortfall, less what operations and value capture repay) at the social rate.
- First-class capacity was counted twice: Texas Central's 376 seats already
  include two premium cars. With a first-class fare, capacity is now counted
  against an all-economy train of 424 seats. This raised the operating test
  for the $40, $20 and $75 structure from about 10% to about 19% of S1 draws.
- The grocery tax base included purchases made with SNAP, which federal law
  keeps untaxed. USDA's Texas benefits (about $5.9 billion a year) are now
  removed, and the incidence figure is labeled an upper bound.
- "Would probably pay for the line" overstated a present-value match with an
  assumed 1-2% real base growth and no debt schedule. The text now says so and
  reports the no-growth case.
- Station naming rights double-counted Brightline's sponsorship line, and a
  transmission lease was sampled though the text called it likely zero. Both
  are removed as separate streams. The card figure is labeled an upper range
  (airline card income partly buys award seats).
- The executive summary credited the income card with helping the operating
  test (it hurts it) and called station sales "a card deal, naming rights and
  leases". Both corrected.
- An $87 administration cost was attributed to ORCA LIFT; it is King County's
  subsidized pass. The 32.5 mpg figure depends on an assumption, now stated.
- The paper attributed a "prove commitment by moving" view to ExxonMobil; the
  source covers office attendance only. Removed. Job counts were written as
  where workers live; corrected to where they work. "The hire a Houston firm
  cannot make" softened to "may be".
- One panel row mixed different questions; relabeled and explained.
- "Texas has no payroll tax" was false (state unemployment tax). Corrected.
- C9.1 was marked met without income incidence for the business taxes; now
  recorded as partly met.
- The explanation that per-rider non-fare revenue raises the section 9 ratios
  was wrong (those receipts are outside the social test); corrected.
- The first-class calibration uses Brightline's capacity-limited share; noted
  as understating first-class demand.

Rejected: none. Not fixed: no debt-service schedule or coverage test for
tax-backed bonds, and no income incidence for the franchise and payroll
options.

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
  line-item estimate. The civil works share is from the 2019 FEIS [[32](#ref-32)].
- Operating cost is built from foreign and Californian benchmarks [[78](#ref-78), [79](#ref-79), [80](#ref-80), [70](#ref-70)]. It decides
  the operating test.
- The logit valuation of user benefits and a USDOT value-of-time diagnostic
  disagree about sixfold at the median.
- The sponsor's fares are taken from its consultant without a price year [[9](#ref-9)], and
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
  the sponsor's survey [[9](#ref-9)], elasticity ratios from UK rail and air [[68](#ref-68), [81](#ref-81), [82](#ref-82)], first-class
  take-up from Brightline [[83](#ref-83), [84](#ref-84), [85](#ref-85), [86](#ref-86), [87](#ref-87), [88](#ref-88), [89](#ref-89), [90](#ref-90), [41](#ref-41)], and an assumed nesting of the two cabins. Ridership
  is by city pair, not by station, and the Dallas station's last mile is not
  priced.
- Tax yields are static (no change in what people buy) and use statewide
  bases scaled by population for the corridor counties. The legal readings
  are the Comptroller's and the constitution's text [[15](#ref-15), [14](#ref-14)], not counsel's.
- Section 11's panel is role-play by a language model from one fact sheet.
- The 2025 air figure straddles a change in the DOT sample from 10% to 40% [[49](#ref-49)].

Reproducibility: `scripts/run_all.py` regenerates `results/results.json` from
the processed data in about five minutes; `scripts/render.py` fills the numbers in
this paper and the web page from that file; `pytest` runs 40
tests. The `scripts/fetch_*.py` acquisition scripts rebuild the downloaded
datasets from their sources and re-hash every raw file; raw TxDOT data are not
redistributed. The literature tables (`air_rail_share.csv`,
`cost_benchmarks.csv`) and the Brightline inputs were compiled by hand from the
cited documents, with a verbatim quote for each value, and are not rebuilt by
script. The section 9 and 10 input tables (`g9_*_inputs.csv`) were compiled
from downloaded files with provenance records; their builder scripts are kept
in `scripts/g9_builders/` but are not part of the one-command rebuild, and the
BLS wage table is rebuilt by `scripts/fetch_g9_qcew.py`. Python 3.11+, numpy, scipy, pandas. Results generated
2026-12-03T16:57:20Z.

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
| `power_price_mwh` | observed | 34 | $ per MWh | ERCOT all-in wholesale price, 2024 (independent market monitor): what generators receive. The retail industrial price (EIA Texas 6.35 c/kWh, 2025) also pays for wires and retail service, so it is not used. |
| `car_mpg` | observed | 23.4 | mpg | FHWA 2024 on-road light-duty fleet average. |
| `gasoline_price` | observed | 2.66 | $ per gallon | EIA Texas average 2025. |
| `jet_gal_per_pax` | estimated | 6.7 | gallons per passenger, ~240 mi | ICCT 2019: 36 passenger-miles per gallon under 500 mi. |

### References

1. <span id="ref-1"></span>Federal Railroad Administration (2020-05). Dallas to Houston High-Speed Rail Final Environmental Impact Statement, Main Text I (Executive Summary and Chapters 1-2). FRA. <https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/01%20DHHSR%20FEIS%20Main%20Text_Set%201%20of%202.pdf>
2. <span id="ref-2"></span>U.S. Department of Transportation and Federal Railroad Administration (2025-04-14). U.S. Transportation Secretary Sean P. Duffy Announces Agreement to Save Taxpayers Over $60 Million by Ending Grant for Texas High-Speed Rail Project. FRA press release. <https://railroads.dot.gov/sites/fra.dot.gov/files/2025-04/4.14.2025%20FRA%20Texas%20HSR%20and%20Amtrak%20Press%20Release.pdf>
3. <span id="ref-3"></span>U.S. Department of Transportation (2025-05). Benefit-Cost Analysis Guidance for Discretionary Grant Programs, 2025 Update II. USDOT.
4. <span id="ref-4"></span>U.S. Department of Transportation (2025-12). Benefit-Cost Analysis Guidance for Discretionary Grant Programs, 2026 Update. USDOT. <https://www.transportation.gov/sites/dot.gov/files/2025-12/Benefit%20Cost%20Analysis%20Guidance%202026%20Update%20%28Final%29.pdf> Accessed 2026-12-03.
5. <span id="ref-5"></span>U.S. Department of Transportation (2023-12). Benefit-Cost Analysis Guidance for Discretionary Grant Programs, 2024 Update. USDOT. <https://www.transportation.gov/sites/dot.gov/files/2023-12/Benefit%20Cost%20Analysis%20Guidance%202024%20Update.pdf>
6. <span id="ref-6"></span>U.S. Department of Transportation (2024-11). Benefit-Cost Analysis Guidance for Discretionary Grant Programs, 2025 Update. USDOT. <https://www.transportation.gov/sites/dot.gov/files/2024-11/Benefit%20Cost%20Analysis%20Guidance%202025%20Update%20%28Final%29.pdf> Accessed 2026-12-03.
7. <span id="ref-7"></span>U.S. Department of Transportation, Office of Aviation Analysis (1996 Q1-2026 Q1). Consumer Airfare Report: Table 6, contiguous state city-pair markets averaging at least 10 passengers a day (Socrata yj5y-b2ir). data.transportation.gov. <https://data.transportation.gov/resource/yj5y-b2ir.json> Accessed 2026-12-02.
8. <span id="ref-8"></span>Federal Highway Administration (2020-2022). NextGen NHTS Passenger OD Annual data, 2020, 2021 and 2022. FHWA / nhts.ornl.gov. <https://nhts.ornl.gov/od/assets/data/> Accessed 2026-12-02.
9. <span id="ref-9"></span>AECOM (memo to FRA) (2019-11-07). Ridership Demand Forecasting Methodology Assessment (Dallas to Houston HSR Final EIS, Appendix J). FRA. <https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf> Accessed 2026-12-03.
10. <span id="ref-10"></span>Federal Railroad Administration (2020-11-03). Texas Central Railroad High-Speed Rail Safety Standards (final rule; rule of particular applicability and record of decision), 85 FR 69700-69776, FR Doc 2020-20388. Federal Register. <https://www.federalregister.gov/documents/full_text/xml/2020/11/03/2020-20388.xml> Accessed 2026-12-02.
11. <span id="ref-11"></span>Bent Flyvbjerg, Mette K. Skamris Holm and Søren L. Buhl (2005). How (In)accurate Are Demand Forecasts in Public Works Projects? The Case of Transportation. Journal of the American Planning Association 71(2). <https://arxiv.org/pdf/1303.6654> Accessed 2026-12-03.
12. <span id="ref-12"></span>Potomac Economics (Independent Market Monitor for ERCOT) (2025-05). 2024 State of the Market Report for the ERCOT Electricity Markets. Potomac Economics. <https://potomaceconomics.com/wp-content/uploads/2025/06/2024-State-of-the-Market-Report.pdf>
13. <span id="ref-13"></span>U.S. Department of Agriculture (Code of Federal Regulations) (current). 7 CFR 272.1. eCFR. <https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-7?part=272&section=272.1> Accessed 2026-12-03.
14. <span id="ref-14"></span>State of Texas (current). Texas Constitution, Article 8. Texas Legislature. <https://statutes.capitol.texas.gov/Docs/CN/htm/CN.8.htm> Accessed 2026-12-03.
15. <span id="ref-15"></span>Texas Comptroller of Public Accounts (2025-01). Tax Exemptions & Tax Incidence. Texas Comptroller. <https://comptroller.texas.gov/transparency/reports/tax-exemptions-and-incidence/2025/96-463.pdf> Accessed 2026-12-03.
16. <span id="ref-16"></span>Ile-de-France Mobilites (2026-01-19). Budget report 20251210-314 (budget 2026). DILA (Journal officiel open data). <https://echanges.dila.gouv.fr/OPENDATA/AMF/523/2026/01/FC523610843_20260119.pdf> Accessed 2026-12-03.
17. <span id="ref-17"></span>TriMet (2026-02). Tax information. TriMet. <https://trimet.org/taxinfo/> Accessed 2026-12-03.
18. <span id="ref-18"></span>Office of Management and Budget (1992-10). Circular A-94 (October 1992). White House. <https://www.whitehouse.gov/wp-content/uploads/2025/12/a094.pdf> Accessed 2026-12-03.
19. <span id="ref-19"></span>U.S. Department of Energy and EPA (fueleconomy.gov) (2024). Vehicle record 47090: 2024 Toyota Camry LE/SE. fueleconomy.gov. <https://www.fueleconomy.gov/ws/rest/vehicle/47090> Accessed 2026-12-03.
20. <span id="ref-20"></span>Toyota. Toyota unveils the powerful and purely hybrid next-generation Camry. Toyota Pressroom. <https://pressroom.toyota.com/toyota-unveils-the-powerful-and-purely-hybrid-next-generation-camry/> Accessed 2026-12-03.
21. <span id="ref-21"></span>U.S. Energy Information Administration (2026-12-01). Weekly Texas Regular All Formulations Retail Gasoline Prices. EIA. <https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_STX_DPG&f=W> Accessed 2026-12-03.
22. <span id="ref-22"></span>Bureau of Labor Statistics (2024). Quarterly Census of Employment and Wages, 2024 annual averages, county files (Harris, Dallas, Tarrant, Collin, Travis). BLS. <https://data.bls.gov/cew/data/api/2024/a/area/48201.csv> Accessed 2026-12-03.
23. <span id="ref-23"></span>Bureau of Labor Statistics (2025-05). Occupational Employment and Wage Statistics, May 2025, metropolitan estimates. BLS Public Data API v2. <https://api.bls.gov/publicAPI/v2/timeseries/data/> Accessed 2026-12-03.
24. <span id="ref-24"></span>Federal Railroad Administration (2021-08-18). Dallas to Houston High-Speed Rail – Passenger Service from Houston to Dallas. FRA. <https://railroads.dot.gov/environmental-reviews/dallas-houston-high-speed-rail/dallas-houston-high-speed-rail-passenger>
25. <span id="ref-25"></span>Supreme Court of Texas (Justice Lehrmann, for the majority) (2022-06-24). Miles v. Texas Central Railroad & Infrastructure, Inc., No. 20-0393, opinion. Supreme Court of Texas. <https://www.txcourts.gov/media/1454463/200393.pdf> Accessed 2026-12-03.
26. <span id="ref-26"></span>KBTX (2025-08). [interview with lead investor John Kleinheinz; title not recorded in notes]. KBTX. <https://www.kbtx.com/2025/08/11/were-not-going-away-texas-high-speed-rail-investor-says-project-is-shovel-ready/>
27. <span id="ref-27"></span>Texas Tribune (2025-04-14). Trump officials cut planning grant for Texas high-speed rail between Dallas and Houston. Texas Tribune. <https://www.texastribune.org/2025/04/14/texas-high-speed-rail-planning-grant-cut/>
28. <span id="ref-28"></span>Joel Eisenbaum et al. (2026-09-19). What happened to the Houston-Dallas high-speed rail project? No train, no tracks and questions about what's next. KPRC Click2Houston. <https://www.click2houston.com/news/local/2026/09/18/texas-high-speed-rail-still-stalled-after-two-decades-of-promises/>
29. <span id="ref-29"></span>Reason (2025-04-17). [article on the Texas Central project; title not recorded in notes]. Reason. <https://reason.com/2025/04/17/in-12-years-this-40-billion-high-speed-rail-line-in-texas-has-not-laid-a-single-foot-of-track/>
30. <span id="ref-30"></span>Texas Central (press release) (2015-10-15). [2015 press release on the Insight Research economic impact study; title not recorded in notes]. Mass Transit.
31. <span id="ref-31"></span>Texas Tribune / Dallas Morning News (2017-02-23). How to pay for a $12 billion bullet train without asking Texas for money. Texas Tribune. <https://www.texastribune.org/2017/02/23/how-to-build-a-12-billion-bullet-train-without-asking-texas-for-money/>
32. <span id="ref-32"></span>Federal Railroad Administration (2020-05). Dallas to Houston High-Speed Rail Final Environmental Impact Statement, Main Text II. FRA. <https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/02%20DHHSR%20FEIS%20Main%20Text_Set%202%20of%202_.pdf>
33. <span id="ref-33"></span>ENR (2024-03-12). Texas Planned High-Speed Rail Inches Forward, Despite Earlier Trouble. ENR. <https://www.enr.com/articles/58296-texas-planned-high-speed-rail-inches-forward-despite-earlier-trouble>
34. <span id="ref-34"></span>Regina R. Clewlow, Joseph M. Sussman and Hamsa Balakrishnan (2013). The impact of high-speed rail and low-cost carriers on European air passenger traffic. Transport Policy. <https://www.mit.edu/~hamsa/pubs/ClewlowSussmanBalakrishnan_TrPolicy2013.pdf> Accessed 2026-12-03.
35. <span id="ref-35"></span>Maria Börjesson (2012). Forecasting Demand for High Speed Rail. KTH Centre for Transport Studies, CTS Working Paper 2012:12. <https://www.transportportal.se/SWoPEc/CTS2012-12.pdf> Accessed 2026-12-03.
36. <span id="ref-36"></span>Texas Department of Transportation (c. 2012). International High-Speed Rail System Summary: France. TxDOT. <https://ftp.dot.state.tx.us/pub/txdot-info/rail/high_speed/system-summaries/france.pdf>
37. <span id="ref-37"></span>Amos, Bullock and Sondhi (2010-07). High-Speed Rail: The Fast Track to Economic Development?. World Bank. <https://documents1.worldbank.org/curated/en/680601468217156004/pdf/558560WP0Box341SR1v08121jul101final.pdf>
38. <span id="ref-38"></span>de Rus and Nash (2007-12). In what circumstances is investment in HSR worthwhile?. ITS Leeds Working Paper 590 / MPRA Paper 8044. <https://mpra.ub.uni-muenchen.de/8044/1/MPRA_paper_8044.pdf>
39. <span id="ref-39"></span>Flyvbjerg, Holm and Buhl (2002). Underestimating Costs in Public Works Projects: Error or Lie?. Journal of the American Planning Association 68(3). <https://arxiv.org/pdf/1303.6604>
40. <span id="ref-40"></span>Brightline Florida (2025-01-21). Monthly Revenue and Ridership Report, December 2024. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/brightline-florida-december-2024-revenue-ridership-report.pdf> Accessed 2026-12-02.
41. <span id="ref-41"></span>Brightline Florida (2026-01-16). Monthly Revenue and Ridership Report, December 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-december-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.
42. <span id="ref-42"></span>Louis Berger (2018-09). Brightline Ridership and Revenue Study, Phase I Study: Southeast Florida and Orlando, Phase II Study: Extension to Tampa. SEC exhibit 99.1 (Virgin Trains USA registration). <https://www.sec.gov/Archives/edgar/data/1737516/000114036118043289/s002218x4_ex99-1.htm> Accessed 2026-12-02.
43. <span id="ref-43"></span>Mass Transit (2026-09-29). [article on the Chapter 11 filing of Brightline Florida's parent companies; title not recorded in notes]. Mass Transit.
44. <span id="ref-44"></span>UT Austin Community and Regional Planning Rail Practicum (2024). Texas on the Fast Track: Exploring Passenger Rail Viability between Dallas and Houston. University of Texas at Austin. <https://soa.utexas.edu/sites/default/files/documents/UT%20Austin%20Community%20and%20Regional%20Planning%20Rail%20Practicum%20-%20Texas%20on%20the%20Fast%20Track%20Report%202024.pdf>
45. <span id="ref-45"></span>Insight Research Corp. (for Texas Central) (2015-10-13). [economic impact study; full report never released].
46. <span id="ref-46"></span>Houston Press. [report that only a six-slide PowerPoint of the Insight Research study was distributed; title not recorded in notes]. Houston Press.
47. <span id="ref-47"></span>U.S. Department of Transportation, Office of Aviation Analysis (1996 Q1-2026 Q1). Consumer Airfare Report: Table 1, Top 1,000 Contiguous State City-Pair Markets (Socrata 4f3n-jbg2). data.transportation.gov. <https://data.transportation.gov/resource/4f3n-jbg2.json> Accessed 2026-12-02.
48. <span id="ref-48"></span>U.S. Department of Transportation, Office of Aviation Analysis (1996 Q1-2026 Q1). Consumer Airfare Report: Table 1a, airport pairs in multi-airport cities (Socrata tfrh-tu9e). data.transportation.gov. <https://data.transportation.gov/resource/tfrh-tu9e.json> Accessed 2026-12-02.
49. <span id="ref-49"></span>Bureau of Transportation Statistics. [Origin-Destination Survey move to a 40% sample (OD-40)]. BTS. <https://www.bts.gov/OD-40>
50. <span id="ref-50"></span>U.S. Department of Transportation (2026-09). Domestic Airline Consumer Airfare Report, 2026 Q1. USDOT. <https://www.transportation.gov/sites/dot.gov/files/2026-09/Domestic%20Airfare%20Consumer%20Report%202026q1.pdf> Accessed 2026-12-02.
51. <span id="ref-51"></span>Bureau of Transportation Statistics (2010-2026). T-100 Domestic Segment (U.S. Carriers), Texas, 2010-2026. BTS TranStats. <https://www.transtats.bts.gov/DL_SelectFields.aspx> Accessed 2026-12-02.
52. <span id="ref-52"></span>Texas Department of Transportation, Transportation Planning and Programming (2006-2025). TxDOT AADT Annuals (Public View), 2006-2025. TxDOT ArcGIS Online. <https://services.arcgis.com/KTcxiTD9dsQw4r7Z/arcgis/rest/services/TxDOT_AADT_Annuals_(Public_View)/FeatureServer/0> Accessed 2026-12-02.
53. <span id="ref-53"></span>U.S. Census Bureau (2025). Population Estimates, Vintage 2025, metropolitan and micropolitan statistical area totals (cbsa-est2025-alldata). Census Bureau. <https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/metro/totals/cbsa-est2025-alldata.csv> Accessed 2026-12-02.
54. <span id="ref-54"></span>European Court of Auditors (2018-06). Special Report 19/2018: A European high-speed rail network: not a reality but an ineffective patchwork. European Court of Auditors. <https://www.eca.europa.eu/Lists/ECADocuments/SR18_19/SR_HIGH_SPEED_RAIL_EN.pdf>
55. <span id="ref-55"></span>ALG (2024-06). Modal Competition and Substitution: High-Speed Rail versus Air Transport. ALG. <https://www.alg-global.com/sites/default/files/2024-06/HSRvsAir.pdf>
56. <span id="ref-56"></span>Central Japan Railway Company (2025). Integrated Report 2025. JR Central. <https://global.jr-central.co.jp/en/company/ir/annualreport/_pdf/annualreport2025-02.pdf>
57. <span id="ref-57"></span>Central Japan Railway Company. About the Shinkansen. JR Central. <https://global.jr-central.co.jp/en/company/about_shinkansen>
58. <span id="ref-58"></span>Texas Department of Transportation (c. 2012). International High-Speed Rail System Summary: Japan. TxDOT. <https://ftp.dot.state.tx.us/pub/txdot-info/rail/high_speed/system-summaries/japan.pdf>
59. <span id="ref-59"></span>Federal Highway Administration (2026-04). Highway Statistics 2024, Table FI-20: Persons Fatally Injured in Motor Vehicle Crashes - 2024, Functional System. FHWA. <https://www.fhwa.dot.gov/policyinformation/statistics/2024/pdf/fi20.pdf> Accessed 2026-12-02.
60. <span id="ref-60"></span>Federal Highway Administration (2025-10-17). Highway Statistics 2024, Table VM-2: Functional System Travel - 2024, Annual Vehicle-Miles. FHWA. <https://www.fhwa.dot.gov/policyinformation/statistics/2024/pdf/vm2.pdf> Accessed 2026-12-02.
61. <span id="ref-61"></span>Texas Department of Transportation (2025-04-09). Statewide Traffic Crash Rates 2024. TxDOT. <https://www.txdot.gov/content/dam/docs/division/trf/crash-records/2024/02.pdf> Accessed 2026-12-02.
62. <span id="ref-62"></span>AAA (2026-09). Your Driving Costs 2026 (brochure). AAA. <https://newsroom.aaa.com/wp-content/uploads/2026/09/8-YDC-Brochure_2026-1.pdf> Accessed 2026-12-02.
63. <span id="ref-63"></span>U.S. Energy Information Administration (2024-09-18). Carbon Dioxide Emissions Coefficients. EIA. <https://www.eia.gov/environment/emissions/co2_vol_mass.php> Accessed 2026-12-02.
64. <span id="ref-64"></span>U.S. Environmental Protection Agency (2025-06-12). eGRID Summary Data (eGRID with 2023 data, Revision 2). EPA. <https://www.epa.gov/egrid/summary-data> Accessed 2026-12-02.
65. <span id="ref-65"></span>Federal Reserve Bank of St. Louis (Board of Governors H.15 data) (2026-11-30). FRED series DFII30: 30-Year Treasury Inflation-Indexed Security, Constant Maturity. FRED. <https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFII30> Accessed 2026-12-02.
66. <span id="ref-66"></span>Bureau of Labor Statistics (2017-2025). CPI-U, U.S. city average, all items, not seasonally adjusted (series CUUR0000SA0), annual averages. BLS Public Data API v2. <https://api.bls.gov/publicAPI/v2/timeseries/data/> Accessed 2026-12-02.
67. <span id="ref-67"></span>Texas Department of Transportation (c. 2012). International High-Speed Rail System Summary: Taiwan. TxDOT.
68. <span id="ref-68"></span>Wardman and Shires (2003). Review of Fares Elasticities in Great Britain. ITS Leeds Working Paper 573. <https://eprints.whiterose.ac.uk/2059/1/ITS34_WP573_uploadable.pdf> Accessed 2026-12-03.
69. <span id="ref-69"></span>Federal Highway Administration (2026-09-09). National Highway Construction Cost Index (NHCCI), dataset r94d-n4f9. data.transportation.gov. <https://data.transportation.gov/api/views/r94d-n4f9/rows.csv?accessType=DOWNLOAD> Accessed 2026-12-02.
70. <span id="ref-70"></span>California High-Speed Rail Authority (2026-02-28). 2026 Draft Business Plan. CHSRA. <https://hsr.ca.gov/wp-content/uploads/2026/02/2026-HSR-Draft-Business-Plan-02282026.pdf>
71. <span id="ref-71"></span>WUSF (2026-01-27). [article on Brightline's 2025 operating results; title not recorded in notes]. WUSF.
72. <span id="ref-72"></span>Florida Development Finance Corporation (2024-04-25). Official Statement, $2,219,280,000 FDFC Revenue Bonds (Brightline Florida Passenger Rail Project) Series 2024. FDFC. <https://fmsbonds-wpoffload.s3.amazonaws.com/PROD/wp-content/uploads/2024/04/08093328/340618DV6-1.pdf>
73. <span id="ref-73"></span>Caitlin Devitt (2024-04-25). Brightline sees strong demand; unrated bonds sport 12% yield. Bond Buyer. <https://bondbuyer.com/news/brightline-sees-strong-demand-for-debt-unrated-bonds-sport-12-yield>
74. <span id="ref-74"></span>Trains.com (2025-08-13). Brightline remarkets $985 million of debt at higher coupon rate: Analysis. Trains.com. <https://www.trains.com/?p=236055>
75. <span id="ref-75"></span>Texas Department of Transportation (2025-04-09). Rural and Urban Crashes and Injuries by Severity 2024. TxDOT. <https://www.txdot.gov/content/dam/docs/division/trf/crash-records/2024/11.pdf> Accessed 2026-12-02.
76. <span id="ref-76"></span>Ollivier, Sondhi and Zhou (2014-07). High-Speed Railways in China: A Look at Construction Costs (China Transport Topics No. 9). World Bank. <https://openknowledge.worldbank.org/bitstreams/4b99b44f-766b-50c2-8ae3-c9742cdb7c60/download>
77. <span id="ref-77"></span>U.S. Department of Transportation (2024-05-24). RRIF and TIFIA Program Regulations (49 CFR Parts 80 and 260), final rule, FR Doc 2024-11139. Federal Register. <https://public-inspection.federalregister.gov/2024-11139.pdf>
78. <span id="ref-78"></span>Lawrence, Bullock and Liu (2019). China's High-Speed Rail Development. World Bank. <https://documents1.worldbank.org/curated/en/933411559841476316/pdf/Chinas-High-Speed-Rail-Development.pdf>
79. <span id="ref-79"></span>Campos, de Rus and Barron (2007). A review of HSR experiences around the world. BBVA Foundation; MPRA Paper 38669. <https://mpra.ub.uni-muenchen.de/38669/1/MPRA_paper_38669.pdf>
80. <span id="ref-80"></span>Campos, de Rus and Barron (2007). The cost of building and operating a new high speed rail line. BBVA Foundation; MPRA Paper 12396. <https://mpra.ub.uni-muenchen.de/12396/1/MPRA_paper_12396.pdf>
81. <span id="ref-81"></span>Balcombe (2004). TRL593: The Demand for Public Transport. TRL. <https://www.trl.co.uk/uploads/trl/documents/TRL593%20-%20The%20Demand%20for%20Public%20Transport.pdf> Accessed 2026-12-03.
82. <span id="ref-82"></span>Gillen, Morrison and Stewart (2003). [air travel demand elasticities study for the Department of Finance Canada]. Department of Finance Canada. <https://web.archive.org/web/20090430065625id_/http://www.fin.gc.ca:80/consultresp/Airtravel/airtravStdy_2-eng.asp> Accessed 2026-12-03.
83. <span id="ref-83"></span>Brightline Florida (2025-05-20). Monthly Revenue and Ridership Report, April 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-april-2025-revenue-ridership-report.pdf> Accessed 2026-12-02.
84. <span id="ref-84"></span>Brightline Florida (2025-06-20). Monthly Revenue and Ridership Report, May 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-may-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.
85. <span id="ref-85"></span>Brightline Florida (2025-07-14). Monthly Revenue and Ridership Report, June 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-june-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.
86. <span id="ref-86"></span>Brightline Florida (2025-08-20). Monthly Revenue and Ridership Report, July 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-july-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.
87. <span id="ref-87"></span>Brightline Florida (2025-09-19). Monthly Revenue and Ridership Report, August 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-august-2025-revenue-ridership-report.pdf> Accessed 2026-12-02.
88. <span id="ref-88"></span>Brightline Florida (2025-10-20). Monthly Revenue and Ridership Report, September 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-september-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.
89. <span id="ref-89"></span>Brightline Florida (2025-11-20). Monthly Revenue and Ridership Report, October 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-october-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.
90. <span id="ref-90"></span>Brightline Florida (2025-12-16). Monthly Revenue and Ridership Report, November 2025. Brightline (investor relations). <https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-november-2025-revenue-and-ridership-report.pdf> Accessed 2026-12-02.

Verbatim quotes for each source are in the notes/ folder of the reproduction package.
