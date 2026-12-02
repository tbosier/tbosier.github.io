"""Fetch Census Population Estimates Program (PEP) metro totals.

Vintage 2025 CBSA and CSA files (July 1 estimates 2020-2025), plus the
2010-2020 postcensal CBSA file for history. Census Bureau products are US
Government works (public domain).

Run:  .venv/bin/python -I scripts/fetch_census.py [--offline]
"""

from __future__ import annotations

import io
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from prov import PROCESSED, RAW, fetch, verify  # noqa: E402

BASE = "https://www2.census.gov/programs-surveys/popest"
FILES = {
    "cbsa-est2025-alldata.csv": f"{BASE}/datasets/2020-2025/metro/totals/cbsa-est2025-alldata.csv",
    "csa-est2025-alldata.csv": f"{BASE}/datasets/2020-2025/metro/totals/csa-est2025-alldata.csv",
    "cbsa-est2020-alldata.csv": f"{BASE}/datasets/2010-2020/metro/totals/cbsa-est2020-alldata.csv",
}
DOCS = {
    "CBSA-EST2025-alldata.pdf":
        f"{BASE}/technical-documentation/file-layouts/2020-2025/CBSA-EST2025-ALLDATA.pdf",
}
LICENCE = "US Census Bureau, US Government work, public domain (https://www.census.gov/about/policies/open-gov/open-data.html)"
OUT = RAW / "census_pep"
# CBSA codes are stable across the 2020 and 2023 delineations for these four.
CBSAS = {"19100": "Dallas-Fort Worth", "26420": "Houston", "12420": "Austin",
         "41700": "San Antonio"}
CSAS = {"206": "Dallas-Fort Worth CSA", "288": "Houston CSA"}


def download() -> None:
    for name, url in FILES.items():
        fetch(url, OUT / name, licence=LICENCE, note="PEP metro/micro totals")
    for name, url in DOCS.items():
        try:
            fetch(url, OUT / "docs" / name, licence=LICENCE, note="file layout (not executed)")
        except RuntimeError as e:
            print("doc fetch failed:", e)


def read(name: str) -> pd.DataFrame:
    p = OUT / name
    assert verify(p), p
    raw = p.read_bytes()
    return pd.read_csv(io.BytesIO(raw), encoding="latin-1", dtype=str)


def tidy(df: pd.DataFrame, code_col: str, codes: dict, years: range, vintage: str,
         level: str) -> pd.DataFrame:
    want = "Combined Statistical Area" if level == "CSA" else "Metropolitan Statistical Area"
    df = df[df.LSAD.fillna("").str.strip() == want]
    if "MDIV" in df:
        df = df[df.MDIV.fillna("").str.strip() == ""]
    df = df[df[code_col].isin(codes)]
    rows = []
    for _, r in df.iterrows():
        for y in years:
            col = f"POPESTIMATE{y}"
            if col in r and pd.notna(r[col]):
                rows.append({"level": level, "code": r[code_col], "short": codes[r[code_col]],
                             "name": r["NAME"], "year": y, "population": int(r[col]),
                             "vintage": vintage, "reference": "July 1 estimate"})
    return pd.DataFrame(rows)


def process() -> None:
    a = tidy(read("cbsa-est2025-alldata.csv"), "CBSA", CBSAS, range(2020, 2026), "V2025", "CBSA")
    c = tidy(read("csa-est2025-alldata.csv"), "CSA", CSAS, range(2020, 2026), "V2025", "CSA")
    h = tidy(read("cbsa-est2020-alldata.csv"), "CBSA", CBSAS, range(2010, 2021), "V2020",
             "CBSA")
    out = pd.concat([a, c, h], ignore_index=True).sort_values(["level", "code", "vintage", "year"])
    PROCESSED.mkdir(parents=True, exist_ok=True)
    out.to_csv(PROCESSED / "census_msa_population.csv", index=False)
    print(out[out.vintage == "V2025"].pivot_table(index=["level", "name"], columns="year",
                                                  values="population").to_string())
    print(out[out.vintage == "V2020"].pivot_table(index="name", columns="year",
                                                  values="population").to_string())


if __name__ == "__main__":
    if "--offline" not in sys.argv:
        download()
    process()
