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
