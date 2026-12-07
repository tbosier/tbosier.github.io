## 11. The stations and the sponsor's studies (C10.4)

### 11.1 Where the stations are, and who chose them

The sponsor chose the sites and the federal review adopted them. The Final
Environmental Impact Statement says "the station options were evaluated by
TCRR", Texas Central's operating company, using its 2015 Last Mile Analysis
Report; for Dallas, "TCRR proposed Dallas Station Alternative Location A to
FRA. FRA adopted" it; in Houston the company proposed the US 290 and I-610
area and three sites within it, all at or near Northwest Mall [@g10s_1]. The
federal review dropped the downtown Houston alignments for "prohibitive
construction costs", a figure taken from the company's own report, and for
their environmental effects [@g10s_1]. The Draft statement named no preferred
Houston station; Texas Central announced Northwest Mall on February 5, 2018,
during the comment period [@g10s_5; @g10s_40]. The Record of Decision names
Alternative A with the Northwest Mall terminal as environmentally preferable
[@g10s_5].

No federal document gives coordinates, so the points below are set from
OpenStreetMap, and the distances are straight lines between them
(data/processed/g10_station_distances.csv; road distances, computed with a
public router at free-flow speeds, are in notes/g10_sponsor.md and are longer
by 10-60%) [@g10s_46; @osrm].

| From | To | Straight-line km | Jobs within 2 km (LEHD 2024) |
|---|---|---|---|
| Dallas terminal (south of downtown) | Downtown Dallas | 1.5 | |
| | Uptown | 3.8 | |
| | Las Colinas | 20.3 | |
| | DFW Airport | 26.9 | |
| | Legacy, Plano | 35.0 | |
| Houston terminal (Northwest Mall) | Galleria and Uptown | 6.0 | about 102,000 |
| | Greenway Plaza | 7.9 | about 92,000 |
| | Downtown Houston | 9.8 | about 191,000 |
| | Texas Medical Center | 11.3 | about 132,000 |
| | Westchase | 12.9 | |
| | Energy Corridor | 15.9 | |
| | Bush Intercontinental Airport | 23.6 | |
| Brazos Valley (SH 30 near SH 90) | Texas A&M campus | 38.1 | |
| | Downtown Bryan | 42.0 | |

The Northwest Mall area itself has about 42,000 jobs within 2 km, a count
inflated by one block reporting 7,660 manufacturing jobs at one address
[@g10s_45]. The job circles overlap and must not be added.

The Dallas terminal is at the edge of downtown, between two DART light-rail
stations. The Houston terminal is 6-16 km from every large Houston job center,
and the review expects only 2-4% of its riders to arrive by "non-motorized"
modes "due to the lack of a high-capacity transit network" (the two figures
appear on different pages of the same document); taxis and buses are counted
with the motor vehicles, so the share by bus is not given separately
[@g10s_2]. The METRO connections the
review lists, including a half-mile extension of an Uptown line planned for
2035, had "not been formally defined or approved" [@g10s_2]. The Brazos Valley
station has no transit and 1,280 parking spaces and is 38 km from Texas A&M
[@g10s_2]. The sponsor's ridership consultant assumed "all TCHST travelers
would access the station via auto", with 17-25 minutes at the station and 20
minutes of processing [@g10s_3].

For the energy industry this matters directly. The Energy Corridor, whose
management district says its employers "support 112,000 jobs" (an economic
impact figure, which may count jobs outside the district) [@g10s_49], is 16
km from the terminal in a straight line and about 18.5 km by road. A
Dallas-based employee commuting to it would add a Houston drive of that length
each way to the 90-minute train. The model's access penalty (up to 45
minutes, section 5) applies only to the share of air travelers who switch in
S1; car diversion and S2 do not depend on it, so the model does not price
this drive.

### 11.2 What the sponsor's studies contain and leave out

| Document | What it gives | What was not found in it |
|---|---|---|
| FRA Final EIS, May 2020 [@g10s_1; @g10s_2] | Route, structures, stations, access and parking; the sponsor's $16-19 billion (2019 dollars) cost; an economic impact by multipliers ($10.8 billion of construction earnings, $359 million of state and local tax) | A benefit-cost analysis; a financing plan; any probabilistic or reference-class treatment of ridership or cost; costs or benefits by income |
| EIS Appendix J, AECOM memo, November 2019 [@g10s_3] | A summary of the sponsor's ridership forecast: 2.8 million trips in 2026, 6.5 million in 2029, 13.6 million in 2050; fares of $130-180 "assumed by L.E.K."; a ±18% range across 243 scenarios | The model itself; zone data; survey microdata. AECOM: "This review does not constitute a validation of the model results" |
| Comment responses, Appendix H [@g10s_4] | "NEPA does not require FRA to evaluate TCRR's economic or political feasibility of the Project." | Any financial feasibility analysis |
| Record of Decision, November 2020 [@g10s_5] | The environmentally preferable alternative | Viability: "outside FRA's regulatory scope" |
| L.E.K. ridership reports, 2018-2019 | Known only through Appendix J and a brochure headed "MARKETING CONTENT" [@g10s_29] | The reports are not public; no public-records release was found. A 2017 critic said access required a non-disclosure agreement and the company said full access was offered [@g10s_30; @g10s_31] |
| Insight Research economic impact, October 2015 [@g10s_27; @g10s_28] | $36.3 billion of cumulative impact 2015-2040, 1,086 direct and 4,283 indirect permanent jobs, $3.11 billion of tax | Costs, displacement, a counterfactual. Only the summary is public; it counts construction spending as a benefit |
| Surface Transportation Board, July 2020 [@g10s_8] | Jurisdiction asserted; a full application required, with "financial feasibility" | No application was found (the docket could not be queried) |
| Texas HB 2003 (2025), Transportation Code 111.059 [@g10s_18] | Requires a sponsor to file its financing method, a present value of full costs and its ridership method with TxDOT, to be made public | Whether anything has been filed was not verified |

The pattern is consistent. Every public document either reports point
forecasts from a model nobody outside can run, or says explicitly that
viability is not its job. The one economic number the sponsor publicized,
$36 billion, is a gross spending impact, which counts the cost of the line as
its benefit. Japan's investment fund booked its stake as a total loss in fiscal
2023 and wrote that demand and cost risks had been recognized "from the outset"
[@g10s_20].

What this study adds:

1. A model anyone can run, in Python and in the browser (section 13), with
   every input's distribution and source listed.
2. A benefit-cost analysis under USDOT's December 2025 guidance, with the
   older 3.1% discount rate as a sensitivity.
3. Forecast error and cost overrun from published reference classes, not a
   ±18% band.
4. A financial test separate from the social one, and each funding mechanism
   with its legal path and who pays (section 9).
5. Station access measured against where the jobs are (11.1).
6. Who gains and who loses in the energy industry, line by line (section 10).

Independent critics reached the same direction with simpler methods. Reason
Foundation forecast 1.1-1.4 million riders against the sponsor's 5-6 million
[@g10s_30; @g10s_33]; a 2024 University of Texas practicum found a
benefit-cost ratio of 0.70 [@g10s_37]; the Cato Institute put the fare needed
to cover debt service on $30 billion at more than $250 [@g10s_35].
