# G3 parameter sourcing: safety, car cost, deflators, discounting, emissions, access times

Compiled 2026-12-02. All sources accessed 2026-12-02. Quotes are verbatim from the
fetched page or PDF text (PDF quotes come from `pdftotext -layout`, so table rows
show as whitespace-separated columns). "Derived" marks a number I computed from
quoted inputs; the arithmetic is shown so it can be re-run.

Embedded instructions found: none. I scanned every fetched page and PDF for text
addressed to AI assistants (keywords: AI assistant, language model, ChatGPT,
Claude, LLM, "ignore previous instructions", and HTML comments mentioning AI or
instructions). Nothing matched.

---

## 1. Motor vehicle fatality and crash rates per 100 million VMT

### US national

- **US 2024 fatality rate: 1.19 deaths per 100M VMT. 39,254 deaths, 3,294,031 million VMT.**
  [FHWA, Highway Statistics 2024, Table FI-200 "Motor Vehicle Traffic Fatalities, 1900 - 2024, National Summary", dated April 2026]
  https://www.fhwa.dot.gov/policyinformation/statistics/2024/pdf/fi200.pdf
  Row quote: "2024 4,208,454 3,294,031 297,525,836 239,824,944 39,254 9.33 1.19 13.19 16.37"
  Columns: public road miles, annual VMT (millions), registered vehicles, licensed drivers, fatalities, rate per 1,000 miles of road, **rate per 100 million annual VMT**, rate per 100,000 vehicles, rate per 100,000 drivers.
  Earlier years from the same table: 2019 1.11, 2020 1.34, 2021 1.38, 2022 1.34, 2023 1.26.
  This is the latest final-file national rate I could verify from a primary document.

- **US 2025 early estimate: 1.10 per 100M VMT (NOT VERIFIED VERBATIM).** NHTSA's
  "Early Estimate of Motor Vehicle Traffic Fatalities and Fatality Rate in 2025"
  (DOT HS 813 800, https://crashstats.nhtsa.dot.gov/Api/Public/ViewPublication/813800)
  is reported in search snippets as 36,640 projected deaths at 1.10 per 100M VMT.
  crashstats.nhtsa.dot.gov returned HTTP 504 or timed out on four attempts, and
  nhtsa.gov returned 403, so I could not quote it. Treat it as unverified.

- **US rural Interstate 2024: 0.656 deaths per 100M VMT (derived).**
  Fatalities: [FHWA, Highway Statistics 2024, Table FI-20 "Persons Fatally Injured in Motor Vehicle Crashes - 2024, Functional System", April 2026]
  https://www.fhwa.dot.gov/policyinformation/statistics/2024/pdf/fi20.pdf
  Row quote (first column is Rural Interstate): "U.S. Total 1,783 260 3,811 3,189 3,822 968 2,081 15,914 3,095 1,309 7,990 5,903 2,478 290 1,785 22,850 490 39,254"
  VMT: [FHWA, Highway Statistics 2024, Table VM-2 "Functional System Travel - 2024, Annual Vehicle-Miles (Millions)", dated October 17, 2025]
  https://www.fhwa.dot.gov/policyinformation/statistics/2024/pdf/vm2.pdf
  Row quote (first column is Rural Interstate): "U.S. Total 271,834 40,693 212,238 151,667 170,579 44,944 132,890 1,024,845 582,579 262,578 478,457 406,994 216,079 23,104 299,396 2,269,186 3,294,031"
  Derived: 1,783 / 2,718.34 (hundred million VMT) = **0.656**. Urban Interstate: 3,095 / 5,825.79 = 0.531.

- **Texas rural Interstate 2024: 0.888 deaths per 100M VMT (derived)**, same two FHWA tables.
  FI-20 Texas row: "Texas 180 6 468 297 368 56 116 1,491 437 241 787 594 429 9 160 2,657 12 4,160"
  VM-2 Texas row: "Texas 20,267 1,584 27,030 11,784 14,797 2,065 5,170 82,697 58,820 39,532 43,413 37,834 32,192 944 13,028 225,763 308,461"
  Derived: 180 / 202.67 = **0.888**. Note that FHWA counts 4,160 Texas deaths (FARS) and TxDOT counts 4,150 to 4,159 (CR-3 crash reports). The definitions differ slightly.

### Texas (TxDOT Crash Records Information System)

- **Texas 2025: 1.20 deaths per 100M VMT. 3,769 deaths, 314,006 million VMT.** 2024 revised: 1.35, 4,159 deaths, 308,480 million VMT.
  [TxDOT, "Comparison of Motor Vehicle Traffic Deaths, Vehicle Miles, Death Rates, and Economic Loss 2003 - 2025"; data as of April 7, 2026]
  https://www.txdot.gov/content/dam/docs/division/trf/crash-records/final-compares-2003-2025.pdf
  Quote: "2025 3,769 -9.38% 314,006 1.79% 1.20 $54,200,000,000"
  Quote: "2024 4,159 -3.08% 308,480 2.40% 1.35 $59,900,000,000"
  Quote: "2024 and 2025 information contained in this report represents reportable data collected from Texas Peace Officer's Crash Reports (CR-3) received and processed by the Department as of April 7, 2026."
  Economic loss column: "Economic Loss figures are estimated using the National Safety Council's (NSC) Average Economic Cost on a per death basis ... 2025 figures are based on 2024 cost." (nominal USD)
  Caveat: the 2025 detail tables (2025/01.pdf and following) returned 404 on 2026-12-02. The severity breakdown below is therefore 2024, the latest full year with tables.

- **Texas 2024 crash facts summary.**
  [TxDOT, "Texas Motor Vehicle Traffic Crash Facts Calendar Year 2024", data as of April 09, 2025]
  https://www.txdot.gov/content/dam/docs/division/trf/crash-records/2024/01.pdf
  Quote: "The Fatality Rate on Texas roadways for 2024 was 1.35 deaths per hundred million vehicle miles traveled. This is a 5.25% decrease from 2023."
  Quote: "There were 14,905 serious injury crashes in Texas in 2024 with 18,218 people sustaining a serious injury*."
  Quote: "The annual vehicle miles traveled in Texas during 2024 reached 307.490 billion"
  Quote: "251,977 persons were injured in motor vehicle traffic crashes in 2024."

- **Texas 2024 crashes and injuries by severity, statewide.**
  [TxDOT, "Rural and Urban Crashes and Injuries by Severity 2024", data as of April 9, 2025]
  https://www.txdot.gov/content/dam/docs/division/trf/crash-records/2024/11.pdf
  Quote (columns: fatal crashes, fatalities, suspected serious injury crashes, serious injuries, suspected minor injury crashes, minor injuries, possible injury crashes, possible injuries, non-injury crashes, non-injuries, unknown severity crashes, unknown injuries, total crashes):
  "STATEWIDE 3,762 4,150 14,905 18,218 74,245 103,434 80,545 130,325 362,063 1,101,317 18,626 86,070 554,146"
  "RURAL 1,831 2,080 5,984 7,718 19,951 28,773 16,299 26,827 103,450 288,264 3,917 15,214 151,432"
  Derived per 100M VMT (denominator 307,490 million VMT = 3,074.90 hundred million, from 01.pdf):

  | Severity (KABCO) | Persons | per 100M VMT | Crashes | per 100M VMT |
  |---|---|---|---|---|
  | Fatal (K) | 4,150 | 1.350 | 3,762 | 1.223 |
  | Suspected serious injury (A) | 18,218 | 5.925 | 14,905 | 4.847 |
  | Suspected minor injury (B) | 103,434 | 33.638 | 74,245 | 24.146 |
  | Possible injury (C) | 130,325 | 42.383 | 80,545 | 26.194 |
  | Non-injury (O) | n/a | n/a | 362,063 | 117.748 |
  | All injured (A+B+C) | 251,977 | 81.946 | n/a | n/a |
  | All crashes | n/a | n/a | 554,146 | 180.216 |

  Check: 18,218 + 103,434 + 130,325 = 251,977, which matches the 01.pdf total.

- **Texas 2024 crash rate on rural Interstates: 52.59 crashes per 100M VMT** (all severities). Urban Interstate: 152.18.
  [TxDOT, "Statewide Traffic Crash Rates 2024", data as of April 09, 2025]
  https://www.txdot.gov/content/dam/docs/division/trf/crash-records/2024/02.pdf
  Quote: "Traffic Crashes per 100 million vehicle miles ... Interstate 52.59 152.18" (columns Rural, Urban)
  Quote: "4 or more lanes, divided 57.92 162.90"

---

## 2. Car cost per mile

- **AAA "Your Driving Costs" 2026 edition (latest; released September 2026).** Units are cents or USD per mile in nominal 2026 dollars. The fuel price basis is the 12 months ending May 2026. The averages assume 5 years and 75,000 miles.
  [AAA, "Your Driving Costs 2026" brochure]
  https://newsroom.aaa.com/wp-content/uploads/2026/09/8-YDC-Brochure_2026-1.pdf
  Weighted-average column quotes:
  - "fuel ... 17.32¢"
  - "maintenance ... 11.73¢" (the fact sheet labels this "Maintenance, Repair & Tires" and says it includes "one set of replacement tires")
  - Operating "cost per mile ... 29.04¢" (fuel plus maintenance, repair and tires)
  - Ownership "cost per year ... $8,506" (insurance $2,098, license/registration/taxes $802, depreciation $4,422, finance $1,184)
  - Total cost per mile at 15k mi/yr: "$0.8575". At 10k mi/yr: "$1.0992". At 20k mi/yr: "$0.7399".
  [AAA, "Your Driving Costs 2026" fact sheet]
  https://newsroom.aaa.com/wp-content/uploads/2026/09/AAA_YDC-Fact-Sheet_2026.pdf
  Quote: "The overall average cost to own and operate a new car in 2026 is $12,863, or $1,071.92 per month."
  Quote: "Fuel 17.3¢/mile Based on average prices for a 12-month period ending 5/26. During this time, regular grade gas averaged $4.152/gallon."
  Quote: "Maintenance, Repair & Tires 11.7¢/mile Includes retail parts & labor for routine maintenance specified by the vehicle manufacturer, a comprehensive extended warranty, repairs to wear-and-tear items that require service during 5 years of operation & one set of replacement tires."
  Caveat: these are new-vehicle figures. The fuel figure reflects $4.152/gal gasoline, which is high relative to 2024-2025.
  Prior edition for reference, not quoted from the PDF: the 2025 study reported $11,577 a year, fuel 13.00¢ and maintenance 11.04¢ per mile (https://newsroom.aaa.com/2025/09/aaa-new-vehicle-costs-drop-to-11577/).

- **IRS business standard mileage rate.** Units are cents per mile, nominal for the year shown.
  [IRS, "Standard mileage rates" page, last reviewed or updated 28-Jul-2026]
  https://www.irs.gov/tax-professionals/standard-mileage-rates
  Quote: "2026 (July 1 – Dec. 31) 76 14 23.5 IR-2026-29 2026 (Jan. 1 – June 30) 72.5 14 20.5 IR-2025-128 2025 70 14 21 IR-2024-312" (columns: business, charity, medical/military moving, source)
  [IRS Notice 2026-10, "2026 Standard Mileage Rates"]
  https://www.irs.gov/pub/irs-drop/n-26-10.pdf
  Quote: "The standard mileage rate for transportation or travel expenses for 2026 is 72.5 cents per mile for all miles of business use (business standard mileage rate)."
  Quote: "the portion of the business standard mileage rate treated as depreciation is ... 33 cents per mile for 2025, and 35 cents per mile for 2026."
  Summary: **2025 = 70.0¢/mi; 2026 = 72.5¢/mi (Jan-Jun) and 76.0¢/mi (Jul-Dec)**. The mid-year change followed fuel price increases.

---

## 3. Price indices and 2024-dollar multipliers

### CPI-U, US city average, all items, NSA (1982-84=100), BLS series CUUR0000SA0

[BLS Public Data API v2, series CUUR0000SA0, period M13 (annual average)]
https://api.bls.gov/publicAPI/v2/timeseries/data/ (POST `{"seriesid":["CUUR0000SA0"],"startyear":"2017","endyear":"2025","annualaverage":true}`)

| Year | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|---|---|---|---|
| CPI-U annual avg | 245.120 | 251.107 | 255.657 | 258.811 | 270.970 | 292.655 | 304.702 | 313.689 | 321.943 |

Caveat for 2025: the API's October 2025 entry is "-" with footnote "Data unavailable due to the 2025 lapse in appropriations". The 2025 annual average of 321.943 equals the mean of the 11 published months (I recomputed it). FRED's annual aggregate of CPIAUCNS leaves 2025 blank for the same reason.

### GDP implicit price deflator, BEA NIPA Table 1.1.9 line 1 (2017=100), series A191RD

[BEA, NIPA annual flat file NipaDataA.txt, Last-Modified 25 Nov 2026]
https://apps.bea.gov/national/Release/TXT/NipaDataA.txt
Series register entry: "A191RD,"Gross domestic product","Chained Dollar IPDs","Level",0,T10109:1,NONE"

| Year | 2017 | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|---|---|---|---|
| GDP IPD | 100.000 | 102.291 | 103.979 | 105.377 | 110.159 | 118.026 | 122.451 | 125.587 | 128.893 |

FRED mirror A191RD3A086NBEA gives the same values. FRED's quarterly GDPDEF averaged by year differs in the third decimal (for example 2024 = 125.581). Use the BEA annual series.

### FHWA National Highway Construction Cost Index (NHCCI), not seasonally adjusted (2003 Q1 = 1)

[FHWA via data.transportation.gov, dataset "NHCCI" (r94d-n4f9), rows updated 2026-09-09]
https://data.transportation.gov/api/views/r94d-n4f9/rows.csv?accessType=DOWNLOAD
Dataset description quote: "The National Highway Construction Cost Index (NHCCI) is a price index that can be used both to track price changes associated with highway construction costs, and to convert current dollar expenditures on highway construction to real or constant dollar expenditures."
The FHWA landing page (fhwa.dot.gov/policyinformation/nhcci/) returned an empty body to curl and WebFetch, so I used the official DOT open-data copy.
Annual average = mean of the four quarterly NSA values (derived). Quarterly values come from the CSV column "NHCCI":

| Year | Q1 | Q2 | Q3 | Q4 | Annual mean |
|---|---|---|---|---|---|
| 2017 | 1.617234 | 1.684628 | 1.734304 | 1.661883 | 1.674512 |
| 2018 | 1.674676 | 1.752068 | 1.844641 | 1.873043 | 1.786107 |
| 2019 | 1.849188 | 1.954851 | 1.971935 | 1.922617 | 1.924648 |
| 2020 | 1.968680 | 1.964743 | 1.889677 | 1.860110 | 1.920802 |
| 2021 | 1.911170 | 2.036275 | 2.107519 | 2.182108 | 2.059268 |
| 2022 | 2.284086 | 2.555466 | 2.781983 | 2.783971 | 2.601376 |
| 2023 | 2.842606 | 2.968721 | 3.129812 | 3.115808 | 3.014237 |
| 2024 | 3.191321 | 3.160741 | 3.362867 | 3.232646 | 3.236894 |
| 2025 | 3.162838 | 3.210395 | 3.306513 | 3.221849 | 3.225399 |

Latest quarter in the file: 2026 Q1 = 3.134822.

### Multipliers to 2024 dollars (derived: index_2024 / index_year)

| Index | 2019 -> 2024 | 2020 -> 2024 |
|---|---|---|
| CPI-U (BLS) | 313.689 / 255.657 = **1.2270** | 313.689 / 258.811 = **1.2121** |
| GDP IPD (BEA) | 125.587 / 103.979 = **1.2078** | 125.587 / 105.377 = **1.1918** |
| NHCCI (FHWA, annual mean of NSA quarters) | 3.236894 / 1.924648 = **1.6818** | 3.236894 / 1.920802 = **1.6852** |

Note: highway construction costs rose much faster than general prices over 2020-2023. For a 2019 capital-cost estimate, the NHCCI conversion gives a 2024 figure about 37% higher than the CPI conversion (1.6818 / 1.2270 = 1.371).

---

## 4. Inflation expectations and long real yields (FRED, daily, percent, not seasonally adjusted)

[Federal Reserve Bank of St. Louis, FRED; series T10YIE, DGS30, DFII30; downloaded via fredgraph.csv]
https://fred.stlouisfed.org/graph/fredgraph.csv?id=T10YIE
https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS30
https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFII30
CSV rows as returned (the latest observation available on 2026-12-02 is 2026-11-30; 2026-11-26 is blank because of the Thanksgiving market holiday):

```
T10YIE: 2026-11-24,2.12  2026-11-25,2.12  2026-11-27,2.15  2026-11-30,2.15
DGS30:  2026-11-24,5.30  2026-11-25,5.24  2026-11-27,5.33  2026-11-30,5.31
DFII30: 2026-11-24,3.19  2026-11-25,3.13  2026-11-27,3.19  2026-11-30,3.18
```

- **10-year breakeven inflation (T10YIE), 2026-11-30: 2.15%**
- **30-year nominal Treasury constant maturity (DGS30), 2026-11-30: 5.31%**
- **30-year TIPS real yield (DFII30), 2026-11-30: 3.18%**
- Implied 30-year breakeven (derived): 5.31 - 3.18 = **2.13%**. This is close to the 10-year breakeven.
- DGS30 and DFII30 are Board of Governors H.15 data, republished by FRED.

---

## 5. Emissions factors

- **ERCOT grid (eGRID subregion ERCT), 2023 data: 733.862 lb CO2/MWh total output emission rate** (= 332.9 kg/MWh, derived using 0.45359237 kg/lb). CO2e: 736.629 lb/MWh.
  [US EPA, eGRID "Summary Data", eGRID with 2023 data, Revision 2 released June 12, 2025; page last updated May 20, 2026]
  https://www.epa.gov/egrid/summary-data
  Quote: "eGRID with 2023 Data Released: January 15, 2025 Revision 1 Released: January 17, 2025 Revision 2 Released: June 12, 2025 ... eGRID Subregion Total Output Emission Rates (lb/MWh) eGRID Subregion CO 2 CH 4 N 2 O CO 2e ..."
  Quote (ERCT row): "ERCT 733.862 0.043 0.006 736.629"
  eGRID2023 is the latest edition EPA listed on 2026-12-02. A total-output rate is generation-weighted, not marginal. Workbook: https://www.epa.gov/system/files/documents/2025-06/summary_tables_rev2.xlsx

- **Texas (whole state, not ERCOT only), 2024: 823 lb CO2/MWh**, ranked 22nd among states.
  [EIA, State Electricity Profiles, Texas, Data for 2024, released November 10, 2025]
  https://www.eia.gov/electricity/state/texas/
  Quote: "Carbon Dioxide (lbs/MWh) 823 22"
  This covers all Texas generation, including the non-ERCOT parts of the state, and uses a different method from eGRID. Use it as a cross-check, not a substitute.

- **Gasoline and jet fuel CO2 per gallon.**
  [EIA, "Carbon Dioxide Emissions Coefficients", released September 18, 2024; coefficients based on 2022 data]
  https://www.eia.gov/environment/emissions/co2_vol_mass.php
  Quote: "Finished Motor Gasoline 18.73 gallon 8.49 gallon 155.77 70.66"
  Quote: "Motor Gasoline a 20.86 gallon 9.46 gallon 167.79 76.11"
  Quote: "Jet Fuel 21.50 gallon 9.75 gallon 159.25 72.23"
  Columns: lb CO2 per unit, kg CO2 per unit, lb CO2/MMBtu, kg CO2/MMBtu.
  Footnote quote: "a Excludes fuel ethanol blended into motor gasoline. The fuel ethanol component of finished motor gasoline is treated as nonemissive."
  Use **18.73 lb (8.49 kg) CO2 per gallon of retail (E10) gasoline** and **21.50 lb (9.75 kg) CO2 per gallon of jet fuel**. My reading, not stated by EIA: the 20.86 lb row is the petroleum-only component.

---

## 6. Door-to-door components for a short-haul flight

### Recommended arrival before departure (domestic)

- **DFW: at least 2 hours.**
  [DFW Airport, "Travel Tips for Airport Passengers", undated page that says "your travels in 2026"]
  https://www.dfwairport.com/dfwnewsroom/traveltips/
  Quote: "Be sure to arrive at least 2 hours early for a domestic or international flight."
- **IAH: 2 hours** (plus 30 min on weekend mornings 6-9am in summer).
  [Houston Airports, "Your Best Summer Trip: IAH Travel Guide", undated]
  https://www.fly2houston.com/iah/related-content/summer-trip-travel-guide/
  Quote: "Recommended arrival times: Domestic flights: 2 hours before departure International flights: 3 hours before departure Weekend mornings (6-9am): Add 30 minutes to the above"
  [Houston Airports, "How to Navigate IAH Airport: A First-Time Traveler's Guide", undated]
  https://www.fly2houston.com/iah/related-content/a-first-time-travelers-guide-to-houstons-bush-airport/
  Quote: "As a general rule, you should plan to arrive at least 2 hours before departure for domestic flights and 3 hours or more for international flights."
- **HOU: 2 hours.**
  [Houston Airports, "Navigating William P. Hobby Airport (HOU): Tips for First-Time Travelers", undated]
  https://www.fly2houston.com/hou/related-content/hou-tips-for-first-time-travelers/
  Quote: "Arrive 2 hours early for domestic flights and 3 hours early for international travel."
- **DAL: not verified.** dallas-lovefield.com returned HTTP 403 to curl and WebFetch. Search snippets of its FAQ say "at least 90 minutes" in normal periods and two hours in busy seasons. See "Could not verify".
- **TSA:** I found no official TSA arrival-time rule. TSA defers to airlines and airports.

### Scheduled block times (BTS On-Time Reporting, August 2026)

[BTS TranStats, "Reporting Carrier On-Time Performance (1987-present)", file On_Time_Reporting_Carrier_On_Time_Performance_1987_present_2026_8.zip, Last-Modified 26 Oct 2026]
https://transtats.bts.gov/PREZIP/On_Time_Reporting_Carrier_On_Time_Performance_1987_present_2026_8.zip
Field definitions from the bundled readme: "CRSElapsedTime CRS Elapsed Time of Flight, in Minutes"; "ActualElapsedTime Elapsed Time of Flight, in Minutes"; "Distance Distance between airports (miles)".
Derived from all reporting-carrier flights in August 2026 (gate-to-gate minutes):

| Pair | Flights | Scheduled mean | Scheduled median | Actual mean | Actual median | Distance (mi) | Carriers |
|---|---|---|---|---|---|---|---|
| DAL -> HOU | 335 | 68.4 | 70 | 63.0 | 60 | 239 | WN |
| HOU -> DAL | 337 | 67.6 | 65 | 59.0 | 57 | 239 | WN |
| DFW -> IAH | 459 | 75.9 | 74 | 69.2 | 67 | 224 | AA, UA, MQ, OH, OO |
| IAH -> DFW | 461 | 86.0 | 86 | 75.7 | 74 | 224 | AA, UA, MQ, OH, OO |

By carrier: AA DFW->IAH 72.0 / IAH->DFW 84.0; UA DFW->IAH 80.0 / IAH->DFW 87.6. Also DFW<->HOU (MQ/OH/OO) is about 76-87 min scheduled over 247 mi.
This is one month only. Seasonal schedule padding may differ in other months.

### Downtown to airport

- **IAH: about 22 miles from downtown Houston (the same page also says 20 miles). HOU: about 7 miles.** These are distances, not drive times.
  [Visit Houston (Houston First, the city's convention and visitors bureau), "Airport Info", undated; the page still lists US Airways]
  https://www.visithoustontexas.com/travel-planning/getting-to-and-around-houston/airport-info/
  Quote: "In order to bridge the 20 miles between the airport and Downtown Houston, visitors have multiple transport options."
  Quote: "Airport Facts 22 miles from Downtown Houston"
  Quote: "Hobby Airport is located about 7 miles south of Downtown"
  Quote (taxi): "Approximate fares from IAH are $57 to downtown area" and "Approximate fares from HOU are: $29 to downtown area"
- **Dallas: no published drive times found.** The regulated taxi flat rates in item 8 give the cost side.

---

## 7. Dallas to Houston by road and Texas Central

- **Texas Central route length: about 240 miles.**
  [Federal Register, FRA final rule "Texas Central Railroad High-Speed Rail Safety Standards", 49 CFR Part 299, published November 3, 2020, effective December 3, 2020]
  https://www.federalregister.gov/documents/full_text/xml/2020/11/03/2020-20388.xml
  Quote: "The Final EIS considered impacts from TCRR's proposed project, the approximately 240-mile, for-profit, HSR system connecting Dallas and Houston based on JRC's Tokaido Shinkansen system technology"
  Quote: "The TCRR HSR system is planned to operate from Houston to Dallas, on dedicated track, with no grade crossings, at speeds not to exceed 330 km/h (205 mph)."
- **Texas Central trip time (90 minutes): not found in a primary document I could open.** The FRA rule text does not state a trip time. The FRA EIS pages on railroads.dot.gov returned HTTP 403.
- **I-45 corridor length: about 250 miles** (2010 TxDOT research overview, center to center, used for rail planning).
  [TxDOT, "Overview of Project 0-5930" (PDF created May 2010)]
  https://ftp.txdot.gov/pub/txdot-info/rail/high_speed/dal_hou/research_overview.pdf
  Quote: "The corridor selected for study generally followed the route of I-45 which directly connects the two major urban areas." and "The corridor is approximately 250 miles in length"
  The same document's Table 1 gives rail run times by average speed, not road times: "Houston ... 250 4:10 3:07 2:16 1:40 1:15" (cumulative miles, then hours:minutes at 60/80/110/150/200 mph).
- **BTS airport-pair distances for comparison:** DAL-HOU 239 mi, DFW-IAH 224 mi (table in item 6).
- **Road drive time: no official source verified.** See "Could not verify".

---

## 8. Cost of not having a car at the destination

Regulated taxi tariffs are the most credible public source I found. Rideshare prices are not regulated or published by any official body.

- **Houston taxi meter: $2.91 drop (first 1/11 mile) plus $2.31 per additional mile, daytime. Downtown flat fare $6.00.**
  [City of Houston, Administration & Regulatory Affairs, "Vehicle for Hire: Taxicabs", undated, © 2026]
  https://www.houstontx.gov/ara/vfh/taxicabs
  Quote: "City of Houston Taxicab Meter Rate Daytime Mileage Rate $2.91 first 1/11 mile (Drop Rate) $2.31/additional mile ($0.21/additional 1/11 miles) Nighttime Mileage Rate $3.91 first 1/11 mile (Drop Rate) $2.31 / additional mile"
  Quote: "Six in the City: A flat rate of $6.00 shall be imposed for trips entirely within the central business district."
  Derived 10-mile daytime metered fare: 2.91 + (10 - 1/11) x 2.31 = **$25.80** (nominal 2026 USD, before waiting time and tip).
  IAH zone flat rates run from $36.04 to $110.71 (zone 1 = $47.68). HOU zone rates run from $27.56 to $65.16+.
- **Dallas taxi maximum fares: $2.25 drop plus $0.20 per 1/9 mile ($1.80/mile). DFW to or from downtown is a $40.00 flat rate; Love Field to or from downtown is $18.00.**
  [City of Dallas, Dallas City Code Chapter 47A "Transportation for Hire", undated HTML]
  https://dallascityhall.com/departments/codecompliance/DCH%20documents/CHAPTER%2047A%20TRANSPORTATION%20FOR%20HIRE.html
  Quote: "General fares . Initial meter drop $2.25 Each 1/9 mile $0.20 Traffic delay time/waiting time, per 1- 1/2 minutes $0.45"
  Quote (Love Field): "Flat rate for each trip either originating at the airport and terminating at a location within the Dallas Central Business District area or originating at a location within the Dallas Central Business District area and terminating at the airport $18.00"
  Quote (DFW): "... Dallas Central Business District area and terminating at the airport $40.00"
  Derived 10-mile maximum metered fare: 2.25 + 90 x 0.20 = **$20.25** (ceiling, before delay time and tip). These are maximums, and the dollar year is unknown.
- **Rental car daily rate: no credible official source found.** See below.

---

## Could not verify

1. **NHTSA 2025 early estimate (1.10 per 100M VMT, 36,640 deaths; DOT HS 813 800).** crashstats.nhtsa.dot.gov timed out or returned 504 on every attempt, and nhtsa.gov returned 403. The value is in search snippets only. The verified US figure is 2024 = 1.19 (FHWA FI-200).
2. **Texas 2025 severity breakdown.** TxDOT's 2025 detail tables returned 404. Only the 2025 headline rate (1.20) is verified.
3. **Dallas Love Field arrival recommendation.** The site returned 403. Snippets say 90 minutes (2 hours in busy periods).
4. **Downtown-to-airport drive times** (Dallas to DFW and DAL, Houston to IAH and HOU). No official source found. I found only distances (Houston) and regulated taxi flat fares (both cities).
5. **Dallas-Houston I-45 drive time in hours.** No official TxDOT or FRA figure could be opened. A TxDOT Texas Triangle corridor PDF (texas-triangle-dallas-fort-worth-houston-intercity-passenger-rail-corridor.pdf) is quoted in search snippets as "approximately 3.5 hours by automobile" based on Google Maps, but its URL now returns 404. Commercial sites (MapQuest, Rome2Rio) give about 3h40m-3h47m for about 239 mi. None of these are primary sources.
6. **Texas Central planned trip time (under 90 minutes).** The FRA EIS and alternatives analysis on railroads.dot.gov returned 403, and the FRA final rule does not state a trip time. Only press coverage was reachable.
7. **Average rental car daily cost (Texas or US) and average 10-mile rideshare fare.** I found no official or statistical-agency source. Regulated taxi tariffs (item 8) are the closest credible proxy.
8. **FHWA NHCCI landing page** returned an empty body. Values come from the official data.transportation.gov dataset, which is FHWA's own publication on DOT's open-data portal.
