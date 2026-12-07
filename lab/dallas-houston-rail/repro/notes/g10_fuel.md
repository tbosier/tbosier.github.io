# G10 fuel inputs: the loss side of the energy-industry ledger and the fuel-tax side

Compiled 2026-12-03 (sources accessed that day). This was cut short on the
coordinator's request, so several inputs are marked "not found". Each row
below is also in `data/processed/g10_fuel_inputs.csv`.

Status words: observed (read from the source), derived (my arithmetic on
observed values, method stated), judgment (my choice between anchors).

Method for the EIA price rows: I downloaded the monthly and annual
spreadsheets for six EIA series (hist_xls endpoints of the URLs in the
references), kept them in a scratch folder (not in `data/raw/`), and took
monthly values for January 2023 to November 2026. Point, low and high are the
median, 10th and 90th percentile of the 36 months 2023-2025. 2026 is reported
separately because it is a price shock: Brent averaged $103-124 a barrel in
March-May and September-October 2026, and EIA attributes the rise to "attacks
on oil tankers in the Persian Gulf" [5]. A model running from 2030 onward
should not center on 2026.

Security check: I read every fetched page and searched the saved text for
text aimed at AI systems ("ignore previous instructions", "AI assistant",
"language model", "system prompt", model names). I found none. Two things
were not AI-directed but matter: the ICAO Carbon Emissions Calculator page
said it "is temporarily unavailable due to system maintenance", so it was not
used; the EEA/EUROCONTROL aviation spreadsheet carries a legal notice that
its fuel data "should not under any circumstances be used for comparative
analysis of fuel efficiency" and forbids use without EUROCONTROL's consent,
so I did not use it.

## 1. Gasoline price components (Gulf Coast and Texas)

| Name | Point | Low | High | Unit | Status | Source |
|---|---|---|---|---|---|---|
| Crude cost per gallon (WTI/42) | 1.74 | 1.50 | 1.94 | $/gal | derived | [1] |
| Crude share of Texas retail | 0.61 | 0.56 | 0.66 | share | derived | [1][3] |
| Gulf Coast gasoline gross refining margin (spot minus WTI/42) | 0.48 | 0.28 | 0.75 | $/gal | derived | [2][1] |
| US refining component (EIA pump components) | 0.49 | 0.27 | 0.81 | $/gal | derived | [4] |
| Texas distribution and marketing margin | 0.24 | 0.12 | 0.34 | $/gal | derived | [3][2] |
| US distribution and marketing component | 0.53 | 0.39 | 0.64 | $/gal | derived | [4] |
| Texas retail regular gasoline | 2.75 | 2.58 | 3.21 | $/gal | observed | [3] |

Quotes and detail:

- [2] series "U.S. Gulf Coast Conventional Gasoline Regular Spot Price FOB
  (Dollars per Gallon)": annual 2023 2.485, 2024 2.239, 2025 2.017. Gross
  crack against WTI, annual means: 0.634 (2023), 0.414 (2024), 0.460 (2025),
  0.918 (January-November 2026). Against Brent the 2023-2025 median is 0.39
  (0.18-0.65). This is a gross margin, before refinery operating costs, so
  as a measure of what refiners lose it is an upper bound.
- [3] "Texas Regular All Formulations Retail Gasoline Prices (Dollars per
  Gallon)": annual 2023 3.057, 2024 2.862, 2025 2.66; January-November 2026
  mean 3.37.
- Texas distribution and marketing margin = Texas retail minus Gulf Coast
  spot minus $0.384 of taxes (rows in section 3). Annual means 0.189 (2023),
  0.244 (2024), 0.260 (2025), and -0.006 in 2026, when retail lagged the
  rising spot price. Caveat: the spot series is conventional blendstock and
  Texas retail is mostly E10, so ethanol blending economics sit inside this
  margin.
- [4] EIA's pump components table: "WHAT WE PAY FOR IN A GALLON OF REGULAR
  GASOLINE" with retail price and percentage shares, for example
  "Sep-26 4.355 24.7 11.3 12.0 52.0" (retail, refining %, distribution and
  marketing %, taxes %, crude %). It is a US average. US crude share ranged
  47.3%-58.0% in 2023-2025. The US distribution and marketing component is
  about twice the Texas figure, as expected for a state next to its
  refineries.

## 2. Jet fuel

| Name | Point | Low | High | Unit | Status | Source |
|---|---|---|---|---|---|---|
| Gulf Coast kerosene-type jet spot | 2.31 | 2.00 | 2.84 | $/gal | observed | [6] |
| Jet gross refining margin (spot minus WTI/42) | 0.57 | 0.41 | 0.95 | $/gal | derived | [6][1] |
| Jet fuel per segment passenger, Dallas-Houston | 7.5 | 6.0 | 9.5 | gal | judgment | [7][8][9] |
| Ramp-to-ramp time per departure, 2025 | 74.4 | 64.1 | 82.4 | minutes | derived | [8] |

- [6] "U.S. Gulf Coast Kerosene-Type Jet Fuel Spot Price FOB (Dollars per
  Gallon)": annual 2023 2.699, 2024 2.338, 2025 2.114; January-November 2026
  mean 3.52, peak 4.483 in October 2026. Jet crack against WTI, annual means
  0.852, 0.515, 0.559 and 1.448 (2026).
- Fuel per passenger, method. FAA's Economic Values report, Table 3-8 [7],
  gives fleet fuel burn per block hour from the BTS T2 data (year ended June
  2023): "Narrowbody 165k lbs or more MTOW 10,636,844 822", "Narrowbody less
  than 165k lbs MTOW 3,351,331 728", "Regional jet 61-99 seats 2,617,321
  476" (block hours, gallons per hour). I downloaded 2025 T-100 Domestic
  Segment rows for Texas with ramp-to-ramp minutes [8] and matched each
  carrier and aircraft type on the DFW/DAL to IAH/HOU segments to a
  category (737-700 and A319 at 728; 737-800, MAX, A320, A321 and 737-900 at
  822; E175, CRJ-700 and CRJ-900 at 476). The aircraft-type codes were matched
  from memory, not checked against the BTS lookup table. Result: 9.0 gallons
  per passenger, weighted by passengers (Southwest 7.9, other carriers 9.7).
  Mean block time is 74.4 minutes per departure (Southwest 64-66 minutes,
  others 76-86), with about 28 minutes on the ground. Taxi burns well below
  the fleet-average hourly rate, so 9.0 is high. The ICCT figure already in
  `params.py` (36 passenger-miles per gallon under 500 miles [9]) gives 6.2
  gallons at the 224-mile DFW-IAH distance and 6.7 at 240. I set the point at
  7.5 and the range at 6.0-9.5. This is a judgment. The ICAO calculator was
  down for maintenance and BTS Form 41 fuel by route does not exist (Form 41
  fuel is by carrier and aircraft type, not by route).
- These are segment passengers, which include people connecting through
  DFW or IAH. In 2025 T-100 counted about 2.36M segment passengers against
  0.66M local O&D passengers.

## 3. Fuel taxes

| Name | Point | Low | High | Unit | Status | Source |
|---|---|---|---|---|---|---|
| Texas motor fuel tax, gasoline | 0.20 | 0.20 | 0.20 | $/gal | observed | [10] |
| Texas motor fuel tax, diesel | 0.20 | 0.20 | 0.20 | $/gal | observed | [11] |
| Texas motor fuel tax, jet fuel put into aircraft | 0 | 0 | 0 | $/gal | observed | [12] |
| Federal excise, gasoline (incl. 0.1 c LUST) | 0.184 | 0.184 | 0.184 | $/gal | observed | [13] |
| Federal excise, kerosene in commercial aviation | 0.044 | 0.044 | 0.044 | $/gal | observed | [13] |

- [10] "Twenty cents ($.20) per gallon on gasoline removed from a terminal,
  imported, blended, sold to an unauthorized person or other taxable use not
  otherwise exempted by law ( TTC 162.102 )."
- [11] Same wording for diesel, citing TTC 162.202.
- [12] The tax-free list includes "Diesel delivered by a permitted supplier
  to a permitted aviation fuel dealer, or delivered directly into aircraft or
  aircraft servicing equipment." Whether Texas sales tax applies to airline
  jet fuel was not verified.
- [13] Form 720 (Rev. June 2026): "62 (a) Gasoline, tax on removal at
  terminal rack ... .184"; "77 Kerosene for use in commercial aviation (other
  than foreign trade) .044". Non-commercial aviation kerosene is .219 (line
  69). Airline ticket taxes are not fuel taxes and are not included.

## 4. Diesel in construction

Not found. I did not reach the Census Economic Census of Construction,
Chester and Horvath (2010) or the Texas Central FEIS energy chapter before
the stop. Treat this row as unsized.

## 5. Gas and power

| Name | Point | Low | High | Unit | Status | Source |
|---|---|---|---|---|---|---|
| Henry Hub price | 2.9 | 2.2 | 3.5 | $/MMBtu | observed | [5][14] |
| US gas share of generation | 0.40 | 0.39 | 0.42 | share | observed | [5] |

- [5] STEO, November 10, 2026: "We forecast Henry Hub will average
  $2.88/MMBtu in 2027, down from $3.37/MMBtu this year." The table reads
  "Natural gas price at Henry Hub (dollars per million Btu) 2.19 3.53 3.37
  2.88" (2024-2027) and "Natural gas share of electricity generation
  (percentage) 42 40 40 39". This share is for the US, not ERCOT.
- [14] Henry Hub spot, annual 2024 2.19 and 2025 3.52. Monthly, January 2024
  to November 2026, the range is 1.49 to 7.72 (January 2026).
- ERCOT gas share: already in `g9_energy_inputs.csv` (EIA, 44% average for
  2021-2025). The share of hours with gas on the margin and the combined-cycle
  and fleet heat rates were not found. The Potomac Economics State of the
  Market report already cited in `cost_benchmarks.csv` is the likely source,
  but I did not open it for this.

## 6. Car occupancy

Not refined. The `params.py` range of 1.6-2.1 stands, unverified here.

## 7. Does lost Texas fuel demand move crude prices?

No sourced elasticity was fetched, so this is an unsourced argument, labeled
as such. The sponsor-ridership gasoline loss is 0.16-0.21% of Texas gasoline
(g9). Texas gasoline is a small fraction of world oil demand, and Gulf Coast
refineries export much of their output, so a loss this small should be
absorbed through slightly higher exports, not a measurable change in the
crude price. On that reading crude producers' loss is close to zero, and the
industry's loss is the refining margin plus the distribution margin on the
lost gallons. A reviewer will want a cited demand elasticity (EIA or IEA)
before this goes in the paper.

## 8. Scale

Texas motor gasoline 2024: 14.75 billion gallons (EIA SEDS F15, already in
`g9_energy_inputs.csv`). Texas jet fuel consumption: not found (the SEDS jet
fuel table was not fetched).

## 2026 context from STEO [5]

Brent table "81 69 97 86" (2024-2027); US retail gasoline "3.31 3.10 3.89
3.73". EIA: "These market conditions will support wider petroleum product
crack spreads next year." If the ledger uses 2023-2025 margins, it
understates what refiners would lose in a year like 2026.

## References

1. U.S. Energy Information Administration. Cushing, OK WTI Spot Price FOB (RWTC), monthly and annual. Series updated November 2026. https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=RWTC&f=M (accessed 2026-12-03). Brent: https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=RBRTE&f=M
2. U.S. Energy Information Administration. U.S. Gulf Coast Conventional Gasoline Regular Spot Price FOB (EER_EPMRU_PF4_RGC_DPG). Series updated November 2026. https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EER_EPMRU_PF4_RGC_DPG&f=M (accessed 2026-12-03).
3. U.S. Energy Information Administration. Texas Regular All Formulations Retail Gasoline Prices (EMM_EPMR_PTE_STX_DPG). Series updated November 2026. https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_STX_DPG&f=M (accessed 2026-12-03).
4. U.S. Energy Information Administration. Gasoline Pump Components History. Release of December 1, 2026. https://www.eia.gov/petroleum/gasdiesel/gaspump_hist.php (accessed 2026-12-03).
5. U.S. Energy Information Administration. Short-Term Energy Outlook, November 10, 2026 (overview and natural gas sections). https://www.eia.gov/outlooks/steo/ and https://www.eia.gov/outlooks/steo/report/natgas.php (accessed 2026-12-03).
6. U.S. Energy Information Administration. U.S. Gulf Coast Kerosene-Type Jet Fuel Spot Price FOB (EER_EPJK_PF4_RGC_DPG). Series updated November 2026. https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EER_EPJK_PF4_RGC_DPG&f=M (accessed 2026-12-03).
7. Federal Aviation Administration. Economic Values for FAA Investment and Regulatory Decisions, Section 3: Aircraft Capacity and Utilization Factors (PDF created 2024-10-28). https://www.faa.gov/regulations_policies/policy_guidance/benefit_cost/econ-value-section-3-capacity.pdf (accessed 2026-12-03).
8. Bureau of Transportation Statistics. T-100 Domestic Segment (U.S. Carriers), Texas, 2025, including RAMP_TO_RAMP and AIR_TIME. https://www.transtats.bts.gov/DL_SelectFields.aspx?gnoyr_VQ=FIM (accessed 2026-12-03).
9. Graver, B. and Rutherford, D., ICCT. Low-cost carriers and U.S. aviation emissions growth, 2005 to 2019. March 2021. https://theicct.org/sites/default/files/publications/LCC-emissions_growth-mar2021.pdf (from `cost_benchmarks.csv`, not re-fetched).
10. Texas Comptroller of Public Accounts. Gasoline Tax. Undated. https://comptroller.texas.gov/taxes/fuels/gasoline.php (accessed 2026-12-03).
11. Texas Comptroller of Public Accounts. Diesel Fuel Tax. Undated. https://comptroller.texas.gov/taxes/fuels/diesel.php (accessed 2026-12-03).
12. Texas Comptroller of Public Accounts. Motor Fuel Tax audit manual, chapter 3. Undated. https://comptroller.texas.gov/taxes/audit/manuals/motor-fuel/ch3.php (accessed 2026-12-03).
13. Internal Revenue Service. Form 720, Quarterly Federal Excise Tax Return (Rev. June 2026). https://www.irs.gov/pub/irs-pdf/f720.pdf (accessed 2026-12-03).
14. U.S. Energy Information Administration. Henry Hub Natural Gas Spot Price (RNGWHHD), monthly and annual. Series updated November 2026. https://www.eia.gov/dnav/ng/hist/rngwhhdm.htm (accessed 2026-12-03).
