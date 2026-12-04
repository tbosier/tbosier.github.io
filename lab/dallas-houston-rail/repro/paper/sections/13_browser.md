## 13. The model in a browser (C10.5)

The study page links to a version of the model that runs in the reader's
browser. Every input listed in the parameter table can be given a different
distribution (fixed, uniform, normal, truncated normal, lognormal by its 5th
and 95th percentiles, beta or triangular) and different parameters; the
discount rate, the fare, the demand structure, the funding mix and the
energy-industry ledger's inputs can be changed too, and the run is repeated
with the same seed so that a change in the output comes from the change in the
input and not from new random numbers. The settings live in the page's address,
so a reader can send someone the exact run they made.

The browser engine is a separate JavaScript implementation of the Python
model, not a copy of its numbers. It is held to the Python model by test: with
every input fixed at a point value, {{G10_parity.n_values|int}} output values across
{{G10_parity.n_cases|int}} cases agree to a worst relative difference of {{G10_parity.worst_rel|raw}}; with the default
distributions, its probabilities of passing each test and its median
benefit-cost ratio fall within Monte Carlo error of the published results
(the test is in `tests/test_parity.py`). Its random numbers differ from
numpy's, so a browser run matches the paper in distribution, not draw by draw.
The tiered-fare model of section 9.1 is not in the browser version.
