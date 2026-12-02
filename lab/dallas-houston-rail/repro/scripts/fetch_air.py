"""Fetch the US DOT Consumer Airfare Report tables for the Texas Triangle.

Source: data.transportation.gov (Socrata), Office of the Assistant Secretary
for Aviation and International Affairs. Public domain (US Government work).

Tables pulled (all quarters available):
  * 4f3n-jbg2  Table 1  - Top 1,000 contiguous-state city-pair markets
  * yj5y-b2ir  Table 6  - all contiguous city pairs >= 10 passengers/day
                          (superset of Table 1; carries table_1_flag)
  * tfrh-tu9e  Table 1a - airport-pair markets in multi-airport cities

City markets (DOT citymarketid):
  30194 Dallas/Fort Worth, TX   31453 Houston, TX
  30423 Austin, TX              33214 San Antonio, TX

Run:  .venv/bin/python -I scripts/fetch_air.py
"""

from __future__ import annotations

import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from prov import PROCESSED, RAW, fetch, record_failure, verify  # noqa: E402

BASE = "https://data.transportation.gov"
LICENCE = (
    "Public Domain U.S. Government (USGOV_WORKS), https://www.usa.gov/government-works; "
    "attribution: US DOT Office of the Assistant Secretary for Aviation and International Affairs"
)
TABLES = {
    "table1": "4f3n-jbg2",
    "table6": "yj5y-b2ir",
    "table1a": "tfrh-tu9e",
}
MARKETS = {30194: "DFW", 31453: "HOU", 30423: "AUS", 33214: "SAT"}
PAIRS = [  # (a, b) in DOT's own ordering is not guaranteed; we normalise
    ("DFW", "HOU"),
    ("DFW", "AUS"),
    ("DFW", "SAT"),
    ("HOU", "AUS"),
    ("HOU", "SAT"),
]
OUT = RAW / "dot_consumer_airfare"
REPORT_PDFS = {
    "Domestic_Airfare_Consumer_Report_2026q1.pdf":
        "https://www.transportation.gov/sites/dot.gov/files/2026-09/"
        "Domestic%20Airfare%20Consumer%20Report%202026q1.pdf",
    "rosap_dot_75809_DS1.pdf": "https://rosap.ntl.bts.gov/view/dot/75809/dot_75809_DS1.pdf",
}


def pair_key(a: str, b: str) -> str:
    order = ["DFW", "HOU", "AUS", "SAT"]
    a, b = sorted([a, b], key=order.index)
    return f"{a}-{b}"


def download() -> dict[str, pathlib.Path]:
    ids = ",".join(str(i) for i in MARKETS)
    where = f"citymarketid_1 in({ids}) AND citymarketid_2 in({ids})"
    paths = {}
    for name, tid in TABLES.items():
        meta_path = OUT / f"{name}_{tid}_metadata.json"
        fetch(
            f"{BASE}/api/views/{tid}.json",
            meta_path,
            licence=LICENCE,
            note=f"Socrata view metadata (column definitions = data dictionary) for {name}",
        )
        params = {
            "$where": where,
            "$order": "year,quarter,citymarketid_1,citymarketid_2",
            "$limit": "50000",
        }
        p = OUT / f"{name}_{tid}_texas_triangle.json"
        fetch(
            f"{BASE}/resource/{tid}.json",
            p,
            params=params,
            licence=LICENCE,
            note=f"Consumer Airfare Report {name}, all quarters, Texas Triangle city markets only",
        )
        paths[name] = p
        # full-table row count, used for the completeness check in notes
        fetch(
            f"{BASE}/resource/{tid}.json",
            OUT / f"{name}_{tid}_quarter_counts.json",
            params={"$select": "year,quarter,count(*)", "$group": "year,quarter",
                    "$order": "year,quarter", "$limit": "1000"},
            licence=LICENCE,
            note=f"Row counts per quarter for the whole of {name} (all markets)",
        )
    # Report PDFs (definitions). On 2026-12-02 both hosts returned an Akamai
    # "Access Denied" page to curl with a browser-like User-Agent but served
    # the PDF to this script's User-Agent. Failures are recorded, not fatal.
    for name, url in REPORT_PDFS.items():
        dest = OUT / "docs" / name
        try:
            body = fetch(url, dest, licence=LICENCE, note="Consumer Airfare Report PDF")
            if not body.startswith(b"%PDF"):
                raise RuntimeError("response is not a PDF")
        except RuntimeError as e:
            for f in (dest, dest.with_name(dest.name + ".provenance.json")):
                f.unlink(missing_ok=True)
            record_failure(OUT / "docs" / f"{name}.FAILED.json", url, str(e))
    for p in OUT.glob("*.json"):
        if p.name.endswith(".provenance.json"):
            continue
        assert verify(p), f"hash mismatch {p}"
    return paths


NUM = ["year", "quarter", "citymarketid_1", "citymarketid_2", "nsmiles", "passengers",
       "fare", "large_ms", "fare_lg", "lf_ms", "fare_low", "table_1_flag"]


def load(path: pathlib.Path) -> pd.DataFrame:
    rows = json.loads(path.read_text())
    df = pd.DataFrame(rows)
    for c in NUM + ["airportid_1", "airportid_2"]:
        if c in df:
            df[c] = pd.to_numeric(df[c], errors="coerce")
    drop = [c for c in df.columns if c.startswith("location_")]
    df = df.drop(columns=drop)
    df["m1"] = df["citymarketid_1"].map(MARKETS)
    df["m2"] = df["citymarketid_2"].map(MARKETS)
    df["pair"] = [pair_key(a, b) for a, b in zip(df.m1, df.m2)]
    return df


DAYS = {1: 90, 2: 91, 3: 92, 4: 92}


def qdays(year: int, q: int) -> int:
    leap = (year % 4 == 0 and year % 100 != 0) or year % 400 == 0
    return DAYS[q] + (1 if (q == 1 and leap) else 0)


def process(paths: dict[str, pathlib.Path]) -> None:
    PROCESSED.mkdir(parents=True, exist_ok=True)
    t6 = load(paths["table6"])
    t1 = load(paths["table1"])
    t1a = load(paths["table1a"])

    wanted = {pair_key(a, b) for a, b in PAIRS}
    t6 = t6[t6.pair.isin(wanted)].copy()
    t1 = t1[t1.pair.isin(wanted)].copy()

    # Cross-check: every Table 1 row must equal the Table 6 row for that quarter
    key = ["year", "quarter", "pair"]
    cmp_cols = ["nsmiles", "passengers", "fare", "carrier_lg", "large_ms", "fare_lg",
                "carrier_low", "lf_ms", "fare_low"]
    m = t1.merge(t6, on=key, suffixes=("_t1", "_t6"), how="left", indicator=True)
    assert (m["_merge"] == "both").all(), "Table 1 row missing from Table 6"
    mism = []
    for c in cmp_cols:
        a, b = m[f"{c}_t1"], m[f"{c}_t6"]
        bad = ~((a == b) | (a.isna() & b.isna()))
        if bad.any():
            mism.append((c, int(bad.sum())))
    print("Table1 vs Table6 mismatches:", mism or "none")

    t6["in_table1"] = t6.set_index(key).index.isin(t1.set_index(key).index)
    t6["days_in_quarter"] = [qdays(int(y), int(q)) for y, q in zip(t6.year, t6.quarter)]
    t6["passengers_quarter_total"] = t6.passengers * t6.days_in_quarter
    tidy = t6[[
        "pair", "year", "quarter", "city1", "city2", "citymarketid_1", "citymarketid_2",
        "nsmiles", "passengers", "fare", "carrier_lg", "large_ms", "fare_lg",
        "carrier_low", "lf_ms", "fare_low", "table_1_flag", "in_table1",
        "days_in_quarter", "passengers_quarter_total",
    ]].rename(columns={
        "passengers": "passengers_per_day_both_dirs",
        "fare": "avg_fare_usd_nominal",
        "carrier_lg": "largest_carrier",
        "large_ms": "largest_carrier_share",
        "fare_lg": "largest_carrier_avg_fare",
        "carrier_low": "lowest_fare_carrier",
        "lf_ms": "lowest_fare_carrier_share",
        "fare_low": "lowest_fare_carrier_avg_fare",
        "passengers_quarter_total": "passengers_quarter_total_derived",
    }).sort_values(["pair", "year", "quarter"])
    tidy.to_csv(PROCESSED / "air_car_citypair_quarterly.csv", index=False)

    # Annual series: day-weighted passengers per day, passenger-weighted fare
    g = tidy.assign(w=tidy.passengers_per_day_both_dirs * tidy.days_in_quarter,
                    fw=tidy.passengers_per_day_both_dirs * tidy.days_in_quarter
                    * tidy.avg_fare_usd_nominal)
    ann = g.groupby(["pair", "year"]).agg(
        quarters=("quarter", "nunique"),
        days=("days_in_quarter", "sum"),
        pax_total=("w", "sum"),
        fare_num=("fw", "sum"),
        nsmiles=("nsmiles", "median"),
    ).reset_index()
    ann["passengers_per_day_both_dirs"] = (ann.pax_total / ann.days).round(1)
    ann["passengers_per_day_each_way_approx"] = (ann.passengers_per_day_both_dirs / 2).round(1)
    ann["annual_passengers_both_dirs"] = ann.pax_total.round(0)
    ann["avg_fare_usd_nominal_pax_weighted"] = (ann.fare_num / ann.pax_total).round(2)
    ann["complete_year"] = ann.quarters == 4
    ann = ann.drop(columns=["pax_total", "fare_num", "days"])
    ann.to_csv(PROCESSED / "air_car_citypair_annual.csv", index=False)

    # Airport-pair detail (Table 1a)
    ap = t1a[t1a.pair.isin(wanted)].copy()
    ap = ap[[
        "pair", "year", "quarter", "airport_1", "airport_2", "city1", "city2", "nsmiles",
        "passengers", "fare", "carrier_lg", "large_ms", "fare_lg", "carrier_low", "lf_ms",
        "fare_low",
    ]].rename(columns={"passengers": "passengers_per_day_both_dirs",
                       "fare": "avg_fare_usd_nominal"}).sort_values(
        ["pair", "airport_1", "airport_2", "year", "quarter"])
    ap.to_csv(PROCESSED / "air_car_airportpair_quarterly.csv", index=False)

    # Cross-check: do the airport pairs sum to the city pair?
    s = ap.groupby(["pair", "year", "quarter"]).agg(
        ap_pax=("passengers_per_day_both_dirs", "sum"),
        n_airport_pairs=("airport_1", "size")).reset_index()
    x = tidy.merge(s, on=["pair", "year", "quarter"], how="left")
    x["ratio_airport_sum_to_city"] = (x.ap_pax / x.passengers_per_day_both_dirs).round(4)
    x[["pair", "year", "quarter", "passengers_per_day_both_dirs", "ap_pax",
       "n_airport_pairs", "ratio_airport_sum_to_city"]].to_csv(
        PROCESSED / "air_car_check_airport_vs_city.csv", index=False)

    # Console QA summary
    print("rows: table6 pairs", len(tidy), "table1 pairs", len(t1), "table1a pairs", len(ap))
    for p, d in tidy.groupby("pair"):
        yq = set(zip(d.year, d.quarter))
        lo, hi = min(yq), max(yq)
        allq = [(y, q) for y in range(lo[0], hi[0] + 1) for q in range(1, 5)
                if lo <= (y, q) <= hi]
        miss = [f"{y}Q{q}" for y, q in allq if (y, q) not in yq]
        print(f"  {p}: {len(d)} quarters {lo}..{hi}; missing={miss}; in Table1={int(d.in_table1.sum())}")
    print(x.groupby("pair").ratio_airport_sum_to_city.describe().round(3))


if __name__ == "__main__":
    process(download())
