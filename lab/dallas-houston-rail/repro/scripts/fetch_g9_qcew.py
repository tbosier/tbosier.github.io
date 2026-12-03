"""Fetch BLS QCEW 2024 annual wages for the Houston and Dallas-Fort Worth MSAs and
Texas, and write data/processed/g9_payroll_inputs.csv (sizes a payroll levy).

Run: .venv/bin/python -I scripts/fetch_g9_qcew.py
"""
import csv
import io
import pathlib
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from prov import PROCESSED, RAW, fetch  # noqa: E402

AREAS = {"C2642": "houston_msa", "C1910": "dfw_msa", "48000": "texas"}
URL = "https://data.bls.gov/cew/data/api/2024/a/area/{}.csv"


def main():
    rows = []
    today = time.strftime("%Y-%m-%d")
    for code, name in AREAS.items():
        url = URL.format(code)
        b = fetch(url, RAW / "g9_funding" / f"qcew_2024_annual_{code}.csv",
                  licence="BLS QCEW, public domain (U.S. government work)", note="QCEW 2024 annual averages")
        recs = list(csv.DictReader(io.StringIO(b.decode())))
        for own, lab in (("0", "all_owners"), ("5", "private")):
            r = [x for x in recs if x["own_code"] == own and x["industry_code"] == "10"][0]
            rows.append({"key": f"qcew_2024_wages_{lab}_{name}", "value": r["total_annual_wages"], "unit": "USD",
                         "year": "2024", "status": "OBSERVED", "source_url": url,
                         "source_detail": f"own_code {own}, industry_code 10, total_annual_wages", "accessed": today})
    p = {r["key"]: float(r["value"]) for r in rows}
    tot = p["qcew_2024_wages_private_houston_msa"] + p["qcew_2024_wages_private_dfw_msa"]
    rows.append({"key": "qcew_2024_wages_private_two_metros", "value": f"{tot:.0f}", "unit": "USD", "year": "2024",
                 "status": "DERIVED", "source_url": "", "source_detail": "Houston MSA + DFW MSA private wages",
                 "accessed": today})
    with open(PROCESSED / "g9_payroll_inputs.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    print("wrote", PROCESSED / "g9_payroll_inputs.csv")


if __name__ == "__main__":
    main()
