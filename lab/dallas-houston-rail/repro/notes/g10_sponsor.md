# G10 (C10.4): stations and the sponsor's studies

Compiled 2026-12-03. All access dates are 2026-12-03. Reference numbers [n] point to the list at the end.

## How to read this file

- **Quotes are verbatim.** Each one carries a label:
  - **byte-checked (me):** I grepped the quote from raw text I downloaded (pdftotext, or HTML with the tags stripped).
  - **byte-checked (agent):** a research subagent grepped it from its own downloads. I re-grepped a sample from its files and all of them matched: SB 977, HB 2003, the GAA rider in 85R, 88R and 89R, the STB 2020 decision, the Insight summary, the Texas Central facts page, the Reason NDA quote, the JOIN document, the CID lists and Texas Tribune 2024-12-10. I did not re-check the rest.
  - **via WebFetch:** the quote came back through a summarizing model and is not byte-checked.
  - **from g0:** taken from `notes/g0_literature.md`. That file states its own checks.
- **Blocked sites.** `railroads.dot.gov` blocks direct downloads. The FRA documents were read through Wayback raw snapshots, and each such entry says "via Wayback". The SHA-256 hashes of my copies are in the reference list.
- **Text aimed at AI systems.** I found none in anything I fetched. I scanned all the FEIS text, Appendix H, the Federal Register ROD and the Texas Tribune HTML for phrases such as "ignore previous", "language model" and "AI assistant". The only hits were false positives: a commenter named Claude in the Appendix H comment tables, and "as an airline ticket". Every WebFetch call reported none. The subagent also reported none; its only hit was "Claude ISD", a school district, in the appropriations tables.

---

## Part A. Stations

### A1. Did the sponsor's studies choose the station sites? Yes.

The sponsor (TCRR) proposed the station areas and identified the specific sites. FRA screened the alignments and then adopted the sites the sponsor proposed. In its Level I screening, FRA dropped the downtown Houston alignments, citing environmental impacts and costs it took from the sponsor's 2015 Last Mile Analysis Report.

- **The sponsor ran the screening.** FEIS Ch. 2, p. 2-29 [1] (byte-checked, me): "Three station alternatives were evaluated in Dallas and eight station options were evaluated in Houston. No intermediate station alternatives were evaluated during the alternatives analysis ... The station options were evaluated by TCRR using the following criteria: access to existing transportation and roadway networks and development opportunities."
  - Footnote 22 names the source: "Texas Central High-Speed Railway, Last Mile Analysis Report, March 27, 2015".
- **Dallas.** FEIS p. 2-31 [1] (byte-checked, me): "Based on this connectivity, as well as property acquisition and development opportunities, TCRR proposed Dallas Station Alternative Location A to FRA. FRA adopted and carried forward Dallas Station Alternative Location A for further independent evaluation in this EIS."
- **Houston, downtown eliminated.**
  - FEIS p. 2-26 [1] (byte-checked, me): "Given the prohibitive construction costs to build the DH potential alignment alternatives and the environmental impacts noted above, FRA eliminated DH-1 and DH-2 from further consideration for this Project."
  - The cost basis is footnotes 17 and 18, which cite the TCRR Last Mile Analysis Report.
  - FEIS p. 2-31: "This eliminated Houston UC Station Alternative Location C, which would support downtown Houston."
- **Houston, Location B chosen.** FEIS p. 2-31 [1] (byte-checked, me): "only Houston UC Station Alternative Location B provided potential connections to expanded transit services or existing transit facilities with their proximity to the Northwest Transit Center ... TCRR proposed Houston UC Station Alternative Location B. As part of the development of Houston UC Station Alternative Location B, TCRR identified three potential station sites within the area."
- **Brazos Valley.** FEIS ES [1] (byte-checked, me): "TCRR identified one Dallas Terminal Station near IH-30 just south of downtown Dallas, one Brazos Valley Intermediate Station near SH 30 and three Houston Terminal Station Options".
- **Order of events.**
  - Texas Central announced the Dallas site on 2018-01-29 [43] and the Northwest Mall site on 2018-02-05 [40]. Both announcements fell during the Draft EIS comment period, which ran from 2017-12-22 to 2018-03-09 [5].
  - ROD [5] (byte-checked, me): "The Draft EIS did not identify a preferred Houston Terminal Station option."
  - The Final EIS (May 2020) named Northwest Mall as preferred.
- **The other two Houston options were also at the mall area.** Texas Tribune 2018-02-05 [40] (byte-checked, me): "All three were at or near the mall."

### A2. Approved station sites

The Record of Decision is the final rule 85 FR 69700. It was issued 2020-09-10 and published 2020-11-03 (dates from g0). FRA's decision was to publish the safety rule. The ROD did not "approve" station sites as such. It named the FEIS Preferred Alternative, including the Northwest Mall option, as environmentally preferable.

ROD [5] (byte-checked, me): "FRA finds that Build Alternative A (comprised of Segments 1, 2A, 3A, 4, and 5) and the Houston Northwest Mall Terminal Station Option, which were identified as the Preferred Alternative in the Final EIS, are the environmentally preferable alternatives".

| Station | FEIS location (verbatim, byte-checked, me) | Size | Lat, lon used | How the coordinate was set |
|---|---|---|---|---|
| Dallas Terminal | "south of IH-30 (south of downtown Dallas), between South Riverfront Boulevard and the UPRR ROW west of Lamar Street, in an area known as the Cedars District" [1, p. 2-31]; "on the south side of downtown Dallas near IH-30 and Lamar Street" [1, ES] | "approximately 90-acre" [1, ES] | 32.767, -96.802 | Derived by me: the approximate centre of the strip bounded by I-30, S. Riverfront Blvd and the UPRR line, from OSM street and rail geometry [46]. Uncertainty about ±0.5 km. Texas Central's 2018 release puts the station "between South Riverfront Boulevard and Austin Street" (via WebFetch) [43]. |
| Houston Terminal, Northwest Mall option (preferred) | "would use the abandoned site of the Northwest Mall at US 290 and IH-610. The station would be located west of IH-610, north of Hempstead Road and south of West 18th Street." [1, p. 2-33] | "approximately 60-acre" [1, ES] | 29.7991874, -95.4538700 | OSM way 123682524, the "Northwest Mall" building centroid, via Nominatim [46] |
| Brazos Valley Intermediate | "located northwest of the intersection of SH 30/SH 90 in Grimes County in the community of Roans Prairie. This station would be approximately 25 miles east of Bryan/College Station and 25 miles west of Huntsville." [2, p. 3.11-77] | "approximately 115-acre" [1, ES] | 30.5845417, -95.9440983 | OSM node 224789414, the TX 30 / TX 90 junction, via Overpass [46]. The station lies northwest of it, within about 1 km. |

- **FEIS distances to nearby cities.** FEIS Ch. 4 [2] (byte-checked, me): Brazos Valley "would be 25.6 miles east of Bryan-College Station, Texas (the location of Texas A&M University) and 26.5 miles west of Huntsville, Texas (the location of Sam Houston State University)". The FEIS does not say whether these are road or straight-line miles.
- **Coordinates.** Neither the FEIS nor the ROD gives latitude and longitude. The CSV `data/processed/g10_stations.csv` holds the coordinates, the source URLs and the quotes.
- **Distance to the transit center.** The Northwest Mall point is 1.7 km (1.1 mi) in a straight line from the METRO Northwest Transit Center bus stop (OSM node 12487890701; derived). The Texas Tribune [40] gives "about 1.5 miles", probably by road (byte-checked, me).

### A3. Distances to job centers

**Method**
- Straight-line distances are haversine distances on a sphere of radius 6371.0088 km.
- They come from a script I wrote, `$TMPDIR/g10/scripts/g10_distances.py` (here `/tmp/claude-1000/g10/scripts/g10_distances.py`; scratch, may be cleared). The coordinates and their OSM object IDs are in `data/processed/g10_station_distances.csv`, so the numbers can be recomputed from the CSV alone.
- Job-center points are OSM named objects from the Nominatim search [46]. Most are `place=suburb` or district polygons. Airports are aerodrome centroids. Bryan and Huntsville use the county courthouses, and Texas A&M uses the Academic Building.
- These are one point per center. A center's jobs spread over several km, so read each distance as ±1-2 km.

**Road distances**
- No official source gives road distances between these pairs.
- The table below adds road distances from the public OSRM demo router on OpenStreetMap data [47]. That is a computed route, not a published figure.
- OSRM minutes are free-flow, with no traffic, so they understate peak times. They are not in the CSV and should not be cited as sourced.

| Station | Job center | Straight km | Straight mi | OSRM road km | OSRM road mi | OSRM free-flow min |
|---|---|---|---|---|---|---|
| Houston (Northwest Mall) | Downtown Houston | 9.8 | 6.1 | 13.3 | 8.3 | 15 |
| Houston (Northwest Mall) | Energy Corridor (I-10/SH 6) | 15.9 | 9.9 | 18.5 | 11.5 | 16 |
| Houston (Northwest Mall) | Galleria / Uptown | 6.0 | 3.7 | 7.0 | 4.4 | 8 |
| Houston (Northwest Mall) | Texas Medical Center | 11.3 | 7.0 | 16.6 | 10.3 | 18 |
| Houston (Northwest Mall) | Greenway Plaza | 7.9 | 4.9 | 11.4 | 7.1 | 13 |
| Houston (Northwest Mall) | Westchase | 12.9 | 8.0 | 19.3 | 12.0 | 18 |
| Houston (Northwest Mall) | Greenspoint | 16.6 | 10.3 | 23.9 | 14.8 | 22 |
| Houston (Northwest Mall) | Bush Intercontinental (IAH) | 23.6 | 14.7 | 38.2 | 23.8 | 35 |
| Dallas Terminal | Downtown Dallas | 1.5 | 0.9 | 2.1 | 1.3 | 3 |
| Dallas Terminal | Uptown Dallas | 3.8 | 2.3 | 4.4 | 2.7 | 7 |
| Dallas Terminal | Las Colinas | 20.3 | 12.6 | 23.3 | 14.4 | 20 |
| Dallas Terminal | Legacy (Plano) | 35.0 | 21.7 | 37.1 | 23.1 | 29 |
| Dallas Terminal | DFW Airport | 26.9 | 16.7 | 33.8 | 21.0 | 28 |
| Dallas Terminal | Dallas Love Field | 9.7 | 6.0 | 11.6 | 7.2 | 15 |
| Brazos Valley | Texas A&M campus | 38.1 | 23.7 | 43.6 | 27.1 | 35 |
| Brazos Valley | Downtown Bryan | 42.0 | 26.1 | 44.1 | 27.4 | 33 |
| Brazos Valley | Huntsville | 40.6 | 25.3 | 42.7 | 26.6 | 30 |

**What the distances say**
- The Dallas station sits at the edge of downtown, 1.5 km from its center.
- The Houston station is 6-16 km from every major Houston job center and 24 km from IAH.
- The nearest Houston centers are Uptown/Galleria at 6.0 km and Greenway at 7.9 km. Downtown is 9.8 km away and the TMC 11.3 km.
- Brazos Valley is about 24-26 mi in a straight line from each city it serves. That matches the FEIS's "approximately 25 miles".

### A4. Jobs at the Houston (and other) centers

**Published counts.** Districts define their areas and their measures differently, so these numbers cannot be compared with each other.

| Center | Figure | Source | Label |
|---|---|---|---|
| Texas Medical Center | "120,000+" "total employees" | TMC, "About TMC", undated page, footer © 2026 [48] | via WebFetch |
| Energy Corridor | "Employers in the Energy Corridor support 112,000 jobs and pay $8.3 billion in annual wages." The page attributes it to an Impact DataSource economic impact assessment for the district. | Energy Corridor District, "March District Happenings 2026" [49] | via WebFetch. The same district's June 2026 newsletter reports a "daytime population" of about 73,000 employees (search snippet only, not verified). |
| North Houston District (Greenspoint) | "2,800 businesses, 35,000 employees and 46,500 residents" | North Houston District, "About", undated [50] | via WebFetch |
| Downtown + TMC + Greenway | "these three employment centers account for as many as 450,000 jobs"; TMC "employs 93,000 people" | City of Houston Planning, Loop 610 jobs page. It cites H-GAC, and its citation is dated 2013 [51]. | via WebFetch; dated |
| Uptown / Galleria | No worker count. The page says "Approximately 2,000 companies call Uptown home" and "more than 28 million square feet of commercial office space". | Uptown Houston District, "Why Uptown?" [52] | via WebFetch |
| Downtown Houston, Westchase | No primary current count found. A "150,000 employees" figure for downtown circulates through Wikipedia. | | not verified |

**Consistent count: Census LEHD LODES 8, 2024 workplace file** [45]
- Data:
  - Jobs are `C000`, all jobs, in `tx_wac_S000_JT00_2024.csv.gz` (created 2026-10-14).
  - Each block is placed at its internal point from `tx_xwalk.csv.gz`.
  - The count is all jobs whose block point lies within 1, 2 or 3 km of each point.
- This is my own derivation, not a published figure.
- Caveats:
  - The circles do not follow district boundaries, and they overlap, so never add them together.
  - LODES covers UI-covered and federal jobs, not the self-employed.
  - LODES assigns a firm's jobs to the location it reports for, and some employers report many sites at one address. One example, inside the 1 km circle around the Northwest Mall point: block 482015110012002 holds 7,773 jobs, 7,660 of them in manufacturing (NAICS 31-33). Northwest Mall's 1 km count is probably inflated by such reporting.
  - The IAH figure is almost all one block: 18,971 jobs, 15,145 of them in transportation.
  - Texas A&M's count looks low at 1 km. That is probably the same effect, and I did not check it.

| Point | Jobs within 1 km | 2 km | 3 km |
|---|---|---|---|
| Downtown Houston | 159,248 | 190,738 | 221,458 |
| Texas Medical Center | 96,576 | 132,098 | 176,800 |
| Greenway Plaza | 66,105 | 92,291 | 123,446 |
| Galleria / Uptown | 53,438 | 101,745 | 164,215 |
| Westchase | 18,297 | 60,363 | 84,530 |
| Energy Corridor point | 12,658 | 27,540 | 55,438 |
| Greenspoint | 11,350 | 34,718 | 49,133 |
| IAH | 19,398 | 23,217 | 23,604 |
| **Houston station (Northwest Mall)** | 20,602 (see caveat) | 41,868 | 63,647 |
| Downtown Dallas | 108,434 | 174,560 | 249,104 |
| Uptown Dallas | 29,804 | 168,898 | 288,394 |
| Las Colinas | 24,498 | 66,924 | 101,148 |
| Legacy (Plano) | 35,947 | 93,699 | 137,312 |
| DFW Airport | 35,630 | 35,771 | 39,972 |
| Love Field | 24,189 | 31,517 | 51,205 |
| **Dallas station** | 3,643 | 87,448 | 178,102 |
| Texas A&M (Academic Building) | 2,019 | 27,621 | 34,108 |
| Downtown Bryan | 5,819 | 8,242 | 17,673 |
| Huntsville | 5,116 | 7,832 | 22,628 |
| **Brazos Valley station** | 12 | 34 | 46 |

- **Note on the Energy Corridor.** The OSM "Energy Corridor" point sits north of I-10. The district's large office campuses spread along I-10 between SH 6 and Kirkwood, so the radius count understates the district. The district's own figure is 112,000.
- **Reading.**
  - Within 2 km, the Dallas station reaches downtown Dallas (87,000 jobs).
  - The Houston station reaches about 42,000 jobs within 2 km, part of them a reporting artifact.
  - Houston's largest centers (downtown about 191,000 jobs within 2 km of its point, TMC 132,000, Uptown 102,000, Greenway 92,000) are all 6-11 km away.

### A5. Transit links in the FEIS

**Dallas**
- **Light rail.** "The Dallas Terminal Station would be situated between two DART light rail stations − Convention Center and Cedars – both of which are served by the Red and Blue Lines." [2, Sec. 3.11]
- **Pedestrian bridges.** There is "potential for a pedestrian bridge of approximately 1,900 feet that would extend east toward the DART Convention Center station" [2, p. 3.11-48].
- **Capacity concerns.** "there could be occasional capacity issues at peak periods at the Convention Center and Cedars DART stations ... During non-peak periods, the less frequent light rail train services may not be sufficient to absorb disembarking HSR passengers." [2, p. 3.11-47]
- **No transit expansion planned.** "there are no current planned or programmed expansions of DART, TRE or light rail operations." [1, ES fn 15]
- **Possible extensions.** The TRE could be extended from Union Station, and DART's second downtown line "could be extended south towards the proposed terminal" [2, p. 3.11-48]. Those are possibilities, not commitments.
- **Amtrak transfer.**
  - "Texas Central would provide a transfer service between the Dallas Terminal Station and the Dallas Union Station ... The approximately 0.8 mile one-way trip".
  - Amtrak estimates "approximately 4,000 to 4,500 passengers ... by the year 2026 ... 16,100 by the year 2035" [2, p. 3.11-48].
- **Parking.** "parking needs of 6,340 parking spaces. This analysis accounts for rental car facility parking needs." [2, p. 3.12-3]

**Houston (Northwest Mall)**
- **No high-capacity transit nearby.** "The Houston Terminal Station options would be expected to experience 2 percent non-motorized access due to the lack of a high-capacity transit network in the vicinity of the stations." [2, Sec. 3.11, p. 3.11-93]
- **Bus service.** "It would be anticipated that METRO's bus service would be increased or rerouted to provide better access to the Houston Terminal Station. TR-MM#3: Transit Coordination requires TCRR to coordinate directly with METRO".
- **Northwest Transit Center.** It is served by 12 METRO bus routes (Table 3.11-33). The pedestrian bridge to it is part of the Northwest Transit Center option, not the preferred Northwest Mall option.
- **The Northwest Mall option itself** would get "approximately 700 feet of new pedestrian bridge that would connect the platform to Parking Zones 1 and 2" [2, p. 3.11-94].
- **Planned transit** (Table 3.11-35, "Planned Transportation Projects in Harris County Study Area"):
  - "Uptown-Galleria Line Extension to Hempstead Intermodal Terminal (HSR Houston Terminal Station)", high-capacity transit, year 2035, 0.5 miles, $60M.
  - "Inner Katy Corridor Extension", 2026, 7 miles, $420M.
  - "Uptown Bus Rapid Transit", 2020, 5 miles, $625M.
- **METRONext.** It "includes ... improved transit connections to the Houston Terminal Station. METRO is currently further defining the projects that would connect to the Houston Terminal Station and these projects have not been formally defined or approved." [2, Table 3.11-1]
- **Whether these projects were later built or cancelled:** not checked.
- **Amtrak shuttle.**
  - The FEIS describes a "shuttle service between the Houston Terminal Station and the downtown Amtrak Houston station".
  - Amtrak estimates "approximately 1,100 to 1,200 passengers ... by the year 2026 ... 4,400 by the year 2035" [2, p. 3.11-93].
- **Parking.** "parking needs at the all three Houston Terminal Station options would require 7,580 parking spaces." [2, p. 3.12-4]

**Brazos Valley**
- **Bus service.** "Currently, the Brazos Transit District does not have consistent service to this proposed station, but the agency is developing a service plan."
- **University shuttle.** "The implementation of a shuttle route between the university and the station site is a reasonably foreseeable action" [2, p. 3.11-78].
- **Parking.** "1,280 parking spaces would be provided." [2, p. 3.12-4]

### A6. Access and egress assumptions

**Who drives to the station (FEIS, TCRR and AECOM tables; all byte-checked, me)**
- **Dallas.**
  - "Approximately 96 percent of the trips to the Dallas Terminal Station would be by motor vehicle" [2, p. 3.11-44].
  - Peak-period motor-vehicle trips (Table 3.11-39, source "TCRR 2019"): drive and park 238, rental car 95, pick-up/drop-off 456, taxi and bus 714; total 1,503.
  - "It is anticipated that 4 percent of access to the Dallas Terminal Station would occur via non-motorized modes" [2, p. 3.11-48].
- **Houston, Northwest Mall.**
  - Table 3.11-56 (source "AECOM 2019"): drive and park 313, rental car 104, pickup/drop-off 436, taxi and bus 572; total 1,425.
  - Non-motor-vehicle modes "would be expected to account for less than 4 percent of HSR access" [2, p. 3.11-86].
  - Section 3.11's transit text says "2 percent non-motorized access" [2, p. 3.11-93]. The two figures are inconsistent within the FEIS.
- **Brazos Valley.**
  - "TCRR has assumed ridership for the Brazos Valley Intermediate Station would be 15 percent of the 2,280 peak hour ridership of the Houston Terminal Station, or 342 passengers."
  - Table 3.11-49 total is 441 vehicle trips, split 60% west on SH 30 (toward College Station), 20% east, and 10% each north and south on SH 90.
  - The per-mode columns of that table do not add up in the PDF text layer, so I report only the totals and the direction shares.
  - "less than 2 percent non-motorized access" [2, pp. 3.11-77, 3.11-78].

**L.E.K.'s mode-choice model (FEIS Appendix J, AECOM's summary; byte-checked, me [3])**
- Rail access: "all TCHST travelers would access the station via auto" (assumed "similar to the airport trips").
- Drive times: "Intra-city driving (access/egress) – calculated using peak travel times (7AM-10AM and 4PM-7PM) between zone centroids and stations using TomTom drive time data."
- Rail station time: "L.E.K. assumed it to be 17 to 25 minutes (45% of travelers were assumed to park at the station, and were given the higher time estimate, with the remainder given the lower time estimate)."
- Rail processing: "Security is assumed to take 5 minutes, dwell time of 5-10 minutes, and boarding time of 5 minutes, for a total assumed processing time of 20 minutes."
- Air terminal time: "35-57 minutes"; air processing "69 minutes"; DAL-HOU flight "64 minutes ... plus 8 minutes of delay".
- Totals: "The average OD total travel times by mode are 272 minutes for auto, 267-291 minutes for air, and 177 – 203 minutes for TCHST."
- Access cost: "calculated as the auto total cost for the access/egress distance of the trip."
- Not published: the zone system, the per-zone access times and the station-level ridership. App J gives only these summaries.

---

## Part B. What the sponsor-side documents contain and omit

**How "omits" was checked**
- For the FEIS, I ran text searches over Main Text Vol. I and II [1, 2], Appendix J [3] and Appendix H Set 1 [4]. Searched terms: "benefit-cost", "cost-benefit", "cost benefit", "financing plan", "financial plan", "financial feasib", "financial viab", "economic viab", "reference class", "optimism bias", "monte carlo", "probabilistic", "fare".
- I did not search Appendices D, E, F, G, I, K and L. Appendix F, TCRR's conceptual engineering report, was not on Wayback. So "not found" for the FEIS means "not found in the parts searched".
- "Not verified" means I could not check the document itself.

| Document | Contains | Omits, or not found | Check |
|---|---|---|---|
| **FRA Draft EIS** (Dec 2017; comment period 2017-12-22 to 2018-03-09) | Six Build Alternatives and three Houston options. Build Alternative A preferred; "The Draft EIS did not identify a preferred Houston Terminal Station option" [5]. Ridership "4.4 million in 2026 and 7.2 million in 2040" [2, fn 14]. "25,309 comments from approximately 6,000 individuals" [5]. | Per FRA's comment responses: "in the Draft EIS passenger ridership numbers were incorrectly assumed to represent round trips" [4]. Station preference in Houston. | The DEIS itself was **not read**. Its contents are taken from the FEIS and ROD. Any other omission is not verified. |
| **FRA Final EIS** (2020-05-29) [1, 2] | Route, structures and stations (A2). Station access, parking and transit (A5, A6). Trip time 80/84 min (g0). TCRR capital estimate "$16 billion and $19 billion ($2019)", construction "$16.8B +/- $1.5B" (g0). Economic impact by RIMS II multipliers: construction "employment earnings of up to $10.8 billion in the State of Texas, spurring an additional $359 million in state and local tax revenue" [2, p. 3.14-25]; operations sales tax "approximately $6.3 million annual ... for the state" [2, p. 3.14-27]. Environmental justice section (Sec. 3.18). Property-tax impact under "High, Low, and Probabilistic" scenarios [2, Sec. 3.14]. | **Benefit-cost analysis:** not found. FRA: "economic viability is an objective of TCRR, not a component of the Project Purpose" [1, fn 17]. **Financing plan:** not found; FRA calls it "a privately financed project" [4]. **Fares:** not in the main text; they appear only in App J, "$130 to $180 ... assumed by L.E.K." [3]. **Uncertainty:** only the cost "+/-" ranges, the ridership sensitivity in App J (below) and the property-tax scenarios; no project-level risk or probabilistic analysis found. **Reference-class or forecast-error adjustment:** not found. **Distribution of costs, fares or user benefits by income:** not found; the EJ section covers environmental burdens. **Public model:** none; the ridership reports are not in the FEIS [3]. **Economic impact method** counts construction spending as a gain, so it is not a welfare measure. | Text search as described above; quotes byte-checked (me) |
| **FEIS App. J**, AECOM memo to FRA, 2019-11-07 [3] | Summary of L.E.K. method and outputs: 2.8M (2026), 6.5M (2029), 13.6M (2050) trips; mode shares; sources of riders (73% from auto in 2029); induced demand 12.5%; growth 2.2-2.5%/yr; "243 overall scenarios tested", range "+/- 18%" (g0); access assumptions (A6); fares $130-180. | "This review does not constitute a validation of the model results but simply an assessment of the methodology." No zone data, no coefficients, no survey microdata, no code. No reference-class or forecast-error adjustment found. | byte-checked (me) |
| **FEIS App. H**, FRA responses to DEIS comments [4] | "NEPA does not require FRA to evaluate TCRR's economic or political feasibility of the Project." "TCRR has not submitted an application for DOT credit assistance for the Project." "the Project is not receiving funding or financing from the state of Texas or any local public entities". FRA "continued to use, TCRR's ridership estimate (5-7 million passengers per year) in both the Draft EIS and Final EIS". | No financial feasibility analysis, by FRA's own statement. | byte-checked (me), Set 1 of 3 |
| **Record of Decision**, final rule 85 FR 69700 (issued 2020-09-10, published 2020-11-03) [5] | Environmentally preferable alternative (A2); mitigation; reconciliation of TCRR's $30B (April 2020) with the FEIS $16-19B (g0). | "it is outside FRA's regulatory scope to consider the economic viability of a specific railroad project". "the analysis performed under E.O. 12866 as part of the NPRM and this final rule do not rely on ridership estimates or other projections of demand." No BCA of the project; the E.O. 12866 analysis covers regulatory burden only. | byte-checked (me) |
| **L.E.K. Consulting ridership reports** (June 19, 2018; updated March 25, 2019; June 20, 2019 sensitivity addendum) | Known only through App J [3]; a Texas Central "Ridership Brochure 2018 Update", headed "MARKETING CONTENT" (Wayback): "In January 2016, Texas Central appointed L.E.K. Consulting to conduct a study" and "OVER 6 MILLION PASSENGERS ARE FORECAST TO USE THE TEXAS HIGH-SPEED TRAIN BY 2029 AND 13 MILLION PASSENGERS BY 2050" [29]; and press: NBC DFW 2016, "Five million passengers annually could make the trip by the year 2026" [32]. | **The full report is not public.** No public copy and no PIA/FOIA release found. Reason (2017): "Texas Central said it would only provide access to the data if I signed a non-disclosure form" [30]. Texas Central's 2017 reply: "He was also offered full access to the reports and he chose not to use or reference them." [31]. NBC DFW: "Texas Central paid for the study, and critics argue the company did not release enough details on how it was conducted." [32] | byte-checked (agent); absence is "not found", not proven |
| **Texas Central economic impact**, Insight Research Corporation (Allen, TX), executive summary dated 2015-10-13, "Prepared for: Texas Central Partners, LLC" [27] | "Cumulative Economic Impact, 2015 through 2040: $36.3 Billion"; "Average Annual Construction Impact, 2018 through 2021: $4.3 Billion"; "1,086 new direct jobs and 4,283 indirect jobs"; "Tax Revenue Benefit of the HSR, 2015 through 2040 $3.11 Billion". Uses BEA multipliers. The company's facts page (Wayback 2020-12-17) [28]: "an estimated $36 billion in economic benefits over its first 25 years in the form of direct spending during construction, employee payroll and spending"; "an estimated 10,000 direct jobs per year during construction and more than 1,500 direct permanent jobs"; "an estimated $2.5 billion in taxes"; "financed with a blend of debt and equity". | Only the executive summary is public; no full report found. It is a gross spending-impact study: construction spending is counted as benefit, with no costs, no displacement and no counterfactual. Its boilerplate reads: "All analytical services provided by Insight Research Corporation are confidential and custom-designed to address the specific needs of each client." No later sponsor economic study found. | byte-checked (agent) |
| **City of Dallas / BCG study** (reported 2025-06-07) | "$5 billion" average annual GDP gain, "28,000 new jobs", "assumed 4.3 million annual riders" (g0, via the Dallas Morning News). | Not read; paywalled. | not verified |
| **STB, FD 36025**, decision of 2016-07-18 [7] | "the proposed rail line ... does not require Board approval ... Accordingly, the Board is dismissing this proceeding". | | byte-checked (agent) |
| **STB, FD 36025**, decision of 2020-07-16 [8] | The line is "subject to the Board's jurisdiction under 49 U.S.C. § 10501"; a full application is required. "Commenters here have raised significant questions surrounding the financial feasibility of the proposed rail project, namely the increasing projected cost of the project and the funding sources for these costs." An application "would provide the Board with additional information pertaining to the financial condition of the applicant and financial feasibility of the project". Texas Central argued feasibility "can and should be determined by financial markets, rather than the Board." | **No application found.** The STB docket could not be queried, so "no application filed" is **not verified**. The financial-feasibility review the Board asked for has not been seen in public. | byte-checked (agent) |
| **Amtrak / Texas Central partnership**, 2023-08-09 [13] | Plan to "further determine its viability". Claims "reduce greenhouse gas emissions by over 100,000 tons per year, saving 65 million gallons of fuel while removing 12,500 cars per day from I-45" (g0). | No method or source given for those claims in the release. | from g0 (verified there) |
| **FRA Corridor ID selection**, 2023-12-08 [9, 10, 11] | FRA 13-23: "69 corridor selections across 44 states". List entry: "Amtrak Texas High-Speed Rail Corridor (Up to $500,000) / Amtrak ... with station stops in Dallas, Brazos Valley, and Houston". The sponsor is Amtrak. Obligation report (2025-11-07): "Amtrak Texas High-Speed Rail Corridor 1 | Amtrak | 6/6/2024 | $500,000 | 7/3/2024 | $207,629.00" with the note "Amtrak Texas High-Speed Rail's Step 3 grant was de-obligated in 2025." | Corridor ID Step 1-3 deliverables (service development plan) were not found. | byte-checked (agent); obligation row re-grepped by me |
| **$63.9M Corridor ID grant and its termination**, USDOT/FRA press release 2025-04-14 [12] | Terminated "the $63.9 million grant awarded to Amtrak under the Corridor Identification and Development (CID) Program"; "The project capital cost is now believed to be over $40 billion – making construction unrealistic and a risky venture for the taxpayer." | The release gives no basis or source for "over $40 billion" (g0). | from g0 (byte-checked there) |
| ***Miles v. Texas Central***, Tex. Sup. Ct. No. 20-0393, 2022-06-24 [14] | Eminent-domain authority upheld 5-3 as an "interurban electric railway". The case "does not ask us to opine about whether high-speed rail between Houston and Dallas is a good idea" (g0). | Does not address viability, by its own terms. | from g0 |
| **Texas law: SB 977 (85R, 2017)**, Transportation Code §199.003 [15] | "the legislature may not appropriate money to pay for a cost of planning, facility construction or maintenance, or security for, promotion of, or operation of, high-speed rail operated by a private entity; and ... a state agency may not accept or use state money to pay for a cost described by Subdivision (1)." Signed 2017-05-29; effective 2017-09-01. Exceptions "as required by federal law or other state law". | | byte-checked (agent), re-grepped by me |
| **Texas GAA rider, TxDOT, "Limitation on Expenditures for High-speed Rail"** [17] | "None of the funds appropriated above to the Department of Transportation from state funds may be used for the purposes of subsidizing or assisting in the planning, facility construction or maintenance, security for, or operation of high-speed rail operated by a private entity." Rider numbers: 85R Rider 47; 86R Rider 40; 87R Rider 39; 88R Rider 39; 89R (2026-27) Rider 38. | The 84R (2016-17) GAA was not checked. | byte-checked (agent); 85R, 88R and 89R re-grepped by me |
| **SB 975 (85R, 2017)** [16] | Security of private HSR. An operator "may not use the services of a peace officer employed by this state or a political subdivision ... unless the operator compensates the state". | | byte-checked (agent) |
| **HB 2003 (89R, 2025)**, Transportation Code §111.059 [18] | A sponsor in the Texas Rail Plan must submit each year "the proposed method of financing", "a recent balance sheet", "a present value determination of the full costs of the proposal", "ridership projections and methodology" and "a disclosure of any current or planned foreign investment"; the department "shall make the information ... available to the public". Signed 2025-05-29. | Whether TxDOT has posted any submission is **not verified**. If one exists, it would be the first public financing and ridership disclosure. | byte-checked (agent), re-grepped by me |
| **Japanese partners** [19-25] | JBIC (2018-09-10): JBIC and JOIN "provide a loan amounting up to USD300 million to Texas Central Rail Holdings, LLC". JOIN review for MLIT (2024-10-02), quoted in Japanese below. JR Central Annual Report 2024: "We provide technological consulting to TC through our local subsidiary, High-Speed-Railway Technology Consulting Corporation (HTeC)." Buyout: E&E News, 2025-04-23: "In January, his firm Kleinheinz Capital Partners bought out the line's Japanese investors." | No terms of the January 2025 buyout found. | JBIC, JOIN and JR Central byte-checked (agent; JOIN re-grepped by me); E&E via WebFetch |

**JOIN review for MLIT, 2024-10-02** [20], with my translations:
- Actual investment: 「実投資額:出資367.5百万ドル（出資分40百万ドル、社債引受分327.5百万ドル）」 = US$367.5M, of which $40M equity and $327.5M bonds.
- Full loss: 「2023年度決算では全損計上となった」 = a total loss was booked in the FY2023 accounts.
- Risk known from the start: 「需要予測の不確実性、巨額の建設コスト等のリスクが当初より事業委員会等の議論を通じ十分に認識されていた」 = risks such as uncertain demand forecasts and huge construction costs were fully recognized from the outset, through committee discussions.
- Self-criticism: 「明らかにJOINの資本力・ポートフォリオを考慮しない投資判断をしてしまっている」 = the investment decision clearly did not take JOIN's capital strength or portfolio into account.

### B2. Independent critiques and reporting

- **Reason Foundation (Feigenbaum).**
  - 2017 [30]: "Texas Central's ridership estimate of 5.9 million per year and my much lower estimate of 1.4 million per year".
  - 2019 [33]: "Texas Central's projection of five million passengers in that year is 4.5 times our forecast of 1.1 million passengers".
  - 2023 [34]: "in each of the scenarios the construction and operations costs are at least $41.6 billion. And in no scenario will the revenue generated from ticket prices and development around the rail station be more than $6 billion." (g0, agent-C)
- **Cato Institute (O'Toole), 2021 amicus letter** [35]: "At 6 million riders per year, the average fares per rider would have to be more than $250 to cover the debt service on $30 billion of construction costs" (g0).
- **Texas Public Policy Foundation, 2025-05-01** [36]: "With costs now projected to exceed $40 billion , the Dallas-to-Houston bullet train had become an expensive and increasingly unrealistic proposition." (g0) The argument is about property rights.
- **Texas A&M Transportation Institute.**
  - No TTI study of Texas Central from 2015-2026 was found.
  - The only TTI work found is Roco & Olson (2004) [38], on the 1990s Texas TGV: "$3.358 billion (40 percent) in public funding would have been needed ... rather than the $2.1 billion espoused by Texas TGV." (g0)
- **UT Austin practicum, 2024** [37]: "The benefit-cost ratio (BCR) for the HSR option is 0.70". This is a student report (g0).
- **Liu and Zhang, 2024** [39]. "Can rural counties benefit from high-speed rail investments? The distributive economic impacts of constructing the Dallas-Houston line", *Transportation Research Interdisciplinary Perspectives* 27:101234, open access.
  - Abstract, reconstructed from the OpenAlex API and not checked on the publisher page: "The privately funded Dallas – Houston HSR project stalled after a decade-long effort, largely due to opposition from the rural counties along the line."
  - The paper's numbers were not obtained.
- **Texas Tribune.**
  - 2018-02-05 [40] (byte-checked, me): the Northwest Mall is "about eight miles from the city's downtown"; "METRO does not currently have any light-rail lines in that part of the city." Texas Central president Tim Keith: "So we're in a broad range of conversation and thought as to how to provide that connection".
  - 2022-10-27 [42]: "the CEO, Carlos Aguilar, and board of directors departed, leaving the company in the hands of an outside consultant."
  - 2024-12-10 [41]: "The projected cost of the Dallas-to-Houston route is more than $30 billion, up from an earlier $12 billion estimate." State Sen. Robert Nichols: "That is not an investment that's going to pay dividends. That is a big cost hole that is a bottomless pit."
  - Disclosure (g0): the Tribune notes that "Texas Central has been a financial supporter of The Texas Tribune".
- **Houston Chronicle.**
  - No accessible article was read.
  - A search summary mentions a Chronicle editorial arguing that the Northwest Transit Center connection "isn't enough". It is **not verified**.
- **Dallas Morning News.** Paywalled; the 2025 items are **not verified**.
- **KPRC, 2026-09-19** [44]: "there is still no track, no train and no clear timeline"; "Texas High Speed Rail confirmed the Northwest Mall site remains their intended Houston terminal location." (g0)
- **Baker Institute, Dallas Fed, rating agencies:** no analysis of the project found.
- **Explicit "no BCA" statements.** No FRA, STB, Texas Central or critic document was found that literally says "no benefit-cost analysis has been published". The closest are FRA's statements that viability is outside its scope [4, 5] and the STB's deferral of financial feasibility to an application [8].

### B3. What this study adds (C10.4)

The paper's own model is described elsewhere; this list is limited to what the sponsor-side record above lacks:
1. A public, rerunnable demand and cost model.
2. A social benefit-cost analysis under USDOT guidance.
3. Explicit distributions for every input, including forecast error and cost overrun from reference classes.
4. A separate financial view, with funding mechanisms.
5. Station-level access distances (Part A here), measured against where the jobs are.

The sponsor's documents give point forecasts. Their only uncertainty work is a ±18% ridership sensitivity and ± cost bands. They publish no model, and they leave fares to an appendix.

---

## Open items (not verified)

- The STB docket after 2020: whether any §10901 application was filed.
- Any TxDOT posting under Transportation Code §111.059 (HB 2003).
- The DEIS text itself.
- FEIS Appendix F (TCRR conceptual engineering, Chapter 6 Stations).
- The Houston Chronicle and Dallas Morning News articles.
- Liu and Zhang's numbers.
- The current status of the METRO and DART projects the FEIS listed.
- Primary terms of the January 2025 buyout.
- Whether OSM's "Energy Corridor" and "Westchase" points match the districts' own centroids.

---

## References

All accessed 2026-12-03. Where a hash is given, it is the SHA-256 of my local copy.

1. FRA, *Dallas to Houston High-Speed Rail Final EIS*, Main Text Set 1 of 2 (Executive Summary, Ch. 1-2), May 2020. https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/01%20DHHSR%20FEIS%20Main%20Text_Set%201%20of%202.pdf, via Wayback `web/2021id_/`. SHA-256 bc7f37fcdea5884576e24e2e95845b35b332ff6a60c5c7fe75461345513f6df3.
2. FRA, *Final EIS*, Main Text Set 2 of 2 (Ch. 3-4), May 2020. https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/02%20DHHSR%20FEIS%20Main%20Text_Set%202%20of%202_.pdf, via Wayback 20220613174857. SHA-256 4287ac6c8a955abce863f4612dbf44c617dc91f9c1301b2127b79bee3ae27737. The 2021 snapshot is truncated at 1 MB; do not use it.
3. FRA, *Final EIS* Appendix J, "Ridership Demand Forecasting Methodology Assessment", AECOM memo to FRA, 2019-11-07. https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf, via Wayback.
4. FRA, *Final EIS* Appendix H, "Response to Draft EIS Comments", Set 1 of 3, May 2020. https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/H1%20DHHSR%20FEIS%20Appendix%20H_Response%20to%20Draft%20EIS%20Comments_Set%201%20of%203.pdf, via Wayback.
5. FRA, "Texas Central Railroad High-Speed Rail Safety Standards; Final Rule" (rule of particular applicability and Record of Decision), 85 FR 69700-69776, FR Doc 2020-20388, published 2020-11-03. https://www.federalregister.gov/documents/full_text/text/2020/11/03/2020-20388.txt
6. FRA, "Dallas to Houston High-Speed Rail Final EIS Errata and Updated Information", September 2020. https://railroads.dot.gov/sites/fra.dot.gov/files/2020-09/DHHSR%20Errata%20and%20Updated%20Information.pdf, via Wayback (from g0).
7. Surface Transportation Board, decision, FD 36025, decided and served 2016-07-18. Copy hosted by the Texas Tribune: https://static.texastribune.org/media/documents/Decision.pdf
8. Surface Transportation Board, decision, FD 36025, decided and served 2020-07-16. Copy hosted by WTAW: https://wtaw.com/wp-content/uploads/2020/07/TexasCentralSTB_071620.pdf
9. FRA, press release FRA 13-23, 2023-12-08. https://railroads.dot.gov/sites/fra.dot.gov/files/2023-12/FRA%2013-23.pdf, via Wayback 20231209000756.
10. FRA, "FY22 Corridor Identification and Development Program Selections", r2, Feb 2025. https://railroads.dot.gov/sites/fra.dot.gov/files/2025-02/FY22%20CID%20Project%20Summaries-Map-r2.pdf
11. FRA, "CID Obligation Status Report", updated 2025-11-07, via Wayback.
12. USDOT/FRA, "U.S. Transportation Secretary Sean P. Duffy Announces Agreement to Save Taxpayers Over $60 Million by Ending Grant for Texas High-Speed Rail Project", 2025-04-14. https://railroads.dot.gov/sites/fra.dot.gov/files/2025-04/4.14.2025%20FRA%20Texas%20HSR%20and%20Amtrak%20Press%20Release.pdf, via Wayback (from g0).
13. Amtrak Media, "Texas Central and Amtrak Seek to Explore High-Speed Rail Service Opportunities between Dallas and Houston", 2023-08-09. https://media.amtrak.com/2023/08/texas-central-and-amtrak-seek-to-explore-high-speed-rail-service-opportunities-between-dallas-and-houston/ (from g0).
14. Supreme Court of Texas, *Miles v. Texas Central Railroad & Infrastructure, Inc.*, No. 20-0393, 2022-06-24. https://www.txcourts.gov/media/1454463/200393.pdf (from g0).
15. Texas Legislature, SB 977, 85th Regular Session, enrolled. https://capitol.texas.gov/tlodocs/85R/billtext/html/SB00977F.htm
16. Texas Legislature, SB 975, 85th Regular Session, enrolled. https://capitol.texas.gov/tlodocs/85R/billtext/html/SB00975F.htm
17. Texas General Appropriations Acts, Article VII, TxDOT rider "Limitation on Expenditures for High-speed Rail": 85R SB 1 (Rider 47), 86R HB 1 (Rider 40), 87R SB 1 (Rider 39), 88R HB 1 (Rider 39), 89R SB 1 (Rider 38). Enrolled PDFs from capitol.texas.gov. TxDOT Commission document of 2026-07-30 citing the 89R rider: https://www.txdot.gov/content/dam/docs/commission/2026/0730/6.pdf
18. Texas Legislature, HB 2003, 89th Regular Session, enrolled: https://capitol.texas.gov/tlodocs/89R/billtext/html/HB02003F.htm. House committee analysis: https://capitol.texas.gov/tlodocs/89R/analysis/html/HB02003H.htm
19. JBIC, press release, 2018-09-10. https://www.jbic.go.jp/en/information/press/press-2018/0910-011388.html
20. JOIN, 資料4「個別事業の検証 テキサス高速鉄道事業」 (MLIT), 2024-10-02. https://www.mlit.go.jp/kokusai/content/001766355.pdf
21. MLIT, press release on the JOIN equity approval, November 2015. https://www1.mlit.go.jp/common/001111019.pdf
22. Central Japan Railway Company, Annual Report 2024, p. 18. https://global.jr-central.co.jp/en/company/ir/annualreport/_pdf/annualreport2024-18.pdf
23. 乗りものニュース (trafficnews.jp), 2016-05-17, on the formation of HTeC. https://trafficnews.jp/post/51501
24. Mike Lee, "Meet the new owner of Texas high-speed rail project", E&E News (Climatewire), 2025-04-23. https://www.eenews.net/articles/meet-the-new-owner-of-texas-high-speed-rail-project/ (via WebFetch).
25. Caitlin Devitt, The Bond Buyer, 2025-04-17. https://www.bondbuyer.com/news/texas-high-speed-rail-back-in-private-hands-new-owner-to-seek-financing (via WebFetch).
26. Texas Tribune, "Trump officials cut planning grant for Texas high-speed rail between Dallas and Houston", 2025-04-14. https://www.texastribune.org/2025/04/14/texas-high-speed-rail-planning-grant-cut/ (from g0).
27. Insight Research Corporation, "Economic Impact Study, Executive Summary", prepared for Texas Central Partners, LLC, 2015-10-13. https://www.texascentral.com/wp-content/uploads/2016/04/Economic-Impact-Study-Executive-Summary.pdf, via Wayback `web/2020id_/`.
28. Texas Central, "Learn The Facts" page. https://www.texascentral.com/facts/, via Wayback 20201217060250.
29. Texas Central, "Ridership Brochure 2018 Update", PDF created April 2019. https://www.texascentral.com/wp-content/uploads/2020/01/Ridership_Brochure_2018.pdf, via Wayback.
30. Baruch Feigenbaum, "Texas High-speed Rail Promises Collapse Under Scrutiny", Reason Foundation, 2017-02-22. https://reason.org/commentary/texas-high-speed-rail-promises-collapse-under-scrutiny
31. Texas Central, response to the Reason article, PDF dated 2017-02-17. https://www.texascentral.com/wp-content/uploads/2017/02/TCP_Reason_Article_Response.pdf, via Wayback.
32. Brian Curtis, "How many people would ride high-speed rail", NBC DFW, 2016-11-02. https://www.nbcdfw.com/news/local/how-many-people-would-ride-high-speed-rail/115942/
33. Reason Foundation, "Texas High Speed Rail Requires Caution: An Updated Analysis", March 2019. https://reason.org/wp-content/uploads/texas-high-speed-rail-plan-requires-caution.pdf (from g0).
34. Reason Foundation, "Texas Central High-Speed Rail: A 2023 Update", March 2023. https://reason.org/wp-content/uploads/texas-central-high-speed-rail-2023.pdf (from g0).
35. Randal O'Toole, Cato Institute, amicus letter to the Texas Supreme Court, 2021-09-16. https://www.cato.org/sites/cato.org/files/2021-09/otoole-public-comments-9-16-2021.pdf (from g0).
36. Texas Public Policy Foundation, "Train, Train", 2025-05-01. https://www.texaspolicy.com/train-train/ (from g0).
37. UT Austin Community & Regional Planning practicum, "Texas on the Fast Track", 2024. https://soa.utexas.edu/sites/default/files/documents/UT%20Austin%20Community%20and%20Regional%20Planning%20Rail%20Practicum%20-%20Texas%20on%20the%20Fast%20Track%20Report%202024.pdf (from g0).
38. Roco and Olson, Texas A&M Transportation Institute / SWUTC report 167150-1, September 2004. https://static.tti.tamu.edu/swutc.tamu.edu/publications/technicalreports/167150-1.pdf (from g0).
39. Ziqi Liu and Ming Zhang, *Transportation Research Interdisciplinary Perspectives* 27 (2024) 101234. https://doi.org/10.1016/j.trip.2024.101234
40. Brandon Formby, "Bullet train developers want to turn Houston's Northwest Mall into major transit hub", Texas Tribune, 2018-02-05. https://www.texastribune.org/2018/02/05/bullet-train-developers-pick-northwest-mall-houston-station-location/
41. Joshua Fechter, Texas Tribune, 2024-12-10. https://www.texastribune.org/2024/12/10/texas-high-speed-rail-trump-legislature/
42. William Melhado, Texas Tribune, 2022-10-27. https://www.texastribune.org/2022/10/27/texas-high-speed-rail-dallas-houston-2/
43. Texas Central press release, "Texas High-Speed Train Unveils Passenger Station in Dallas", Mass Transit, 2018-01-29. https://www.masstransitmag.com/rail/press-release/12394162/texas-central-railway-texas-high-speed-train-unveils-passenger-station-in-dallas (via WebFetch).
44. KPRC Click2Houston, "What happened to the Houston-Dallas high-speed rail project?", 2026-09-19. https://www.click2houston.com/news/local/2026/09/18/texas-high-speed-rail-still-stalled-after-two-decades-of-promises/ (from g0).
45. U.S. Census Bureau, LEHD Origin-Destination Employment Statistics, LODES 8. Texas WAC `tx_wac_S000_JT00_2024.csv.gz` (SHA-256 713d0b096ec7a32422155845e0e5914f9e29350f8569ce940c7350177f9e9cd4) and `tx_xwalk.csv.gz` (SHA-256 d2cfb99382d4e0e873543d4458a018d2ace188f6b1f7e36466a48e68556cbb0e). https://lehd.ces.census.gov/data/lodes/LODES8/tx/
46. OpenStreetMap contributors (ODbL), queried 2026-12-03 through Nominatim (https://nominatim.openstreetmap.org) and Overpass API (https://overpass-api.de). Object IDs are in the CSVs.
47. OSRM public demo router, https://router.project-osrm.org, on OpenStreetMap data, queried 2026-12-03. Computed routes, not an official source.
48. Texas Medical Center, "About TMC". https://www.tmc.edu/about-tmc/ (via WebFetch).
49. Energy Corridor District, "March District Happenings 2026". https://energycorridor.org/energy-corridor-district-newsletter/march-district-happenings-2026/ (via WebFetch).
50. North Houston District, "About". https://www.northhouston.org/about/ (via WebFetch).
51. City of Houston Planning and Development, Loop 610 jobs page, citation dated 2013. http://www.houstontx.gov/planning/demographics/loop-610-website/jobs (via WebFetch).
52. Uptown Houston District, "Why Uptown?". https://uptown-houston.com/about/why-uptown/ (via WebFetch).
