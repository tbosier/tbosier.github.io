"""Fetch TxDOT AADT history for I-45 (Dallas-Houston) and secondary routes.

Sources (TxDOT Transportation Planning and Programming, ArcGIS Online org
KTcxiTD9dsQw4r7Z, published on gis-txdot.opendata.arcgis.com):
  * TxDOT_AADT_Annuals_(Public_View)  - count stations, AADT 2006..2025
  * TxDOT_Truck_Percent               - GRID route segments, current truck %
  * TxDOT_Permanent_Count_Stations    - continuous counters
  * AADT and Truck Percent data dictionaries (PDF items)

Routes: IH0045 (I-45) in full; SH0006, US0290, SH0249 as secondary routes.

Run:  .venv/bin/python -I scripts/fetch_aadt.py [--offline]
"""

from __future__ import annotations

import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from prov import PROCESSED, RAW, fetch, verify  # noqa: E402

ORG = "https://services.arcgis.com/KTcxiTD9dsQw4r7Z/arcgis/rest/services"
AADT = f"{ORG}/TxDOT_AADT_Annuals_(Public_View)/FeatureServer/0"
TRUCK = f"{ORG}/TxDOT_Truck_Percent/FeatureServer/0"
PERM = f"{ORG}/TxDOT_Permanent_Count_Stations/FeatureServer/0"
DOCS = {
    "TxDOT_AADT_Data_Dictionary.pdf": "f2396b7685d04f46a159196a4dc1ca59",
    "txdot-aadt-counts-data-dictionary.pdf": "6c21c793638b4e5abb0bda8967599dd3",
    "TxDOT_Truck_Percent_Data_Dictionary.pdf": "d102519958fc4493a5820be107160efe",
}
LICENCE = ("Copyright Texas Department of Transportation (item licenseInfo, read 2026-12-02): "
           "'provided for informational purposes only ... may not be used for commercial "
           "purposes or resold. Distribution of this content to third parties without TxDOT's "
           "written consent is strictly prohibited.' Do not redistribute raw files; share the "
           "script instead.")
ITEMS = {"aadt_annuals_public_item": "d5f56ecd2b274b4d8dc3c2d6fe067d37",
         "truck_percent_item": "636124ba162b46c9839a22520d81c967",
         "permanent_stations_item": "e72104b23d684f81ab7a90e523861801"}
OUT = RAW / "txdot_aadt"
ROUTES = {"I-45": ["IH0045", "IH 45"], "SH-6": ["SH0006"], "US-290": ["US0290"],
          "SH-249": ["SH0249"]}
# I-45 counties between the Dallas and Houston urban areas
RURAL_I45 = ["Navarro", "Freestone", "Leon", "Madison", "Walker"]
CORRIDOR_I45 = ["Ellis"] + RURAL_I45
# Approximate town centres (author-supplied, rounded; used only to label the
# nearest town to a station, never as data).
TOWNS = {"Ennis": (32.33, -96.63), "Corsicana": (32.10, -96.47), "Richland": (31.93, -96.42),
         "Fairfield": (31.72, -96.16), "Buffalo": (31.46, -96.06),
         "Centerville": (31.26, -95.98), "Madisonville": (30.95, -95.91),
         "Huntsville": (30.72, -95.55), "Conroe": (30.31, -95.46)}


def station_type(sid: str) -> str:
    sid = str(sid)
    if sid.endswith(("NBSR", "SBSR", "EBSR", "WBSR")):
        return "service_road"
    if "RA" in sid[3:] and sid[-1].isdigit() and "RA" == sid[-3:-1]:
        return "ramp"
    return "mainline"


def nearest_town(lat, lon):
    if pd.isna(lat):
        return None, None
    best = min(TOWNS.items(), key=lambda kv: hav_m(lat, lon, *kv[1]))
    return best[0], round(hav_m(lat, lon, *best[1]) / 1609.344, 1)


def paged_query(url: str, where: str, dest_stem: str, extra: dict | None = None) -> list[dict]:
    feats, offset, page = [], 0, 0
    while True:
        params = {"where": where, "outFields": "*", "returnGeometry": "true",
                  "outSR": "4326", "orderByFields": "OBJECTID_1" if "AADT" in url else "OBJECTID",
                  "resultOffset": str(offset), "resultRecordCount": "1000", "f": "json"}
        params.update(extra or {})
        dest = OUT / f"{dest_stem}_p{page:02d}.json"
        body = fetch(f"{url}/query", dest, params=params, licence=LICENCE,
                     note=f"ArcGIS FeatureServer query page {page}")
        d = json.loads(body)
        if "error" in d:
            raise RuntimeError(d["error"])
        feats += d.get("features", [])
        if not d.get("exceededTransferLimit"):
            break
        offset += len(d["features"])
        page += 1
    return feats


def download() -> None:
    for name, url in [("aadt_annuals", AADT), ("truck_percent", TRUCK),
                      ("permanent_stations", PERM)]:
        fetch(f"{url}?f=json", OUT / f"{name}_layer_metadata.json", licence=LICENCE,
              note="FeatureServer layer definition (field names/aliases)")
    for name, item in ITEMS.items():
        fetch(f"https://www.arcgis.com/sharing/rest/content/items/{item}?f=json",
              OUT / f"{name}.json", licence=LICENCE,
              note="ArcGIS item metadata incl. licenseInfo and AADT method description")
    for fname, item in DOCS.items():
        fetch(f"https://www.arcgis.com/sharing/rest/content/items/{item}?f=json",
              OUT / "docs" / f"{fname}.item.json", licence=LICENCE, note="ArcGIS item metadata")
        fetch(f"https://www.arcgis.com/sharing/rest/content/items/{item}/data",
              OUT / "docs" / fname, licence=LICENCE, note="data dictionary PDF (not executed)")
    roads = sorted({r for v in ROUTES.values() for r in v})
    where = "ON_ROAD IN (%s)" % ",".join(f"'{r}'" for r in roads)
    paged_query(AADT, where, "aadt_annuals_routes")
    paged_query(TRUCK, "RTE_NM LIKE 'IH0045%'", "truck_percent_ih0045")
    paged_query(PERM, "ON_ROAD LIKE 'IH0045%' OR ON_ROAD = 'IH 45'", "permanent_ih0045")


def load_pages(stem: str) -> list[dict]:
    feats = []
    for p in sorted(OUT.glob(f"{stem}_p*.json")):
        if p.name.endswith(".provenance.json"):
            continue
        assert verify(p), f"hash mismatch {p}"
        feats += json.loads(p.read_text()).get("features", [])
    return feats


def hav_m(lat1, lon1, lat2, lon2) -> float:
    r = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def process() -> None:
    meta = json.loads((OUT / "aadt_annuals_layer_metadata.json").read_text())
    alias = {f["name"]: f.get("alias") for f in meta["fields"]}
    year_cols = {}
    for name, al in alias.items():
        if name.startswith("AADT_RPT") and name != "AADT_RPT_YEAR" and al and al.startswith("AADT "):
            year_cols[name] = int(al.split()[1])
    rows = [f["attributes"] for f in load_pages("aadt_annuals_routes")]
    st = pd.DataFrame(rows)
    road2route = {r: k for k, v in ROUTES.items() for r in v}
    st["route"] = st.ON_ROAD.map(road2route)
    id_cols = ["route", "ON_ROAD", "TRFC_STATN_ID", "DIST_NM", "CNTY_NM", "CATEGORY",
               "ACTIVE", "COUNT_CYCLE", "AADT_RPT_YEAR", "LATITUDE", "LONGITUDE"]
    long = st.melt(id_vars=id_cols, value_vars=list(year_cols), var_name="field",
                   value_name="aadt")
    long["year"] = long.field.map(year_cols)
    long = long.drop(columns="field")
    long["aadt"] = pd.to_numeric(long.aadt, errors="coerce")
    n_zero = int((long.aadt == 0).sum())
    long.loc[long.aadt <= 0, "aadt"] = pd.NA  # 0 / negative = no count that year
    long = long.dropna(subset=["aadt"])
    long["rural_i45_county"] = (long.route == "I-45") & long.CNTY_NM.isin(RURAL_I45)
    long["i45_corridor_county"] = (long.route == "I-45") & long.CNTY_NM.isin(CORRIDOR_I45)
    long["station_type"] = long.TRFC_STATN_ID.map(station_type)
    # Same value at another station of the same route in the same year: very
    # likely a copied/estimated value rather than an independent count.
    ml = long[long.station_type == "mainline"]
    dup = ml.duplicated(subset=["route", "year", "aadt"], keep=False)
    long["value_shared_with_other_station"] = False
    long.loc[ml.index[dup], "value_shared_with_other_station"] = True
    long = long.sort_values(["route", "LATITUDE", "TRFC_STATN_ID", "year"],
                            ascending=[True, False, True, True])

    # Truck percent: distance from each I-45 station to the nearest I-45
    # main-lane (RDBD_TYPE KG) GRID polyline, point-to-segment, in a local
    # equirectangular projection (error well under 1 m at these scales).
    tfeat = load_pages("truck_percent_ih0045")
    pieces = []  # (lat1, lon1, lat2, lon2, attrs)
    for f in tfeat:
        a = f["attributes"]
        if a.get("RDBD_TYPE") != "KG":
            continue
        for path in (f.get("geometry") or {}).get("paths", []):
            for (lo1, la1), (lo2, la2) in zip(path[:-1], path[1:]):
                pieces.append((la1, lo1, la2, lo2, a))
    i45 = st[st.route == "I-45"][["TRFC_STATN_ID", "CNTY_NM", "LATITUDE", "LONGITUDE"]]
    tr = []
    for sid, cn, la, lo in i45.itertuples(index=False):
        if pd.isna(la):
            continue
        kx = 111320.0 * math.cos(math.radians(la))
        ky = 110540.0
        best = (float("inf"), None)
        for la1, lo1, la2, lo2, a in pieces:
            if min(la1, la2) - 0.02 > la or max(la1, la2) + 0.02 < la:
                continue
            x1, y1 = (lo1 - lo) * kx, (la1 - la) * ky
            x2, y2 = (lo2 - lo) * kx, (la2 - la) * ky
            dx, dy = x2 - x1, y2 - y1
            L2 = dx * dx + dy * dy
            t = 0.0 if L2 == 0 else max(0.0, min(1.0, -(x1 * dx + y1 * dy) / L2))
            d = math.hypot(x1 + t * dx, y1 + t * dy)
            if d < best[0]:
                best = (d, a)
        if best[1] is None:
            tr.append((sid, None, None, None, None))
            continue
        a = best[1]
        tr.append((sid, round(best[0], 1), a["TRK_PCT"], a["BEGIN_DFO"], a["EXT_DATE"]))
    tr = pd.DataFrame(tr, columns=["TRFC_STATN_ID", "truck_match_dist_m", "truck_pct_grid",
                                   "grid_begin_dfo", "grid_extract_date"])
    stations = st[id_cols].merge(tr, on="TRFC_STATN_ID", how="left")
    stations["rural_i45_county"] = (stations.route == "I-45") & stations.CNTY_NM.isin(RURAL_I45)
    stations["i45_corridor_county"] = ((stations.route == "I-45")
                                       & stations.CNTY_NM.isin(CORRIDOR_I45))
    stations["station_type"] = stations.TRFC_STATN_ID.map(station_type)
    nt = [nearest_town(a, b) for a, b in zip(stations.LATITUDE, stations.LONGITUDE)]
    stations["nearest_town_approx"] = [t for t, _ in nt]
    stations["nearest_town_miles_approx"] = [d for _, d in nt]
    stations.loc[stations.route != "I-45", ["nearest_town_approx", "nearest_town_miles_approx"]] = None
    stations.loc[stations.truck_match_dist_m > 250, "truck_pct_grid"] = pd.NA
    # Permanent (continuous) counters on I-45: station IDs <cnty>SP<n> map to
    # permanent-station LOCAL_ID S<n> (checked by matching coordinates below).
    perm = pd.DataFrame([f["attributes"] for f in load_pages("permanent_ih0045")])
    perm.to_csv(PROCESSED / "aadt_i45_permanent_counters.csv", index=False)
    ids = stations.TRFC_STATN_ID.str.extract(r"^\d+SP(\d+)$")[0]
    stations["permanent_local_id"] = ("S" + ids).where(ids.notna())
    pm = perm.set_index("LOCAL_ID")[["LATITUDE", "LONGITUDE", "OPERATION_STATUS"]]
    stations = stations.join(pm.rename(columns=lambda c: "perm_" + c), on="permanent_local_id")
    stations["perm_dist_m"] = [
        round(hav_m(a, b, c, d), 1) if pd.notna(c) else None
        for a, b, c, d in zip(stations.LATITUDE, stations.LONGITUDE,
                              stations.perm_LATITUDE, stations.perm_LONGITUDE)]
    stations["is_permanent_counter"] = stations.perm_dist_m.notna() & (stations.perm_dist_m < 5000)
    stations = stations.sort_values(["route", "LATITUDE"], ascending=[True, False])
    PROCESSED.mkdir(parents=True, exist_ok=True)
    stations.to_csv(PROCESSED / "aadt_stations.csv", index=False)
    long = long.merge(tr[["TRFC_STATN_ID", "truck_pct_grid", "truck_match_dist_m"]],
                      on="TRFC_STATN_ID", how="left")
    long = long.merge(stations[["TRFC_STATN_ID", "is_permanent_counter"]],
                      on="TRFC_STATN_ID", how="left")
    long.loc[long.truck_match_dist_m > 250, "truck_pct_grid"] = pd.NA
    long.to_csv(PROCESSED / "aadt_station_year.csv", index=False)


    # I-45 rural summary, main lanes only
    r = long[long.rural_i45_county & (long.station_type == "mainline")]
    summ = r.groupby("year").aadt.agg(["count", "min", "median", "max"]).reset_index()
    ind = r[~r.value_shared_with_other_station].groupby("year").aadt.agg(
        n_unshared="count", median_unshared="median").reset_index()
    summ = summ.merge(ind, on="year", how="left")
    summ.to_csv(PROCESSED / "aadt_i45_rural_summary_by_year.csv", index=False)
    wide = r.pivot_table(index=["TRFC_STATN_ID"], columns="year", values="aadt")
    info = stations.set_index("TRFC_STATN_ID")[["CNTY_NM", "nearest_town_approx", "LATITUDE",
                                                "LONGITUDE", "truck_pct_grid"]]
    wide = info.join(wide, how="inner").sort_values("LATITUDE", ascending=False)
    wide.to_csv(PROCESSED / "aadt_i45_rural_mainline_wide.csv")
    print("zero/blank AADT cells dropped:", n_zero)
    print("stations per route:", stations.groupby("route").size().to_dict())
    print("I-45 rural stations:", int(stations.rural_i45_county.sum()))
    print(summ.to_string())
    print(stations.groupby(["route", "station_type"]).size())
    print(stations[stations.i45_corridor_county & (stations.station_type == "mainline")][[
        "TRFC_STATN_ID", "CNTY_NM", "nearest_town_approx", "LATITUDE", "LONGITUDE",
        "CATEGORY", "COUNT_CYCLE", "truck_pct_grid", "truck_match_dist_m"]].to_string())
    print(stations[stations.is_permanent_counter][["TRFC_STATN_ID", "permanent_local_id",
          "CNTY_NM", "perm_dist_m", "perm_OPERATION_STATUS"]].to_string())


if __name__ == "__main__":
    if "--offline" not in sys.argv:
        download()
    process()
