# G5: Brightline Florida as an out-of-sample check

Retrieved 2026-12-02. Script: `scripts/fetch_florida.py` (run as
`.venv/bin/python -I scripts/fetch_florida.py [--offline]`). It imports
`fetch`, `verify` and `record_failure` from `prov.py`, the Socrata ids,
`LICENCE` and `qdays` from `fetch_air.py`, and the NHTS file list from
`fetch_nhts_od.py`. No existing file was changed.

Outputs:
- `data/processed/florida_check.csv`: one row per value, each with url,
  title, published date, the local source file, and a verbatim quote or the
  dataset rows it came from. 174 rows. The six `ratio_*` rows are derived
  and carry the provenance of both operands, joined with " ; ".
- `data/processed/florida_air_citypair_quarterly.csv`,
  `florida_air_airportpair_quarterly.csv`: DOT Table 6 and Table 1a rows.
- `data/processed/florida_nhts_od_directional.csv`: the NHTS directional
  rows used for both corridors.

Raw files with provenance sidecars:
- `data/raw/dot_consumer_airfare_florida/`: Table 6 and Table 1a pulls,
  their Socrata metadata, the airports DOT assigns to each Florida market,
  and Table 6 row counts per quarter.
- `data/raw/brightline/`: 13 monthly Revenue and Ridership Report PDFs
  (December 2024, January to December 2025), with extracted text in
  `text/`. `docs/` holds the Fast Facts sheet, the April 2023 press release
  and the Louis Berger study.
- NHTS: the zips already saved by `fetch_nhts_od.py`, re-hashed and not
  downloaded again.

Scan for text aimed at AI assistants: the script greps every extracted
report text, the press release, the Louis Berger HTML and the DOT JSON for
instruction-like phrases (`ignore previous instructions`, `AI assistant`,
`language model`, model names, `system prompt`). Nothing was found. I also
read the December 2024 and December 2025 reports in full and saw nothing of
the kind.

## Headline table

| | 2019 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Air O&D, Miami metro (MIA+FLL) to Orlando (MCO+ORL), passengers/yr, both directions | 247,700 | 278,490 | 240,360 | 159,870 | 162,441 |
| Air O&D, passengers/day | 678.6 | 763.0 | 658.5 | 436.8 | 445.0 |
| Air O&D average one-way fare, nominal | $135.41 | $141.60 | $159.49 | $166.04 | $150.32 |
| NHTS vehicle person trips, Miami MSA to Orlando MSA, both directions | | 15,773,531 | | | |
| Brightline long-distance riders (one-way) | | | 306,131 (Sep to Dec) | 1,628,007 | 1,889,125 |
| Brightline long-distance average fare, ticket only, nominal | | | $85.34 | $73.20 | $74.74 |
| Brightline short-distance riders | | | 1,747,762 | 1,135,505 | 1,227,198 |

NHTS has only 2020 to 2022. Vehicle person trips Miami MSA to Orlando MSA:
12,872,483 (2020), 38,149,199 (2021), 15,773,531 (2022).

Travel time: Brightline's April 21, 2023 release says "Regular service from
Orlando to Miami will stop at all Brightline stations, including West Palm
Beach, Boca Raton , Fort Lauderdale and Aventura, with a run time of three
hours and 30 minutes" and "non-stop trains have a run time between Miami and
Orlando of two hours and 59 minutes." The April 2025 Fast Facts sheet says
"Approximately 3 hrs travel time between South and Central Florida." I did
not get a 2024 or 2025 timetable (see the gaps list). Use 3:30 for the
all-stops service.

Frequency: the December 2024 report and the January, February and March 2025
reports say "We are currently running 16 daily long-distance round trips, 17
on Friday and Sunday". From October 6, 2025 the "dual network" runs "36 train
departures each day" in South Florida, "16 trains are dedicated to short
distance travel only ... and 20 trains provide both short distance and long
distance service, operating from Miami to Orlando". The 20 is most likely
both directions (about 10 round trips), but the report does not say.

## 1. Air O&D: DOT Consumer Airfare Report

Same tables and method as `fetch_air.py`: Table 6 (`yj5y-b2ir`), annual
passengers per day weighted by days in quarter, fare weighted by passengers.
All four quarters are present for every year used. The latest quarter in the
dataset is 2026 Q1.

How the report groups South Florida, read from Table 1a's own airport codes:
- 32467 "Miami, FL (Metropolitan Area)" = MIA and FLL, plus a handful of
  MPB, OPF and FXE rows. Fort Lauderdale is inside the Miami market.
- 34027 "West Palm Beach/Palm Beach, FL" = PBI. This is a separate market,
  not grouped with Miami.
- 31454 "Orlando, FL" = MCO and ORL. 34761 "Sanford, FL" = SFB, separate.

So the Miami-Orlando figure covers MIA/FLL to MCO/ORL only. PBI to Orlando
last appears in Table 6 in 2003 Q4 (10.54 passengers/day). Table 6 lists
"all city-pair markets in the contiguous United States that average at least
10 passengers each day" (dataset description), so PBI-Orlando and every
Sanford pairing have been under 10 a day since. Their omission understates
the South Florida to Central Florida air market by less than about 10 a day
per pair. Table 1a airport pairs (FLL-MCO and MIA-MCO) sum exactly to the
Table 6 city pair in every quarter since 2018.

The air market fell from 658.5/day in 2023 to 436.8/day in 2024. Brightline's
reports say "In September 2023, we commenced long-distance intercity rail
service". Fares rose over the same period
($159.49 to $166.04), so not all of the drop is Brightline.

## 2. NHTS person trips: Miami-Orlando and Dallas-Houston, same code

Zones from the NextGen zone file: `33100_FL` "Miami-Fort Lauderdale-West
Palm Beach, FL" and `36740_FL` "Orlando-Kissimmee-Sanford, FL". The Texas
pair is `19100_TX` and `26420_TX`. Both directional rows are summed, exactly
as in `fetch_nhts_od.py`. The script asserts that its DFW-HOU result matches
`nhts_od_citypair_annual.csv`. The maximum absolute difference is 0.

| Pair | Year | All modes | Vehicle | Air | Rail | Vehicle/day |
|---|---|---|---|---|---|---|
| Miami-Orlando | 2020 | 13,391,398 | 12,872,483 | 428,009 | 90,906 | 35,171 |
| Miami-Orlando | 2021 | 39,382,754 | 38,149,199 | 930,784 | 302,771 | 104,518 |
| Miami-Orlando | 2022 | 17,386,765 | 15,773,531 | 1,050,085 | 563,149 | 43,215 |
| Dallas-Houston | 2020 | 7,586,673 | 6,190,045 | 1,390,074 | 6,554 | 16,913 |
| Dallas-Houston | 2021 | 11,090,089 | 9,143,979 | 1,845,765 | 100,345 | 25,052 |
| Dallas-Houston | 2022 | 12,063,638 | 9,757,881 | 2,197,697 | 108,060 | 26,734 |

Per-day figures divide by the days in the year (366 for 2020). The Texas
file `nhts_od_citypair_annual.csv` divides 2020 by 365 and shows 16,959 for
Dallas-Houston; I left that file alone.

Cautions:
- NHTS "vehicle" is not private car. The Technical Release Note says vehicle
  trips include "both private vehicle and public bus trips (transit buses,
  etc.)", and that "passenger trips in taxi and Transportation Network
  Company (TNC) modes are included in the “vehicle” mode trips." Intercity
  bus riders are therefore in the denominator. Their share is not measured
  here (LB Table 5-5 put bus at 0.2% of the Orlando-SE Florida market).
- Miami-Orlando 2021 is 2.96 times 2020 and 2.42 times 2022, in both
  directions (20.4M southbound-origin and 17.8M Orlando-origin vehicle
  trips). Dallas-Houston shows no such jump. I found no explanation in the
  data. Treat 2021 as suspect and use 2022 as the base, with the spread
  across years as a measure of how unsteady this source is.
- NHTS air overstates DOT O&D here as it does in Texas: 1,050,085 vs 278,490
  in 2022, 3.8 times (Texas was 3.2 times). Do not use NHTS air.
- NHTS rail of 563,149 in 2022 predates Brightline's Orlando service by more
  than a year. I did not check Amtrak's Miami-Orlando volume. Treat the
  figure with the same suspicion as the Texas rail figure.
- Distance bins confirm the pair is long distance: in 2022, 16,972,783 of
  17,386,765 trips (97.6%) fall in the 150-300 mile bin.

Cross-check from the Louis Berger study (Table 3-9, "Louis Berger analysis
of AirSage data, 2017"; the phone data cover "March, June, September, and
December of 2016"): long-distance auto person trips Orlando to West Palm
Beach, Fort Lauderdale and Miami total 70,551 a day, or 25.75M a year. This
is not the same market as the NHTS figure. LB's zones are those "within 30 to
40 minutes of driving time of a Brightline station", not whole MSAs, and
for the visitor part "the visitor market was initially reduced by 46% in
market size to calibrate the trip counts to vehicle counts observed on the
Florida Turnpike; and then further revised down by 25% to account for
through trips". It falls between NHTS 2022 (43,215 a day) and 2021 (104,518
a day). Across NHTS years alone the car denominator varies by a factor of
2.96 (2021 over 2020).

## 3. Brightline ridership

Source: Brightline Florida Monthly Revenue and Ridership Reports from
gobrightline.com (investor relations). The investor-relations index page is
behind a bot wall (HTTP 403 to scripts and to WebFetch), so the PDF names
were found by search results and by probing the site's own naming patterns.
All 12 months of 2025 plus December 2024 are saved.

Definition, from the December 2024 report: "long-distance service (travel
between our South Florida stations and our Orlando station)". Short distance
is "within South Florida between Miami and West Palm Beach". Ridership is
one-way rides.

Extraction: only the December 2024 and October 2025 reports have a usable
text layer. The other 11 were rendered at 300 dpi and read with tesseract
5.5.5. OCR drops decimal points in fares (December 2025 prints "$ 7474" for
$74.74), so fares from OCR'd reports are checked as ticket revenue / riders:
$141.2M / 1,889,125 = $74.74 and $119.2M / 1,628,007 = $73.22 (the report
prints $73.20, and revenue is rounded to $0.1M).

Reconciliation (asserted in the script): the twelve monthly long-distance
figures for 2024 sum to 1,628,007 and for 2025 to 1,889,125. The 2024 months
come from the prior-year columns of the 2025 reports. Short distance sums
to 1,135,505 and 1,227,198. Each matches the December year-to-date column,
and every report's year-to-date figure equals the previous report's plus the
month. An OCR misread of a ridership digit would break these sums. As an
independent check, the OCR'd January to October 2025 long-distance months
sum to 1,551,207, which is the year-to-date figure in the October 2025
report's text layer.

Monthly long-distance riders, 2025: 162,500; 145,945; 159,838; 142,795;
157,791; 164,348; 164,590; 156,949; 141,255; 155,196; 170,606; 167,312.

Quotes (whitespace collapsed):
- December 2024 report, year-to-date table: "Long-Distance 162,445 115,683
  40% 1,628,007 306,131 432%" (columns: Dec 2024, Dec 2023, change, YTD
  2024, YTD 2023, change). Fare row "Long-Distance $ 72.74 $ 77.54 (6)% $
  73.20 $ 85.34 (14)%".
- December 2025 report (OCR): "Long Distance 162,445 167,312 3% 1,628,007
  1,889,125 16%" (columns: Dec 2024, Dec 2025, change, YTD 2024, YTD 2025,
  change). "Short Distance 101,756 124,780 23% 1,135,505 1,227,198 8%".
  "Total 264,201 292,092 11% 2,763,512 3,116,323 13%". Fare row as OCR'd:
  "Long Distance $ 7274 § 7983 10% $ 7320 $ 7474 2%".

Survey evidence on where long-distance riders come from (Brightline's own
statements, from its marketing surveys):
- December 2024: "70% of long-haul rider survey respondents stated that
  Brightline has changed their habit from mostly driving to mostly taking
  the train". The same question gave 67% in January 2025, 62% in February
  and 51% in March 2025 (the March wording is "post-purchase survey"). This
  is a self-reported habit change, not a diversion share, and the
  respondents are self-selected.
- December 2024: "we estimate approximately 27% of current ridership comes
  from people traveling to take a cruise, visit a theme park, or connect to
  a flight" (all ridership, not only long distance).

## 4. The 2018 Louis Berger forecast

"Brightline Ridership and Revenue Study, Phase I Study: Southeast Florida and
Orlando, Phase II Study: Extension to Tampa", Louis Berger, September 2018,
filed as exhibit 99.1 to a 2018 Virgin Trains USA SEC registration. Saved as
`data/raw/brightline/docs/sec_ex99-1_louis_berger_ridership_study_2018.htm`.
All quotes below are asserted against that file.

- Table ES-1, forecast for 2023, "the first year stabilized ridership for the
  entire system is achieved": "Ridership 3,079,472 3,534,197 6,613,669 ..."
  (Phase I short distance, Phase I long distance, Phase I subtotal, then Phase
  II). Fare revenue, Phase I long distance: $298,773,216 in 2016 dollars,
  which works out to $84.54 per long-distance ride (my division).
- Table 5-5, 2023 market shares with Brightline running: "Orlando - SE
  Florida (Phase I Study) 9.9% 0.2% 0.0% 0.2% 89.6%" (Brightline, air, other
  rail, bus, auto).
- "New trips, prompted by the convenience and travel time savings that
  Brightline will introduce to the market will make up 6 percent of total
  Brightline ridership after ramp-up."
- Assumed service: "32 trains per day, with 16 operating southbound and 16
  northbound", and "a journey time of around three hours from Orlando to
  Miami". Long-distance service assumed to start in "first quarter of 2021".
  It started in September 2023.
- Fares (Table 5-3, Smart class, 2016 dollars): "ORL-MIA - - - $85.84 $88.67
  $88.67" for 2018 to 2023.

Actual against forecast: 2025 long distance was 1,889,125, which is 53% of
the 3,534,197 stabilized forecast. Short distance was 1,227,198, 40% of
3,079,472. The forecast fares are in 2016 dollars and the actual fares are
nominal, so I have not compared fares (no deflator was pulled).

## 5. Implied share of the car market

Brightline long-distance riders divided by NHTS Miami MSA to Orlando MSA
vehicle-mode person trips (car, bus, taxi/TNC):

| Brightline year | NHTS 2020 (12,872,483) | NHTS 2021 (38,149,199) | NHTS 2022 (15,773,531) | LB AirSage 2016, station catchments (25,751,115) |
|---|---|---|---|---|
| 2024 (1,628,007) | 12.6% | 4.3% | 10.3% | 6.3% |
| 2025 (1,889,125) | 14.7% | 5.0% | 12.0% | 7.3% |

Headline: 1,889,125 / 15,773,531 = 0.120, so Brightline long distance in
2025 equals about 12% of the 2022 NHTS vehicle-mode person-trip volume.
Across NHTS years the ratio runs from 5% to 15%.

This ratio is not the car diversion rate, and it is not a bound on it in
either direction. Reasons it overstates diversion:
- Some long-distance riders came from air. If the whole fall in air O&D
  since before Brightline came from Brightline, that is 247,700 - 162,441 =
  85,259 a year against 2019, or 278,490 - 162,441 = 116,049 against 2022.
  That is 4.5% to 6.1% of 2025 long-distance riders. A net before-and-after
  decline does not measure gross switching from air: without knowing what
  the air market would have done without Brightline (fares also rose), the
  air-sourced share is not identified by these numbers.
- Some riders are induced. Louis Berger assumed 6%. I found no measured
  figure.
- Some riders start or end outside the two MSAs: Treasure Coast and Space
  Coast residents who drive to West Palm Beach or Orlando airport,
  passengers connecting at MCO, cruise passengers. Brightline estimates 27%
  of all ridership is tied to cruises, theme parks or flights.
- The denominator is 2022 and the numerator is 2025. Market growth over
  three years would lower the ratio somewhat (not quantified).

Reasons it understates diversion: the denominator includes bus and taxi/TNC
passengers and trips between parts of the MSAs far from any station, which
Brightline could not plausibly capture.

Illustrative scenarios only, not bounds: if the car-sourced share of
long-distance riders were 0.5, the car-diverted share of the 2022 NHTS
vehicle volume would be 0.12 x 0.5 = 6%; at 0.88 (6% from air and LB's 6%
induced removed) it would be 0.12 x 0.88 = 10.5%; at 0.94 (no air, 6%
induced) 11.3%. Nothing here pins the car-sourced share down. The 0.5 comes
from Brightline's 51% "changed their habit from mostly driving" survey
answer, which measures self-reported habit among self-selected respondents,
not the share of rides that replaced a car trip. The 6% induced is LB's
assumption, not a measurement. And the denominator moves by a factor of
nearly three across NHTS years.

For comparison, Louis Berger forecast Brightline at 9.9% of the whole
Orlando-SE Florida market (89.6% auto with Brightline running), on a
long-distance volume of 3.5M against the 1.9M that showed up.

### Dallas-Houston on the same basis

NHTS 2022 vehicle person trips DFW MSA to Houston MSA: 9,757,881 (26,734 a
day), against 15,773,531 for Miami-Orlando. Applying the gross Florida
ratio (12.0%) to Texas gives 9,757,881 x 0.1198 = about 1.17M rail riders a
year. The 6% and 10.5% scenarios above give 9,757,881 x 0.06 = 0.59M and
9,757,881 x 0.105 = 1.02M car-diverted riders, before adding any air
diversion. These inherit every weakness of the Florida scenarios. That is arithmetic for orientation, not a forecast. The corridors differ in
station access, tourism share, fares and the time advantage over driving.
In Florida the advantage is small: LB Table 4-15 gives "Orlando – Miami 241
mi 216 221 222" (distance, then off-peak, AM and PM drive minutes), against
Brightline's 210-minute all-stops run.

## Gaps and things I could not verify

- Scheduled travel time in the 2024 and 2025 timetables. The gobrightline.com
  schedule and press pages return a 403 bot wall to scripts. The 3:30
  all-stops and 2:59 non-stop figures are from the April 2023 pre-launch
  release; I found no sign non-stop trains ran in 2024 or 2025.
- Daily round trips after October 6, 2025. The report says 20 trains run
  Miami to Orlando but not whether that counts both directions. The "16
  daily long-distance round trips" sentence also conflicts with the
  December 2025 report's "Total Train Departures Per Day" of 31 for
  December 2024; I could not reconcile them.
- A measured share of Brightline long-distance riders who would otherwise
  have driven. Nothing published that I found gives it; the survey figures
  are about habit, not trips.
- Louis Berger Figure 5-5 (share of long-distance riders by former mode).
  The HTML was saved, but SEC returned 403 for the figure images, so the
  auto vs air split of the forecast riders is unknown. Only the 6% induced
  figure is in text.
- Average revenue per long-distance passenger including ancillary revenue.
  The reports give ancillary revenue only for the system as a whole, so the
  long-distance fares above are ticket revenue only.
- Long-distance riders by station pair (for example Miami-Orlando versus West
  Palm Beach-Orlando). Not published in these reports.
- The OCR'd fares are reconstructed from revenue / riders, not read
  directly. Ridership counts pass the monthly reconciliation.
- Why NHTS Miami-Orlando 2021 is three times 2020 and 2022.
- January to March 2024 monthly figures come only from the prior-year
  columns of the 2025 reports; the 2024 reports for those months were not
  pulled.
- Fares are not deflated.
