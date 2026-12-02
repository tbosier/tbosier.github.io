"""Brightline Florida (Miami-Orlando) as an out-of-sample US check.

Three sources, each written under data/raw/<source>/ with a provenance sidecar
(scripts/prov.py):

1. US DOT Consumer Airfare Report (data.transportation.gov, Socrata), the same
   tables as scripts/fetch_air.py, for the South Florida and Orlando city
   markets. DOT city markets used here (from the tables' own city1/city2 and
   Table 1a airport_1/airport_2 columns):
     32467 "Miami, FL (Metropolitan Area)"  = MIA + FLL (+ tiny MPB/OPF/FXE)
     34027 "West Palm Beach/Palm Beach, FL" = PBI, a SEPARATE market
     31454 "Orlando, FL"                    = MCO + ORL
     34761 "Sanford, FL"                    = SFB, a SEPARATE market
2. FHWA NextGen NHTS OD annual files already downloaded by
   scripts/fetch_nhts_od.py (re-hashed against their sidecars, not
   re-downloaded). Same method as the Texas script: MSA zone to MSA zone,
   both directions summed. Miami MSA 33100_FL <-> Orlando MSA 36740_FL, and
   DFW 19100_TX <-> Houston 26420_TX recomputed here so both pairs come out
   of one code path.
3. Brightline Florida monthly "Revenue and Ridership Report" PDFs from
   gobrightline.com/investor-relations. Text is extracted with pdftotext;
   PDFs without a usable text layer (the December 2025 report is one) are
   rendered with pdftoppm at 300 dpi and OCR'd with tesseract. Extracted text
   is saved next to the PDFs under data/raw/brightline/text/ with a sidecar
   naming the tool and the source hash. Every Brightline number used is tied
   to a verbatim quote that the script asserts is present in that text,
   and the monthly long- and short-distance figures are summed and checked
   against the full-year totals.
4. Single documents under data/raw/brightline/docs/: Brightline's Fast Facts
   sheet, the 2023-04-21 Orlando station press release (Mass Transit repost)
   and the September 2018 Louis Berger ridership study (SEC exhibit 99.1).

Downloads are untrusted data. Nothing in them is executed. Run with
``python -I``:

    .venv/bin/python -I scripts/fetch_florida.py [--offline]

``--offline`` skips all downloads and rebuilds outputs from saved raw files.
"""

from __future__ import annotations

import datetime as _dt
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from fetch_air import BASE as SOCRATA_BASE  # noqa: E402
from fetch_air import LICENCE as DOT_LICENCE  # noqa: E402
from fetch_air import TABLES as DOT_TABLES  # noqa: E402
from fetch_air import qdays  # noqa: E402
from fetch_nhts_od import ANNUAL as NHTS_ANNUAL  # noqa: E402
from fetch_nhts_od import OUT as NHTS_RAW  # noqa: E402
from prov import PROCESSED, RAW, fetch, record_failure, sha256_bytes, verify  # noqa: E402

# --------------------------------------------------------------------------
# 1. DOT Consumer Airfare Report
# --------------------------------------------------------------------------
AIR_OUT = RAW / "dot_consumer_airfare_florida"
FL_MARKETS = {32467: "MIA", 34027: "PBI", 31454: "ORL", 34761: "SFB"}
SOUTH = {"MIA", "PBI"}
CENTRAL = {"ORL", "SFB"}


def air_download() -> None:
    ids = ",".join(str(i) for i in FL_MARKETS)
    where = f"citymarketid_1 in({ids}) AND citymarketid_2 in({ids})"
    for name in ("table6", "table1a"):
        tid = DOT_TABLES[name]
        fetch(f"{SOCRATA_BASE}/api/views/{tid}.json", AIR_OUT / f"{name}_{tid}_metadata.json",
              licence=DOT_LICENCE, note=f"Socrata view metadata (data dictionary) for {name}")
        fetch(f"{SOCRATA_BASE}/resource/{tid}.json", AIR_OUT / f"{name}_{tid}_florida.json",
              params={"$where": where, "$order": "year,quarter,citymarketid_1,citymarketid_2",
                      "$limit": "50000"},
              licence=DOT_LICENCE,
              note=(f"Consumer Airfare Report {name}, all quarters, every pair among DOT city "
                    f"markets {ids} (Miami metro, West Palm Beach, Orlando, Sanford)"))
    # Which airports DOT puts in each Florida city market (from Table 1a itself)
    t1a = DOT_TABLES["table1a"]
    for k in ("1", "2"):
        fetch(f"{SOCRATA_BASE}/resource/{t1a}.json",
              AIR_OUT / f"table1a_{t1a}_florida_market_airports_{k}.json",
              params={"$select": f"citymarketid_{k},city{k},airport_{k},count(*)",
                      "$where": f"citymarketid_{k} in({ids})",
                      "$group": f"citymarketid_{k},city{k},airport_{k}", "$limit": "500"},
              licence=DOT_LICENCE,
              note="Airport codes DOT assigns to each Florida city market (all years, all partners)")
    # Latest quarter loaded in Table 6 (for the completeness statement)
    t6 = DOT_TABLES["table6"]
    fetch(f"{SOCRATA_BASE}/resource/{t6}.json", AIR_OUT / f"table6_{t6}_quarter_counts_2018on.json",
          params={"$select": "year,quarter,count(*)", "$where": "year>=2018",
                  "$group": "year,quarter", "$order": "year,quarter", "$limit": "500"},
          licence=DOT_LICENCE, note="Row counts per quarter for the whole of Table 6, 2018 on")


def air_process() -> pd.DataFrame:
    tid = DOT_TABLES["table6"]
    p = AIR_OUT / f"table6_{tid}_florida.json"
    assert verify(p), p
    df = pd.DataFrame(json.loads(p.read_text()))
    for c in ["year", "quarter", "citymarketid_1", "citymarketid_2", "nsmiles", "passengers", "fare"]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    df["m1"] = df.citymarketid_1.map(FL_MARKETS)
    df["m2"] = df.citymarketid_2.map(FL_MARKETS)
    cross = df[(df.m1.isin(SOUTH) & df.m2.isin(CENTRAL)) | (df.m2.isin(SOUTH) & df.m1.isin(CENTRAL))].copy()
    present = sorted({f"{a}-{b}" for a, b in zip(cross.m1, cross.m2)})
    print("Table 6 South Florida x Central Florida market pairs present:", present)
    cross["pair"] = [f"{a}-{b}" for a, b in zip(cross.m1, cross.m2)]
    cross["days"] = [qdays(int(y), int(q)) for y, q in zip(cross.year, cross.quarter)]
    cross["w"] = cross.passengers * cross.days
    cross["fw"] = cross.w * cross.fare
    ann = cross.groupby(["pair", "city1", "city2", "year"]).agg(
        quarters=("quarter", "nunique"), days=("days", "sum"), pax_total=("w", "sum"),
        fare_num=("fw", "sum"), nsmiles=("nsmiles", "median")).reset_index()
    ann["passengers_per_day_both_dirs"] = ann.pax_total / ann.days
    ann["annual_passengers_both_dirs"] = ann.pax_total
    ann["avg_fare_usd_nominal_pax_weighted"] = ann.fare_num / ann.pax_total
    ann["complete_year"] = ann.quarters == 4
    ann = ann.drop(columns=["pax_total", "fare_num"])
    q = cross[["pair", "year", "quarter", "city1", "city2", "nsmiles", "passengers", "fare",
               "carrier_lg", "large_ms", "carrier_low", "lf_ms", "table_1_flag"]].rename(
        columns={"passengers": "passengers_per_day_both_dirs", "fare": "avg_fare_usd_nominal"})
    PROCESSED.mkdir(parents=True, exist_ok=True)
    q.sort_values(["pair", "year", "quarter"]).to_csv(
        PROCESSED / "florida_air_citypair_quarterly.csv", index=False)

    # Airport-pair detail from Table 1a, and the check that airports sum to the city pair
    t1a_id = DOT_TABLES["table1a"]
    p1a = AIR_OUT / f"table1a_{t1a_id}_florida.json"
    assert verify(p1a), p1a
    a = pd.DataFrame(json.loads(p1a.read_text()))
    for c in ["year", "quarter", "passengers", "fare"]:
        a[c] = pd.to_numeric(a[c], errors="coerce")
    a = a[(a.year >= 2018) & (a.citymarketid_1 == "32467") & (a.citymarketid_2 == "31454")]
    a[["year", "quarter", "airport_1", "airport_2", "city1", "city2", "passengers", "fare"]].sort_values(
        ["airport_1", "airport_2", "year", "quarter"]).to_csv(
        PROCESSED / "florida_air_airportpair_quarterly.csv", index=False)
    s = a.groupby(["year", "quarter"]).passengers.sum().rename("airport_sum")
    city = cross[cross.pair == "MIA-ORL"].set_index(["year", "quarter"]).passengers
    city = city[city.index.get_level_values(0) >= 2018]
    assert set(s.index) == set(city.index), "airport-pair and city-pair quarters differ"
    ratio = s / city
    assert ((ratio - 1).abs() < 0.001).all(), ratio[(ratio - 1).abs() >= 0.001]
    print("Table 1a airport pairs / Table 6 MIA-ORL city pair, 2018+: "
          f"min {ratio.min():.3f} max {ratio.max():.3f}")
    return ann


# --------------------------------------------------------------------------
# 2. NextGen NHTS OD (method identical to scripts/fetch_nhts_od.py)
# --------------------------------------------------------------------------
NHTS_ZONES = {"33100_FL": "MIA_MSA", "36740_FL": "ORL_MSA", "19100_TX": "DFW", "26420_TX": "HOU"}
NHTS_PAIRS = {frozenset({"MIA_MSA", "ORL_MSA"}): "MIA_MSA-ORL_MSA", frozenset({"DFW", "HOU"}): "DFW-HOU"}


def nhts_process() -> pd.DataFrame:
    frames = []
    for year, zname in NHTS_ANNUAL.items():
        p = NHTS_RAW / zname
        assert verify(p), p
        with zipfile.ZipFile(p) as zf:
            csvs = [n for n in zf.namelist() if n.lower().endswith(".csv")]
            assert len(csvs) == 1, csvs
            with zf.open(csvs[0]) as fh:
                for chunk in pd.read_csv(fh, dtype={"origin_zone_id": str, "destination_zone_id": str},
                                         chunksize=500_000):
                    m = chunk.origin_zone_id.isin(NHTS_ZONES) & chunk.destination_zone_id.isin(NHTS_ZONES)
                    if m.any():
                        frames.append(chunk[m].copy().assign(source_file=zname))
    df = pd.concat(frames, ignore_index=True)
    df["o"] = df.origin_zone_id.map(NHTS_ZONES)
    df["d"] = df.destination_zone_id.map(NHTS_ZONES)
    df["pair"] = [NHTS_PAIRS.get(frozenset({a, b})) for a, b in zip(df.o, df.d)]
    df = df[df.pair.notna() & (df.o != df.d)].copy()
    PROCESSED.mkdir(parents=True, exist_ok=True)
    df.to_csv(PROCESSED / "florida_nhts_od_directional.csv", index=False)
    cols = ["annual_total_trips", "mode_air", "mode_rail", "mode_vehicle", "mode_atf",
            "purpose_work", "purpose_nonwork"]
    # Both directions must be present exactly once for every pair and year,
    # or the sum below would silently halve the market.
    ndir = df.groupby(["pair", "year"]).apply(lambda x: len(set(zip(x.o, x.d))) == 2 and len(x) == 2)
    assert ndir.all() and len(ndir) == len(NHTS_PAIRS) * len(NHTS_ANNUAL), ndir
    g = df.groupby(["pair", "year"])[cols].sum().reset_index()
    # Regression check: DFW-HOU must match the Texas script's output exactly
    tx = PROCESSED / "nhts_od_citypair_annual.csv"
    if tx.exists():
        t = pd.read_csv(tx)
        t = t[t.pair == "DFW-HOU"].set_index("year")[cols]
        mine = g[g.pair == "DFW-HOU"].set_index("year")[cols]
        diff = (t - mine).abs().to_numpy().max()
        print(f"DFW-HOU vs nhts_od_citypair_annual.csv: max abs diff {diff}")
        assert diff == 0, "Florida script disagrees with the Texas NHTS output for DFW-HOU"
    return g


# --------------------------------------------------------------------------
# 3. Brightline monthly revenue and ridership reports
# --------------------------------------------------------------------------
BL_OUT = RAW / "brightline"
BL_LICENCE = ("Brightline Florida investor-relations disclosure, (c) Brightline; posted publicly at "
              "gobrightline.com/investor-relations. Saved for research citation only; not redistributed.")
_IR = "https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/"
# File names found by probing the site's own naming patterns on 2026-12-02 (the
# investor-relations HTML index is behind a bot wall and returned 403); the
# 2024 and 2026 names were first seen in web search results.
BL_REPORTS = {
    "2024-12": _IR + "brightline-florida-december-2024-revenue-ridership-report.pdf",
    "2025-01": _IR + "brightline-florida-january-2025-revenue-ridership-report.pdf",
    "2025-02": _IR + "brightline-florida-february-2025-revenue-ridership-report.pdf",
    "2025-03": _IR + "brightline-florida-march-2025-revenue-ridership-report.pdf",
    "2025-04": _IR + "2025/brightline-florida-april-2025-revenue-ridership-report.pdf",
    "2025-05": _IR + "2025/brightline-florida-may-2025-revenue-and-ridership-report.pdf",
    "2025-06": _IR + "2025/brightline-florida-june-2025-revenue-and-ridership-report.pdf",
    "2025-07": _IR + "2025/brightline-florida-july-2025-revenue-and-ridership-report.pdf",
    "2025-08": _IR + "2025/brightline-florida-august-2025-revenue-ridership-report.pdf",
    "2025-09": _IR + "2025/brightline-florida-september-2025-revenue-and-ridership-report.pdf",
    "2025-10": _IR + "2025/brightline-florida-october-2025-revenue-and-ridership-report.pdf",
    "2025-11": _IR + "2025/brightline-florida-november-2025-revenue-and-ridership-report.pdf",
    "2025-12": _IR + "2025/brightline-florida-december-2025-revenue-and-ridership-report.pdf",
}
MIN_TEXT_CHARS = 2000  # below this many letters, treat the PDF as image-only and OCR it


def bl_pdf_path(key: str) -> pathlib.Path:
    return BL_OUT / pathlib.PurePosixPath(BL_REPORTS[key]).name


def bl_text_path(key: str) -> pathlib.Path:
    return BL_OUT / "text" / (bl_pdf_path(key).stem + ".txt")


def bl_download() -> None:
    for key, url in BL_REPORTS.items():
        dest = bl_pdf_path(key)
        try:
            body = fetch(url, dest, licence=BL_LICENCE,
                         note=f"Brightline Florida monthly revenue and ridership report, {key}")
            if not body.startswith(b"%PDF"):
                raise RuntimeError("response is not a PDF")
        except RuntimeError as e:
            for f in (dest, dest.with_name(dest.name + ".provenance.json")):
                f.unlink(missing_ok=True)
            record_failure(BL_OUT / f"{dest.name}.FAILED.json", url, str(e))


def _tool_version(cmd: list[str]) -> str:
    r = subprocess.run(cmd, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip().splitlines()[0]


def bl_extract(key: str) -> str:
    """Text of one report: pdftotext, or OCR when there is no text layer."""
    pdf = bl_pdf_path(key)
    assert verify(pdf), pdf
    txt = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True,
                         text=True, check=True).stdout
    method = "pdftotext -layout"
    tool = _tool_version(["pdftotext", "-v"])
    if sum(ch.isalpha() for ch in txt) < MIN_TEXT_CHARS:
        with tempfile.TemporaryDirectory() as td:
            subprocess.run(["pdftoppm", "-r", "300", "-png", str(pdf), f"{td}/p"], check=True)
            pages = []
            for png in sorted(pathlib.Path(td).glob("p-*.png"),
                              key=lambda x: int(x.stem.split("-")[-1])):
                pages.append(subprocess.run(["tesseract", str(png), "-", "--psm", "6"],
                                            capture_output=True, text=True, check=True).stdout)
        txt = "\f".join(pages)
        method = "pdftoppm -r 300 -png | tesseract --psm 6 (OCR: no usable text layer)"
        tool = _tool_version(["tesseract", "--version"]) + "; " + _tool_version(["pdftoppm", "-v"])
    out = bl_text_path(key)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(txt)
    meta = {
        "derived_from": str(pdf.relative_to(RAW.parent.parent)),
        "derived_from_sha256": json.loads(pdf.with_name(pdf.name + ".provenance.json").read_text())["sha256"],
        "method": method,
        "tool": tool,
        "created_utc": _dt.datetime.now(_dt.timezone.utc).isoformat(timespec="seconds"),
        "sha256": sha256_bytes(txt.encode()),
        "note": "Derived text, not the source of record; the PDF is. OCR text can misread digits "
                "and drop decimal points, so OCR'd values are cross-checked in the script.",
    }
    out.with_name(out.name + ".provenance.json").write_text(json.dumps(meta, indent=2) + "\n")
    return txt


_ROW = re.compile(r"^\s*(Short|Long)[- ]Distance\s+([\d,]+)\s+([\d,]+)\s+\S+\s+([\d,]+)\s+([\d,]+)\b")
_HDR = re.compile(r"^\s*(20\d\d)\s+(20\d\d)\s+%")


def _int(s: str) -> int:
    return int(s.replace(",", ""))


def bl_parse(key: str, txt: str) -> list[dict]:
    """Ridership rows of the main table: month and year-to-date, both years.

    The column order differs between reports (Jan-Mar 2025 print the current
    year first, later reports print the prior year first), so the years are
    read from the table's own header line.
    """
    lines = txt.splitlines()
    hdr = next((m for m in map(_HDR.match, lines) if m), None)
    assert hdr, f"no year header in {key}"
    ya, yb = int(hdr.group(1)), int(hdr.group(2))
    month = int(key.split("-")[1])
    out, seen = [], set()
    for line in lines:
        m = _ROW.match(line)
        if not m or m.group(1) in seen:
            continue  # first Short/Long row with plain integers is ridership
        seen.add(m.group(1))
        seg = m.group(1).lower() + "_distance"
        for yr, mo_v, ytd_v in ((ya, m.group(2), m.group(4)), (yb, m.group(3), m.group(5))):
            out.append({"report": key, "segment": seg, "year": yr, "month": month,
                        "riders_month": _int(mo_v), "riders_ytd": _int(ytd_v),
                        "row_text": " ".join(line.split())})
    assert seen == {"Short", "Long"}, f"ridership rows missing in {key}: {seen}"
    return out


def bl_reconcile(rows: pd.DataFrame) -> dict:
    """Check the monthly figures add up to the full-year totals."""
    res = {}
    for seg in ("long_distance", "short_distance"):
        r = rows[rows.segment == seg]
        # the same (year, month) printed in two reports must agree
        dup = r.groupby(["year", "month"]).riders_month.nunique()
        assert not (dup > 1).any(), f"{seg}: months printed differently in two reports {list(dup[dup > 1].index)}"
        monthly = r.groupby(["year", "month"]).riders_month.first()
        for yr in (2024, 2025):
            mm = monthly.loc[yr] if yr in monthly.index.get_level_values(0) else pd.Series(dtype=int)
            ytd = r[(r.year == yr) & (r.month == 12)].riders_ytd.unique()
            res[(seg, yr)] = {"months": len(mm), "sum_months": int(mm.sum()),
                              "dec_ytd": [int(v) for v in ytd]}
            print(f"  {seg} {yr}: {len(mm)} months sum {int(mm.sum()):,}; December YTD {list(ytd)}")
        # YTD chain within each report year
        for yr in (2024, 2025):
            s = r[r.year == yr].drop_duplicates(["month"]).set_index("month").sort_index()
            assert list(s.index) == list(range(1, 13)), (seg, yr, list(s.index))
            assert s.riders_ytd[1] == s.riders_month[1], (seg, yr, "January YTD != January month")
            for mth in range(2, 13):
                gap = s.riders_ytd[mth] - s.riders_ytd[mth - 1] - s.riders_month[mth]
                assert gap == 0, f"{seg} {yr}-{mth:02d}: YTD chain off by {gap}"
    return res


# --------------------------------------------------------------------------
# 4. Other single documents: travel time, Louis Berger forecast
# --------------------------------------------------------------------------
DOCS = {
    "fast_facts": {
        "url": ("https://www.gobrightline.com/content/dam/brightline/images/press-room/"
                "media-kit-fact-sheets/042325-brightline-fast-facts.pdf"),
        "dest": BL_OUT / "docs" / "042325-brightline-fast-facts.pdf",
        "licence": BL_LICENCE, "note": "Brightline media kit 'Fast Facts' sheet (PDF dated 2025-04-22)"},
    "orlando_station_release": {
        "url": ("https://www.masstransitmag.com/home/press-release/53058108/"
                "brightline-brightline-unveils-its-orlando-station"),
        "dest": BL_OUT / "docs" / "masstransitmag_brightline_unveils_orlando_station_2023-04-21.html",
        "licence": "Brightline press release as reposted by Mass Transit magazine; saved for citation only.",
        "note": ("Repost of Brightline's 2023-04-21 release 'Brightline unveils its Orlando station'. "
                 "The gobrightline.com press-room page returned a 403 bot wall to scripts.")},
    "louis_berger_2018": {
        "url": "https://www.sec.gov/Archives/edgar/data/1737516/000114036118043289/s002218x4_ex99-1.htm",
        "dest": BL_OUT / "docs" / "sec_ex99-1_louis_berger_ridership_study_2018.htm",
        "licence": "SEC EDGAR public filing (Virgin Trains USA, exhibit 99.1).",
        "note": "Louis Berger 'Brightline Ridership and Revenue Study', September 2018"},
}
_SEC = "https://www.sec.gov/Archives/edgar/data/1737516/000114036118043289/"
for _img, _cap in (("s002218x4ex99-1_logo57.jpg", "Figure 5-5 Share of Brightline Ridership by Source (Long-Distance)"),
                   ("s002218x4ex99-1_logo58.jpg", "Figure 5-6 Brightline Ridership Market Draw by Source (Long-Distance)")):
    DOCS["lb_" + _img] = {"url": _SEC + _img, "dest": BL_OUT / "docs" / ("louis_berger_2018_" + _img),
                          "licence": "SEC EDGAR public filing (Virgin Trains USA, exhibit 99.1).",
                          "note": "Louis Berger 2018 study, " + _cap + " (image; no number is taken from it)"}


def docs_download() -> None:
    for d in DOCS.values():
        try:
            fetch(d["url"], d["dest"], licence=d["licence"], note=d["note"])
        except RuntimeError as e:
            # SEC EDGAR asks clients to declare a contact e-mail in the User-Agent and
            # answers 403 inconsistently without one. On 2026-12-02 the exhibit HTML
            # was served to this project's User-Agent but its figure JPEGs were not.
            # A copy saved by an earlier run is kept; the failed attempt is recorded.
            record_failure(d["dest"].with_name(d["dest"].name + ".FAILED.json"), d["url"], str(e))
            print(f"download failed (kept any earlier copy): {d['url']}")


def doc_text(name: str) -> str | None:
    p = DOCS[name]["dest"]
    if not p.exists():
        return None
    assert verify(p), p
    if p.suffix == ".jpg":
        return None
    if p.suffix == ".pdf":
        return subprocess.run(["pdftotext", "-layout", str(p), "-"], capture_output=True,
                              text=True, check=True).stdout
    import html as _html
    raw = p.read_text(errors="replace")
    raw = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", raw)
    return _html.unescape(re.sub(r"<[^>]+>", " ", raw))


# --------------------------------------------------------------------------
# 5. Evidence: every Brightline value is tied to a verbatim quote checked here
# --------------------------------------------------------------------------
TITLE = "Brightline Florida Monthly Revenue and Ridership Report {}"
# (metric, year, value, unit, source key, quote, note)
EVIDENCE = [
    ("brightline_long_distance_riders", 2024, 1628007, "one-way rides/yr", "2024-12",
     "Long-Distance 162,445 115,683 40% 1,628,007 306,131 432%",
     "Year-to-date column, December 2024 report (text layer)"),
    ("brightline_short_distance_riders", 2024, 1135505, "one-way rides/yr", "2024-12",
     "Short-Distance 101,756 121,386 (16)% 1,135,505 1,747,762 (35)%", "Year-to-date column"),
    ("brightline_total_riders", 2024, 2763512, "one-way rides/yr", "2024-12",
     "Total 264,201 237,069 11% 2,763,512 2,053,893 35%", "Year-to-date column"),
    ("brightline_long_distance_avg_fare", 2024, 73.20, "USD nominal per ride (ticket only)", "2024-12",
     "Long-Distance $ 72.74 $ 77.54 (6)% $ 73.20 $ 85.34 (14)%",
     "Average Fare per Passenger, year to date; ticket revenue only, ancillary excluded"),
    ("brightline_long_distance_ticket_revenue", 2024, 119.2, "USD million nominal", "2024-12",
     "Long-Distance 11.8 9.0 32% 119.2 26.1 356%", "Ticket Revenue, year to date"),
    ("brightline_long_distance_riders", 2025, 1889125, "one-way rides/yr", "2025-12",
     "Long Distance 162,445 167,312 3% 1,628,007 1,889,125 16%",
     "Year-to-date column, December 2025 report. OCR (no text layer); confirmed by the monthly sum check"),
    ("brightline_short_distance_riders", 2025, 1227198, "one-way rides/yr", "2025-12",
     "Short Distance 101,756 124,780 23% 1,135,505 1,227,198 8%", "Year-to-date column, OCR"),
    ("brightline_total_riders", 2025, 3116323, "one-way rides/yr", "2025-12",
     "Total 264,201 292,092 11% 2,763,512 3,116,323 13%", "Year-to-date column, OCR"),
    ("brightline_long_distance_avg_fare", 2025, 74.74, "USD nominal per ride (ticket only)", "2025-12",
     "Long Distance $ 7274 § 7983 10% $ 7320 $ 7474 2%",
     "OCR dropped the decimal points: '7474' is $74.74 (the 2024 column '7320' is the $73.20 printed in "
     "the December 2024 report). Cross-checked below as ticket revenue / riders."),
    ("brightline_long_distance_ticket_revenue", 2025, 141.2, "USD million nominal", "2025-12",
     "Long Distance 11.8 134 13% 119.2 141.2 18%", "Ticket Revenue, year to date, OCR"),
    ("brightline_long_distance_definition", None, None, "text", "2024-12",
     "long-distance service (travel between our South Florida stations and our Orlando station)",
     "Long-distance = any South Florida station (Miami, Aventura, Fort Lauderdale, Boca Raton, "
     "West Palm Beach) to/from Orlando International Airport"),
    ("brightline_long_distance_round_trips_per_day", 2024, 16, "round trips/day", "2024-12",
     "We are currently running 16 daily long-distance round trips, 17 on Friday and Sunday",
     "Same sentence repeated in the Jan, Feb and Mar 2025 reports. Conflicts with the same report's "
     "'Total Train Departures Per Day' of 31 for December 2024 (printed in the December 2025 report); "
     "unreconciled"),
    ("brightline_train_departures_per_day_system", 2025, 34, "departures/day (system, YTD avg)", "2025-12",
     "Per Day 31 35 14% 34 34 (0)%",
     "Total Train Departures per day, all services; Dec 2024 31, Dec 2025 35, YTD 2024 and 2025 both 34. OCR"),
    ("brightline_orlando_trains_per_day_from_oct2025", 2025, 20, "trains/day (direction not stated)", "2025-12",
     "and 20 trains provide both short distance and long distance service, operating from Miami to Orlando",
     "From the 2025-10-06 'dual network' schedule: 36 South Florida departures a day, 16 short-distance "
     "only. 20 trains is most likely both directions (about 10 round trips) but the report does not say"),
    ("brightline_survey_switched_from_driving", 2024, 0.70, "share of long-haul survey respondents", "2024-12",
     "70% of long-haul rider survey respondents stated that Brightline has changed their habit from mostly "
     "driving to mostly taking the train",
     "Self-reported habit change, not a diversion share. Same question: 67% Jan 2025, 62% Feb 2025, "
     "51% Mar 2025 (post-purchase survey)"),
    ("brightline_survey_cruise_theme_park_flight", 2024, 0.27, "share of all ridership (survey estimate)", "2024-12",
     "we estimate approximately 27% of current ridership comes from people traveling to take a cruise, "
     "visit a theme park, or connect to a flight", "Brightline estimate from surveys, all ridership"),
]
DOC_EVIDENCE = [
    ("brightline_travel_time_all_stops", None, 210, "minutes", "orlando_station_release",
     "Regular service from Orlando to Miami will stop at all Brightline stations, including West Palm Beach, "
     "Boca Raton , Fort Lauderdale and Aventura, with a run time of three hours and 30 minutes.",
     "Brightline press release 2023-04-21 (pre-launch schedule plan), via Mass Transit repost"),
    ("brightline_travel_time_nonstop", None, 179, "minutes", "orlando_station_release",
     "non-stop trains have a run time between Miami and Orlando of two hours and 59 minutes",
     "Pre-launch plan; I found no evidence non-stop trains run in 2024-2025"),
    ("brightline_travel_time_marketing", 2025, 180, "minutes (approximate)", "fast_facts",
     "Approximately", "Fast Facts sheet: 'Approximately / 3 hrs / travel time between South and Central "
     "Florida.' The layout splits the phrase; the checks below test each piece"),
    # Louis Berger, September 2018 (SEC exhibit 99.1). Forecast year 2023 = first stabilized year,
    # Phase I = Southeast Florida - Orlando. Fares and revenue in 2016 dollars.
    ("lb2018_forecast_long_distance_riders", 2023, 3534197, "one-way rides/yr (forecast)", "louis_berger_2018",
     "Ridership 3,079,472 3,534,197 6,613,669 1,967,353 935,992 2,903,345 9,517,014",
     "Table ES-1, column Phase I Long-Distance (Southeast Florida-Orlando)"),
    ("lb2018_forecast_short_distance_riders", 2023, 3079472, "one-way rides/yr (forecast)", "louis_berger_2018",
     "Ridership 3,079,472 3,534,197 6,613,669 1,967,353 935,992 2,903,345 9,517,014",
     "Table ES-1, column Phase I Short-Distance (Miami-Fort Lauderdale-West Palm Beach)"),
    ("lb2018_forecast_long_distance_fare_revenue", 2023, 298773216, "USD 2016", "louis_berger_2018",
     "Fare Revenue $100,763,367 $298,773,216 $399,536,583 $34,053,816 $145,891,900 $179,945,716 $579,482,299",
     "Table ES-1. Implied long-distance fare = 298,773,216 / 3,534,197 = $84.54 (2016 $), derived"),
    ("lb2018_forecast_long_distance_share_of_market", 2023, 0.099, "share of Orlando-SE Florida travel market",
     "louis_berger_2018", "Orlando - SE Florida (Phase I Study) 9.9% 0.2% 0.0% 0.2% 89.6%",
     "Table 5-5, columns Brightline, Air, Other Rail, Bus, Auto (shares with Brightline in service)"),
    ("lb2018_forecast_induced_share_of_riders", 2023, 0.06, "share of Brightline ridership", "louis_berger_2018",
     "New trips, prompted by the convenience and travel time savings that Brightline will introduce to the "
     "market will make up 6 percent of total Brightline ridership after ramp-up.",
     "The auto/air split of the other 94% is only in Figure 5-5, an image SEC refused to scripts"),
    ("lb2018_auto_long_distance_person_trips_per_day", 2016, 70551, "person trips/day (both dirs)",
     "louis_berger_2018", "Total 28,955 28,139 57,094 6,806 6,651 13,457 70,551",
     "Table 3-9 Estimated Daily Long-Distance Auto Person Trips (Orlando to West Palm Beach, Fort Lauderdale, "
     "Miami), 'Louis Berger analysis of AirSage data, 2017'; the AirSage observations are 'March, June, "
     "September, and December of 2016'. Geography: zones within 30 to 40 minutes' drive of a station, not "
     "whole MSAs. The visitor part was cut 46% to match Turnpike counts and then 25% for through trips. "
     "x365 = 25.75M/yr"),
    ("lb2018_air_central_se_florida_passengers", 2016, 222930, "passengers/yr", "louis_berger_2018",
     "Central Florida – Southeast Florida 273,620 252,400 222,930 271,695 744 +0.68%",
     "Table 3-8 (MCO-FLL + MCO-MIA, FAA 10% ticket sample), columns 2002, 2010, 2016, 2045, 2045 daily, CAGR"),
    ("lb2018_assumed_trains_per_day", None, 32, "trains/day (16 each direction)", "louis_berger_2018",
     "The current plan is to operate on average 32 trains per day, with 16 operating southbound and 16 northbound.",
     "Section 4.5.1.1 service assumption"),
    ("lb2018_assumed_travel_time", None, 180, "minutes (approximate)", "louis_berger_2018",
     "with a journey time of around three hours from Orlando to Miami", "Executive summary"),
    ("lb2018_ramp_up_and_start", None, None, "text", "louis_berger_2018",
     "The forecasts include the assumption that long-distance revenue service will begin in first quarter of 2021.",
     "Actual long-distance start was September 2023; 'The full service will reach stabilized volumes by 2023.'"),
]


def _norm(s: str) -> str:
    return " ".join(s.replace("’", "'").split())


# Values the quote states in words rather than digits
_SPELLED = {"brightline_travel_time_all_stops": "three hours and 30 minutes",
            "brightline_travel_time_nonstop": "two hours and 59 minutes",
            "brightline_travel_time_marketing": "Approximately",  # '3 hrs' checked in check_quotes
            "lb2018_assumed_travel_time": "around three hours",
            "lb2018_forecast_induced_share_of_riders": "6 percent"}


def _value_in_quote(metric: str, value, quote: str, note: str) -> bool:
    """The exported value must be readable in its own quote."""
    if value is None:
        return True
    if metric in _SPELLED:
        return _SPELLED[metric] in quote
    toks = set(_norm(quote).replace("$", " ").split())
    v = float(value)
    forms = {f"{v:,.0f}", f"{v:.0f}", f"{v:.1f}", f"{v:.2f}", f"{v * 100:g}%", f"{v * 100:.0f}%",
             f"{v * 100:.1f}%"}
    if "OCR" in note:  # OCR drops the decimal point in fares: 74.74 printed as 7474
        forms.add(f"{v * 100:.0f}")
    return bool(forms & toks)


def check_quotes(texts: dict[str, str | None]) -> list[dict]:
    out = []
    for metric, year, value, unit, src, quote, note in EVIDENCE + DOC_EVIDENCE:
        txt = texts.get(src)
        found = txt is not None and _norm(quote) in _norm(txt)
        assert found, f"quote not found for {metric} {year} in {src}: {quote!r}"
        assert _value_in_quote(metric, value, quote, note), f"value {value} not in quote for {metric} {year}"
        out.append({"metric": metric, "year": year, "value": value, "unit": unit, "source": src,
                    "quote": quote, "note": note})
    ff = texts.get("fast_facts") or ""
    for piece in ("3 hrs", "travel time between South", "and Central Florida."):
        assert piece in ff, piece
    return out


def pdf_date(p: pathlib.Path) -> str:
    info = subprocess.run(["pdfinfo", str(p)], capture_output=True, text=True).stdout
    m = re.search(r"CreationDate:\s+(.*)", info)
    return m.group(1).strip() if m else ""


AI_PATTERNS = re.compile(r"ignore (all |any )?(previous|prior) instructions|\bAI assistant|language model|"
                         r"\bChatGPT\b|\bClaude\b|\bGPT-\d|\bLLM\b|system prompt|as an AI", re.I)


def scan_for_ai_text(texts: dict[str, str | None]) -> list[str]:
    hits = []
    for k, t in texts.items():
        for m in AI_PATTERNS.finditer(t or ""):
            hits.append(f"{k}: ...{(t or '')[max(0, m.start() - 80):m.end() + 80]!r}...")
    for p in list(AIR_OUT.glob("*.json")):
        if not p.name.endswith(".provenance.json"):
            for m in AI_PATTERNS.finditer(p.read_text(errors="replace")):
                hits.append(f"{p.name}: {m.group(0)!r}")
    return hits


# --------------------------------------------------------------------------
# 6. Output
# --------------------------------------------------------------------------
def build(air: pd.DataFrame, nhts: pd.DataFrame, bl_rows: pd.DataFrame, evidence: list[dict]) -> pd.DataFrame:
    rows = []
    t6 = DOT_TABLES["table6"]
    air_url = f"{SOCRATA_BASE}/resource/{t6}.json"
    air_title = ("US DOT Consumer Airfare Report, Table 6 (contiguous-state city-pair markets "
                 "averaging at least 10 passengers a day)")
    a = air[(air.pair == "MIA-ORL") & air.complete_year]
    for _, r in a.iterrows():
        src = (f"Table 6 rows year={int(r.year)} quarters 1-4, citymarketid_1=32467 "
               "'Miami, FL (Metropolitan Area)', citymarketid_2=31454 'Orlando, FL'")
        base = {"corridor": "Miami-Orlando", "year": int(r.year), "url": air_url, "title": air_title,
                "published": "Socrata dataset, retrieved 2026-12-02",
                "source_file": f"data/raw/dot_consumer_airfare_florida/table6_{t6}_florida.json",
                "quote_or_row": src}
        rows.append(base | {"metric": "air_od_passengers_per_day_both_dirs",
                            "value": round(r.passengers_per_day_both_dirs, 1), "unit": "passengers/day",
                            "derivation": "day-weighted mean of quarterly passengers/day (same as fetch_air.py)"})
        rows.append(base | {"metric": "air_od_passengers_per_year_both_dirs",
                            "value": round(r.annual_passengers_both_dirs), "unit": "passengers/yr",
                            "derivation": "sum over quarters of passengers/day x days in quarter"})
        rows.append(base | {"metric": "air_od_avg_fare", "value": round(r.avg_fare_usd_nominal_pax_weighted, 2),
                            "unit": "USD nominal one-way",
                            "derivation": "passenger-weighted mean of quarterly average fares"})
    nh_url = "https://nhts.ornl.gov/od/assets/data/"
    for _, r in nhts.iterrows():
        corridor = "Miami-Orlando" if r.pair.startswith("MIA") else "Dallas-Houston"
        zones = "33100_FL <-> 36740_FL" if corridor == "Miami-Orlando" else "19100_TX <-> 26420_TX"
        base = {"corridor": corridor, "year": int(r.year), "url": nh_url + NHTS_ANNUAL[int(r.year)],
                "title": f"FHWA NextGen NHTS Passenger OD Annual {int(r.year)}",
                "published": "FHWA / nhts.ornl.gov/od, retrieved 2026-12-02",
                "source_file": f"data/raw/nhts_nextgen_od/{NHTS_ANNUAL[int(r.year)]}",
                "quote_or_row": f"origin/destination zones {zones}, both directional rows summed"}
        for col, metric in (("annual_total_trips", "nhts_all_mode_person_trips"),
                            ("mode_vehicle", "nhts_vehicle_person_trips"),
                            ("mode_air", "nhts_air_person_trips"), ("mode_rail", "nhts_rail_person_trips")):
            rows.append(base | {"metric": metric, "value": int(r[col]), "unit": "person trips/yr",
                                "derivation": "sum of the two directional MSA-to-MSA rows (same as fetch_nhts_od.py)"})
    for e in evidence:
        if e["source"] in BL_REPORTS:
            pdf = bl_pdf_path(e["source"])
            url, title = BL_REPORTS[e["source"]], TITLE.format(
                pd.Timestamp(e["source"] + "-01").strftime("%B %Y"))
            published = "PDF CreationDate " + pdf_date(pdf)
            src = str(pdf.relative_to(ROOT))
        else:
            d = DOCS[e["source"]]
            url, src = d["url"], str(d["dest"].relative_to(ROOT))
            title = {"fast_facts": "Brightline Fast Facts (media kit)",
                     "orlando_station_release": "Brightline unveils its Orlando station (press release)",
                     "louis_berger_2018": "Louis Berger, Brightline Ridership and Revenue Study, Phase I: "
                                          "Southeast Florida and Orlando; Phase II: Extension to Tampa "
                                          "(SEC exhibit 99.1)"}[e["source"]]
            published = {"fast_facts": "PDF CreationDate " + pdf_date(d["dest"]),
                         "orlando_station_release": "2023-04-21",
                         "louis_berger_2018": "September 2018"}[e["source"]]
        rows.append({"corridor": "Miami-Orlando", "year": e["year"], "metric": e["metric"], "value": e["value"],
                     "unit": e["unit"], "derivation": e["note"], "url": url, "title": title,
                     "published": published, "source_file": src, "quote_or_row": e["quote"]})
    # Monthly long-distance series (for seasonality and the reconciliation)
    ld = bl_rows[bl_rows.segment == "long_distance"].sort_values(["year", "month", "report"])
    ld = ld.drop_duplicates(["year", "month"])
    for _, r in ld.iterrows():
        rows.append({"corridor": "Miami-Orlando", "year": int(r.year), "metric": f"brightline_long_distance_riders_month_{int(r.month):02d}",
                     "value": int(r.riders_month), "unit": "one-way rides/month",
                     "derivation": "Month End column of the report named in source_file",
                     "url": BL_REPORTS[r.report], "title": TITLE.format(pd.Timestamp(r.report + "-01").strftime("%B %Y")),
                     "published": "PDF CreationDate " + pdf_date(bl_pdf_path(r.report)),
                     "source_file": str(bl_pdf_path(r.report).relative_to(ROOT)), "quote_or_row": r.row_text})
    out = pd.DataFrame(rows)

    # Implied share of the NHTS car market carried by Brightline long distance
    veh = nhts[nhts.pair == "MIA_MSA-ORL_MSA"].set_index("year").mode_vehicle
    for bl_year in (2024, 2025):
        num = out[(out.metric == "brightline_long_distance_riders") & (out.year == bl_year)].iloc[0]
        ldr = int(num.value)
        for ny, v in veh.items():
            den = out[(out.metric == "nhts_vehicle_person_trips") & (out.year == ny)
                      & (out.corridor == "Miami-Orlando")].iloc[0]
            assert int(den.value) == int(v)
            out.loc[len(out)] = {
                "corridor": "Miami-Orlando", "year": bl_year,
                "metric": f"ratio_ld_riders_to_nhts_vehicle_{int(ny)}",
                "value": round(ldr / v, 4), "unit": "ratio",
                "derivation": (f"Derived: Brightline long-distance rides {bl_year} ({ldr:,}) / NHTS vehicle-mode "
                               f"person trips {int(ny)} ({int(v):,}). Not a car diversion rate and not a bound: "
                               "the numerator includes riders from air, induced trips and trips with ends "
                               "outside the MSAs; the denominator includes bus and taxi/TNC passengers and is "
                               "a different year"),
                "url": f"{num.url} ; {den.url}",
                "title": f"{num.title} ; {den.title}",
                "published": f"{num.published} ; {den.published}",
                "source_file": f"{num.source_file} ; {den.source_file}",
                "quote_or_row": f"{num.quote_or_row} ; {den.quote_or_row}"}
    return out


ROOT = RAW.parent.parent


def main(offline: bool) -> None:
    if not offline:
        air_download()
        bl_download()
        docs_download()
    air = air_process()
    nhts = nhts_process()
    texts: dict[str, str | None] = {}
    rows = []
    for k in BL_REPORTS:
        if bl_pdf_path(k).exists():
            texts[k] = bl_extract(k)
            rows += bl_parse(k, texts[k])
    for name in DOCS:
        texts[name] = doc_text(name)
    bl_rows = pd.DataFrame(rows)
    print("Brightline reconciliation:")
    rec = bl_reconcile(bl_rows)
    for seg, yr, total in (("long_distance", 2024, 1628007), ("long_distance", 2025, 1889125),
                           ("short_distance", 2024, 1135505), ("short_distance", 2025, 1227198)):
        r = rec[(seg, yr)]
        assert r["months"] == 12 and r["sum_months"] == total and set(r["dec_ytd"]) == {total}, (seg, yr, r)
    evidence = check_quotes(texts)
    ev = {(e["metric"], e["year"]): e["value"] for e in evidence}
    for yr in (2024, 2025):  # fare must equal ticket revenue / riders (revenue is rounded to $0.1M)
        implied = ev[("brightline_long_distance_ticket_revenue", yr)] * 1e6 / ev[("brightline_long_distance_riders", yr)]
        assert abs(implied - ev[("brightline_long_distance_avg_fare", yr)]) < 0.05, (yr, implied)
    hits = scan_for_ai_text(texts)
    print("AI-addressed text scan:", hits or "nothing found")
    out = build(air, nhts, bl_rows, evidence)
    out["year"] = out["year"].astype("Int64")
    out.to_csv(PROCESSED / "florida_check.csv", index=False)
    print(f"wrote {PROCESSED / 'florida_check.csv'} ({len(out)} rows)")


if __name__ == "__main__":
    main("--offline" in sys.argv)
