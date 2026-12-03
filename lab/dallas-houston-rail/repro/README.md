# Dallas-Houston high-speed rail: an independent economic model

Would high-speed rail between Dallas and Houston pay off, and under what
conditions would it? This folder holds everything behind the answer: the
acquisition scripts, the processed data, the model, the tests, the paper and
the templates for the web page.

## Rebuild everything

Python 3.11 or newer.

```sh
uv venv && uv pip install numpy scipy pandas requests pyarrow pytest markdown
.venv/bin/python -m pytest              # all tests
.venv/bin/python -I scripts/run_all.py  # results/results.json, about five minutes
.venv/bin/python -I scripts/build_site.py <site>/lab   # paper and web page
```

`run_all.py` reads only `data/processed/`. To rebuild that from the original
sources, run the `scripts/fetch_*.py` scripts; each re-downloads, re-hashes
and checks its files. Raw TxDOT traffic counts are not included here because
TxDOT's terms forbid redistribution; `scripts/fetch_aadt.py` fetches them.
The model uses them only as a plausibility check, so `run_all.py` does not
need them.

## Layout

```
PLAN.md                 the gates and acceptance criteria, written before results
src/hsr/finance.py      discounting and debt
src/hsr/air_curve.py    Bayesian air-rail share curve (conjugate, exact)
src/hsr/params.py       every input: class, distribution, source
src/hsr/model.py        the Monte Carlo model (demand, cost, three tests)
src/hsr/analysis.py     baselines, validation, sensitivity, interventions, robustness
src/hsr/tiers.py        tiered fares: business, leisure, income-qualified, first class
src/hsr/g9.py           driving cost, fare structures, other revenue, funding taxes
scripts/                acquisition, run_all, render, build_site
scripts/g9_builders/    how the G9 input tables were compiled (not rerun by run_all)
notes/                  literature, data, cost and parameter notes, with quotes;
                        g9_*.md for funding, fares, energy and the role-played panel
paper/                  paper template, rendered paper, appendix
site/                   web page template
results/results.json    every number in the paper and on the page
```

Every model result in the paper and on the page is a token filled from
`results.json` by `scripts/render.py`. Data quoted from sources (job counts,
tax law, the panel's scores) is typed into the templates and does not change
when the model is rerun.
