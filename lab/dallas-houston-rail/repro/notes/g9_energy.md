# G9: Why would oil and gas companies want a Dallas-Houston line?

Compiled December 3, 2026. All sources were read on that date unless a row in
`data/processed/g9_energy_inputs.csv` says otherwise. The headline numbers
each have a row in that CSV with URL, year and status. A few supporting
figures (Harris refinery employment, Brightline's May 2025 pass counts,
flight times and airport arrival advice) are quoted with their source in the
text or come from another project note that is named where they appear. CSV
rows computed from data files can be rebuilt from `data/raw/g9_energy/` or
`data/processed/`. Rows taken from web pages (EnCap, NGP, the exchanges, the
ExxonMobil and Chevron India figures, news articles) were read through a fetch
tool and not archived, so they are my transcription of the page.

Question: beyond "it brings talent from Austin and Dallas", what would a
Houston (or Dallas) energy company gain from a 90-minute Dallas-Houston train?
The author's hypothesis to test: tech and data workers who moved to Dallas or
Austin from California and New York will not move again to Houston because of
family, and a fast train would let them live in Dallas and work in Houston some
days a week.

How to read this note. Each section gives the claim, then OBSERVED facts (read
from a primary or secondary source, with the source named), then my ARGUMENT
(inference, arithmetic or judgment, labeled as such), then a size where one
exists, then a strength rating. Status words in the CSV:

- observed: read directly from the source document or data file.
- derived: my arithmetic on observed values; the formula is in `source_detail`.
- secondary: a news or trade summary of a primary source I did not open.
- unverified: seen only in a search summary or a page I could not open.
- suppressed: the agency withholds the value.

Raw downloads are in `data/raw/g9_energy/`, each with a `.provenance.json`
(url, retrieval time, sha256, bytes). The build script that turned them into
the CSV is not in `scripts/` (that folder was off limits for this task); its
logic is described in each CSV row.

Security check: I read every fetched page and grepped the text of every
downloaded file for text aimed at AI assistants or bots ("ignore previous
instructions", "AI assistant", "language model", model names, "system prompt"
and similar). I found none. The only grep hits were false positives inside
place names ("Cullman County", "Willmar, MN").

## Ranking at a glance

| Incentive | Size, where I could find one | Strength |
|---|---|---|
| Shared interest in Texas eminent-domain law (pipelines and the railroad) | Texas Pipeline Association, 48 members, filed for Texas Central's legal position in *Miles* | Strong (observed), but it is about the law, not the train |
| Business travel between two energy capitals | About 3.7M business trips a year in the whole market (2017 sponsor estimate); an air day trip costs about $450 in 2025 fares and parking against $260-360 in sponsor-assumed rail fares, plus about an hour each way of airport buffer | Plausible |
| Two-city tech and data workers (the author's hypothesis) | DFW alone has 2.9 times Houston's software developers (Austin has no station); about 91,000 Houston-metro jobs held by DFW residents on paper | Plausible but unproven, and probably small |
| Headquarters consolidation in Houston | Exxon and Chevron moved to Houston; Expand Energy and the Devon-Coterra merger announced Houston headquarters in 2026 | Plausible as context |
| Energy finance and listings in Dallas | NGP ($25B) in Dallas, EnCap ($47B) in Houston; NYSE Texas and TXSE in Dallas | Weak |
| Engineering and construction contracts | $16B civil (Webuild/Lane), $1.6B systems (Kiewit), both 2021; no Texas energy firm named | Weak |
| Electricity sales to gas generators | Traction about 110-210 GWh a year, 0.02-0.04% of ERCOT's 2025 load | Weak |
| Transmission or fiber on the rail right-of-way | ERCOT's planned Dallas-to-Houston-area 765-kV path runs through East Texas, 445 miles | Weak |
| Medical travel to the Texas Medical Center | Not sized | Weak, unsized |
| Case against: lost gasoline sales | 0.16-0.21% of Texas gasoline (sponsor ridership); 0.44% at Amtrak's claim | Weak as a reason to oppose |

## 1. Where the energy companies are

Claim: the energy industry's headquarters sit at both ends of the line, with
far more weight in Houston.

OBSERVED

- Texas had 54 Fortune 500 headquarters in 2025, 23 of them energy. Houston
  MSA had 26 and DFW 21 (Texas Comptroller, 2025 HQ report).
- Harris County alone had 25 Fortune 500 headquarters (Harris County EDO,
  July 2025). By my classification 19 of the 25 are energy or energy services:
  ExxonMobil (#8), Phillips 66, ConocoPhillips, Enterprise Products, Plains
  GP, NRG, Baker Hughes, Occidental, EOG, Quanta, Halliburton, Targa,
  Cheniere, Kinder Morgan, APA, NOV, CenterPoint, Par Pacific and KBR.
  Chevron is not on that list even though it announced its move in 2024.
- In 2026 the Dallas Regional Chamber counts Houston at 27 and DFW at 24
  Fortune 500 headquarters. Its DFW energy names are Energy Transfer (#53),
  Vistra (#251), HF Sinclair, Atmos Energy (#707), Matador (#826) and Range
  Resources, plus engineering firms Fluor (#292), Jacobs and Primoris. Its
  list of DFW energy firms also includes Oncor, TXU, Luminant, EnLink,
  Comstock, Kosmos, Hunt Oil and Delek.
- Private employment, BLS QCEW 2024 annual averages. The MSA files suppress
  every energy NAICS code in all three metros, so I used county files.

| County | 211 oil and gas extraction | 213 support for mining | 486 pipelines | 324 petroleum and coal products | 2211 electric power | 5415 computer systems design |
|---|---|---|---|---|---|---|
| Harris | 34,059 | 28,110 | 10,463 | 4,760 | 14,126 | 31,144 |
| Dallas | 3,071 | 1,937 | 80 | 1,100 | 3,337 | 59,655 |
| Tarrant | 1,363 | 1,785 | 59 | 336 | 2,128 | 12,725 |
| Collin | 934 | 231 | suppressed | suppressed | 241 | 38,265 |
| Travis | 529 | 1,178 | 36 | 49 | 866 | 48,360 |

  Average private pay in NAICS 211 in Harris County was $291,588. NAICS 324
  is broader than refining; Harris's refineries alone (324110) employed 4,246.

ARGUMENT

Harris County has 6.3 times the oil and gas extraction jobs of Dallas,
Tarrant and Collin combined, and the reverse holds for computer systems
design (Dallas plus Collin alone have 3.1 times Harris). The two metros are
specialized in opposite directions. That complementarity is the strongest
structural reason any energy company would value a fast link, and it applies
to every incentive below.

## 2. The author's hypothesis: two-city tech and data workers

Claim: Houston energy firms could recruit California and New York transplants
who live in Dallas or Austin and will not move to Houston, by letting them
ride a 90-minute train some days a week.

OBSERVED, for

- Talent pools (BLS OEWS, May 2025, via the BLS API):

| Metro | Software developers (15-1252) | Data scientists (15-2051) | All computer and math | Software developers per 1,000 residents |
|---|---|---|---|---|
| Houston | 22,940 | 4,060 | 83,670 | 2.9 |
| DFW | 67,030 | 10,120 | 196,120 | 7.9 |
| Austin | 31,960 | 3,730 | 83,500 | 12.2 |

  DFW alone has 2.9 times Houston's software developers and 2.5 times its
  data scientists. Austin has no station on the proposed line (stations are
  Dallas, Brazos Valley and Houston), so Austin workers would have to reach
  Dallas or Houston first; with Austin added the ratios are 4.3 and 3.4. Mean software developer pay was $133,130 in Houston,
  $138,810 in DFW and $143,630 in Austin.
- Migration (IRS SOI county-to-county inflows, 2023-2024, which compares
  returns filed in 2023 and 2024). Individuals moving in from California:
  Dallas, Tarrant, Collin and Denton together 18,560; Travis and Williamson
  9,621; Harris, Fort Bend and Montgomery 12,405. From New York: 4,472;
  2,015; 4,693. Adjusted gross income per California return was higher for
  movers to Travis ($159,400), Williamson ($151,500), Denton ($138,400) and
  Collin ($132,500) than to Harris ($107,400). These sums are lower bounds,
  because county pairs under 20 returns are folded into "Other flows".
- People already hold Houston jobs while living in DFW. In LEHD LODES 2023,
  91,136 jobs located in the Houston MSA were held by DFW residents (2.75% of
  Houston-MSA jobs held by Texas residents; the file covers in-state
  residents only); 67% paid more than $3,333 a month. The reverse flow was
  126,856. Austin residents held 61,455 Houston-MSA jobs. The NYU Rudin
  Center found 51,900 DFW residents working in Harris County in 2009, up 218%
  since 2002. Among the top flows into the central counties of the ten
  largest metros, NYU ranked Houston-to-Dallas second and DFW-to-Houston
  third by share of workforce, behind Tucson-to-Phoenix.
- Hybrid work stretched home-to-office distance. Akan, Barrero, Bloom and
  coauthors (NBER w33582, revised November 2025, Gusto payroll data): 12% of
  employees hired after March 2020 lived more than 50 miles from their
  employer in 2024; the share for all employees rose from under 4% in 2019 to
  nearly 10%. It was 30% in the Information sector and 20% for earners over
  $200,000. These shares include fully remote employees, whose distance is
  measured to the employer's tax filing address, so they are not counts of
  hybrid workers who travel to an office.
- Houston and Dallas business groups made this argument themselves. The
  Greater Houston Partnership and North Texas Commission told the Texas
  Supreme Court in 2022 that "ready access to reliable high-speed connections
  will better connect the state's world-class talent pools in these regions."

OBSERVED, against

- Exxon headquarters staff "have been expected to be in office five days a
  week since 2021" (Fortune, May 15, 2023). A five-day schedule rules out the
  train commute for most people. I could not verify Chevron's office policy
  from a primary source.
- The majors are building their data and digital teams offshore.
  ExxonMobil's Bengaluru center had "more than 900 geologists and data
  scientists" (ExxonMobil India, December 17, 2023). Chevron is spending
  $1 billion on its Bengaluru engineering and innovation center and aimed to
  hire 600 by the end of 2025, for digital twins, machine learning and AI
  subsurface work (JPT, February 26, 2025).
- California migration is falling. California in-migrants to the four DFW
  counties fell from 28,796 (2021-2022) to 18,560 (2023-2024), down 36%.
  Austin's two counties fell from 15,261 to 9,621. The IRS changed its
  return-matching method starting with 2022-2023 (about 5% more returns), so
  the two endpoints are not measured identically; the change would, if
  anything, raise the later count.
- Houston is not shunned. Harris County alone took 8,170 Californians in
  2023-2024, more than any single DFW or Austin county. Californians were
  11.8% of Harris's interstate in-migrants against 12.5% for Dallas County.
- The LODES and NYU counts are not commuters. NYU's authors say their figures
  "should be interpreted as potential or likely super-commuters, since the
  data only reflects residential location", and LEHD assigns workplaces for
  multi-establishment employers by imputation.
- Where a fast train exists, commuting is a small business. Brightline's
  commuter pass "historically" had about 1,700 passholders and 30,000-40,000
  rides a month, on its short South Florida trips. Brightline dropped the
  pass in mid-2024 to save seats for long-haul riders and reintroduced it in
  May 2025; passholders grew from about 560 to about 660 by December 2025,
  with rides rising from 8,900 to 18,000 a month, and the company expects a
  return to past levels. Passholders of a restricted, relaunched product do
  not measure total commuting demand.

ARGUMENT

The ingredients are real: Houston has the energy jobs, DFW and Austin have the
software and data workers, and post-2020 hiring has made 50-mile-plus
employees common in information and high-pay jobs. But three things cut
against the specific story. First, the biggest Houston employer of this kind
(Exxon) wants people in five days a week, and a train does nothing for a
five-day worker who lives 240 miles away. Second, the majors are also
filling data and digital roles offshore. That does not show they would not
hire in Dallas, but it is a cheaper alternative the train has to beat. Third, a worker who will not move to Houston can often already work
for a Houston firm remotely; the train only matters for firms that demand one
to three office days a week, and only for workers who live near a station.

The evidence I found is consistent with the hypothesis but does not test it.
Nothing I found measures how many Dallas or Austin tech workers turned down
Houston energy jobs because of the move, and no energy company has said so
publicly.

Size (illustrative arithmetic, not a forecast): if 2,000 workers rode two
round trips a week for 46 weeks, that is 368,000 one-way trips a year, about
5.7% of the sponsor's 6.5 million 2029 forecast. The 2,000 is an assumption
chosen to show scale, not an estimate.

Strength: plausible but unproven, and probably small next to ordinary
business travel.

## 3. Business travel between the cities

Claim: energy firms with people and counterparties at both ends would save
time and money on routine day trips.

OBSERVED

- L.E.K.'s 2018 survey, as summarized in FEIS Appendix J (AECOM, 2019): the
  2017 North Texas-Houston market was 16.0 million trips (15.0 million auto,
  0.9 million air, 0.1 million bus), and business was 23% of it, rising to
  26% by 2050. Resident travelers (business and personal together) made 1.4
  business trips a year each. These are model estimates built from survey
  and traffic data, not counts, and AECOM says its review is not a validation
  of the model results.
- L.E.K.'s 2029 forecast mode shares with the train: business 39% rail, 56%
  auto, 5% air; personal 25% rail, 73% auto, 1% air. Business travelers keep
  air more than personal travelers do.
- FHWA's NextGen NHTS OD data label 4.60 million of 12.06 million DFW-Houston
  trips in 2022 as work purpose (38%). Purpose is an imputed variable in that
  product.
- I found no public survey of the business share of Dallas-Houston air
  passengers specifically.
- Air costs: the DOT average fare for DFW-Houston was $212.48 each way in
  2025, over 657,033 one-way passengers (this project's processed file, all
  passengers). Love Field Garage A is $24 a day (effective October 18, 2024);
  Hobby's garage maximum is $25 a day with tax. Scheduled gate-to-gate time
  is 65-70 minutes on DAL-HOU (BTS, August 2026, in `notes/g3_params.md`);
  Houston Airports tells travelers to arrive two hours early.
- Brightline in Florida reported that about 25% of its long-haul survey
  responders traveled mainly for business, up from 20% the month before
  (October 2024 ridership report).
- Rail: L.E.K. assumed an average fare of $130-180 (Appendix J) and 83-88
  minutes station to station. The price year of that fare is not stated.
  The sponsor assumed 45% of rail travelers park at the station; I found no
  station parking price.

ARGUMENT

An air day trip costs about $425 in 2025 average fares plus $24-25 parking.
At the sponsor's fare assumption a rail day trip costs $260-360 in fares,
before any station parking. The gap is roughly $90-190, but it mixes 2025
dollars with a fare of unstated price year and leaves out rail parking, so
treat it as a rough indication, not a saving. Rail probably also saves about
an hour each way of airport buffer. At USDOT's value for business travel on
rail that competes with air ($86.00 an hour in 2024 dollars, recorded in
`notes/g0_literature.md`), an hour each way is worth about $170 a round trip.
These are averages. Business walk-up fares may be higher, and I have no
source for them.

Size: about 3.7 million business trips a year in the whole market (2017), most
of them by car. I could not split that by industry, so the energy share is
unknown.

Strength: plausible. The market is large in the sponsor's estimate; how much
of it is energy business is unknown.

## 4. Energy finance, banks and exchanges in Dallas

Claim: Houston companies send people to Dallas often for capital.

OBSERVED

- Energy private equity is split, not concentrated in Dallas. NGP lists a
  Dallas address and "$25B" of capital commitments. EnCap lists Houston and
  San Antonio offices and "$47 Billion" of commitments.
- NYSE Texas is "based in Dallas" and "launched in 2025 as a fully electronic
  equities exchange" (NYSE). The Texas Stock Exchange, "a Dallas-based
  startup", began trading in mid-2026 (Texas Tribune, July 3, 2026).
- Energy Transfer (Dallas) and affiliates "together worth nearly $100
  billion" announced they would move their primary listings from the NYSE
  to TXSE, with trading there expected from October 5, 2026 (KERA via HPPR,
  September 14, 2026). I did not confirm the move was completed.

ARGUMENT

The exchanges are electronic. A listing does not create regular trips. The
private equity evidence cuts the other way from the premise: the largest
upstream energy fund family I checked is in Houston. Dallas has energy
capital, but I found no source that measures Dallas's share or shows Houston
firms traveling there for it.

Strength: weak. "Dallas is the center of energy finance" is unverified.

## 5. Eminent domain: the shared interest of pipelines and the railroad

Claim: pipeline companies benefit when a private railroad keeps its power to
condemn land, because the same legal tests apply to them.

OBSERVED

- In *Miles v. Texas Central*, the Texas Pipeline Association filed an amicus
  letter on February 17, 2022 "in support of and concurring with certain of
  the arguments made by Texas Central". TPA described itself as 48 members
  and said "Texas holds one-sixth of America's pipeline infrastructure."
- TPA's two concerns: that requiring a railroad to have operating tracks
  before it can condemn "could negatively affect gas utilities, common-carrier
  pipelines, electric utilities", and that a financing or
  reasonable-probability-of-completion test "is simply another propogator of
  litigation attempting to delay or frustrate necessary infrastructure
  projects in Texas" (spelling as filed).
- The Court ruled 5-3 for Texas Central on June 24, 2022. The majority called
  the landowner's completion test "an unwarranted sea change in eminent-domain
  law with far-reaching consequences." Chief Justice Hecht's concurrence:
  "Miles' argument would not only shut down new railways, but new pipelines
  as well."
- In 2019, Texas Oil and Gas Association president Todd Staples and a TPA
  lobbyist testified against SB 421, a general eminent-domain reform bill
  (Texas Tribune, March 4, 2019).

ARGUMENT

This is the best-documented energy-industry interest in the project, and it is
narrow. TPA backed Texas Central's reading of the law, not the train. The
industry's stake is in keeping condemnation rules loose for itself; a
high-speed rail project is useful to it mainly as a case that sets precedent.
That cuts both ways. The same interest would make pipelines oppose bills that
target rail with eminent-domain limits written broadly enough to reach them.

Size: not a dollar figure. The legal exposure covers every new intrastate
pipeline in the state.

Strength: strong as evidence of a shared legal interest; weak as evidence that
oil and gas companies want the line built.

## 6. Engineering and construction contracts

Claim: Texas engineering and energy-construction firms would win work.

OBSERVED

- Webuild and Lane signed a $16 billion design-build contract for 236 miles of
  civil works on June 15, 2021, estimating 17,000 direct jobs and "$7.3
  billion worth of materials from U.S. suppliers across 37 states." The
  release names no Texas suppliers.
- Kiewit got a $1.6 billion contract for traction power, signaling and
  communications (Progressive Railroading, May 4, 2021).
- Renfe was named the operating partner in 2018 (search summary only).
- I found no rolling-stock purchase contract. N700S technology is the stated
  basis.
- The Texas Aggregates and Concrete Association, the American Council of
  Engineering Companies of Texas and the Regional Black Contractors
  Association filed amicus letters in *Miles*.

ARGUMENT

The named winners are civil and electrical contractors, not oil and gas or
oilfield service firms. Houston and DFW energy-engineering firms (Fluor, KBR,
Quanta, Jacobs) could plausibly bid on systems or power work, but none is
named. These contracts date from 2021, before the 2025 ownership change, and I
could not confirm they are still in force.

Strength: weak for the energy industry.

## 7. Electricity sales to ERCOT generators

OBSERVED

- ERCOT customers used "more than 488 million megawatt-hours" in 2025 (ERCOT
  2025 annual report).
- Natural gas averaged 44% of ERCOT generation in 2021-2025 (EIA, May 13,
  2026). A 41% figure for 2025 alone appeared only in a search summary.

ARGUMENT AND SIZE

At 6.5 million riders and 386 km a trip, with 36-50 Wh per seat-km
(`notes/g1_costs.md`) and an assumed 60-80% load factor, traction needs about
110-210 GWh a year. That is 0.02-0.04% of ERCOT's 2025 load. At the 2024
all-in wholesale cost of $34/MWh it is worth about $4-7 million a year to all
generators. Gas averaged 44% of ERCOT generation in 2021-2025, but that
historical share is not the share of the extra generation the trains would
call on, so I did not split the revenue by fuel.

Strength: weak. It is a rounding error for gas generators.

## 8. Transmission or fiber on the rail right-of-way

Claim: a 240-mile rail corridor could host the transmission ERCOT needs
between Dallas and Houston.

OBSERVED

- ERCOT's December 1, 2025 review of the 765-kV Eastern Backbone: about $9.384
  billion, about 1,108.8 miles of new right-of-way, in service 2030-2032. The
  link from Dallas County to the Houston area runs Watermill to Martin Lake
  (152.4 miles) and Martin Lake to Hillje in Wharton County (292.8 miles),
  through East Texas. The whole 765-kV core plan is about $32.99 billion.
- The PUCT approved the Permian Basin 765-kV import paths on April 24, 2025.
- Precedent elsewhere (search summary of WRI): SOO Green, a roughly 350-mile
  underground HVDC line mostly in Canadian Pacific right-of-way. Railroads
  objected to overhead lines near track, and landowners challenged a
  railroad's power to grant transmission rights. CHPE in New York also uses
  railroad and highway right-of-way.

ARGUMENT

ERCOT's planned path does not follow the I-45 or Texas Central alignment. It
goes east to pick up the Martin Lake area. The derived all-in cost of about
$8.5 million per new right-of-way mile includes substations, so I cannot say
how much shared right-of-way would save. The precedents are buried HVDC lines,
which cost more per mile than overhead 765 kV. Fiber co-location is common on
railroads, but I found nothing specific to this corridor.

Strength: weak.

## 9. Headquarters consolidation and recruiting

OBSERVED

- Exxon announced on January 31, 2022 that it would move its headquarters
  from Irving to its 385-acre Spring campus by mid-2023. It closed the Pioneer
  (Irving) acquisition on May 3, 2024. A November 2024 WARN notice covered 397
  workers, mostly in Las Colinas (Dallas Morning News, via search summary).
- Chevron announced its move from San Ramon on August 2, 2024. It had about
  7,000 Houston-area employees and expected all corporate functions in Houston
  within five years.
- Expand Energy (Oklahoma City) announced a move to Houston on February 9,
  2026, and the planned Devon-Coterra merger would put the combined
  headquarters in Houston after an expected second-quarter 2026 close
  (Greater Houston Partnership, February 17, 2026). I did not confirm either
  was completed.

ARGUMENT

The energy industry is consolidating in Houston, including out of Irving.
That raises the value of a fast link for people at DFW companies who deal with
Houston, and for staff left in North Texas after a merger. Headquarters location alone does not show how firms
staff their other offices, so this neither supports nor refutes the
two-city story in section 2.

Strength: plausible as context.

## 10. Medical travel to the Texas Medical Center

I could not size this. MD Anderson's Fact Book has an "Origin Mix of Patients
Served" table, but the PDFs returned 404. A 2011 D Magazine figure of more
than 3,300 DFW patients in 2010 appears only in a search summary. Dallas has
its own cancer centers, so North Texas demand may be modest. Strength: weak and
unsized.

## 11. The case against

Gasoline demand

- Texas used 351,166 thousand barrels (14.75 billion gallons) of motor
  gasoline in 2024 (EIA SEDS F15).
- Using the sponsor's 6.5 million 2029 riders, 73% diverted from auto, 1.61
  to 2.01 people per car and 23.4 mpg over 240 miles, the line would cut 24-30
  million gallons a year: 0.16-0.21% of Texas gasoline. Amtrak's 2023 claim of
  65 million gallons of all fuels would be 0.44%. At $2.66 a gallon (2025),
  24-30 million gallons is about $64-80 million of retail sales a year.
- ARGUMENT: at the state level this is small, and it uses the sponsor's own
  ridership forecast. I have no refiner market shares or margins, so I cannot
  rule out that one firm with heavy I-45 sales would care. As an
  industry-wide reason to oppose the line, lost gasoline looks weak.

Oil and gas groups' position

- I found no public position for or against the project from the Texas Oil
  and Gas Association. TPA's only filing supported Texas Central's legal
  arguments (section 5).

Rural landowners

- Opposition is organized and documented in `notes/g0_literature.md`: Texans
  Against High-Speed Rail, the Texas Farm Bureau, the Texas and Southwestern
  Cattle Raisers Association and several counties filed for Miles. Texas
  Central had about 25% of its parcels in 2025.
- ARGUMENT: the oil and gas industry has its own long fight with the same
  landowners over pipeline condemnation. Publicly backing a railroad that
  condemns farmland would cost it goodwill with the people whose easements it
  needs. That is a plausible reason for the industry to stay quiet, but I have
  no source showing it is the reason.

## 12. Commonly repeated claims I could not source

- Dallas is the hub of energy finance or energy private equity.
- Business share of Dallas-Houston air passengers (only whole-market shares
  found).
- Chevron's office attendance policy (only a third-party tracker).
- Baker Hughes moved data scientists to remote-first (a recruiter blog citing
  Bloomberg).
- Japan's tax-free commuting allowance of 150,000 yen a month and how many
  people commute by Shinkansen (search summary only; no ridership count
  found).
- Exxon had only about 250 headquarters staff in Irving before the move
  (search summary of Dallas Morning News).
- ERCOT gas share of 41% in 2025 (Baker Institute via search summary).
- "14 million trips, 20% business" (D Magazine 2017 via search). Appendix J's
  16.0 million and 23% supersede it.
- MD Anderson's DFW patient count.

## 13. Gaps

- No direct test of the hypothesis: no survey of Dallas or Austin tech workers
  on Houston jobs, and no energy company statement about it.
- QCEW suppresses energy employment at the MSA level; county figures leave out
  outer counties (Denton, Fort Bend, Montgomery).
- LODES records home-work pairs, counts secondary jobs, and imputes
  workplaces for multi-establishment employers, so the 91,136 figure does not
  measure real DFW-to-Houston commuting in either direction.
- IRS flows count all movers, not tech workers.
- No business fare data for the pair, and no Dallas-Houston energy share of
  business trips.
- Contract status after the 2025 ownership change.
- MD Anderson patient origin.

## 14. Files

- `data/processed/g9_energy_inputs.csv` (175 rows: key, value, unit, year,
  status, source_url, source_detail, accessed).
- `data/raw/g9_energy/`: QCEW county and MSA files, OEWS API response, IRS
  county inflows 2021-2024 and the 2023-2024 users guide, LODES 2023 Texas OD,
  ERCOT annual report and Eastern Backbone review, EIA SEDS F15, Harris County
  and Dallas Chamber Fortune lists, NBER w33582, NYU supercommuter report,
  Brightline October 2024 report, the *Miles* opinions and three amicus
  filings, each with a provenance sidecar.
- FEIS Appendix J was read from `data/raw/g9_fares/` (downloaded by another
  task), not copied.
