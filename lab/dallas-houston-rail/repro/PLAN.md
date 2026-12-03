# Dallas–Houston high-speed rail: research plan and gates

Research question: Is high-speed rail between Dallas and Houston economically
viable, and under what economic, technological and financing conditions would it
become viable?

"Viable" is split into three separate tests, because they answer different
questions and are routinely conflated:

- **V1 Operating viability.** Fare and ancillary revenue cover operating and
  maintenance cost, including rolling-stock renewal.
- **V2 Financial viability.** Net operating cash flow repays the full capital
  cost at a market cost of capital, with no public grant.
- **V3 Economic (social) viability.** Benefits to travelers and society exceed
  all resource costs at the USDOT discount rate (benefit-cost ratio > 1).

Every headline number is reported as a probability or an interval, never as a
point estimate alone.

Criteria were written on 2026-12-02 before any model results existed. A
criterion may be changed only with a dated entry in `notes/criteria_log.md`
saying what changed and why. Silent relaxation is not allowed.

## G0 Literature review and research gap
- C0.1 (critical) The project's official facts (length, trip time, stations,
  structure mix, sponsor ridership forecast, USDOT 2025 cost figure) are taken
  from primary documents or clearly labelled secondary.
- C0.2 At least 8 city pairs with published rail share of the air+rail market
  and rail trip time, to calibrate diversion from air.
- C0.3 A written research gap: what existing work does not provide.

## G1 Data acquisition, provenance and quality
- C1.1 (critical) Observed Dallas–Houston O&D air passengers and fares for 2019
  and the latest full year, from an official source, with provenance and sha256.
- C1.2 I-45 traffic counts at three or more rural stations, from TxDOT.
- C1.3 Every raw file has a provenance sidecar and a re-fetch script.
- C1.4 Unobservable quantities (end-to-end car trips) are declared as estimated
  parameters with a stated prior, never presented as data.

## G2 Exploratory analysis and baselines
- C2.1 Reproduce the user's sandbox exactly ($42.0B, $0.80B, $2.45B, −$1.65B).
- C2.2 Two simple baselines before any Bayesian model: (a) air-diversion only,
  (b) sponsor forecast taken at face value.

## G3 Mathematical formulation
- C3.1 Every parameter is classified observed / estimated / assumed, with its
  distribution and source, in one table.
- C3.2 The mathematical appendix states every equation the code implements.

## G4 Implementation and tests
- C4.1 (critical) Automated tests pass: finance identities, discounting, the
  sandbox reproduction, posterior normalization, simulation reproducibility
  under a fixed seed.
- C4.2 One command regenerates every result file from raw data.

## G5 Validation and sensitivity
- C5.1 Leave-one-out check of the air-share curve: the 90% predictive interval
  covers at least 7 in 10 held-out city pairs. If not, the curve is reported
  as uncalibrated and its interval widened by the measured miss.
- C5.2 Out-of-sample sanity check of the demand model against at least one
  operating US intercity service whose ridership is public.
- C5.3 Global sensitivity: which inputs drive each viability test.
- C5.4 Structural uncertainty: at least two alternative demand structures.

## G6 Interventions and optimization
- C6.1 Break-even frontiers: cost per mile vs ridership for V1, V2, V3.
- C6.2 Elevated vs at-grade: the land and crossing savings an all-viaduct
  design would need to break even with the reference design.
- C6.3 Fare that maximizes revenue, and its effect on V3.
- C6.4 Financing: grant share, RRIF vs private activity bonds, value capture.
- C6.5 Energy: what an electricity generator would gain from traction sales.
- C6.6 Segment screening for the wider Texas Triangle, clearly coarser.

## G7 Adversarial review
- C7.1 Independent hostile review of methods and claims; each finding verified
  against the code and then fixed or rejected with a reason.

## G8 Publication
- C8.1 Executive summary, paper, appendix, limitations and reproducibility
  statement, machine-readable results, interactive page.
- C8.2 Site draft prepared on a branch. Nothing pushed, deployed or merged
  without human review.

## G9 Funding, fares and who wants it (added 2026-12-03, before any G9 result)

Requested by the author after G8: taxes to pay for the line, tiered fares,
other revenue, the cost of driving, why the energy industry might want it, and
a panel of five stakeholder judges. Criteria written before the numbers.

- C9.1 Funding taxes. For a 2% tax on gasoline and groceries (statewide and
  corridor counties only) and for a business tax (a franchise-tax surcharge
  and a payroll or property levy on the Crossrail or versement mobilite
  model), report the annual yield with an interval from sourced bases, the
  share of the capital gap its present value covers, the legal barriers, and
  who pays by income. State plainly that a tax changes who pays (V2), not
  whether benefits exceed costs (V3), and report V3 with a marginal cost of
  public funds above 1 on the tax-funded share.
- C9.2 Cost of driving. Fuel-only and full-cost round trip Houston to Dallas
  in a 2024 non-hybrid Camry, with a range, compared with each proposed fare
  per traveler and per party of two and four.
- C9.3 Tiered fares. A segmented demand model (business, leisure,
  income-qualified) with first class as an upsell. Acceptance: with every
  tier at the reference fare and no first class, riders and the aggregate
  elasticity equal the base model's exactly (a test). Evaluate the proposed
  structure ($40 standard, $20 income-qualified, first class) against single
  fares on riders, revenue, V1, V2 and V3. Segment shares and sensitivities
  without a source are labeled assumptions and get a sensitivity.
- C9.4 Other revenue. Co-brand credit card, naming rights, right-of-way
  leases, parking, advertising: each sized from a public analog or reported
  as unsized, and the total compared with the capital gap.
- C9.5 Energy-industry incentives. An evidence memo: each incentive rated
  strong, plausible or weak and sized where a number exists, with the case
  against.
- C9.6 Stakeholder panel. Five judges (an oil executive, a natural gas
  executive, a Houston city council member, a wealthy River Oaks resident and
  a middle-class commuter) scored independently from one shared fact sheet.
  Labeled everywhere as role-play written by a language model, not survey
  evidence or the views of real people. No real names.
- C9.7 An independent hostile review of the G9 material, findings verified
  and fixed or rejected with a reason.
