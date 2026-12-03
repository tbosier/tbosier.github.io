"""Fetch USDA FNS SNAP benefits by state and write data/processed/g9_snap_inputs.csv.
Sizes the federal carve-out from a Texas grocery tax (7 CFR 272.1(b)).

Run: .venv/bin/python -I scripts/fetch_g9_snap.py
"""
import csv
import io
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from prov import PROCESSED, RAW, fetch  # noqa: E402

URL = "https://www.fns.usda.gov/sites/default/files/resource-files/snap-benefits-11.xlsx"


def main():
    b = fetch(URL, RAW / "g9_funding" / "usda_fns_snap_benefits_by_state.xlsx",
              licence="USDA FNS, public domain (U.S. government work)", note="SNAP benefits by state")
    df = pd.read_excel(io.BytesIO(b), header=None)
    hdr = [str(c).replace("\n", " ").strip() for c in df.iloc[2]]
    tx = df[df[0].astype(str).str.strip() == "Texas"].iloc[0]
    today = time.strftime("%Y-%m-%d")
    rows = []
    for col, key in ((1, "snap_benefits_tx_aug2025"), (3, "snap_benefits_tx_aug2026")):
        rows.append({"key": key, "value": f"{float(tx[col]):.0f}", "unit": "USD per month", "year": hdr[col],
                     "status": "OBSERVED", "source_url": URL, "source_detail": f"row Texas, column '{hdr[col]}'",
                     "accessed": today})
    for col, key in ((1, "snap_benefits_tx_annualized_aug2025"), (3, "snap_benefits_tx_annualized_aug2026")):
        rows.append({"key": key, "value": f"{12 * float(tx[col]):.0f}", "unit": "USD per year", "year": hdr[col],
                     "status": "DERIVED", "source_url": URL, "source_detail": "12 x the monthly benefit",
                     "accessed": today})
    with open(PROCESSED / "g9_snap_inputs.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    print("wrote", PROCESSED / "g9_snap_inputs.csv")


if __name__ == "__main__":
    main()
