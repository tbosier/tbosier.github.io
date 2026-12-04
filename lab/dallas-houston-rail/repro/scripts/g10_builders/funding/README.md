How data/processed/g10_funding_inputs.csv was compiled. `get.sh` downloads the
public sources, `h2t.py` converts HTML and PDF to text, and `build.py` writes the
CSV and checks each OBSERVED quote against the downloaded text. The scripts
expect their downloads in a working folder (originally a temporary directory);
they are kept here as a record and are not run by run_all.py.
