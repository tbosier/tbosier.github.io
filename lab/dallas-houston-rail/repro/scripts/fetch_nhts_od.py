"""Fetch FHWA NextGen NHTS national passenger origin-destination (OD) data.

Portal: https://nhts.ornl.gov/od/ (FHWA, produced by UMD/MTI from passively
collected location data). Annual passenger trip tables between 583 zones
(MSA/MiSA-based plus state remainders), with imputed mode (air, rail,
vehicle, ...) and purpose. Files are listed in the portal's app bundle at
./assets/data/ and ./assets/doc/.

This script only downloads and records provenance; the OD extraction is in
process() and reads the zips from memory (no extraction to disk, nothing
executed).

Run:  .venv/bin/python -I scripts/fetch_nhts_od.py [--offline]
"""

from __future__ import annotations

import io
import pathlib
import sys
import zipfile

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from prov import PROCESSED, RAW, fetch, verify  # noqa: E402

BASE = "https://nhts.ornl.gov/od/assets"
LICENCE = ("FHWA NextGen NHTS OD data, US DOT / FHWA public release via nhts.ornl.gov/od; "
           "US Government-sponsored data, no licence restriction stated on the portal "
           "(check the Technical Release Note before redistribution).")
DATA = ["2022_Passenger_OD_Annual.zip", "2022_Passenger_OD_Annual_Dictionary.xlsx",
        "2021_Passenger_OD_Annual.zip", "2021_Passenger_OD_Annual_Dictionary.xlsx",
        "2020_Passenger_OD_Annual_v2.zip", "2020_Passenger_OD_Annual_Dictionary.xlsx",
        "NextGen_OD_Zone_ESRI_11152022.zip"]
DOCS = ["2022_NextGen_NHTS_Passenger_OD_Data_Methodology_Addendum.pdf",
        "2020_NextGen_NHTS_Passenger_OD_Data_Methodology_v2.pdf",
        "NextGen_NHTS_Passenger_OD_Data_Methodology_summary.pdf",
        "NextGen_NHTS_Passenger_OD_Technical_Release_Note.pdf",
        "NextGen_NHTS_OD_Quick_Start_Guide_20231129.pdf"]
OUT = RAW / "nhts_nextgen_od"


def download() -> None:
    for f in DATA:
        fetch(f"{BASE}/data/{f}", OUT / f, licence=LICENCE, timeout=900,
              note="NextGen NHTS OD data file (not executed; read from memory)")
    for f in DOCS:
        fetch(f"{BASE}/doc/{f}", OUT / "docs" / f, licence=LICENCE,
              note="NextGen NHTS OD documentation (not executed)")




ZONES = {"19100_TX": "DFW", "26420_TX": "HOU", "12420_TX": "AUS", "41700_TX": "SAT"}
ANNUAL = {2020: "2020_Passenger_OD_Annual_v2.zip", 2021: "2021_Passenger_OD_Annual.zip",
          2022: "2022_Passenger_OD_Annual.zip"}


def process() -> None:
    frames = []
    for year, zname in ANNUAL.items():
        p = OUT / zname
        assert verify(p), p
        with zipfile.ZipFile(p) as zf:
            csvs = [n for n in zf.namelist() if n.lower().endswith(".csv")]
            assert len(csvs) == 1, csvs
            nrows = 0
            with zf.open(csvs[0]) as fh:
                for chunk in pd.read_csv(fh, dtype={"origin_zone_id": str,
                                                    "destination_zone_id": str},
                                         chunksize=500_000):
                    nrows += len(chunk)
                    m = chunk.origin_zone_id.isin(ZONES) & chunk.destination_zone_id.isin(ZONES)
                    if m.any():
                        frames.append(chunk[m].copy().assign(source_file=zname))
            print(f"{zname}: {nrows} OD rows read ({csvs[0]})")
    df = pd.concat(frames, ignore_index=True).copy()
    df["o"] = df.origin_zone_id.map(ZONES)
    df["d"] = df.destination_zone_id.map(ZONES)
    PROCESSED.mkdir(parents=True, exist_ok=True)
    df.to_csv(PROCESSED / "nhts_od_texas_triangle_directional.csv", index=False)
    inter = df[df.o != df.d].copy()
    order = ["DFW", "HOU", "AUS", "SAT"]
    inter["pair"] = ["-".join(sorted([a, b], key=order.index)) for a, b in zip(inter.o, inter.d)]
    cols = ["annual_total_trips", "mode_air", "mode_rail", "mode_vehicle", "mode_atf",
            "purpose_work", "purpose_nonwork"]
    cols += [c for c in inter.columns if c.startswith("distance_")]
    g = inter.groupby(["pair", "year"])[cols].sum().reset_index()
    g["vehicle_trips_per_day_both_dirs"] = (g.mode_vehicle / 365).round(0)
    g["air_trips_per_day_both_dirs"] = (g.mode_air / 365).round(0)
    g["air_share"] = (g.mode_air / g.annual_total_trips).round(4)
    g.to_csv(PROCESSED / "nhts_od_citypair_annual.csv", index=False)
    pd.set_option("display.width", 250)
    print(g[["pair", "year", "annual_total_trips", "mode_air", "mode_rail", "mode_vehicle",
             "vehicle_trips_per_day_both_dirs", "air_trips_per_day_both_dirs",
             "air_share"]].to_string())


if __name__ == "__main__":
    if "--offline" not in sys.argv:
        download()
    process()
