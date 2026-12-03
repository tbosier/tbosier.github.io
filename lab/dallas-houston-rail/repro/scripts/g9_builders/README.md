# G9 CSV builders

These scripts built `data/processed/g9_funding_inputs.csv`
(`build_g9_csv.py`), `g9_fares_inputs.csv` (`rows_main.py`, `rows_s3.py`,
`rows_s56.py`) and `g9_energy_inputs.csv` (`g9_energy_build.py`, with
`g9_prov.py`). Research agents wrote them in a scratch directory on December 3,
2026, and they are kept here as the record of how each row was computed. They
are not part of the one-command rebuild and have not been rerun from this
folder, and some rows were typed from documents the agents read in full. Every row's `source_url` and `source_detail` say where its value came
from, and the raw files are in `data/raw/g9_*/` with provenance records.
`scripts/fetch_g9_qcew.py` (BLS wages) is a normal, rerunnable fetch script.
