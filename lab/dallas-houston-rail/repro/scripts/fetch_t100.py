"""Fetch BTS T-100 Domestic Segment (U.S. Carriers) for Texas Triangle airports.

TranStats has no API for T-100, so this script drives the ASP.NET download
form at https://www.transtats.bts.gov/DL_SelectFields.aspx (table FIM,
"T-100 Domestic Segment (U.S. Carriers)"): GET the page, copy the hidden
__VIEWSTATE / __EVENTVALIDATION fields, tick the wanted columns, choose
Geography=Texas, Year=Y, Period=All and POST btnDownload. The response is a
zip with one CSV. The raw zip is kept per year; nothing in it is executed, and
the CSV is read from memory (no extraction to disk).

T-100 Segment counts every passenger on a nonstop flight leg, including
people connecting to or from other cities. It is not O&D demand.

Run:  .venv/bin/python -I scripts/fetch_t100.py [first_year last_year] [--offline]
(--offline re-processes the saved zips after re-checking their hashes.)
"""

from __future__ import annotations

import calendar
import datetime as _dt
import io
import json
import pathlib
import re
import sys
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402
import requests  # noqa: E402

from prov import CA_BUNDLE, PROCESSED, RAW, USER_AGENT, sha256_bytes  # noqa: E402

URL = "https://www.transtats.bts.gov/DL_SelectFields.aspx"
QS = {"gnoyr_VQ": "FIM", "QO_fu146_anzr": "Nv4 Pn44vr45"}
LICENCE = ("US Government work (BTS TranStats), public domain; "
           "https://www.bts.gov/ and https://www.usa.gov/government-works")
FIELDS = ["YEAR", "QUARTER", "MONTH", "UNIQUE_CARRIER", "CARRIER_NAME", "ORIGIN", "DEST",
          "DEPARTURES_SCHEDULED", "DEPARTURES_PERFORMED", "SEATS", "PASSENGERS", "DISTANCE",
          "AIRCRAFT_TYPE", "CLASS"]
OUT = RAW / "bts_t100_segment"
AIRPORTS = {"DFW": "DFW", "DAL": "DFW", "IAH": "HOU", "HOU": "HOU",
            "AUS": "AUS", "SAT": "SAT"}


def _hidden(html: str) -> dict:
    out = {}
    for name in ["__VIEWSTATE", "__VIEWSTATEGENERATOR", "__EVENTVALIDATION"]:
        m = re.search(r'name="%s"[^>]*value="([^"]*)"' % name, html)
        if m:
            out[name] = m.group(1)
    return out


def download_year(sess: requests.Session, year: int) -> pathlib.Path:
    r = sess.get(URL, params=QS, timeout=120)
    r.raise_for_status()
    form = _hidden(r.text)
    form.update({
        "__EVENTTARGET": "", "__EVENTARGUMENT": "", "__LASTFOCUS": "",
        "cboGeography": "Texas", "cboYear": str(year), "cboPeriod": "All",
        "btnDownload": "Download",
    })
    for f in FIELDS:
        form[f] = "on"
    p = sess.post(URL, params=QS, data=form, timeout=600)
    p.raise_for_status()
    body = p.content
    if not body.startswith(b"PK"):
        raise RuntimeError(f"{year}: response is not a zip ({p.headers.get('Content-Type')}, "
                           f"{len(body)} bytes)")
    dest = OUT / f"t100_domestic_segment_texas_{year}.zip"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(body)
    meta = {
        "url": URL,
        "query": QS,
        "method": "POST (ASP.NET form postback)",
        "post_fields": {k: v for k, v in form.items() if not k.startswith("__")},
        "retrieved_utc": _dt.datetime.now(_dt.timezone.utc).isoformat(timespec="seconds"),
        "content_type": p.headers.get("Content-Type"),
        "sha256": sha256_bytes(body),
        "bytes": len(body),
        "licence": LICENCE,
        "note": ("T-100 Domestic Segment (U.S. Carriers), Geography=Texas, all months of "
                 f"{year}. Segment traffic: includes connecting passengers."),
    }
    dest.with_name(dest.name + ".provenance.json").write_text(json.dumps(meta, indent=2) + "\n")
    return dest


def read_zip(path: pathlib.Path) -> pd.DataFrame:
    with zipfile.ZipFile(path) as z:
        names = [n for n in z.namelist() if n.lower().endswith(".csv")]
        assert len(names) == 1, names
        with z.open(names[0]) as fh:
            return pd.read_csv(io.BytesIO(fh.read()), low_memory=False)


def main(y0: int, y1: int, offline: bool = False) -> None:
    sess = requests.Session()
    sess.headers["User-Agent"] = USER_AGENT
    sess.verify = CA_BUNDLE
    frames = []
    for y in range(y0, y1 + 1):
        path = OUT / f"t100_domestic_segment_texas_{y}.zip"
        if not offline:
            try:
                path = download_year(sess, y)
                print("downloaded", path.name, path.stat().st_size)
            except Exception as e:  # noqa: BLE001
                print("FAILED", y, e)
        if not path.exists():
            continue
        side = json.loads(path.with_name(path.name + ".provenance.json").read_text())
        assert sha256_bytes(path.read_bytes()) == side["sha256"], f"hash mismatch {path}"
        df = read_zip(path)
        df.columns = [c.strip().upper() for c in df.columns]
        frames.append(df)
    df = pd.concat(frames, ignore_index=True)
    df = df[df.ORIGIN.isin(AIRPORTS) & df.DEST.isin(AIRPORTS)].copy()
    df["origin_city"] = df.ORIGIN.map(AIRPORTS)
    df["dest_city"] = df.DEST.map(AIRPORTS)
    df = df[df.origin_city != df.dest_city]
    order = ["DFW", "HOU", "AUS", "SAT"]
    df["pair"] = [
        "-".join(sorted([a, b], key=order.index)) for a, b in zip(df.origin_city, df.dest_city)
    ]
    df = df.sort_values(["YEAR", "MONTH", "ORIGIN", "DEST", "UNIQUE_CARRIER"])
    PROCESSED.mkdir(parents=True, exist_ok=True)
    df.to_csv(PROCESSED / "t100_segment_texas_triangle_rows.csv", index=False)

    # Scheduled passenger service only (CLASS F = scheduled passenger/cargo)
    sched = df[df.CLASS == "F"]
    m = sched.groupby(["pair", "ORIGIN", "DEST", "YEAR", "MONTH"]).agg(
        departures_performed=("DEPARTURES_PERFORMED", "sum"),
        seats=("SEATS", "sum"),
        passengers=("PASSENGERS", "sum"),
    ).reset_index()
    m.to_csv(PROCESSED / "t100_segment_airport_pair_monthly.csv", index=False)
    a = sched.groupby(["pair", "YEAR"]).agg(
        months=("MONTH", "nunique"),
        departures_performed=("DEPARTURES_PERFORMED", "sum"),
        seats=("SEATS", "sum"),
        passengers=("PASSENGERS", "sum"),
    ).reset_index()
    a["load_factor"] = (a.passengers / a.seats).round(4)
    # days actually covered = sum of calendar days of the months present
    covered = (sched[["pair", "YEAR", "MONTH"]].drop_duplicates()
               .assign(d=lambda t: [calendar.monthrange(int(y), int(mo))[1]
                                    for y, mo in zip(t.YEAR, t.MONTH)])
               .groupby(["pair", "YEAR"]).d.sum().rename("days_covered").reset_index())
    a = a.merge(covered, on=["pair", "YEAR"])
    a["passengers_per_day_both_dirs"] = (a.passengers / a.days_covered).round(1)
    a["departures_per_day_both_dirs"] = (a.departures_performed / a.days_covered).round(1)
    a["seats_per_day_both_dirs"] = (a.seats / a.days_covered).round(1)
    a["complete_year"] = a.months == 12
    a.to_csv(PROCESSED / "t100_segment_citypair_annual.csv", index=False)
    print(a.to_string())


if __name__ == "__main__":
    offline = "--offline" in sys.argv
    args = [int(x) for x in sys.argv[1:] if x.isdigit()]
    y0, y1 = (args[0], args[1]) if len(args) >= 2 else (2010, 2026)
    main(y0, y1, offline=offline)
