# G1 data acquisition: Dallas-Houston HSR

Retrieved 2026-12-02 (UTC timestamps in each `.provenance.json`). Every raw file
sits under `data/raw/<source>/` with a sidecar holding url, query, retrieved_utc,
sha256, bytes and a license note. All scripts run as
`.venv/bin/python -I scripts/<name>.py`; the processing steps re-hash every raw
file against its sidecar before reading it.

Run order: `fetch_air.py`, `fetch_t100.py`, `fetch_aadt.py`, `fetch_census.py`,
`fetch_nhts_od.py`, then `crosscheck_air.py`. `fetch_t100.py`,
`fetch_aadt.py`, `fetch_census.py` and `fetch_nhts_od.py` accept `--offline`
to reprocess saved raw files without downloading.

Scan for text aimed at AI assistants: all downloaded JSON/CSV/HTML, the CSVs
inside the zips, and the text of every PDF were grepped for instruction-like
phrases ("ignore previous instructions", "AI assistant", "language model",
model names). Nothing was found.

## 1. US DOT Consumer Airfare Report (O&D)

Source: data.transportation.gov (Socrata), Office of Aviation Analysis.
Public domain (USGOV_WORKS).

| Table | Socrata id | Raw file |
|---|---|---|
| Table 1, top 1,000 contiguous city pairs | `4f3n-jbg2` | `dot_consumer_airfare/table1_4f3n-jbg2_texas_triangle.json` |
| Table 6, all contiguous pairs with at least 10 pax/day | `yj5y-b2ir` | `table6_yj5y-b2ir_texas_triangle.json` |
| Table 1a, airport pairs in multi-airport cities | `tfrh-tu9e` | `table1a_tfrh-tu9e_texas_triangle.json` |

Also saved: Socrata column metadata for each table (`*_metadata.json`, the
column-level data dictionary), per-quarter row counts for each full table, and
two report PDFs in `docs/` (the 2026 Q1 report from transportation.gov and the
2021 Q4 report from ROSAP).

Query: `$where=citymarketid_1 in(30194,31453,30423,33214) AND citymarketid_2 in(...)`,
where 30194 = Dallas/Fort Worth (DFW + DAL), 31453 = Houston (IAH + HOU, plus
EFD before 2005), 30423 = Austin, 33214 = San Antonio.

Processed:
- `air_car_citypair_quarterly.csv`: 605 rows, 5 pairs x 121 quarters (1996 Q1 to 2026 Q1). Built from Table 6, with `in_table1` marking quarters where the pair was also in Table 1.
- `air_car_citypair_annual.csv`: day-weighted passengers per day, a passenger-weighted average fare, and `complete_year` (2026 has only Q1).
- `air_car_airportpair_quarterly.csv`: Table 1a airport pairs (DAL-HOU, DFW-IAH, DFW-HOU, DAL-IAH, and so on).
- `air_car_check_airport_vs_city.csv`: Table 1a airport pairs summed against the city pair.

### What "passengers" means

The definition comes from three sources, and they agree:
- Socrata Table 1 description: "the number of one-way passenger trips per day".
- Table 6 and Table 1a descriptions: "All records are aggregated as directionless city pair markets. All traffic traveling in both directions is added together."
- 2026 Q1 report, Airfare Details: "An OD market represents the passenger's true starting point and destination, regardless of any layovers or connections, and accounts for travel in both directions. ... the ticketed passenger is counted once for each direction of travel in the OD market." The table header reads "Psgrs Per Day" and "Average Each Way Fare".

So `passengers` is directional (one-way) O&D passenger trips per day, with both
directions summed. A round-trip traveler counts twice. Each direction is
roughly half the figure. Only fared passengers are counted: award tickets are
excluded. `fare` is the average each-way fare in nominal dollars, including
taxes and mandatory fees and excluding ancillary fees. The implied quarterly
total is `passengers x days in quarter`, and up to 2025 Q2 it is an exact
multiple of 10 (the 10% ticket sample scaled up).

### Key numbers, Dallas/Fort Worth <-> Houston (both directions, per day)

| Year | O&D pax/day | Approx. each way | Avg fare (nominal) | Largest carrier |
|---|---|---|---|---|
| 2000 (peak) | 5,340 | 2,670 | $87.65 | |
| 2019 | 2,445 | 1,223 | $211.41 | WN, about 58% |
| 2020 | 758 | 379 | $187.98 | |
| 2022 | 1,868 | 934 | $161.46 | |
| 2023 | 1,953 | 976 | $187.09 | |
| 2024 | 2,092 | 1,046 | $180.82 | |
| 2025 (latest full year) | 1,800 | 900 | $212.48 | WN, about 47% |
| 2026 Q1 only | 1,680 | 840 | $234.73 | WN 47% |

Annual O&D trips: 892,550 in 2019 and 657,033 in 2025. The airport split for
2025 is DAL-HOU 843/day (Southwest, more than 99%), DFW-IAH 799/day (UA 51%,
AA the rest), DFW-HOU 158/day (AA), and DAL-IAH close to zero.

Other Triangle pairs, O&D pax/day and average fare:

| Pair | 2019 | 2025 |
|---|---|---|
| DFW-AUS | 995, $199.21 | 630, $235.70 |
| DFW-SAT | 1,262, $200.03 | 966, $233.12 |
| HOU-AUS | 233, $207.43 | 185, $229.86 |
| HOU-SAT | 302, $200.29 | 233, $234.19 |

### Quality checks

- Coverage: all 5 pairs have all 121 quarters, 1996 Q1 to 2026 Q1, in Table 6, with no gaps. In Table 1, HOU-AUS appears in only 100 quarters and HOU-SAT in 111, because they dropped out of the top 1,000 in some quarters. That is why Table 6 is the primary source here.
- Table 1 vs Table 6: all 574 Table 1 rows match the Table 6 row for the same quarter on every field (0 mismatches).
- Table 1a vs Table 6: the airport pairs sum to the city-pair passenger total with a ratio of exactly 1.000 in every quarter where Table 1a has data. This is an internal consistency check on the same underlying data, not an independent confirmation. Table 1a only covers quarters in which the city pair is in Table 1 (HOU-AUS 100, HOU-SAT 111), and it starts in 1993.
- Published figure: the printed 2026 Q1 report lists Dallas/Fort Worth-Houston at 247 mi, 1,680 pax/day, $235, WN 47%, which matches the API row (1,679.7, $234.73, WN 0.470). Austin-Dallas/Fort Worth (582, $256) also matches. This is the same source in another format.
- Independent recompute: the 2019, 2024 and 2025 DFW-HOU annual values were recomputed from the raw JSON without pandas, and they match.

### Discontinuities and caveats

- **Sample change, 2025 Q3.** BTS moved the Origin-Destination Survey from a 10% ticket sample (DB1B) to a 40% sample (OD40 / DB1C) starting July 1, 2025. Reporting also moved to the issuing carrier and to monthly reporting, and commuter carriers were added (report footnote; [BTS OD-40](https://www.bts.gov/OD-40)). The data show the break directly: implied quarterly totals stop being multiples of 10 from 2025 Q3. Against T-100 segment traffic, the DFW-HOU O&D share was 0.307 and 0.290 in 2025 Q1-Q2, then 0.256 and 0.264 in Q3-Q4 and 0.294 in 2026 Q1. The 2023-2024 range was 0.247-0.292. A level shift of a few percent caused by the method change cannot be ruled out, and it also cannot be shown from this data. The 2025 annual value mixes the two methods.
- **COVID.** 2020 Q2 was 158 pax/day, and recovery ran through 2021-2022. Exclude or model 2020-2021 explicitly.
- **Long decline before COVID.** DFW-HOU O&D peaked around 2000 (5,340/day) and was already down to 2,445/day by 2019 while fares in nominal dollars nearly tripled. Fares are nominal, so deflate them before comparing years.
- **Fares are each way and prorated.** For round trips, DOT prorates the ticket by distance. Fares include taxes. The `fare_lg` and `fare_low` fields are carrier averages, not minimum fares.
- **City markets.** Dallas/Fort Worth combines DFW and DAL, and Houston combines IAH and HOU. Neither is limited to the downtown station catchment that HSR would serve.

## 2. BTS T-100 Domestic Segment (U.S. carriers)

Source: TranStats form `DL_SelectFields.aspx?gnoyr_VQ=FIM` (table "T-100
Domestic Segment (U.S. Carriers)"). Public domain. TranStats has no API.
`scripts/fetch_t100.py` drives the ASP.NET form: it GETs the page, copies
`__VIEWSTATE` and `__EVENTVALIDATION`, ticks the fields, and POSTs
`cboGeography=Texas, cboYear=Y, cboPeriod=All`. This worked for every year
from 2010 to 2026. The POSTed fields are recorded in each sidecar.

Raw: `bts_t100_segment/t100_domestic_segment_texas_<year>.zip`, 17 files. Rows
are read from the zip in memory, with no extraction to disk.

Processed:
- `t100_segment_texas_triangle_rows.csv`: 33,535 carrier/aircraft/month rows between DFW, DAL, IAH, HOU, AUS and SAT (all service classes).
- `t100_segment_airport_pair_monthly.csv`: class F (scheduled passenger service) only, aggregated by airport pair, direction and month.
- `t100_segment_citypair_annual.csv`: departures, seats, passengers, load factor and per-day rates, using the days actually covered.

DFW/DAL <-> IAH/HOU, both directions, class F:

| Year | Segment pax/day | Departures/day | Seats/day | Load factor |
|---|---|---|---|---|
| 2019 | 7,831 | 80.8 | 10,196 | 0.768 |
| 2024 | 7,344 | 76.1 | 9,781 | 0.751 |
| 2025 | 6,457 | 68.7 | 9,064 | 0.713 |
| 2026 Jan-Aug | 6,071 | 64.7 | 8,751 | 0.694 |

Segment passengers include people connecting at DFW or IAH to or from other
cities, so they are not local demand. The O&D share of segment traffic for
DFW-HOU was 0.31 in 2019 and 0.28 in 2025. By airport pair in 2019: DAL-HOU
0.39, DFW-IAH 0.24, DFW-HOU 0.26 (`air_crosscheck_airport_pairs.csv`).

Caveats:
- 2026 runs through August only (`complete_year` False).
- Class F only in the summaries. L (non-scheduled), G and P rows are kept in the rows file.
- Geography=Texas returns every segment with a Texas endpoint. Both endpoints are in Texas, so the filter loses nothing.
- Only the U.S.-carrier table was pulled. Foreign carriers do not fly these domestic segments.

## 3. TxDOT AADT

Source: TxDOT TPP, ArcGIS Online org `KTcxiTD9dsQw4r7Z`.
- `TxDOT_AADT_Annuals_(Public_View)/FeatureServer/0`: count stations with AADT for 2006-2025 (fields `AADT_RPT_QTY` = 2025 down to `AADT_RPT_HIST_19_QTY` = 2006, mapped by field alias).
- `TxDOT_Truck_Percent/FeatureServer/0`: GRID route segments with `TRK_PCT` (extract dated 07-01-2026). This is a single current value, not a history.
- `TxDOT_Permanent_Count_Stations/FeatureServer/0`.
- Data dictionaries (PDF) and ArcGIS item metadata are in `txdot_aadt/docs/` and `*_item.json`.

Query: `ON_ROAD IN ('IH0045','IH 45','SH0006','US0290','SH0249')`, outFields=*,
outSR=4326, paged by 1,000.

**License.** The item `licenseInfo` says: "Copyright ... Texas Department of
Transportation ... may not be used for commercial purposes or resold.
Distribution of this content to third parties without TxDOT's written consent
is strictly prohibited." The raw files can be used for this analysis, but they
should not be redistributed, for example in a public repo. Share the script
instead.

AADT method (item description): "24 hour volume x Axle Correction Factor x
Monthly Adjustment Factor, or by traffic monitoring ramp balancing
procedures." `COUNT_CYCLE` 1 means annual and 5 means once every 5 years. All
I-45 corridor stations are cycle 1.

Processed:
- `aadt_stations.csv`: 891 stations with ID, county, coordinates, route, and `station_type`. Mainline vs service road comes from the `NBSR`/`SBSR` suffix (frontage roads). Ramps are the `RA<n>` IDs. Each station also carries the matched truck percentage, nearest-town label, and permanent-counter flag.
- `aadt_station_year.csv`: long format, 11,993 station-years.
- `aadt_i45_rural_mainline_wide.csv`: the 35 rural I-45 main-lane stations, by year.
- `aadt_i45_rural_summary_by_year.csv`.
- `aadt_i45_permanent_counters.csv`.

"Rural I-45" here means main-lane stations in Navarro, Freestone, Leon,
Madison and Walker counties (Corsicana, Fairfield, Buffalo, Centerville,
Madisonville, Huntsville). Ellis County stations (Ennis) are flagged
separately as `i45_corridor_county`. Town labels use rounded town-center
coordinates that I supplied, not TxDOT data.

Rural I-45 main lanes, vehicles per day, both directions:

| Year | Stations | Min | Median | Max |
|---|---|---|---|---|
| 2010 | 26 | 26,000 | 29,705 | 47,000 |
| 2019 | 27 | 30,851 | 36,354 | 51,507 |
| 2020 | 27 | 26,840 | 32,619 | 48,911 |
| 2025 | 35 | 31,666 | 42,872 | 67,036 |

The minimum is station 154H9A (Madison). The maximum is 236SP244, south of
Huntsville, in the Huntsville urban area. Excluding Walker County, 2025 runs
from 31,666 to 66,331 with a median of 42,707.

Permanent (continuous) counters on rural I-45, the best-quality series:

| Station | Location | 2010 | 2019 | 2020 | 2025 |
|---|---|---|---|---|---|
| 175SP40 (S40) | Angus, south of Corsicana | 30,690 | 39,893 | 39,494 | 45,829 |
| 154SP200 (S200) | southeast of Madisonville | 30,000 | 37,614 | 32,724 | 40,985 |
| 236SP244 (S244) | south of Huntsville | 47,000 | 51,507 | 44,811 | 67,036 |

Truck share (GRID `TRK_PCT`, main lanes `RDBD_TYPE=KG`, matched to each
station by point-to-polyline distance, all within 10 m): 29.6-36.3% from
Navarro to Madison counties, a median of 31.2% across the rural set, and
18.4-29.9% in Walker County.

Quality checks and caveats:
- 18% of rural main-lane station-years share an identical AADT value with another station in the same year. Examples: 154H6 and 154H9 match in every year from 2015 to 2025, and 145H85 equals 82H34 from 2015 onward. Those are almost certainly copied or estimated values, not independent counts. `value_shared_with_other_station` flags them, and the summary also reports a median computed without them.
- Station IDs change over time. Several stations (`...4501` to `...4504`) start in 2021, so station counts per year range from 25 to 35. Compare fixed stations, preferably the permanent counters, rather than the cross-section.
- Large single-year jumps: 236SP244 went 59,502 → 79,289 → 67,036 (2023-2025), and several Navarro stations rose 10-18% from 2024 to 2025. I did not check these against construction or method changes.
- No zero or negative AADT cells were found (0 dropped). Years with no value are simply absent.
- Truck percentage is one current snapshot (GRID extract, July 2026). It has no history, and TxDOT does not document it as a vehicle-class count method.
- Secondary routes were pulled for all of Texas: SH-6 (249 main-lane stations), US-290 (116), SH-249 (19). I have not summarized them. US-290 is the Houston-Austin route, not Dallas-Houston.

## 4. Census PEP population (Vintage 2025)

Source: www2.census.gov PEP metro totals. Public domain.
Raw: `census_pep/cbsa-est2025-alldata.csv`, `csa-est2025-alldata.csv`,
`cbsa-est2020-alldata.csv` (2010-2020 history), and the file layout PDF.
Processed: `census_msa_population.csv`.

July 1 resident population, V2025, July 2023 OMB delineations:

| CBSA | 2020 | 2025 |
|---|---|---|
| Dallas-Fort Worth-Arlington (19100) | 7,667,416 | 8,477,157 |
| Houston-Pasadena-The Woodlands (26420) | 7,169,284 | 7,904,627 |
| Austin-Round Rock-San Marcos (12420) | 2,300,172 | 2,620,945 |
| San Antonio-New Braunfels (41700) | 2,568,772 | 2,813,140 |
| CSA Dallas-Fort Worth TX-OK (206) | 8,190,210 | 9,051,994 |
| CSA Houston-Pasadena (288) | 7,359,505 | 8,105,280 |

Caveat: the 2010-2020 history (V2020) uses the older delineations and names
(for example Houston-The Woodlands-Sugar Land), and its 2020 value differs
from V2025 (Houston 7,154,478 vs 7,169,284). Do not splice the two series
without a bridge.

## 5. Dallas-Houston person trips by car: FHWA NextGen NHTS OD

The classic NHTS public file has no MSA-to-MSA trip tables, and I found no
Texas statewide travel survey OD table to download. The FHWA NextGen NHTS
passenger OD product is reachable: `https://nhts.ornl.gov/od/assets/data/`,
with file names taken from the portal's app bundle. It gives annual person
trips between 583 zones by imputed mode, for 2020, 2021 and 2022. All three
annual files were downloaded (each is the full 583 x 583 = 339,889-row
matrix), along with the dictionaries, zone shapefile, methodology documents
and release note.

Processed: `nhts_od_texas_triangle_directional.csv`,
`nhts_od_citypair_annual.csv`.

Dallas-Fort Worth MSA zone <-> Houston MSA zone, both directions:

| Year | All modes trips/yr | Vehicle person trips/day | Air trips/day | Rail trips/yr |
|---|---|---|---|---|
| 2020 | 7.59M | 16,959 | 3,808 | 6,554 |
| 2021 | 11.09M | 25,052 | 5,057 | 100,345 |
| 2022 | 12.06M | 26,734 | 6,021 | 108,060 |

Definitions (release note): a trip is a person trip. "Vehicle" means the
longest segment was by private vehicle or bus. "Air" runs origin airport to
final airport "with connecting flights linked". Trips are expanded from
mobile-device location data to ACS population, and air trips are expanded at
the state level.

Caveats, and why I would not use NHTS air:
- NHTS air for DFW-HOU in 2022 is 6,021/day, 3.2 times the DOT O&D figure (1,868/day) and close to the T-100 segment figure (6,992/day). Either the connecting itineraries are not fully linked, or the state-level air expansion inflates intra-Texas air. The release note itself warns of "significant differences" from DB1B and T-100. Treat NHTS air as unreliable for this pair.
- "Rail" trips of about 100k a year between DFW and Houston have no direct rail service behind them. Amtrak has no Dallas-Houston train. These are imputation noise.
- The vehicle figure is person trips, not vehicles. As an order-of-magnitude check only: 26,734 person trips/day at an assumed 1.5-1.8 occupancy is about 15-18k vehicles/day. The non-truck share of rural I-45 AADT in 2022 was about 41,000 x (1 - 0.31) ≈ 28k vehicles/day, and that also carries Corsicana, Huntsville and other through traffic. The two are compatible. The occupancy values are my assumption, not data.
- Only 2020-2022 exist. 2020 and 2021 are COVID years.

## What failed or is missing

- DOT report PDFs: curl with a browser-like User-Agent got Akamai "Access Denied" from both transportation.gov and rosap.ntl.bts.gov. WebFetch also got 403. The script's own User-Agent succeeded, so both PDFs are saved.
- TranStats T-100: worked. The method depends on the form's field names and would break if BTS redesigns the page.
- BTS Socrata (data.bts.gov) T-100 datasets are national aggregates only, with no route detail. Not used.
- Census file layout: the first URL (lower-case `alldata`) returned 404. The upper-case name worked.
- Texas statewide travel survey OD estimates: not found as a downloadable table. Not attempted beyond the NHTS OD route.
- Not done: deflating fares (needs CPI), and summarizing the SH-6 and SH-249 corridors.
