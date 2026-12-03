# G9: Two funding ideas and the cost of driving Houston to Dallas

Compiled 2026-12-03. Machine-readable table: `data/processed/g9_funding_inputs.csv` (243 rows: 149 OBSERVED, 88 DERIVED, 6 ASSUMPTION). Raw downloads, each with a `.provenance.json` sidecar (URL, UTC time, SHA-256, bytes): `data/raw/g9_funding/`.

## Conventions

- OBSERVED means copied from a source. DERIVED means my arithmetic on observed figures; the `source_detail` column gives the formula in terms of other keys. ASSUMPTION means a choice I made that no source settles.
- All revenue figures for the proposed 2 percent taxes are static: no change in what people buy, no evasion, no collection cost. They are upper bounds on first-year yield, not forecasts.
- Fiscal years are Texas state fiscal years (September to August) unless marked otherwise.
- Verification. Every OBSERVED number in the CSV is in a file under `data/raw/g9_funding/`. I extracted text from each file (pdftotext, or tag stripping for HTML) and searched for the number. The exceptions are listed in "Checks and gaps" at the end.
- The CSV was produced by a builder script that parses the structured files (EIA weekly series, Census, ACS, BEA, Comptroller allocation JSON, fueleconomy.gov XML, OSRM JSON) and types in the rest. That script is at `/tmp/claude-1000/-home-taylo-projects-testRandomShiz/52f0c97b-3e38-46d6-b4a6-7ffc0e72fd19/scratchpad/g9/build_g9_csv.py`, outside the project, because I was asked to write only the two outputs. Move it under `scripts/` if you want the table to be rebuildable.

## 1. A 2 percent tax on gasoline and groceries

### 1.1 Current law

| Fact | Citation |
|---|---|
| State sales tax is 6.25 percent | Tax Code 151.051(b) |
| Local sales taxes combined may not exceed 2 percent at any location; same cap for transit authorities | Tax Code 321.101(f); Transportation Code 451.405(a) |
| Maximum combined rate 8.25 percent | Comptroller sales tax page |
| Food for home consumption is exempt; soft drinks, candy, ice, supplements and prepared food are not | Tax Code 151.314(a), (c), (c-2) |
| Motor fuels taxed under Chapter 162 are exempt from sales tax | Tax Code 151.308(a)(2) |
| Gasoline tax is 20 cents per gallon (unchanged since 1991 per the Comptroller) | Tax Code 162.102 |
| Net gasoline tax: one-fourth to the Available School Fund, one-half to the State Highway Fund, the last fourth to the State Highway Fund after $7.3 million a year to the County and Road District Highway Fund | Tax Code 162.503(a) |
| Franchise (margins) tax 0.75 percent, 0.375 percent for retail and wholesale, 0.331 percent E-Z; no tax due at or under $2.47 million revenue in statute, indexed to $2.65 million for 2026-27 | Tax Code 171.002; Comptroller Field Guide, Dec 2025 |

Barriers to using these taxes for rail:

- **Motor fuel revenue is dedicated to roads and schools.** Texas Constitution Art. 8 Sec. 7-a says net revenue from "all taxes, except gross production and ad valorem taxes, on motor fuels and lubricants used to propel motor vehicles over public roadways, shall be used for the sole purpose of acquiring rights-of-way, constructing, maintaining, and policing such public roadways", with one-fourth of motor fuel tax to the Available School Fund. The Comptroller reads this as covering a sales tax on fuel too: "If motor fuels were taxed under the sales tax, the resulting revenue would be dedicated (for transportation and education spending) according to the Texas Constitution" (Tax Exemptions & Tax Incidence, Jan 2025, notes to Sec. 151.308). So a 2 percent tax on gasoline could not fund rail without a constitutional amendment. Whether Sec. 7-a also binds a local tax on fuel is a legal question I did not find answered; the text does not distinguish state from local taxes.
- **Highway-fund dedications from Propositions 1 (2014) and 7 (2015) exclude rail.** The constitution's own history notes date these: Sec. 49-g(c) "amended ... Nov. 4, 2014" and Sec. 7-c "Added Nov. 3, 2015"; the proposition numbers are the common names, not taken from those texts. Art. 3 Sec. 49-g(c) (oil and gas tax transfers): "may be used only for constructing, maintaining, and acquiring rights-of-way for public roadways other than toll roads." Art. 8 Sec. 7-c(c) (sales and motor vehicle sales tax deposits): may be appropriated only to "construct, maintain, or acquire rights-of-way for public roadways other than toll roads" or to repay certain highway bonds. Art. 8 Sec. 7 bars diverting special funds.
- **One opening in the constitution.** Art. 3 Sec. 49-k(c), Texas Mobility Fund: "Money in the fund may also be used to provide participation by the state in the payment of a portion of the costs of constructing and providing publicly owned toll roads and other public transportation projects". Whether that reaches intercity rail is a legal question I did not resolve.
- **A possible barrier for groceries.** Art. 8 Sec. 19: "Farm products, livestock, and poultry in the hands of the producer, and family supplies for home and farm use, are exempt from all taxation until otherwise directed by a two-thirds vote of all the members elect to both houses of the Legislature." I did not find a court or Attorney General reading of whether "family supplies" covers groceries under a sales tax. If it does, a grocery tax needs a two-thirds vote in each house, not a simple majority. Flag for counsel.
- **Federal SNAP rule.** 7 CFR 272.1(b)(1): "A State shall not participate in SNAP if State or local sales taxes or other taxes or fees, including but not limited to excise taxes, are collected within the State on purchases made with SNAP coupons." Purchases paid with SNAP benefits must stay exempt, which shrinks the base. I did not find the Texas SNAP benefit total, so the size of that carve-out is not in the CSV.
- **Local option.** Local sales taxes apply to "taxable items" (Tax Code 321.103(a)), so food and fuel are outside the local base too. A corridor-only tax would need new state law, and any new local sales tax would run into the 2 percent local cap where it is already reached. I did not tabulate which corridor locations sit at 8.25 percent.
- **Not verified:** a news item (oilandgas360, Nov 2026) reports a proposed budget rider barring TxDOT from spending state funds on high-speed rail. I did not find the enacted rider text, so it is not in the CSV.

Sources, 1.1

| Item | URL | Table or section | Year | Read |
|---|---|---|---|---|
| Tax Code ch. 151, 162, 171, 321 | statutes.capitol.texas.gov/Docs/TX/htm/TX.151.htm (and .162, .171, .321); text served from tcss.legis.texas.gov/resources/TX/htm/ | sections cited above | current law | 2026-12-03 |
| Transportation Code ch. 451 | statutes.capitol.texas.gov/Docs/TN/htm/TN.451.htm | 451.404, 451.405 | current law | 2026-12-03 |
| Texas Constitution Art. 3, Art. 8 | statutes.capitol.texas.gov/Docs/CN/htm/CN.3.htm, CN.8.htm | 3:49-g, 49-k; 8:7, 7-a, 7-c, 19 | current | 2026-12-03 |
| Comptroller sales tax page | https://comptroller.texas.gov/taxes/sales/ | rates paragraph | current | 2026-12-03 |
| Comptroller, Tax Exemptions & Tax Incidence | https://comptroller.texas.gov/transparency/reports/tax-exemptions-and-incidence/2025/96-463.pdf | notes to 151.308 | Jan 2025 | 2026-12-03 |
| Comptroller, A Field Guide to the Taxes of Texas | https://content.govdelivery.com/attachments/TXCOMPT/2025/12/18/file_attachments/3499192/96-1774.pdf | Motor Fuel Taxes; Franchise Tax | FY2025, Dec 2025 | 2026-12-03 |
| eCFR 7 CFR 272.1 | https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-7?part=272&section=272.1 | (b)(1) | current | 2026-12-03 |

### 1.2 Taxable base and static yield

**Gasoline.** Four sources agree on about 14 to 14.6 billion gallons a year:

| Measure | Gallons | Year | Status |
|---|---|---|---|
| FHWA MF-21, Texas highway use of gasoline (used as `tx_gasoline_gallons_per_year`) | 14.08 billion | 2024 | OBSERVED |
| FHWA MF-33GA, gross gasoline reported by distributors, incl. non-highway and losses | 15.08 billion | 2024 | OBSERVED |
| Comptroller gasoline tax $2,879,829,784 / $0.20 | 14.40 billion | FY2025 | DERIVED |
| EIA SEDS Table F10, 347,210 thousand barrels x 42 | 14.58 billion | 2023 | DERIVED |
| EIA prime supplier, 38,545.3 thousand gal/day x 365 (series ends 2021) | 14.07 billion | 2021 | DERIVED |

Prices (EIA weekly retail regular, week of 2026-11-30, released 12/1/2026): Texas $3.007, Houston $3.035, Gulf Coast (PADD 3) $3.065. Over the 52 weeks to that date Texas ranged from $2.322 (week of 2026-01-05) to $3.956 (week of 2026-05-25), mean $3.295. Texas 2025 average $2.660 (EIA annual series, matches the mean of the 2025 weekly values). AAA on 12/3/2026: Texas $3.0408, Houston $3.0376, Dallas $2.9291.

Static yield of 2 percent on gasoline, statewide (DERIVED):
- On the full pump price: 0.02 x 14.08 billion x $3.007 = **$847 million a year**.
- On the price before excise taxes ($3.007 minus 38.4 cents): **$739 million**. The 18.4 cent federal rate is marked ASSUMPTION because I did not download a source for it.
- On the Comptroller's base for all motor fuels including diesel ($4,538.8 million exemption value / 0.0625 = $72.6 billion in FY2025): **$1.45 billion**.

**Groceries.** The best Texas number is the Comptroller's own estimate of what the food exemption costs the state:

| Measure | Value | Year | Status |
|---|---|---|---|
| Value of the food-for-home-consumption exemption (Table 2, 151.314) | $4,301.6 million | FY2025 | OBSERVED |
| Same, FY2027 | $4,647.6 million | FY2027 | OBSERVED |
| Implied exempt grocery spending ($4,301.6 m / 0.0625) | $68.8 billion | FY2025 | DERIVED |
| BLS CE food at home, South $5,445 per consumer unit x 10.99 million Texas households | $59.9 billion | 2023-2024 | DERIVED |
| BEA PCE, food and beverages for off-premises consumption, Texas | $138.9 billion | 2025 | OBSERVED |
| BLS CE food at home per consumer unit: Houston $6,055, Dallas-Fort Worth $5,353 | | 2023-2024 | OBSERVED |
| Houston MSA total ($6,055 x 2.701 million CUs) / DFW MSA total ($5,353 x 3.010 million CUs) | $16.4 billion / $16.1 billion | 2023-2024 | DERIVED |

The BEA figure is about twice the Comptroller's. It covers alcohol, soft drinks and candy (already taxable in Texas) and other items outside the exemption, so it is not the base. The CE figure runs below the Comptroller's, which fits the known undercount in survey spending. I use the Comptroller's base.

Static yield of 2 percent on groceries, statewide (DERIVED): 0.02 x $68.8 billion = **$1.38 billion a year** in FY2025, **$1.49 billion** in FY2027. Before the SNAP carve-out.

**Corridor counties.** Census PEP July 2025 populations, ACS 2020-2024 households (B11001):

| Area | Counties | Population 2025 | Share of Texas | Households | Share |
|---|---|---|---|---|---|
| Named eight | Harris, Dallas, Tarrant, Fort Bend, Montgomery, Collin, Denton, Brazos | 14,326,887 | 45.2% | 4,930,699 | 44.9% |
| Houston-Pasadena-The Woodlands MSA | 10 counties (adds Austin, Brazoria, Chambers, Galveston, Liberty, San Jacinto, Waller) | 7,904,627 | 24.9% | 2,661,739 | 24.2% |
| Dallas-Fort Worth-Arlington MSA | 11 counties (adds Ellis, Hunt, Kaufman, Rockwall, Johnson, Parker, Wise) | 8,477,157 | 26.7% | 2,891,725 | 26.3% |
| Full corridor: both MSAs plus Brazos | 22 counties | 16,630,872 | 52.4% | 5,644,551 | 51.3% |

Texas population 31,709,821 (PEP 2025); Texas households 10,992,816 (ACS 2020-2024).

Corridor-only yield, scaling the statewide figure by population share (ASSUMPTION: spending per person in these counties equals the state average): named eight counties, gasoline $383 million and groceries $622 million a year; full corridor, gasoline $444 million and groceries $722 million. Metro fuel use per person is probably lower than rural Texas and grocery spending per household is higher in Houston (CE above), so treat these as rough.

Sources, 1.2

| Item | URL | Table | Year | Read |
|---|---|---|---|---|
| FHWA Highway Statistics 2024 | https://www.fhwa.dot.gov/policyinformation/statistics/2024/mf21.cfm ; .../mf33ga.cfm | MF-21 Texas row; MF-33GA Texas total | 2024 | 2026-12-03 |
| EIA SEDS | https://www.eia.gov/state/seds/data.php?incfile=/state/seds/sep_fuel/html/fuel_mg.html&sid=TX | Table F10, Texas | 2023 | 2026-12-03 |
| EIA prime supplier sales | https://www.eia.gov/dnav/pet/pet_cons_prim_dcu_STX_a.htm | Texas motor gasoline | 2021 | 2026-12-03 |
| EIA weekly retail regular, Texas / Houston / Gulf Coast | https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_STX_DPG&f=W (and Y44HO, R30) | weekly history | 2025-2026 | 2026-12-03 |
| EIA Texas annual retail | https://www.eia.gov/dnav/pet/pet_pri_gnd_dcus_stx_a.htm | Regular, 2025 | 2025 | 2026-12-03 |
| AAA gas prices, Texas | https://gasprices.aaa.com/?state=TX | state and metro averages | 2026-12-03 | 2026-12-03 |
| Comptroller, Tax Exemptions & Tax Incidence | (as above) | Table 2 | FY2025-FY2030 | 2026-12-03 |
| Comptroller Field Guide | (as above) | Motor Fuel Taxes revenue by source | FY2025 | 2026-12-03 |
| BEA state PCE | https://apps.bea.gov/regional/zip/SAPCE.zip | SAPCE1 Texas, lines 9 and 11 | 2025 | 2026-12-03 |
| BLS Consumer Expenditure Survey | https://www.bls.gov/cex/tables/geographic/mean/cu-msa-south-2-year-average-2023-2024.xlsx | Table 3024, southern MSAs | 2023-2024 | 2026-12-03 |
| Census PEP | https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/metro/totals/cbsa-est2025-alldata.csv ; .../state/totals/NST-EST2025-ALLDATA.csv | POPESTIMATE2025 | 2025 | 2026-12-02 (CBSA file, fetched earlier by the project) and 2026-12-03 |
| ACS summary file | https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b11001.dat | B11001_E001 | 2020-2024 | 2026-12-03 |

### 1.3 Incidence

The Comptroller's incidence tables (Jan 2025 report, fiscal 2027 forecast, household income quintiles: Q1 under $41,105; Q2 to $72,978; Q3 to $117,008; Q4 to $195,292; Q5 above):

| Percent of household income | Q1 | Q2 | Q3 | Q4 | Q5 | Suits index | Exported |
|---|---|---|---|---|---|---|---|
| All state sales tax (Table 1) | 7.4 | 4.5 | 3.6 | 2.7 | 1.8 | -0.252 | 20.2% |
| Food exemption, value to households (Table 4) | 1.4 | 0.7 | 0.4 | 0.3 | 0.1 | not given | 2.7% |
| Gasoline tax, 20 cents (Table 46) | 0.6 | 0.3 | 0.3 | 0.2 | 0.1 | -0.231 | 14.7% |
| Franchise tax (Table 20) | 0.6 | 0.4 | 0.4 | 0.3 | 0.2 | -0.084 | 36.9% |

The food exemption is worth 1.4 percent of income to the poorest fifth and 0.1 percent to the richest, so taxing food is strongly regressive. The Comptroller also finds most of the franchise tax is passed on to households and is regressive, though much less so, and 37 percent of it falls outside Texas.

DERIVED burden of the proposed 2 percent taxes, scaling those tables:
- Groceries: 2/6.25 of the food-exemption row: Q1 0.45%, Q2 0.22%, Q3 0.13%, Q4 0.10%, Q5 0.03% of income.
- Gasoline: the 2 percent yield ($847 million) is 0.287 of the FY2027 gasoline tax total ($2,946.2 million), so about Q1 0.17%, Q2 0.09%, Q3 0.09%, Q4 0.06%, Q5 0.03%. This assumes a price-based tax falls like the per-gallon tax.

Both scalings inherit the source's one-decimal rounding, which is coarse for the top quintile.

ITEP, Who Pays? 7th edition (Jan 2024; 2024 law at 2023 incomes), Texas, sales and excise taxes as a share of family income: lowest 20% 8.1%, second 7.3%, middle 6.2%, fourth 5.1%, next 15% 4.0%, next 4% 2.6%, top 1% 1.5%. General sales tax paid directly by individuals: 3.7, 3.7, 3.2, 2.6, 2.0, 1.1, 0.2. ITEP and the Comptroller use different income concepts and groupings, so do not mix their rows.

Sources, 1.3

| Item | URL | Table | Year | Read |
|---|---|---|---|---|
| Comptroller, Tax Exemptions & Tax Incidence | https://comptroller.texas.gov/transparency/reports/tax-exemptions-and-incidence/2025/96-463.pdf | Incidence Tables 1, 4, 20, 46 | FY2027 forecast, Jan 2025 | 2026-12-03 |
| ITEP Who Pays? 7th ed., Texas | https://itep.org/whopays/texas-who-pays-7th-edition/ | state table | 2023 incomes, Jan 2024 | 2026-12-03 |

### 1.4 Marginal cost of public funds

| Source | Value | Note |
|---|---|---|
| OMB Circular A-94 (Oct 1992), Sec. 11 | 1.25 | "a reasonable estimate is 25 cents per dollar of revenue"; supplementary analysis multiplies public costs by 1.25. Reinstated by OMB M-25-23 (Apr 8, 2025), which revoked the Nov 2023 revision |
| OMB Circular A-94 (Nov 2023, now revoked), Sec. 11.a | 1.25 | same number, called the marginal cost of public funds; cites Hendren and Sprung-Keyser (2020) |
| Ballard, Shoven and Whalley, NBER WP 1043 (1982) | 1.34 to 1.48 | "marginal welfare loss ... in the range of 34 cents to 48 cents" |
| OMB/OIRA note on E.O. 13771 | 1.40 to 1.50 | "Other empirical research has yielded estimates ... roughly 40 to 50 percent" |
| USDOT BCA Guidance, 2025 update (Nov 2024) | none | I searched the text: it has no marginal cost of public funds or excess burden term |

The values above are for broad US tax systems. I did not find a published estimate for a narrow Texas sales tax on food or fuel. Ballard, Shoven and Whalley's 1985 AER paper is widely quoted at 17 to 56 cents; I saw that range only in a search snippet and did not open the paper, so it is not in the CSV. The "1.1 to 1.3" range in the brief is not something I could tie to a source; OMB's 1.25 sits inside it and the CGE estimates sit above it.

Sources, 1.4

| Item | URL | Section | Year | Read |
|---|---|---|---|---|
| OMB Circular A-94 (1992 text as now posted) | https://www.whitehouse.gov/wp-content/uploads/2025/12/a094.pdf | Sec. 11 | 1992 | 2026-12-03 |
| OMB M-25-23 | https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-23-Rescission-and-Reinstatement-of-Circular-No.-A-94.pdf | whole memo | 2025 | 2026-12-03 |
| OMB Circular A-94 rev. 2023 | https://bidenwhitehouse.archives.gov/wp-content/uploads/2023/11/CircularA-94.pdf | Sec. 11 | 2023 | 2026-12-03 |
| NBER WP 1043 | https://www.nber.org/papers/w1043 | abstract | 1982 | 2026-12-03 |
| OIRA note | https://www.reginfo.gov/public/pdf/eo13771/EO13771_marginal_excess_tax_burden.pdf | p. 1 | not printed | 2026-12-03 |
| USDOT BCA guidance | https://www.transportation.gov/sites/dot.gov/files/2024-11/Benefit%20Cost%20Analysis%20Guidance%202025%20Update%20%28Final%29.pdf | full text search | 2025 update | 2026-12-03 |

## 2. A tax on businesses

**Texas franchise tax.** Rates as in 1.1. Revenue $7,080,303,603 in FY2025 (Field Guide), forecast $7,671.0 million in FY2027 (incidence Table 20). For scale only (DERIVED): a surcharge of one-tenth of current liability, which would take the main rate from 0.75 to 0.825 percent, would raise about $708 million a year before any behavior change. Franchise revenue goes to general revenue and the Property Tax Relief Fund; I found no constitutional dedication of it that would block rail, but I did not research that question in depth.

**Existing Texas transit sales taxes** (Comptroller allocations on data.texas.gov, calendar 2025, sum of monthly payments; allocations lag sales by about two months):

| Authority | Rate | 2025 allocations |
|---|---|---|
| DART (Dallas MTA) | 1% | $905.7 million |
| Houston METRO | 1% | $1,097.7 million |
| Trinity Metro (Fort Worth MTA) | 0.5% | $121.6 million |
| DCTA (Denton) | 0.5% | $41.5 million |

These already use part of the 2 percent local cap in their service areas.

**Precedents.**

| Scheme | Rate and base | Money raised | Source |
|---|---|---|---|
| London Crossrail Business Rate Supplement | 2p per pound of rateable value on properties above GBP 92,000 rateable value from 2026-27 (was GBP 75,000); 41,820 properties liable in 2026-27 | about GBP 290.1 million in 2026-27; about GBP 4.0 billion collected from 2010-11 to 31 March 2027. The GLA's GBP 4.1 billion original contribution was GBP 3.3 billion of borrowing serviced by the BRS plus GBP 0.8 billion paid directly from BRS revenue. By 31 March 2026 the GLA had put GBP 6.942 billion into Crossrail, all but GBP 48.5 million financed from BRS and the Mayoral CIL; residual debt GBP 3.6 billion; BRS may run to 31 March 2041 | GLA MD3465 (Jan 2026) |
| Ile-de-France versement mobilite | payroll tax on employers with 11 or more employees; central-zone rate raised from 2.95% to 3.20% by the 2024 finance law, first full year 2025 | EUR 6,211.1 million actual 2024; EUR 6,436.8 million budget 2025; EUR 6,636.0 million budget 2026, about 47% of IDFM operating revenue (DERIVED) | IDFM budget reports 20241211-218 and 20251210-314 |
| TriMet (Portland) | 0.8237% of wages paid within the district, same rate on self-employment income | $522.2 million FY2025 actual; $560.7 million FY2027 adopted; 58.8% of budgeted revenues | TriMet tax page; FY2027 Adopted Budget, Table 4 |
| Dulles Rail Phase 1 transportation improvement district (Silver Line) | special real estate tax on commercial and industrial property only, created on petition of owners of at least 51% of such property; cap $0.40 per $100, finance plan limited to $0.29; now $0.09 (2024 to 2026) | $400 million toward Phase 1 ($2,906 million total, so about 14%); Phase 2 district $330 million plus a $185 million TIFIA loan toward Phase 2 ($2,778 million); Phase 2 rate $0.12 in 2026 | FHWA value capture case study; Fairfax County tax rates page |

I did not find the rates for the outer Ile-de-France zones or confirm which departments are in the central zone; IDFM's own page returned 403. I did not look for a Brightline special assessment district.

Sources, 2

| Item | URL | Table or section | Year | Read |
|---|---|---|---|---|
| Comptroller Field Guide | (as in 1.1) | Franchise Tax | FY2025 | 2026-12-03 |
| Comptroller allocations, County/MTA/SPD | https://data.texas.gov/resource/qsh8-tby8.json (filter type='MTA') | Dec 2025 payments_to_date | 2025 | 2026-12-03 |
| GLA Mayoral Decision MD3465 | https://www.london.gov.uk/md3465-crossrail-business-rates-supplement-approval-policies-2026-27 | paras 1.1, 1.5, 4.2, 4.24, 4.33, 4.36 | 2026-27 | 2026-12-03 |
| IDFM budget 2026 | https://echanges.dila.gouv.fr/OPENDATA/AMF/523/2026/01/FC523610843_20260119.pdf | sec. 1.1 and revenue table | 2024-2026 | 2026-12-03 |
| IDFM budget 2025 | https://echanges.dila.gouv.fr/OPENDATA/AMF/523/2024/12/FC523564339_20241216.pdf | VM section | 2025 | 2026-12-03 |
| service-public.fr, versement mobilite | https://entreprendre.service-public.gouv.fr/vosdroits/F31031?lang=fr | threshold wording (read through WebFetch only) | checked 23 Nov 2026 | 2026-12-03 |
| TriMet tax information | https://trimet.org/taxinfo/ | rate | Feb 2026 | 2026-12-03 |
| TriMet FY2027 Adopted Budget | https://trimet.org/budget/pdf/2027-adopted-budget.pdf | Table 4; Major Revenue Sources | FY2024-FY2027 | 2026-12-03 |
| FHWA Dulles case study | https://www.fhwa.dot.gov/ipd/value_capture/case_studies/silver_line_dulles_metrorail_special_assessment_district.aspx | funding and TID sections | undated, refers to events through 2016 | 2026-12-03 |
| Fairfax County tax rates | https://www.fairfaxcounty.gov/taxes/real-estate/tax-rates | Dulles Rail TID rows | 2024-2026 | 2026-12-03 |

## 3. Driving Houston to Dallas and back in a gasoline Camry

**The car.** fueleconomy.gov vehicle 47090, 2024 Toyota Camry LE/SE, 2.5 L four-cylinder, 8-speed automatic, front-wheel drive, regular gasoline: **28 city, 39 highway, 32 combined mpg**. The 2025 Camry is hybrid only: Toyota's press release says "The 2025 Toyota Camry will be an exclusively Hybrid Electric Vehicle (HEV)", and fueleconomy.gov's 2025 Toyota model list contains only Camry HEV variants.

**Distance.** I found no TxDOT published city-to-city road distance. I used the OSRM routing engine on OpenStreetMap data, with end points geocoded by Nominatim: Houston City Hall (901 Bagby St) to Dallas City Hall (1500 Marilla St) is **238.9 miles** one way; Houston City Hall to DFW Airport (the point Nominatim returns, 2400 Aviation Dr) is **259.8 miles**. Both are routing-engine outputs, reproducible from the saved JSON, not an official figure. The project's own `road_miles` parameter of 240 has no cited source; the OSRM figure supports it.

**Speed.** fueleconomy.gov says "gas mileage usually decreases rapidly at speeds above 50 mph" and "each 5 mph you drive over 50 mph is like paying an additional $0.25 per gallon for gas." The page's calculator uses an ORNL model (SAE 2013-01-1113): mpg = (-0.00063e^2 + 0.01345e - 0.34192)s + 0.0533e^2 - 0.3580e + 30.0424, with e the EPA highway rating and s the speed. For e = 39 it gives 46.7 mpg at 65, 39.0 at 75 and 35.1 at 80. The page warns these steady-cruise numbers run higher than real driving, so I use only the ratios: 75 mph gives 0.834 of the 65 mph figure, 80 mph gives 0.751. I treat the EPA highway label as holding at about 65 mph (ASSUMPTION; no source gives a speed for the label).

| Case | mpg | Gas price | Basis |
|---|---|---|---|
| Low | 39.0 | $2.322 | label highway mpg; lowest Texas weekly price in the past 52 weeks |
| Central | 32.5 | $3.007 | 39 x 0.834 (cruise at 75); latest Texas weekly price |
| High | 29.3 | $3.956 | 39 x 0.751 (cruise at 80, or 75 with load and city ends); highest weekly price in 52 weeks |

**Round trip, fuel only** (DERIVED):

| | Low | Central | High |
|---|---|---|---|
| Downtown to downtown (477.9 miles) | $28 | $44 | $65 |
| Downtown Houston to DFW Airport (519.5 miles) | $31 | $48 | $70 |

**Full cost of driving.** IRS business standard mileage rates: 67 cents (2024), 70 cents (2025), 72.5 cents (2026, January to June), 76 cents (2026, July to December; IR-2026-29). AAA Your Driving Costs 2025 (Sept 2025): medium sedan $0.6637 per mile at 15,000 miles a year; the gas medium sedan in its powertrain comparison $0.664; fuel 11.13 cents and maintenance 11.91 cents per mile, at regular averaging $3.151 a gallon. AAA's 2026 study (Sept 2026) is out, but I found its medium sedan per-mile figures only in secondary reports, so they are not in the CSV.

| Round trip | Low (AAA gas sedan $0.664) | Central (IRS 2025 $0.70) | High (IRS 2026 H2 $0.76) |
|---|---|---|---|
| Downtown to downtown | $317 | $334 | $363 |
| Downtown Houston to DFW | $345 | $364 | $395 |

The full-cost rates include insurance, registration and finance charges that do not change with one more trip. For comparing a single trip with a train fare, the marginal cost is the better number. Central marginal cost (DERIVED) = fuel + AAA maintenance 11.91 cents per mile + extra depreciation of 7.08 cents per mile (AAA's $354 drop in depreciation from 15,000 to 10,000 miles a year, divided by 5,000): **about $135** downtown to downtown and **$147** to DFW, for one car regardless of how many people ride in it. AAA's figures are averages over five top-selling 2025 medium sedans, not the Camry alone.

Sources, 3

| Item | URL | Detail | Year | Read |
|---|---|---|---|---|
| fueleconomy.gov vehicle record | https://www.fueleconomy.gov/ws/rest/vehicle/47090 | city08, highway08, comb08 | MY2024 | 2026-12-03 |
| fueleconomy.gov 2025 Toyota models | https://www.fueleconomy.gov/ws/rest/vehicle/menu/model?year=2025&make=Toyota | Camry entries | MY2025 | 2026-12-03 |
| Toyota pressroom | https://pressroom.toyota.com/toyota-unveils-the-powerful-and-purely-hybrid-next-generation-camry/ | first paragraph | MY2025 | 2026-12-03 |
| fueleconomy.gov driving habits | https://www.fueleconomy.gov/feg/driveHabits.jsp | Observe the Speed Limit; calc_mpg_simple in page script | current | 2026-12-03 |
| Nominatim and OSRM | https://nominatim.openstreetmap.org/search ; https://router.project-osrm.org/route/v1/driving/ | queries saved in data/raw/g9_funding | 2026 | 2026-12-03 |
| IRS standard mileage rates | https://www.irs.gov/tax-professionals/standard-mileage-rates | "Mileage rates for all years" table | 2024-2026 | 2026-12-03 |
| AAA Your Driving Costs 2025 brochure and fact sheet | https://newsroom.aaa.com/wp-content/uploads/2025/09/AAA-Brochure-Your-Driving-Cost-9.2025.pdf ; https://newsroom.aaa.com/wp-content/uploads/2025/09/UPDATE-AAA-Fact-Sheet-Your-Driving-Cost-9.2025-1.pdf | Medium Sedan columns; fuel note | 2025 | 2026-12-03 |
| EIA Texas weekly regular | (as in 1.2) | weekly history | 2025-2026 | 2026-12-03 |

## Checks and gaps

- **How numbers were checked.** Typed-in values were searched for in the extracted text of the archived files. The parsed values (EIA weeks, Census, ACS, BEA, BLS, Comptroller allocations, fueleconomy.gov, OSRM) come straight from the files in the builder. I recomputed the eight-county population with a separate quote-aware split of the Census CSV and got the same 14,326,887. A first attempt with a plain comma split read the wrong column because county names contain commas; that error was in my check, not in the CSV.
- **Not byte-checked.** The service-public.fr threshold wording, read only through the WebFetch tool. The BLS CE spreadsheet was blocked to direct download (HTTP 403); I saved the copy the WebFetch tool retrieved and wrote its provenance sidecar by hand, saying so in the sidecar. Its values come from the spreadsheet cells, not from a summary.
- **Not found:** a TxDOT road distance; the Texas SNAP benefit total (to size the federal carve-out); outer-zone versement mobilite rates and the list of central-zone departments; an MCPF estimate specific to food or fuel sales taxes; a source for the "1.1 to 1.3" MCPF range; AAA 2026 first-party per-mile figures; the enacted text of any Texas budget rider on high-speed rail; any legal reading of Art. 8 Sec. 19 ("family supplies") for a grocery sales tax, of Sec. 7-a for local fuel taxes, or of Art. 3 Sec. 49-k for intercity rail.
- **Federal gasoline tax** (18.4 cents) is marked ASSUMPTION because no downloaded file states it.
- **Large raw files:** the ACS table B11001 file is 46 MB and the TriMet budget PDF 34 MB. Drop them from any published bundle if size matters; the sidecars keep their URLs and hashes.
- **Text aimed at AI assistants.** I searched every downloaded file for instructions addressed to AI tools and asked the WebFetch tool to report any on each page it read. None found.
