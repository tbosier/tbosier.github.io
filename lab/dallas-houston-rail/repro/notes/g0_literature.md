# G0 literature review: Dallas-Houston high-speed rail

Compiled 2026-12-02. Question: is high-speed rail (HSR) between Dallas and Houston economically viable, and under what conditions?

## How to read this file

- **Quotes are verbatim** unless marked otherwise. They were grepped from raw text: the PDF run through `pdftotext`, or the HTML with tags stripped. Where a quote is cut, the cut is marked with "...".
- **Blocked sites.** `railroads.dot.gov`, `transportation.gov` and `bts.gov` refuse automated fetches (HTTP 403, Akamai). Those documents were read through Wayback Machine raw snapshots (`https://web.archive.org/web/<ts>id_/<original URL>`). Each entry gives the original URL and says "via Wayback".
- **Source tags:**
  - **[agent-B]**: gathered by the viability/BCA research agent.
  - **[agent-C]**: gathered by the critiques/Brightline agent.
  - Both agents report that they grepped every quote from raw downloaded text. I re-checked a sample against my own downloads: the ECA, Amtrak 2023, Texas Tribune 2025 and AECOM Appendix J quotes all matched. The rest I did not re-verify byte for byte.
  - **Untagged entries**: fetched and verified by me.
- **Other labels:**
  - **SECONDARY**: a news or advocacy report of a primary document I could not read.
  - **derived**: my own arithmetic. It is not stated in the source.

## 1. The Texas Central / FRA Dallas-Houston project

### Federal approvals: Final EIS, Record of Decision, Rule of Particular Applicability

**FRA project page**
[source: "Dallas to Houston High-Speed Rail – Passenger Service from Houston to Dallas", FRA, last updated 2021-08-18, https://railroads.dot.gov/environmental-reviews/dallas-houston-high-speed-rail/dallas-houston-high-speed-rail-passenger (via Wayback)]
- **EIS and rule dates:**
  - "FRA released the Final EIS on May 29, 2020"
  - "On September 10, 2020, FRA issued a final rule that establishes safety standards for the TCRR HSR system."
- **Record of Decision:** "FRA's ROD for the Dallas to Houston HSR Environmental Impact Statement is contained in the final rule."
- **System description:** "TCRR's proposal to construct and operate an approximately 240-mile, for-profit, HSR system connecting Dallas and Houston based on the Japanese N700-Series Tokaido Shinkansen technology"

**Final rule, published in the Federal Register**
[source: "Texas Central Railroad High-Speed Rail Safety Standards", final rule, 85 FR 69700-69776, FR Doc 2020-20388, published 2020-11-03, https://www.federalregister.gov/documents/full_text/text/2020/11/03/2020-20388.txt]
- **Action type:** "ACTION: Final rule; rule of particular applicability and record of decision."
- **Scope and technology:** "at speeds not to exceed 330 km/h (205 mph). The TCRR rolling stock, track, and core systems will replicate the Tokaido Shinkansen HSR system operated by the Central Japan Railway Company (JRC)"
- **Effective date:** "This final rule is effective December 3, 2020."
- **Record of Decision:** "This final rule constitutes the Record of Decision (ROD) for FRA's publication of an RPA"
- **Signatory:** Quintin Kendall, Deputy Administrator.
- **Financial viability was outside the rule's analysis:** "FRA's analysis in an E.O. 12866 context properly relates to the effects of government regulatory burdens, and not whether TCRR's proposed operation is financially viable. In addition, the analysis performed under E.O. 12866 as part of the NPRM and this final rule do not rely on ridership estimates or other projections of demand."

**FEIS footnote on project purpose**
[source: Dallas to Houston HSR Final EIS, Main Text I (Executive Summary and Ch. 1-2), FRA, May 2020, https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/01%20DHHSR%20FEIS%20Main%20Text_Set%201%20of%202.pdf (via Wayback); cited below as "FEIS-I"]
- **Viability was dropped from the purpose statement:** "An initial version of the Project Purpose included economic viability. As the Project developed and through coordination with cooperating agencies, FRA determined that economic viability is an objective of TCRR, not a component of the Project Purpose."

**Surface Transportation Board (STB) jurisdiction**
[source: "Dallas to Houston High-Speed Rail Final EIS Errata and Updated Information", FRA, September 2020, https://railroads.dot.gov/sites/fra.dot.gov/files/2020-09/DHHSR%20Errata%20and%20Updated%20Information.pdf (via Wayback)]
- "On July 16, 2020, the Surface Transportation Board (STB) issued a decision finding that the Dallas to Houston passenger rail line would be subject to STB jurisdiction, and denying TCRR's petition to exempt construction of the project from the STB's full application process under 49 U.S.C. § 10901. STB's decision states that TCRR would need to submit an application to obtain STB authority to construct and operate the project, and that TCRR would need to provide information on the financial feasibility of the project as part of that application."
- SECONDARY: "As of January 2024, the project had not received the necessary permits from the federal Surface Transportation Board to begin construction." [Reason, 2025-04-17, https://reason.com/2025/04/17/in-12-years-this-40-billion-high-speed-rail-line-in-texas-has-not-laid-a-single-foot-of-track/]
- STB docket status after 2020: see "Could not verify".

### Route length, structure, stations, trip time, technology

**Length and structure** [FEIS-I]
- **Route length:**
  - "approximately 240-mile"
  - The longest Build Alternative: "approximately 241 miles"
  - The trip-length assumption for emissions modelling: "a city center-to-city center distance of 239 miles"
- **Share on viaduct:** "Approximately 55 percent of the HSR line would be constructed on viaduct."
- **Structure split, Preferred Alternative:** "Approximately 129 miles of the Preferred Alternative, Build Alternative A, is constructed on viaduct, 27 miles by cut construction and 79 miles on embankment." (Derived: 129 + 27 + 79 = 235 mi, of which 54.9% is viaduct, 33.6% embankment and 11.5% cut.)
- **No grade crossings:** "There are no at-grade crossings".
- **Road crossings, Preferred Alternative** [FEIS Main Text II, Section 3.11, p. 3.11-40, https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/02%20DHHSR%20FEIS%20Main%20Text_Set%202%20of%202_.pdf (via Wayback); cited below as "FEIS-II"]: "Approximately 83 percent of the public road crossings on the Preferred Alternative (Build Alternative A) would be rail over the roadway or roadway over rail"

**Stations** [FEIS-I]
- **Three proposed:** "an approximately 90-acre terminal station in Dallas, an approximately 60-acre terminal station in Houston; and an approximately 115-acre Brazos Valley intermediate station in Grimes County, near the town of Roan's Prairie."
- **Dallas:** "one Dallas Terminal Station near IH-30 just south of downtown Dallas"
- **Houston:** "the Houston Northwest Mall Terminal Station Option has been identified as the preferred station in Houston." The site "would use the abandoned site of the Northwest Mall at US 290 and IH-610." It is not downtown.
- **Brazos Valley** [FEIS-II]: "approximately 25 miles east of Bryan/College Station and 25 miles west of Huntsville".

**Trip time** [FEIS-I, Section 2.2.5]
- **Simulated run time:** "resulted in an average run time of 80 minutes using the proposed maximum speed of 205 mph. When a 5 percent schedule margin ... was added, the average travel time increased to 84 minutes. These times reflect a 3-minute stop at the Brazos Valley Intermediate Station."
- **Used elsewhere in the FEIS:** "an approximate 90-minute trip time".
- **L.E.K. forecast basis** [source: FEIS Appendix J, "Ridership Demand Forecasting Methodology Assessment", AECOM memo to FRA, 2019-11-07, https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf (via Wayback); cited below as "App J"]. Table 7 gives Dallas-Houston "83 minutes (direct)" and "88 minutes (w/ stop)" in 2026 and 2029, falling to "77 minutes (direct)" and "83 minutes (w/ stop)" in 2050, labelled "(speed increase in 2031)".
- **Amtrak's description** [source: "Texas Central and Amtrak Seek to Explore High-Speed Rail Service Opportunities between Dallas and Houston", Amtrak Media, 2023-08-09, https://media.amtrak.com/2023/08/texas-central-and-amtrak-seek-to-explore-high-speed-rail-service-opportunities-between-dallas-and-houston/]: "The proposed approximately 240-mile route would offer a total travel time of less than 90 minutes".

**Technology** [FEIS-I]
- "A typical trainset would consist of eight cars at a total length of 672 feet ... The total eight-car trainset would carry up to 400 seated passengers."
- **Model name:** FRA documents say "N700-Series Tokaido Shinkansen technology". I found no FRA document that names the N700S specifically; the "N700S" designation is not verified here.
- **Air comparison in the FEIS** (Need section): "Flight time between the two regions is relatively short (60 to 75 minutes); however, the overall trip duration when considering pre-arrival time more than doubles."

### Ridership forecasts: who produced them, and the numbers

- **Producer.** Texas Central's consultant L.E.K. Consulting. AECOM reviewed the method for FRA [App J]:
  - "Based on AECOM's review of the forecast documentation and discussion with Texas Central Railroad and L.E.K., who developed the methodology, the methodology used to forecast ridership is acceptable and consistent with the state of the practice for intercity rail forecasting."
  - The caveat: "This review does not constitute a validation of the model results but simply an assessment of the methodology."
  - The reports reviewed: "TCRR's original June 19, 2018, and updated March 25, 2019, Ridership Forecast Reports" [FEIS-I].
- **What the FEIS used** [FEIS-II, p. 3.11-40, footnote 14]:
  - Text: "projected that the HSR system would transport approximately 7.2 million passengers annually by 2040."
  - Footnote: "even though TCRR provided updated ridership estimates of 6.4 million in 2029 and 9.9 million in 2040; the original ridership estimates used in the Draft EIS of 4.4 million in 2026 and 7.2 million in 2040 have been carried forward by FRA in the Final EIS to conduct conservative analyses".
  - FEIS-I, Section 3.1.1.2: "FRA continued to use the ridership estimate (5 to 7 million) in both the Draft EIS and Final EIS."
- **L.E.K. March 2019 forecast as summarised by AECOM** [App J, Table 11 "Forecast Trips (in millions)"]:

  | Item | 2026 | 2029 | 2050 |
  |---|---|---|---|
  | HSR trips (M) | 2.8 | 6.5 | 13.6 |
  | Total trips (M) | 20.3 | 22.6 | 39.8 |

  - Opening years are ramped: "modeled ridership for those years is discounted according to the profile (i.e., 50% in 2026, 75% in 2027, 90% in 2028)."
  - Sensitivity: "relative to the cumulative forecast ridership (2026-2050) of 227 million riders ... The sensitivity scenarios had an overall range of +/- 18% from the base ridership case." There were "243 overall scenarios tested".
  - Note: App J gives 6.5M for 2029; the FEIS footnote says 6.4M.
- **Mode shares, North Texas-Houston market** [App J, Tables 8-9]:
  - 2017 base market (Table 8 rows; layout simplified): Auto 15,000,000 trips, 94.0%; Air 900,000, 5.6%; Bus 67,000, 0.4%. The text gives the total as "16.0 million trips (15.0 million auto, 0.9 million air, and 0.1 million bus)".
  - 2029 HSR share, Business / Personal / Total: "TCHST 39% 25% 29%".
- **Where HSR riders come from** [App J, Table 10 "Forecast TCHST Ridership By Source"]:
  - Share of HSR ridership, 2029 / 2050:
    - from auto: 73% / 57%
    - from air: 14% / 15%
    - stimulated (induced) trips: 11% / 8%
    - rail market growth with GDP: 3% / 20%
  - Totals: 6.5M (2029) and 13.6M (2050).
  - Caveat: the trips-in-millions column of this table is scrambled in the PDF text layer (for example "Auto 0.2 73%"). Use only the percentages and totals.
- **Key L.E.K. demand assumptions** [App J]:
  - Induced demand:
    - "5 comparable systems in Europe and Japan, with a range of stimulated ridership from 11 to 26 percent, at an average of 18%"
    - "the assumed stimulated ridership for TCHST is 12.5%"
    - AECOM adds: "significant projections of stimulated demand represent an element of risk and uncertainty in the forecast."
  - Market growth:
    - "the travel market is estimated to grow by 2.5% annually until 2026, and by 2.2% annually from 2026 to 2050."
    - HSR grows faster than the market: "a more conservative elasticity of 1.2 ... This translates TCHST to grow at 3.2% annually, as opposed to 2.4% for the car and air markets."
    - Commercial initiatives: "an additional growth in the rail market of 0.4% annually, due to commercial initiatives between 2030 and 2040."
  - Survey screening: L.E.K. applied a willingness-to-pay cap, quoted as "willingness to pay for a single attribute of $1,000 for business travelers and $750 for personal travelers".
- **Texas Central's public claims:**
  - 2017: "The company estimates 5 million people will ride the train each year, with that number growing to 10 million." [source: "How to pay for a $12 billion bullet train without asking Texas for money", Texas Tribune / Dallas Morning News, 2017-02-23, https://www.texastribune.org/2017/02/23/how-to-build-a-12-billion-bullet-train-without-asking-texas-for-money/]
  - 2025: "More than 6 million passengers expected to ride the train annually by 2029 and more than 13 million by 2050". [agent-C; source: "Ridership", texashsr.com, page modified 2025-11-17, https://www.texashsr.com/ridership/]
- **Market size check (derived).** 6.5M HSR trips against the 2017 market of 16.0M trips is about 41% of today's whole Dallas-Houston market. The forecast reaches that only with market growth and induced trips; the 29% share is of the grown 2029 market of 22.6M.

### Cost estimates over time

| Date | Figure | Basis | Source |
|---|---|---|---|
| ~2013-2015 | $10B | "original" estimate | SECONDARY: Reason 2025-04-17, "Originally estimated to cost $10 billion". [agent-C] Texas Central's 2015 press release says "the initial $10 billion that Texas Central plans to spend on the project's design and construction" [Mass Transit, 2015-10-15]. |
| 2017-02-23 | $12B | press | "It will connect Dallas and Houston in 90 minutes ... And it will get the $12 billion job done without public funding." [Texas Tribune / DMN, URL above] |
| FEIS, May 2020 ($2019) | $16-19B; construction $16.8B ± $1.5B | TCRR estimate | FEIS-II, Section 3.14, p. 3.14-24: "TCRR estimates capital costs for the HSR system between $16 billion and $19 billion ($2019)". Table 3.14-18: "Total Construction Cost Estimate $16.8B +/- $1.5B", split as "Total Civil Infrastructure & Fixed Facilities $14.3B +/- $1B" and "Systems & Rolling Stock $2.5B +/- $.5B". Source given: "Appendix A8 of the TCRR Constructability report v7." |
| 2019 | $20B | investors | SECONDARY: "By 2019, the project's investors updated their original cost estimates to $20 billion." [Reason 2025-04-17]. Reason Foundation's March 2019 brief also uses "the project's estimated $20 billion capital cost" [agent-C]. |
| April 2020 | $30B | McLane letter, all-in | Final rule / ROD (85 FR 69700): "capital costs publicly reported by TCRR in April 2020 ($30 billion) differ from the capital costs reported in the Final EIS ($16-19 billion)". The $30B "was based on the overall conservative project costs. This value included the direct costs ... but also other indirect costs excluded from the Final EIS analysis (e.g., land acquisition, litigation, property taxes, insurance, financing costs, and increased costs of foreign supply). TCRR also reported that the $30 billion included contingency and increased escalation of costs." |
| March 2023 | ≥$33.6B construction; ≥$41.6B construction plus operations | critic (Reason Foundation) | [agent-C] "The total estimated construction costs of Texas Central's project have increased to at least $33.6 billion" ["Texas Central High-Speed Rail: A 2023 Update", Reason Foundation, March 2023, https://reason.org/wp-content/uploads/texas-central-high-speed-rail-2023.pdf] |
| 2025-04-14 | >$40B | USDOT | "The project capital cost is now believed to be over $40 billion – making construction unrealistic and a risky venture for the taxpayer." [FRA/USDOT press release, see grant section below] |
| 2025-08-10 | >$30B | current lead investor | [agent-C] "The estimated cost is more than $30 billion" [KBTX, https://www.kbtx.com/2025/08/11/were-not-going-away-texas-high-speed-rail-investor-says-project-is-shovel-ready/] |
| 2026-09 | up to $50B | opponent | "could cost as much as $50 billion, a figure cited by Waller County Judge, Trey Duhon." Duhon is president of Texans Against High Speed Rail. [source: "What happened to the Houston-Dallas high-speed rail project? No train, no tracks and questions about what's next", KPRC Click2Houston (Joel Eisenbaum et al.), published 2026-09-19, updated 2026-10-06, https://www.click2houston.com/news/local/2026/09/18/texas-high-speed-rail-still-stalled-after-two-decades-of-promises/] |

The figures are not like-for-like. They differ in scope (construction only, or including land, financing and escalation) and in dollar year. Only the FEIS figure states a dollar year (2019).

### Amtrak partnership (2023), federal grants, and the 2025 termination

- **2023-08-09, Amtrak and Texas Central announce they will explore a partnership** [Amtrak Media, URL above]:
  - "Texas Central Partners ("Texas Central") and Amtrak are seeking opportunities to advance planning and analysis work associated with the proposed Dallas-Houston 205-mph high-speed rail project to further determine its viability."
  - Grant applications: "Texas Central and Amtrak have submitted applications to several federal programs ... including the Consolidated Rail Infrastructure Safety and Improvements (CRISI) grant program, the Corridor Identification and Development program, and the Federal-State Partnership for Intercity Passenger Rail (FSP-National) grant program."
- **December 2023, $500,000 Corridor ID grant** [source: "Houston to Dallas High-Speed Rail Corridor receives $63.9 million federal grant", Texas Public Radio / Houston Public Media, 2024-09-04, https://www.tpr.org/news/2024-09-04/houston-to-dallas-high-speed-rail-corridor-receives-63-9-million-federal-grant]: "This most recent influx of federal money follows on the heels of a $500,000 grant to Amtrak in December 2023."
- **August 2024, $63.9M grant** [same TPR article]:
  - "The $63.9 million grant was awarded last month as part of $153 million in funding made available by the U.S. Department of Transportation's Federal Railroad Administration ( FRA ) in early July."
  - "Byford told the Texas Rail Advocates that the project has now progressed into the final step of the FRA Corridor Identification Program."
  - Award record (SECONDARY aggregator of federal award data) [source: HigherGov, award 69A36524420710FSPDC, https://www.highergov.com/grant/69A36524420710FSPDC]:
    - Program: "FY24 - Corridor Identification and Development (Corridor ID) Program - Texas High-Speed Rail Corridor Step 3 (FR-FSP-22-004)" under "20.326 - Federal-State Partnership for State of Good Repair".
    - Termination: "Since initial award the End Date has been shortened from 08/18/27 to 11/30/24 and the total obligations have decreased 100% from $79,915,000 to $0."
    - The $79.9M total likely includes a non-federal match; not verified.
  - So the $63.9M was a Corridor ID Step 3 award funded through the Federal-State Partnership account. The federal press release calls it a "CID Program grant".
- **2025-04-14, termination: exact wording** [source: "U.S. Transportation Secretary Sean P. Duffy Announces Agreement to Save Taxpayers Over $60 Million by Ending Grant for Texas High-Speed Rail Project", USDOT/FRA press release, Monday, April 14, 2025, https://railroads.dot.gov/sites/fra.dot.gov/files/2025-04/4.14.2025%20FRA%20Texas%20HSR%20and%20Amtrak%20Press%20Release.pdf (via Wayback)]:
  - "announced an agreement between the Federal Railroad Administration (FRA) and Amtrak to terminate the $63.9 million grant awarded to Amtrak under the Corridor Identification and Development (CID) Program for the Amtrak Texas High-Speed Rail Corridor previously known as the Texas Central Railway project."
  - "This project was originally announced as a purely private venture, but as the cost estimates dramatically ballooned, the Texas Central Railway proposal became dependent on Amtrak and federal dollars for development work. The project capital cost is now believed to be over $40 billion – making construction unrealistic and a risky venture for the taxpayer."
  - Duffy: "underwriting this project is a waste of taxpayer funds and a distraction from Amtrak's core mission of improving its existing subpar services"
  - FRA Chief Counsel Kyle Fields: "Connecting Dallas and Houston remains one of the more exciting opportunities for new passenger rail in the United States" and "federalizing the Texas Central Railway proposal is not the best use of taxpayer funding."
  - "FRA will be able to reallocate the approximately $60 million balance from the termination of this CID Program grant".
  - The release gives no basis or source for the "over $40 billion" figure.

### Ownership and 2025-2026 developments

- **Japanese investors bought out, January 2025** [source: "Trump officials cut planning grant for Texas high-speed rail between Dallas and Houston", Texas Tribune, 2025-04-14, https://www.texastribune.org/2025/04/14/texas-high-speed-rail-planning-grant-cut/]: "The company bought its Japanese investors out of the project in January, Andy Jent, a Texas Central representative, told state lawmakers in March. Fort Worth investor John Kleinheinz is now the lead investor in the project". Disclosure from agent-C: the Tribune notes that "Texas Central has been a financial supporter of The Texas Tribune".
- **Prior Japanese finance** [source: Texas Tribune, 2022-08-30, https://www.texastribune.org/2022/08/30/texas-high-speed-rail-dallas-houston/]:
  - "the Japan Bank of International Cooperation had loaned the venture $300 million"
  - "In 2019, Texas Central announced it had raised $450 million in capital commitments for the project, which included the $300 million loan".
  - JBIC/JOIN loan "up to USD300 million" [agent-C; JBIC press release 2018].
- **Japanese investor losses**, SECONDARY: "Japanese investors backed out of the project after claiming to have lost $272 million" [Reason 2025-04-17; primary not seen].
- **New name and lead investor, 2025.** The project now operates as "Texas High Speed Rail". Kleinheinz, quoted: "some public funding will likely be needed" [agent-C, KBTX 2025-08-10].
- **Northwest Mall demolition, 2026.** Demolition at the Houston terminal site began in April 2026. That date comes from search summaries of ABC13, KPRC and The Real Deal, which I did not fetch; it is SECONDARY.
  - KPRC, Sept 2026 (verified): "Texas High Speed Rail confirmed the Northwest Mall site remains their intended Houston terminal location." The reporter also noted that the company's statements say "'as soon as we get the green light' and 'once approved'".
- **Status as of late 2026** [KPRC 2026-09-19, URL above]:
  - "there is still no track, no train and no clear timeline."
  - Ed Emmett (Rice Baker Institute): "There's no federal dollars involved in it anymore ... So you have one investment group".
  - Michael Morris (NCTCOG): "I think you'll know if high-speed rail will ever be built in this corridor in the next 18 months".
  - The 2025 Texas legislative fight over the project is mentioned only in search summaries; not verified.

## 2. Land acquisition and *Miles v. Texas Central* (2022)

- **Ruling** [source: *Miles v. Texas Central Railroad & Infrastructure, Inc.*, No. 20-0393, Supreme Court of Texas, opinion delivered 2022-06-24, majority by Justice Lehrmann, https://www.txcourts.gov/media/1454463/200393.pdf]
  - "We agree with the court of appeals that the entities have eminent-domain power as interurban electric railway companies and need not address whether they also qualify as railroad companies. We therefore affirm the court of appeals' judgment."
  - "In sum, we hold that Section 131.012's plain, unambiguous language confers eminent-domain authority on the Texas Central Entities."
- **Lineup:**
  - Majority: Lehrmann, joined by Hecht, Boyd, Busby and Young.
  - Dissents: Devine; Huddle, joined by Devine and Blacklock.
  - "Justice Bland did not participate in the decision."
  - The vote was therefore 5-3.
- **Scope:** "it does not ask us to opine about whether high-speed rail between Houston and Dallas is a good idea".
- **Parcels needed.** The FEIS references "approximately 2,280 parcels" in the land-use discussion [FEIS-II, line context: Section 3.13]. Treat this as the order of magnitude of parcels affected; it is not confirmed as the acquisition target.
- **Parcels acquired:**
  - About 25% [Texas Tribune 2025-04-14]: "Texas Central has acquired about 25% of the parcels needed to build the route, he said." The source was Texas Central representative Andy Jent, testifying in March 2025.
  - [agent-C] Kleinheinz, 2025-08-10: "We've acquired approximately 500 of the 2,000 parcels" [KBTX]. That is consistent with about 25% (derived).
  - Rep. Cody Harris: "It's a fraction of the land that's needed" [agent-C, KBTX].
- **Land resold and earlier disclosure** [Texas Tribune 2022-08-30]:
  - "Public documents filed between May 2021 and April 2022 showed that the railroad company sold off more than 170 acres in Navarro County."
  - "How many parcels it needs has long been a mystery."
- **Neighbourhood buyouts** [KPRC 2026]: "During the pandemic era, Texas Central purchased 41 homes in the White Oak Falls neighborhood in Cypress".

## 3. Demand literature: HSR versus air (and car)

### Travel time as the main driver of share

- **ECA** [source: European Court of Auditors Special Report 19/2018, "A European high-speed rail network: not a reality but an ineffective patchwork", 2018, https://www.eca.europa.eu/Lists/ECADocuments/SR18_19/SR_HIGH_SPEED_RAIL_EN.pdf]
  - "high-speed rail in Europe is generally competitive over travel distances of between 200 and 500 km, with journeys lasting up to four hours. The car is the dominant transport mode on journeys of less than 200 km because of its flexibility in the final mile".
  - Madrid-Barcelona: "since its opening in 2008, the modal split between air and rail has changed from 85:15 to 38:62 in 2016."
  - Dallas-Houston (~385 km) sits inside the 200-500 km band (derived).
- **World Bank** [source: Amos, Bullock & Sondhi, "High-Speed Rail: The Fast Track to Economic Development?", World Bank, July 2010, https://documents1.worldbank.org/curated/en/680601468217156004/pdf/558560WP0Box341SR1v08121jul101final.pdf]
  - "The general experience is that rail has 80 percent or upwards of the market at 500 km, reducing to 20 percent or so for a 1,000 km trip, and that 20-30 percent of the HSR demand has been generated".
  - "capturing trips from other modes, especially from air transport for journey times (by rail) of about 3 hours."
- **Jansson & Nelldal, via Börjesson** [source: Börjesson, "Forecasting Demand for High Speed Rail", KTH CTS Working Paper 2012:12, 2012, https://www.transportportal.se/SWoPEc/CTS2012-12.pdf]
  - Jansson & Nelldal (2010) estimate a curve relating air-rail share to train time. Börjesson: "This relationship suggests that rail travel time is the only important determinant for the resulting air-rail market-share".
  - Point values:
    - "The air-rail split in Paris-Lyon (2h) is 9-91 percent (COST318, 1998)."
    - "The air-rail mode split in the Madrid-Seville corridor (2h 15m) is 20-80 percent, as is the air-rail split in the London–Paris corridor with the same HSR travel time (2h 15m) (Eurostar, 2011)."
    - "The HSR line operating in the Madrid-Barcelona corridor (2h 38m), opened in 2007, has an air-rail mode split of 53-47 percent". The source says 2007; the line opened February 2008.
- **ALG** [source: ALG, "Modal Competition and Substitution: High-Speed Rail versus Air Transport", June 2024, https://www.alg-global.com/sites/default/files/2024-06/HSRvsAir.pdf; consultancy publication]
  - Door-to-door (D2D) time:
    - "HSR emerges as the preferred option (i.e., has a market share of 50% or higher) for trips where the HSR's D2D travel time is up to 1 hour longer than flight D2D travel time."
    - "When rail travel time is more than 1.5 hours in excess over flight, the market share decreases substantially".
  - France: "The Paris-Lyon route has achieved the highest ridership levels, capturing an impressive 95% share, followed by Marseille at 87%, Bordeaux at 89%, and Rennes at 90%." ALG cites Insee; the year is not stated.
  - Madrid-Barcelona:
    - Rail share went "from 13% to 46% within two years".
    - After liberalisation: "propelled HSR market share by additional 15 points". The chart shows 78% in 2022.
    - Induced demand: "it generated an additional 28% induced demand."
- **Japan, recent** [source: JR Central Integrated Report 2025, pp. 3-4, https://global.jr-central.co.jp/en/company/ir/annualreport/_pdf/annualreport2025-02.pdf]
  - Rail-air shares, from the "Market share (against airlines)" chart:
    - Tokyo-Nagoya 100%
    - Tokyo-Osaka "85% 15%" (153,000 passengers/day)
    - Tokyo-Okayama "71% 29%"
    - Tokyo-Hiroshima "66% 34%"
    - Tokyo-Fukuoka "11% 89%"
  - Basis: "calculated by JR Central based on the Inter-Regional Passenger Mobility Survey for FY2023".
  - The PDF text layer is jumbled; I mapped the shares to routes by the layout of the chart labels.
  - Fastest train time, from JR Central's web page: "Tokyo ~ Shin-Osaka: 2 hours 21 minutes" [https://global.jr-central.co.jp/en/company/about_shinkansen].
- **Japan, earlier** [source: TxDOT, "International High-Speed Rail System Summary: Japan", c. 2012 (latest source access dates in the series are 2012), https://ftp.dot.state.tx.us/pub/txdot-info/rail/high_speed/system-summaries/japan.pdf (via Wayback)]
  - "The Shinkansen captures 83 percent of the market of the Tokyo to Osaka corridor"
  - Tokyo-Okayama: "68 percent Shinkansen and 32 percent airplane".
- **Clewlow, Sussman & Balakrishnan (2013, Transport Policy)**, citing Steer Davies Gleave (2006) for the EC [https://www.mit.edu/~hamsa/pubs/ClewlowSussmanBalakrishnan_TrPolicy2013.pdf]: "rail journey time (i.e. not distance) was the most significant factor impacting market share."
- **Not read: Givoni 2006, Dobruszkes 2011, Givoni & Dobruszkes 2013, Albalate & Bel 2012.**
  - Givoni 2006 (Transport Reviews 26(5)), Dobruszkes 2011 (Transport Policy 18(6):870-879) and Givoni & Dobruszkes 2013 (Transport Reviews 33(6):720-742) are paywalled; I could not read them.
  - For Givoni & Dobruszkes 2013, a search summary (SECONDARY) says roughly 10-20% of HSR demand is induced a few years after opening. Not verified.
  - Albalate & Bel's working-paper PDF is on diposit.ub.edu (handle 2445/58969); not read.
- **City-pair table:** see section 8(g) and `data/processed/air_rail_share.csv`.

### Diversion from air and car, and induced demand on existing lines

See section 8(b).

## 4. Viability thresholds and cost-overrun base rates

### Minimum demand for social viability

- **de Rus & Nash** [agent-B; source: de Rus & Nash, "In what circumstances is investment in HSR worthwhile?", ITS Leeds WP 590 (Feb 2007) / MPRA Paper 8044 (Dec 2007), https://mpra.ub.uni-muenchen.de/8044/1/MPRA_paper_8044.pdf]
  - Threshold:
    - "for a 500 km line, even in the best cases of low investment costs, high annual growth of net benefits and a high proportion of generated passengers, it is difficult to find a case for a HSR investment below a first year demand of at least 6 million passengers"
    - "With high construction costs but otherwise favourable circumstances, a total first year demand of at least 9m trips p.a. is needed; in unfavourable circumstances, the requirement may be considerably more than that."
  - Sensitivity grid: "Investment costs per kilometre are 12, 20, 30 and 40 millions of euros. The average benefit per passenger is 20, 30 and 45 euros. The percentages of generated demand relative to diverted demand are 20, 30, 40 and 50. Annual growth of net benefits is 2, 3 and 4%. The social discount rates are 5 and 3% alternatively."
  - Other assumptions:
    - Value of time: "We use average values of time ranging from 15 to 30 euros."
    - Time saved: "the average time saving per passenger goes from half an hour to an hour and a half"
    - Discount rate: "The social discount rate is 5% in real terms".
    - Residual value: "Terminal value = 50% of the investment in infrastructure."
    - Prices are 2004 euros; costs come from UIC.
- **de Rus & Nombela (2007), JTEP 41(1).** The paper is paywalled. Its abstract gives no number; it only says it estimates "the minimum level of demand required". The often-quoted "8-10 million" attributed to this paper is not verified. de Rus (2008/2012) cites de Rus & Nombela and de Rus & Nash together for the 9M figure. [agent-B]
- **de Rus 2008/2012** [agent-B; source: de Rus, "The Economic Effects of High Speed Rail Investment", OECD/ITF JTRC Discussion Paper 2008-16, revised May 2012, https://www.itf-oecd.org/sites/default/files/docs/dp200816.pdf (via Wayback)]
  - "the minimum demand threshold required for a new high speed line investment to be justified on social benefit terms is around 9 million passenger-trips in the first year of the project."
  - Line cost: "the average cost per km of a HSR line ranges from 9 to 40 million of euros with an average of 18."
- **Nash 2013** [agent-B; source: Nash, "When to Invest in High Speed Rail", ITF Discussion Paper 2013-25, Dec 2013, https://www.itf-oecd.org/sites/default/files/docs/dp201325.pdf (via Wayback)]
  - "a more modest increase of capital costs to 20m euros, with a high value of time savings but a discount rate of 5%, 30% generated traffic and a 3% annual growth in benefits leads to a breakeven volume of 9m."
  - Range: "it is possible to find a breakeven volume as low as 3m trips per annum" and adverse adjustments "would raise the breakeven volume to 19.2m trips per annum".
  - "If on average passengers travel half the length of the line, then of course the required number is doubled."
  - "The breakeven threshold for success in purely financial terms ... must be very much higher."
- **ECA 2018** [verified]:
  - "a high-speed line should ideally have nine million passengers, or at least six million in the opening year to be successful".
  - The sources it gives: de Rus & Nash (MPRA, Dec 2007) and the EC's 2008 CBA Guide, p. 84, "(this Commission's CBA benchmark disappeared from its newest 2014 edition)".
  - "In 2016, only three lines actually carried more than nine million passengers per year (Madrid-Barcelona, Turin-Salerno and LGV Est-Européenne)."
- **Madrid-Seville CBA (de Rus & Inglada 1997).** SECONDARY, as summarised by de Rus & Nash [agent-B]:
  - "The NPV is -258 billion pesetas at 1987 prices, using a social discount rate of 6%."
  - "the main source of benefits of the HSR is generated traffic (44% of the total benefits of the project)".
- **Translating to Texas (derived; caveats for G1):**
  - These thresholds are for a 500 km line in 2004-2012 euros, with European values of time and a 3-5% discount rate.
  - Dallas-Houston is about 385 km.
  - The FEIS cost is about $16.8B / 385 km ≈ $44M per km in 2019 dollars. The $40B USDOT figure is about $104M per km. Both are above the €12-40M/km range used in the threshold grids.
  - USDOT's 2025 guidance requires a 7% discount rate (section 5), which raises the threshold further.
  - L.E.K.'s ramped first-year forecast is 2.8M (2026), with 6.5M in the third full year. That is below the 6M/9M first-year European benchmarks before any adjustment for these differences.

### Cost overruns and demand shortfalls (Flyvbjerg)

- **Flyvbjerg, Holm & Buhl 2002** [agent-B; "Underestimating Costs in Public Works Projects: Error or Lie?", JAPA 68(3), 2002; author manuscript https://arxiv.org/pdf/1303.6604]
  - "Rail projects incur the highest difference between actual and estimated costs with an average of no less than 44.7%".
  - Table 1: "Rail 58 44.7 38.4", meaning N = 58, mean overrun 44.7%, SD 38.4.
- **Flyvbjerg, Holm & Buhl 2005** [agent-B; "How (In)accurate Are Demand Forecasts in Public Works Projects?", JAPA 71(2), 2005; arXiv draft 9.0, https://arxiv.org/pdf/1303.6654]
  - "Rail passenger forecasts were overestimated by an average of 105.6 percent (95 percent confidence interval of 66.0 to 169.9), resulting in actual traffic that was on average 51.4 percent lower than forecasted traffic"
  - "84 percent of the rail projects have actual traffic more than 20 percent below forecasted traffic and none have actual traffic more than 20 percent above"
  - Sample: 27 rail projects.
- **Flyvbjerg 2014** [agent-B; "What You Should Know about Megaprojects and Why", Project Management Journal 45(2); arXiv 1409.0003]: "for rail projects an average cost overrun of 44.7 percent combines with an average demand shortfall of 51.4 percent".
- **ECA 2018 on audited EU lines** [verified]: "Aggregate cost overruns for the lines and projects we audited were 5.7 billion euro at project level, and 25.1 billion euro at line level (44 % and 78 %, respectively)."
- **HSR-specific forecast misses:**
  - World Bank 2010 [verified]: "High-speed projects have rarely met the full ridership forecasts asserted by their promoters, and in some cases have fallen woefully short (such as the forecasts for the Eurostar services between London and Paris and Brussels)."
  - Taiwan HSR and Brightline: see 8(c) and 8(f).
- **Flyvbjerg 2003 (*Megaprojects and Risk*) and Flyvbjerg & Gardner 2023:** not read; see "Could not verify".

## 5. USDOT Benefit-Cost Analysis guidance

[agent-B] All four editions were read through Wayback from `https://www.transportation.gov/sites/dot.gov/files/`:
- **Dec 2025 ("2026 Update")**: `2025-12/Benefit%20Cost%20Analysis%20Guidance%202026%20Update%20%28Final%29.pdf`. This is the current edition: the landing page lists only this file and says "Last updated: Tuesday, December 23, 2025".
- **May 2025 ("2025 Update II")**: `2025-05/...2025%20Update%20II%20%28Final%29.pdf`
- **Nov 2024 ("2025 Update")**: `2024-11/...2025%20Update%20%28Final%29.pdf`
- **Dec 2023 ("2024 Update")**: `2023-12/Benefit%20Cost%20Analysis%20Guidance%202024%20Update.pdf`

| Item | Dec 2023 | Nov 2024 | May 2025 | Dec 2025 (current) |
|---|---|---|---|---|
| Dollar year | 2022 | 2023 | 2023 | 2024 |
| Real discount rate | 3.1% | 3.1% | 7% | 7% |
| CO2 discount rate | 2.0% | 2.0% | removed | removed |
| VTTS personal, $/person-hour | 17.90 | 19.40 | 19.40 | 20.10 |
| VTTS business | 32.30 | 33.50 | 33.50 | 34.60 |
| VTTS all purposes | 19.60 | 21.10 | 21.10 | 21.80 |
| Long-distance intercity personal (>50 mi) | 25.10 | 27.10 | 27.10 | 28.20 |
| HSR competitive with air, personal / business | 47.70 / 80.20 | 51.50 / 83.30 | 51.50 / 83.30 | 53.50 / 86.00 |
| KABCO K (= VSL) | 12.5M | 13.2M | 13.2M | 13.7M |
| Fatal crash | 14,022,900 | 14,806,000 | 14,806,000 | 15,366,900 |
| Injury crash | 313,000 | 329,500 | 329,500 | 342,400 |
| Property-damage-only (PDO) crash | 9,100 | 9,500 | 9,500 | 9,700 |
| CO2 $/metric ton | 228 (2023) to 345 (2050) | 241 (2024) to 357 (2050) | not monetized | not monetized |

Verbatim quotes for the table:
- **Discount rate, May 2025 and Dec 2025:** "In accordance with OMB Circular A-94, applicants ... should use a real discount rate ... of 7 percent per year".
- **Discount rate, 2023-2024 editions:** "of 3.1 percent per year". CO2 damages are "discounted at 2.0 percent".
- **What changed in May 2025:** "Key changes in this version of the guidance include the removal of monetization values for carbon dioxide emissions; updated discount rates in accordance with the reinstatement of OMB Circular A-94 of October 1992".
- **CO2 removal** (footnote 18, May and Dec 2025): "in accordance with Executive Order 14154, 'Unleashing American Energy,' and OMB Memorandum M-25-27, DOT is no longer recommending that applicants monetize the impacts of reductions in emissions of carbon dioxide and other greenhouse gases in their benefit-cost analyses."
- **VTTS, Dec 2025 (Table A-2, "2024 $ per person-hour"):**
  - "Personal $20.10 / Business $34.60 / All Purposes $21.80".
  - "the local travel values of time may be blended with the long-distance intercity personal travel value of $28.20 per hour". Long-distance means "trips over 50 miles in length".
  - "Travel on high-speed rail service that would be competitive with air travel should be valued at $53.50 per hour for personal travel and $86.00 for business travel."
  - There is no separate intercity-business surface value.
- **VSL:**
  - The guidance prints no standalone VSL figure; the KABCO K value equals the departmental VSL.
  - The USDOT VSL page (via Wayback, snapshot 2026-11-25) gives "a current VSL estimate of $14.2 million for analyses using a base year of 2025".
- **Crash values, Dec 2025 (Table A-1, "Monetized Value (2024 $)"):** "K – Killed $13,700,000", "PDO Crash1 $9,700", "Fatal Crash1 $15,366,900".
- **Analysis period** (same in all four editions):
  - "USDOT recommends that applicants avoid any analysis periods extending beyond 30 years of full operations. Where project assets have useful lifetimes greater than this period, the applicant should consider including an assessment of the value of the remaining asset life"
  - Service-life rule: "should use an expected service life of 30 years" for initial construction.
- **Vehicle occupancy, Dec 2025 (Table A-3, 2022 NHTS):** "1.52 (All Travel)".
- **Implication for the model (derived):**
  - Under the current guidance, a federal-style BCA uses a 7% real rate and gives no carbon benefit.
  - Under the 2023-2024 guidance it would use 3.1%, with CO2 valued at $241-357/t. That is a large swing in NPV.
  - The model should report both as scenarios, labelled by edition.

## 6. Critiques and the pro case (with funders)

### Critiques

- **Reason Foundation (Baruch Feigenbaum)** [agent-C]. Funder statement in each report: "Reason Foundation is supported by voluntary contributions from individuals, foundations and corporations." No specific donors named.
  - 2017 ["Texas High-speed Rail Promises Collapse Under Scrutiny", 2017-02-22, https://reason.org/commentary/texas-high-speed-rail-promises-collapse-under-scrutiny]:
    - "Texas Central's ridership estimate of 5.9 million per year and my much lower estimate of 1.4 million per year"
    - Texas Central offered its data only under a non-disclosure agreement; Feigenbaum declined.
  - 2019 ["Texas High Speed Rail Requires Caution: An Updated Analysis", March 2019, https://reason.org/wp-content/uploads/texas-high-speed-rail-plan-requires-caution.pdf]:
    - "Texas Central's projection of five million passengers in that year is 4.5 times our forecast of 1.1 million passengers"
    - The 2050 forecast is 2M.
    - "The highest previous percentage anywhere in the world is 18% (on a Spanish high speed rail line)" (on the share of drivers switching).
    - It cites earlier TTI/UT work as projecting "taxpayer subsidies of up to $15 billion".
  - 2023 (URL in section 1):
    - "in each of the scenarios the construction and operations costs are at least $41.6 billion. And in no scenario will the revenue generated from ticket prices and development around the rail station be more than $6 billion."
    - "a subsidy of at least $650 per one-way trip".
- **Cato Institute (Randal O'Toole)** [agent-C; amicus letter to the Texas Supreme Court, 2021-09-16, https://www.cato.org/sites/cato.org/files/2021-09/otoole-public-comments-9-16-2021.pdf (via Wayback)]
  - Funder: "I have paid all costs and fees incurred in preparing this amicus curiae letter."
  - "At 6 million riders per year, the average fares per rider would have to be more than $250 to cover the debt service on $30 billion of construction costs ... the operating cost would be roughly $100 more per ticket."
  - Competing airfares cited: "$59 and $267".
- **Texas Public Policy Foundation** [agent-C; "Train, Train", 2025-05-01, https://www.texaspolicy.com/train-train/]
  - Funder: not disclosed.
  - The argument is property rights and eminent domain.
  - "With costs now projected to exceed $40 billion , the Dallas-to-Houston bullet train had become an expensive and increasingly unrealistic proposition."
- **Texans Against High-Speed Rail** [agent-C; https://www.texansagainsthsr.com/]
  - A 501(c)(4) "formed in early 2015 ... to ... prevent the wasteful use of taxpayer dollars or public subsidies for high-speed rail transportation". It has a 501(c)(3) Land Defense Fund.
  - Funder: individual donors, not disclosed.
  - Its president, Waller County Judge Trey Duhon, is the source of the "$50 billion" figure in section 1.
- **Texas Farm Bureau** [agent-C]
  - Opposes on eminent domain and tax-base loss. Policy is set by delegate vote (c. 2016; date from search results).
  - 2022 statement: "this decision clears the way for another private company to condemn personal property using eminent domain."
- **Federal government (2025):** the cost and taxpayer-risk argument; see section 1.
- **Credit and bond analysts:** none found. Texas Central has no rated public debt [agent-C].

### Pro case

- **Economic impact study**, commissioned and paid for by Texas Central [agent-C]
  - Insight Research Corp., 2015-10-13. The full report was never released; Houston Press reported that what was distributed was "a six-slide PowerPoint".
  - Claims:
    - "could produce more than $36 billion in economic benefits over the next 25 years"
    - The $36B "includes the initial $10 billion that Texas Central plans to spend"
    - "an average of 10,000 jobs per year over the four years for construction"
    - "about 1,000 permanent employees"
    - "nearly $2.5 billion in taxes ... between now and 2040".
  - Note: this is a gross economic-impact claim that counts construction spending as a benefit. It is not a benefit-cost analysis.
- **FEIS independent economic-impact analysis (FRA)** [FEIS-II, p. 3.14-24]
  - Tax revenue: "An independent analysis ... confirms a net positive tax impact, estimated to generate between $3.1 billion and $3.6 billion in state and local tax revenues by 2040."
  - Construction-phase earnings: "direct, indirect and induced employment earnings of up to $10.8 billion in the State of Texas".
  - ROD summary table: "Employment ... Job Years ... 317,207" and "Earnings ... 2019 billions ... $14.50".
  - The ROD also notes: "FRA believes that the increased escalation costs could result in larger economic benefits than what was identified in the Final EIS". This shows the impact method counts cost as benefit.
- **Amtrak (2023)**, project co-sponsor [Amtrak Media, 2023-08-09, verified]:
  - "the project is estimated to reduce greenhouse gas emissions by over 100,000 tons per year, saving 65 million gallons of fuel while removing 12,500 cars per day from I-45."
  - "nearly one thousand long-term, skilled operations and maintenance positions."
- **City of Dallas / Boston Consulting Group study**, paid for by the City of Dallas [agent-C; Dallas Morning News, 2025-06-07]
  - "an average annual gain in gross domestic product of $5 billion and more than 28,000 new jobs to the region from 2029 to 2050"
  - "The estimates are based on an assumed 4.3 million annual riders."
- **Business groups** [agent-C]:
  - Dallas Regional Chamber: supported the project since 2014 and filed an amicus brief in *Miles*.
  - Greater Houston Partnership: welcomed the Amtrak collaboration in 2023.
  - Texas Association of Business, quoted in the Tribune 2022-08-30 (verified): "With an estimated economic impact of $36 billion, TAB maintains its support of this project".

## 7. Independent economic or financial analyses of Dallas-Houston HSR

- **AECOM for FRA, 2019.** A methodology review only. It is "not ... a validation of the model results" (section 1).
- **UT Austin Community & Regional Planning practicum (student report, 2024)** [agent-C; "Texas on the Fast Track: Exploring Passenger Rail Viability between Dallas and Houston", https://soa.utexas.edu/sites/default/files/documents/UT%20Austin%20Community%20and%20Regional%20Planning%20Rail%20Practicum%20-%20Texas%20on%20the%20Fast%20Track%20Report%202024.pdf]
  - Sponsor: CM2 Center, for a field trip.
  - "HSR had by far the highest projected 2035 ridership at 2.41 million annual riders"
  - "HSR generates $26.2 billion in raw benefits"
  - "$37.5B in lifecycle costs"
  - "The benefit-cost ratio (BCR) for the HSR option is 0.70".
  - Conclusion: benefits do not cover costs. This is a student report, not peer-reviewed.
- **Texas A&M Transportation Institute (TTI), Roco & Olson, Sept 2004** [agent-C; https://static.tti.tamu.edu/swutc.tamu.edu/publications/technicalreports/167150-1.pdf]
  - Covers the 1990s Texas TGV, not Texas Central. Funded by "general revenues from the State of Texas".
  - "even if an 8-percent rate of return were acceptable to investors, $3.358 billion (40 percent) in public funding would have been needed ... rather than the $2.1 billion espoused by Texas TGV."
- **Liu & Zhang 2024**, Transportation Research Interdisciplinary Perspectives [agent-C; https://www.sciencedirect.com/science/article/pii/S2590198224002203]
  - A regional input-output distribution study. Full text blocked; no numbers obtained.
  - SECONDARY abstract: the project "stalled after a decade-long effort, largely due to opposition from the rural counties along the line."
- **Reason Foundation (2017, 2019, 2023) and Cato (2021):** critic analyses; see section 6.
- **Not found:** no analysis of Texas Central from the Baker Institute, Dallas Fed, Baylor, the Texas comptroller or a rating agency [agent-C].
- **Overall:** I found no peer-reviewed benefit-cost or financial model of Dallas-Houston HSR. The only full-period BCA found is the UT student practicum (BCR 0.70, deterministic).

## 8. Additional items (coordinator request)

### (a) Intercity rail and HSR elasticities

- **Fare elasticity, GB inter-urban rail** [source: Wardman & Shires, "Review of Fares Elasticities in Great Britain", ITS Leeds Working Paper 573, 2003, https://eprints.whiterose.ac.uk/2059/1/ITS34_WP573_uploadable.pdf]
  - Table 5: "Inter-urban Rail 456 -0.9 -3.2 -0.05 0.42", meaning N = 456, mean -0.9, min -3.2, max -0.05, SD 0.42.
  - "The inter-urban elasticity of -0.9 corresponds very closely with the Handbook's recommendations" (the Passenger Demand Forecasting Handbook).
  - "an estimated fare elasticity of around -0.9 on Non London inter-urban rail flows".
- **Price and frequency elasticities after Spanish, French and Italian HSR liberalisation** [ALG June 2024; consultancy]
  - "the elasticity of demand increase with the rise in daily frequencies is 0.74, while the elasticity with price reduction is -0.15."
  - ALG's own footnote: "The strength of rail frequency´s impact on demand is potentially influenced by the existence of endogeneity between the two variables."
- **Travel-time elasticities** [Börjesson 2012, Table 1]:
  - Observed after HSR openings: "Paris-Lyon -1.6 (phase 1) ... -1.1 (phase 2)", "Madrid-Barcelona -1.3", "Madrid-Sevilla -1.2".
  - Model-based literature range: "in the range of -0.36 to -1.31".
- **L.E.K.'s income elasticities** [App J]: "US domestic short haul air (1.8), non-US developed economy short haul air (1.5), non-US long distance rail (1.2), and US car (0.5)". L.E.K. adopted 1.2 for HSR.

### (b) Where HSR riders came from

- **Madrid-Seville** [World Bank 2010, verified]
  - Before the line: "Conventional rail had had a 20 percent market share, with car having 50 percent and air and bus having 20 percent and 10 percent respectively."
  - After: "Rail market share reached about 40 percent after the first two years of high-speed operation by the AVE service, of which about 30 percent was generated, 25 percent transferred from car, 30 percent from air, 13 percent from conventional rail, and 2 percent from coach transport."
  - Börjesson 2012 reports differently: "only 15 percent of the increase in rail trips was newly generated ... most of the additional rail trips were substituted air trips (COST318, 1998)". The two sources disagree on the induced share (15% against about 30%), probably because they use different bases (increase in rail trips against all AVE riders).
- **Paris-Lyon** [World Bank 2010]
  - "About 20 percent of rail passengers had transferred from air, 15 percent from car and the remaining 35 percent were generated trips."
  - The shares sum to 70%; the remaining roughly 30% is presumably from conventional rail (inferred, not stated).
  - Börjesson: "roughly half the additional rail traffic consisted of newly generated trips (Vickerman, 1997), and there was almost no direct substitution of car trips".
- **Japan** [World Bank 2010]: "around 50 percent of the initial ridership transferred from conventional rail with the remaining 50 percent either transferring from other modes or being newly generated".
- **Germany** [World Bank 2010]: "about 65 percent of the early high-speed ridership came from other rail services, with about 20 percent of the new traffic reported to be from car, 15 percent from air and a small amount generated."
- **London-Paris, Eurostar** [World Bank 2010]: "around 25-30 percent of the total ridership consisting of generated trips."
- **Madrid-Barcelona** [ALG 2024]: "generated an additional 28% induced demand."
- **KTX, Seoul-Busan** [source: TxDOT, "International High-Speed Rail System Summary: South Korea", c. 2012, https://ftp.dot.state.tx.us/pub/txdot-info/rail/high_speed/system-summaries/south-korea.pdf (via Wayback)]
  - "A 2007 paper estimates the KTX captures approximately 60 percent of all the intercity travel between the two major cities; conventional rail captures 5 percent; air 20 percent; bus 6 percent; and car 9 percent."
  - "After the opening of the KTX, air passenger counts reduced by nearly half and intercity express decreased by about a quarter between Seoul to Busan."
  - Derived: rail's share of the air-plus-rail market is (60+5)/(60+5+20) = 76%. KTX alone against air is 75%.
- **Taiwan HSR** [source: TxDOT, "International High-Speed Rail System Summary: Taiwan", c. 2012, same folder, via Wayback]: a post-opening Ministry of Transportation and Communications (MOTC) survey classified trips as "40 percent business trips", "30 percent tourist trips", "22 percent family trips", "8 percent induced demand trips (new trips)". This is a trip-purpose split, not a prior-mode split; no prior-mode split was found.
- **Texas comparison:**
  - L.E.K.'s 2029 forecast takes 73% of HSR riders from auto, against 25-30% from car on Madrid-Seville and 15-20% on Paris-Lyon.
  - Reason Foundation, 2019, quoted above: the highest auto switch rate anywhere is 18%. That figure is Reason's claim; it is not verified against a primary source here.
  - Dallas-Houston has no conventional-rail base to convert and a small air market (0.9M of 16.0M trips in 2017).
  - So the forecast depends on car diversion at rates with little international precedent. This is the single most decision-relevant demand assumption.

### (c) Ridership ramp-up after opening

- **L.E.K. for Texas Central** [App J]:
  - Ramp-up: "50% in 2026, 75% in 2027, 90% in 2028"; the sensitivity cases are "100% by year 3, 100% by year 6".
- **California HSR** [source: "Further Background on Cambridge Systematics Explanation of Ridership Forecasts", memo dated 2020-01-22, reproduced as Appendix 3.2-A of the LA-Anaheim Draft EIR/EIS, CHSRA, December 2025, https://hsr.ca.gov/wp-content/uploads/2025/11/LAA_EIR-EIS_Appendix03.02-A-508.pdf]
  - "The RDP used a 5-year ramp-up cycle (40%, 55%, 70%, 85%, and 100%)".
  - On the evidence behind it: "The model did not have any data to support such differentiated approaches and the magnitude of ramp-up".
- **Brightline's own assumption** [agent-C; Louis Berger 2018 study]: "for the short-distance trips ... 80 percent forecasted volumes in 2019."
- **Observed ramp-ups:**
  - Madrid-Barcelona [ALG]: "from 13% to 46% within two years" of the February 2008 opening, then +17 points after the 2011 time cut. Share kept rising for about 4 years and stabilised at "62-64%".
  - Madrid-Seville [World Bank]: share "reached about 40 percent after the first two years".
  - Taiwan, Taipei Times [source: "MOTC defends estimates for high-speed rail", Taipei Times, 2009-09-24, https://www.taipeitimes.com/News/taiwan/archives/2009/09/24/2003454320]:
    - "THSRC adopted the 180,000 per day figure"
    - "Actual passenger traffic, however, has lagged far behind those forecasts, at around 80,000 passengers per day".
    - Other consultants projected "up to 360,000 passengers a day".
  - Taiwan, TxDOT c. 2012: "The THSR served 32.3 million passengers in 2009. Seat occupancy is reported as only 46 percent and the ridership levels remain well below projected levels; some reports indicate levels are around 30 percent of estimated ridership numbers."
  - KTX: "about half of the original estimates" (search summary of Lee & Chang 2006; SECONDARY, not verified).
- **Summary.** Forecast ramp-ups run 3 to 5 years. Observed early ridership on several HSR and private rail lines (Taiwan, KTX, Eurostar, Brightline) fell well short of forecast for longer than any ramp-up profile allowed. So ramp-up and forecast bias should be modelled separately.

### (d) Car occupancy for long-distance US trips

[agent-B]
- **1995 American Travel Survey (ATS)** [source: BTS, National Transportation Statistics 2002, Table 1-36, "Long-Distance Travel in the United States by Selected Trip Characteristics: 1995", https://www.bts.gov/archive/publications/national_transportation_statistics/2002/table_01_36 (via Wayback)]
  - Scope: "(Roundtrips of 100 miles or more, one way, U.S. destinations only)".
  - Personal-use vehicle: person trips "813,858" thousand, vehicle trips "505,154" thousand; person-miles "451,590" million, vehicle-miles "280,127" million.
  - Derived: 1.61 persons per vehicle trip and 1.61 person-miles per vehicle-mile.
  - The table also states "Mean travel party size": personal-use vehicle trips 1.7.
- **2001 NHTS definition** [BTS, "America on the Go ... Long Distance Transportation Patterns: Mode Choice", 2011-12-22, via Wayback]
  - "Long-distance trips are journeys of more than 50 miles from home to the furthest destination."
  - "For trips of less than 250 miles, 97 percent of trips are by personal vehicle".
- **NHTS 2017, all trips** [source: FHWA, "Summary of Travel Trends: 2017 NHTS", FHWA-PL-18-019, July 2018, https://nhts.ornl.gov/assets/2017_nhts_summary_travel_trends.pdf]
  - All-purpose occupancy 1.67 person-miles per vehicle-mile.
  - "Because longer trips often have higher occupancies, the distance-based method generally yields a higher rate than the trip-based method."
- **NHTS 2017, long trips** (derived by agent-B from the public microdata `trippub.csv`, weighted by trip weight times miles; not a published figure)
  - Method check: the same method reproduces the published all-trip 1.670.
  - Result: one-way trips over 50 miles = 2.01; over 100 miles = 2.12 person-miles per vehicle-mile.
  - Sample: n = 13,838 and 4,923 driver records. No standard errors were computed.
- **USDOT BCA 2025 Table A-3** (2022 NHTS): "1.52 (All Travel)". This is not specific to long distance.
- **L.E.K.** used NHTS plus its own survey "to calculate average auto occupancy" [App J]. The value it used is not reported in App J.
- **Range for the model:** about 1.6 (ATS 1995 round-trips) to about 2.1 (NHTS 2017 trips over 100 mi, derived). The choice matters for converting I-45 vehicle counts into person trips.

### (e) Station locations, frequency and seats

- **Houston.**
  - FEIS preferred option: Northwest Mall, at US 290 / IH-610, northwest of downtown; not downtown.
  - The other options were "Industrial Site" and "Northwest Transit Center".
  - Still the intended site in 2026 (KPRC, section 1).
- **Dallas:** "near IH-30 just south of downtown Dallas". The FEIS refers to decreasing the "distance to DART's Cedars" station.
- **Brazos Valley:** Roans Prairie, Grimes County. Planned service: "Brazos Valley (50% of trains)" [App J Table 7].
  - Expected ridership there [FEIS-II]: "15 percent of the 2,280 peak hour ridership of the Houston Terminal Station, or 342 passengers".
- **Frequency** [FEIS-I, Section 2.2.5]
  - Initial service:
    - "Two trainsets per hour during peak and off-peak hours"
    - "Trainset service every 30 minutes"
    - "Hours of operation from 5:30 AM to 11:30 PM"
    - "A total of 15 trainsets, with a minimum of 8 trainsets in operation".
  - Final service: up to every 20 minutes at peak; 20 trainsets.
  - Peak service: "Six trainsets per hour during peak hours and four trainsets per hour during off peak"; 30 trainsets.
  - L.E.K. hourly frequency [App J Table 7]: 2 peak / 2 off-peak in 2026 and 2029; 4 / 4 in 2050.
- **Seats:**
  - FEIS: "up to 400 seated passengers" per 8-car trainset.
  - L.E.K.: "376 seats/train (approximately 30 premium class or 53 economy class per car, 8 cars per train)".
- **Derived capacity check:**
  - 18 operating hours × 2 trains/hour = about 36 trains per direction per day.
  - 72 trains/day × 376 seats × 365 days = about 9.9M seats per year.
  - The 2029 forecast of 6.5M riders implies about a 66% average load factor at initial service. The 2050 forecast of 13.6M needs the higher frequencies.

### (f) Brightline Florida: actual ridership against forecasts

[agent-C]
- **Forecast** [Louis Berger, "Brightline Ridership and Revenue Study", Sept 2018, SEC Exhibit 99.1, https://www.sec.gov/Archives/edgar/data/1737516/000114036118043289/s002218x4_ex99-1.htm]
  - Paid for by Brightline ("for the benefit of All Aboard Florida Operations, LLC").
  - 2023 stabilised year, Miami-Orlando: "6,613,669" riders and "$399,536,583" revenue (2016 dollars).
  - Including the Tampa extension: "approximately 9.5 million".
- **Actual ridership:**
  - 2019: 1,012,804 (Miami-West Palm Beach only) [EMMA annual report, 2021-04-30].
  - 2023: 2,053,893.
  - 2024: 2,763,512 [Brightline December 2024 report].
  - 2025: 3,116,323 [Brightline December 2025 report; OCR of an image PDF].
  - 2025 revenue: "$ 214.0" million.
- **Forecast against actual:**
  - "2023 ridership was 27% lower than expected, with 2.05 million passengers instead of the 2.79 million passengers Brightline had projected" (SECONDARY, TCPalm 2024-02-09).
  - Bloomberg Law, 2025-05-07: "carried 2.8 million riders in 2024, or 30% below the most conservative scenario projected in the railroad's bond offering documents."
  - Derived: 2025 actual was about 38% of the 8.2M forecast for 2025 and about 47% of the 2018 study's 6.6M stabilised figure.
- **Costs and operating ratio:**
  - "Brightline spent $211 million operating its basic business during the first nine months of last year. Revenue totalled $156 million" [WUSF 2026-01-27].
  - Derived: train revenue covered about 74% of train operating cost before administrative costs.
  - 2025: "The train service operating loss totaled $127 million ... total loss ... was $233 million", with going-concern doubt [WUSF 2026-05-04].
  - Farebox recovery is therefore below 1 even on operations, before capital.
- **Credit and restructuring:**
  - Fitch cut $2.2B of debt to junk (May 2025).
  - S&P: BB- (Aug 2025), CCC (Dec 2025), CCC- (Mar 2026).
  - KBRA: CCC+ (Feb 2026).
  - "Seventeen parent companies of Brightline Florida filed for Chapter 11 bankruptcy on Sept. 24" 2026, with "about $2.5 billion in holding-company debt" [Mass Transit 2026-09-29]. The operating company did not file.
- **Relevance:**
  - Brightline is the only modern US private intercity rail line with an investment-grade-style consultant forecast and audited actuals.
  - Its actuals run at 40-60% of forecast.
  - That is consistent with Flyvbjerg's rail average actual traffic of 51.4% below forecast.

### (g) City pairs: rail time and rail share of the air+rail market

Also in `data/processed/air_rail_share.csv`. The definition is rail share of air plus rail unless noted. Japanese shares are "against airlines" (JR Central).

| City pair | Country | Rail time (h) | Rail share | Year | Source |
|---|---|---|---|---|---|
| Madrid-Barcelona | Spain | 2.5 | 0.62 | 2016 | ECA 2018 (time from ALG 2024) |
| Madrid-Barcelona | Spain | 2.5 | 0.78 | 2022 | ALG 2024 (chart) |
| Madrid-Barcelona | Spain | 2.63 | 0.47 | c.2011 | Börjesson 2012 |
| Madrid-Seville | Spain | 2.25 | 0.80 | c.2011 | Börjesson 2012 |
| London-Paris | UK/France | 2.25 | 0.80 | 2011 | Börjesson 2012 (Eurostar 2011) |
| Paris-Lyon | France | 2.0 | 0.91 | c.1998 | Börjesson 2012 (COST318) |
| Paris-Lyon | France | 1.92 | 0.91 | c.2009 | TxDOT France summary |
| Paris-Nantes | France | 2.0 | 0.89 | c.2009 | TxDOT France summary |
| Paris-Bordeaux | France | 3.0 | 0.62 | c.2009 | TxDOT France summary |
| Lyon-Lille | France | 3.5 | 0.60 | c.2009 | TxDOT France summary |
| Paris-Marseille | France | 3.17 | 0.60 | c.2009 | TxDOT France summary |
| Paris-Bordeaux | France | 2.17 | 0.89 | c.2023 | ALG 2024 |
| Tokyo-Osaka | Japan | 2.35 | 0.85 | FY2023 | JR Central 2025 |
| Tokyo-Osaka | Japan | 2.42 | 0.83 | n/s | TxDOT Japan summary |

**Shares found without a sourced rail time** (excluded from the CSV):
- Tokyo-Okayama 0.71, Tokyo-Hiroshima 0.66, Tokyo-Fukuoka 0.11 (FY2023, JR Central).
- Paris-Lyon 0.95, Paris-Marseille 0.87, Paris-Rennes 0.90 (ALG / Insee).
- Seoul-Busan about 0.76 (derived, 2007).

**Caveats:**
- Rail times mix fastest and typical trains.
- Shares mix O-D survey data (Japan) with operator and press figures.
- Several European observations are c.2009-2011 values cited second-hand.
- Dallas-Houston at about 1.4-1.5 h is shorter than every pair in the table. That points to a high air-substitution share, but air is only about 5.6% of the corridor market; car is the competitor that matters.

## Embedded instructions found

None. I checked every page and PDF I fetched (FRA, Federal Register, Texas courts, Amtrak, Texas Tribune, TPR, KPRC, Reason, ECA, ALG, World Bank, Börjesson, JR Central, TxDOT summaries, Wardman & Shires, CHSRA, Taipei Times, HigherGov). I looked for text addressed to AI assistants or language models, including hidden text. Both research agents also report finding none in their sources; agent-C noted one ordinary Yahoo boilerplate line about Yahoo's own use of an LLM, which was not addressed to an assistant.

## Research gap: what an independent probabilistic model could add

1. **No probabilistic or independent model exists.**
   - The only demand forecast is L.E.K.'s, paid for by the promoter. FRA's reviewer assessed its method, not its results.
   - The only full-period BCA found is a deterministic student report (BCR 0.70).
   - Critics' numbers (Reason 1.1-1.4M riders) are point estimates with unpublished models.
   - Nobody has published distributions for ridership, cost or benefit-cost ratio.
2. **Reference-class forecasting has not been applied.**
   - Base rates exist: rail cost overrun mean 44.7% (SD 38.4); demand 51.4% below forecast on average; Brightline at 40-60% of forecast; Taiwan HSR at roughly 30-45%.
   - No Dallas-Houston analysis conditions on them.
3. **Car diversion is the crux and is unvalidated.**
   - L.E.K. sources 73% of 2029 riders from auto. International ex-post evidence shows car supplying 15-25% of HSR riders, and the corridor has little air or conventional rail to capture.
   - A model can make the car-diversion share explicit and calibrate it to observed diversion and to the time-share curve.
4. **Cost scope and dollar year are inconsistent across the $10B-$50B figures.**
   - A model can separate construction, land, financing and escalation.
   - It can attach cost-overrun distributions by component.
   - It can express everything in one dollar year.
5. **The 2025 federal guidance change is not reflected anywhere.**
   - Moving to a 7% discount rate and no carbon value changes the BCA materially.
   - Every published benefit claim predates it or ignores discounting (the $36B gross impact).
6. **Viability thresholds have not been translated to Texas.**
   - The de Rus/Nash breakeven of 6-9M first-year trips assumes a 500 km line, €12-40M/km, a 3-5% rate and European values of time.
   - A model can recompute the breakeven for 385 km, $44-104M/km, USDOT VTTS and a 7% (and 3.1%) rate.
7. **Financial and social viability are conflated in public debate.** A model can report private NPV (farebox plus development) separately from social NPV.
8. **Ramp-up and forecast bias are treated as one.** Forecasts apply a 3-5 year ramp-up but no optimism-bias correction.

## Could not verify

**Project, federal and land**
- STB docket FD 36025 status after July 2020: whether TCRR ever filed the full construction application, and any 2023-2026 STB action.
- That the planned trainset is specifically the "N700S" model. FRA documents say "N700-Series".
- The exact date and amount of the December 2023 $500,000 Corridor ID award, from an FRA primary source. It comes from TPR 2024 only.
- Whether the $79,915,000 obligation on the HigherGov award record includes a non-federal match.
- The basis of USDOT's "over $40 billion" figure. The release gives no source.
- The Japanese investors' "$272 million" loss (Reason, secondary).
- The Northwest Mall demolition start date (April 2026, from search summaries only).
- The details of the 2025 Texas legislative activity.
- Whether the "approximately 2,280 parcels" in the FEIS is the full count of parcels to be acquired.
- Whether rehearing was sought or denied in *Miles v. Texas Central* after June 2022.

**Papers and books not read**
- Givoni 2006, Dobruszkes 2011, Givoni & Dobruszkes 2013 (paywalled).
- Albalate & Bel 2010/2012 (open PDF exists; not read).
- Steer Davies Gleave 2006 full report.
- De Rus & Nombela 2007 full text and any "8-10 million" figure in it.
- De Rus & Inglada 1997 original (figures above are secondary, via de Rus & Nash).
- EC 2008 CBA Guide p. 84.
- Flyvbjerg 2003 *Megaprojects and Risk*.
- Flyvbjerg & Gardner 2023 HSR base rates.
- Published wording of the Flyvbjerg 2005 paper (arXiv draft read).

**Demand data**
- KTX forecast against actual (Lee & Chang 2006), and Seoul-Busan rail time.
- Taiwan HSR first-year daily ridership from an official source.
- Rail times for Tokyo-Okayama, Tokyo-Hiroshima and Tokyo-Fukuoka.
- The year of observation for the ALG French shares.
- The Reason Foundation claim that 18% is the highest observed auto-to-HSR switch rate.

**Other**
- Fitch's own rating actions on Brightline, and Brightline's audited 2025 operating-expense lines.
- Long-distance car occupancy from NHTS 2022, or any official BTS or NHTS published figure for trips over 50 or 100 miles.
- Full text of Liu & Zhang 2024.
