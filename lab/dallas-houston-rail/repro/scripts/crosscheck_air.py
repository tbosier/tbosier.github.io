"""Cross-check Dallas-Houston (and other Triangle) air volumes across sources.

Inputs (all produced by the fetch scripts, run them first):
  air_car_citypair_annual.csv      DOT Consumer Airfare Report, O&D, both directions
  air_car_airportpair_quarterly.csv DOT Table 1a airport pairs (O&D)
  t100_segment_citypair_annual.csv BTS T-100 segment (on-board, includes connections)
  t100_segment_airport_pair_monthly.csv
  nhts_od_citypair_annual.csv      FHWA NextGen NHTS OD air trips (2020-2022)

Output: data/processed/air_crosscheck_annual.csv and
        data/processed/air_crosscheck_airport_pairs.csv

Run:  .venv/bin/python -I scripts/crosscheck_air.py
"""

from __future__ import annotations

import calendar
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import pandas as pd  # noqa: E402

from prov import PROCESSED  # noqa: E402


def main() -> None:
    car = pd.read_csv(PROCESSED / "air_car_citypair_annual.csv")
    t100 = pd.read_csv(PROCESSED / "t100_segment_citypair_annual.csv").rename(columns={"YEAR": "year"})
    nh = pd.read_csv(PROCESSED / "nhts_od_citypair_annual.csv")
    x = car[["pair", "year", "complete_year", "passengers_per_day_both_dirs",
             "avg_fare_usd_nominal_pax_weighted"]].rename(
        columns={"passengers_per_day_both_dirs": "car_od_pax_per_day",
                 "complete_year": "car_complete_year"})
    x = x.merge(t100[["pair", "year", "complete_year", "passengers_per_day_both_dirs",
                      "seats_per_day_both_dirs", "departures_per_day_both_dirs",
                      "load_factor"]].rename(columns={
                          "passengers_per_day_both_dirs": "t100_segment_pax_per_day",
                          "complete_year": "t100_complete_year"}),
                on=["pair", "year"], how="outer")
    x = x.merge(nh[["pair", "year", "air_trips_per_day_both_dirs",
                    "vehicle_trips_per_day_both_dirs"]].rename(columns={
                        "air_trips_per_day_both_dirs": "nhts_air_trips_per_day",
                        "vehicle_trips_per_day_both_dirs": "nhts_vehicle_person_trips_per_day"}),
                on=["pair", "year"], how="left")
    x["od_share_of_segment"] = (x.car_od_pax_per_day / x.t100_segment_pax_per_day).round(3)
    x["nhts_air_over_car_od"] = (x.nhts_air_trips_per_day / x.car_od_pax_per_day).round(2)
    x = x.sort_values(["pair", "year"])
    x.to_csv(PROCESSED / "air_crosscheck_annual.csv", index=False)

    # Airport-pair check, DFW-HOU only: Table 1a O&D vs T-100 segment, by year
    ap = pd.read_csv(PROCESSED / "air_car_airportpair_quarterly.csv")
    ap = ap[ap.pair == "DFW-HOU"].copy()
    ap["ap"] = [f"{min(a, b)}-{max(a, b)}" for a, b in zip(ap.airport_1, ap.airport_2)]
    ap["days"] = [sum(calendar.monthrange(int(y), mo)[1]
                      for mo in range(3 * int(q) - 2, 3 * int(q) + 1))
                  for y, q in zip(ap.year, ap.quarter)]
    ap["pax"] = ap.passengers_per_day_both_dirs * ap.days
    apy = ap.groupby(["ap", "year"]).agg(q=("quarter", "nunique"), pax=("pax", "sum"),
                                         days=("days", "sum")).reset_index()
    apy["car_od_pax_per_day"] = (apy.pax / apy.days).round(1)
    m = pd.read_csv(PROCESSED / "t100_segment_airport_pair_monthly.csv")
    m = m[m.pair == "DFW-HOU"].copy()
    m["ap"] = [f"{min(a, b)}-{max(a, b)}" for a, b in zip(m.ORIGIN, m.DEST)]
    m["days"] = [calendar.monthrange(int(y), int(mo))[1] for y, mo in zip(m.YEAR, m.MONTH)]
    my = m.groupby(["ap", "YEAR", "MONTH"]).agg(p=("passengers", "sum"),
                                               d=("days", "first")).reset_index()
    my = my.groupby(["ap", "YEAR"]).agg(months=("MONTH", "nunique"), p=("p", "sum"),
                                        d=("d", "sum")).reset_index()
    my["t100_segment_pax_per_day"] = (my.p / my.d).round(1)
    out = apy.merge(my.rename(columns={"YEAR": "year"}), on=["ap", "year"], how="outer")
    out["od_share_of_segment"] = (out.car_od_pax_per_day / out.t100_segment_pax_per_day).round(3)
    out = out[["ap", "year", "q", "car_od_pax_per_day", "months", "t100_segment_pax_per_day",
               "od_share_of_segment"]].sort_values(["ap", "year"])
    out.to_csv(PROCESSED / "air_crosscheck_airport_pairs.csv", index=False)

    pd.set_option("display.width", 250)
    print(x[x.pair == "DFW-HOU"].to_string(index=False))
    print(out[out.year.isin([2019, 2023, 2024, 2025])].to_string(index=False))


if __name__ == "__main__":
    main()
