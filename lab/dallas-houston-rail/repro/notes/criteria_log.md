# Acceptance criteria log

Changes to the criteria in PLAN.md, or failures to meet them as written. None
was changed silently.

- 2026-12-02. C4.2 ("one command regenerates every result file from raw data")
  is not met as written. `run_all.py` regenerates every result from the
  processed data. The acquisition scripts rebuild the downloaded datasets, but
  the literature tables and the Brightline inputs were compiled by hand from
  cited documents and are not rebuilt by any script. The criterion is left as
  written and recorded as partly met. Found by the adversarial review (G7).
- 2026-12-02. C5.1 was tested per observation by the first version of the
  test, while PLAN.md states it per city pair. The test now checks pairs. The
  result passes either way.
- 2026-12-02. C5.2 is met as a plausibility check only. The Brightline
  comparison cannot test the car-diversion mechanism, because the model's car
  share does not depend on rail travel time.
- 2026-12-02. C6.4 ("grant share, RRIF vs private activity bonds, value
  capture") is partly met. The analysis applies three costs of capital and
  value capture to the same cash flows; it does not build debt schedules,
  coverage ratios or tax treatment. Found in the second review round.
- 2026-12-02. C5.3 originally omitted the S2 reference-class ratio from the S2
  rank correlations. It is now included.

- C9.1 (December 3, 2026): recorded as partly met. The criterion asked for who
  pays by income for every tax; incidence by income was computed only for the
  grocery and gasoline taxes (from the Comptroller's incidence study), not for
  the franchise surcharge or the payroll levy. The criterion was not relaxed.
