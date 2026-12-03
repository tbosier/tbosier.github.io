# G9 fares: tiered fares, low-income fares and non-fare revenue

Compiled 2026-12-03. Sources were read on 2026-12-02 (the Brightline monthly
reports already in data/raw/brightline/) or 2026-12-03 (everything in
data/raw/g9_fares/). Every value used by the model is a row in
data/processed/g9_fares_inputs.csv with its source URL, table or page, the
year it describes, the date read and a status:

- OBSERVED: printed in the source.
- DERIVED: computed from observed values; the arithmetic is in the row.
- ASSUMPTION: an analyst choice, said as such.

"SECONDARY" in a row means the source is a news article, trade press or
Wikipedia rather than the issuing body.

The fare idea being tested: $40 one-way standard, $20 for riders verified as
low income and carrying a card scanned at boarding, and one or two
first-class cars.

How the work was done. I covered sections 1, 2 and 4 and Brightline's part
of section 5. Two research subagents covered section 3 (files `s3_*`) and the
rest of sections 5 and 6 (files `s56_*`). Each downloaded its primary
documents through `scripts/prov.py`, so every raw file in
data/raw/g9_fares/ has a `.provenance.json` sidecar with URL, retrieval time
and SHA-256, and PDFs have a `pdftotext -layout` copy in `text/`. I
re-checked the subagents' main figures against the downloaded text before
using them, and re-read the one scanned table (Wardman & Shires Table 15)
from a page render. One subagent error was corrected (section 3, Clipper
START cost per enrollee).

Text aimed at AI assistants: none found. I grepped every download and text
copy I made for "ignore previous instructions", "AI assistant", "language
model", "ChatGPT", "Claude", "LLM", "system prompt" and "as an AI"; nothing
matched. Both subagents ran the same scan over their files, including raw
HTML; they report only false positives (Google's `gpt.js` ad script, "at the
prompt" in an RTD web-form guide, random bytes in compressed PDF streams, and
ordinary uses of "disregard" in a court judgment).

## 1. Premium classes on intercity rail

### Brightline (Florida): SMART vs PREMIUM

Brightline started splitting ridership, average fare and ticket revenue by
class in its monthly reports from April 2025. The April to December 2025
reports each give the current month and the same month of 2024, so they cover
nine months of 2025 and nine months of 2024. I did not find a full-year class
split (the 2024 audited statements do not split by class, see section 5).

Report URLs (local copies and text in data/raw/brightline/, read 2026-12-02):

- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-april-2025-revenue-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-may-2025-revenue-and-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-june-2025-revenue-and-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-july-2025-revenue-and-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-august-2025-revenue-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-september-2025-revenue-and-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-october-2025-revenue-and-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-november-2025-revenue-and-ridership-report.pdf
- https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-december-2025-revenue-and-ridership-report.pdf

Long-distance (South Florida to Orlando) values, transcribed from the
"Long Distance Ridership and Revenue" table of each report:

| Month 2025 | Premium riders | Premium avg fare | Smart riders | Smart avg fare | Premium/Smart fare |
|---|---|---|---|---|---|
| Apr | 21,742 | $133.58 | 121,053 | $65.84 | 2.03 |
| May | 25,225 | $121.21 | 132,566 | $63.43 | 1.91 |
| Jun | 24,503 | $115.59 | 139,845 | $61.24 | 1.89 |
| Jul | 28,235 | $109.67 | 136,355 | $62.95 | 1.74 |
| Aug | 27,899 | $111.70 | 129,050 | $63.51 | 1.76 |
| Sep | 23,131 | $130.76 | 118,124 | $66.09 | 1.98 |
| Oct | 29,644 | $117.78 | 125,552 | $66.34 | 1.78 |
| Nov | 30,841 | $127.95 | 139,765 | $69.70 | 1.84 |
| Dec | 31,307 | $126.74 | 136,005 | $69.03 | 1.84 |

Some fares are OCR'd from image PDFs without the decimal point (for example
"$ 6343" in May, "$11559" in June, "$ 10144" for August 2024). I restored the
decimal and checked it against the rounded revenue line where one exists:
31,307 x $126.74 = $3.97M against "Premium $ 3.2 $ 4.0", and 132,566 x $63.43
= $8.41M against "Smart $ 6.5 $ 8.4". Premium plus Smart riders equal the
reported long-distance total in every 2025 month (checked in code).

Derived, April to December (rider-weighted, sum of riders x average fare):

| | 2025 | 2024 |
|---|---|---|
| Premium share of long-distance riders | 17.1% (242,527 of 1,420,842) | 19.3% (242,768 of 1,257,502) |
| Premium share of long-distance ticket revenue | 27.7% ($29.44M of $106.43M) | 31.3% ($28.17M of $90.12M) |
| Premium average fare | $121.38 | $116.04 |
| Smart average fare | $65.34 | $61.05 |
| Premium/Smart fare ratio | 1.86 | 1.90 |

Short-distance trips (within South Florida), April to December 2025: Premium
was 11.3% of riders (101,514 of 902,049) and 25.5% of short-distance ticket
revenue, at $55.74 against $20.60, a ratio of 2.71. Short-distance Premium
fell in 2025 because Brightline ended Premium passes ("the discontinuation of
Premium passes", July 2025 report).

Capacity context. The premium rider share above is capacity-constrained and
should not be read as unconstrained demand:
- April 2025: "The lower increase in Premium ridership of 1% reflects the year
  over year reduction in Premium seat capacity ... Premium seat capacity is
  expected to double in the fourth quarter once we place an additional 10
  Premium coaches ... The 10 additional Premium cars will enable us to run
  7-car long trainsets."
- December 2025: "we received the final 5 passenger cars we had on order and
  incorporated these Premium-class cars into our fleet"; Premium long-distance
  riders rose 24% year over year while "Premium fares were up 1% as we
  adjusted Premium fares with additional Premium capacity coming online".
- So by the end of 2025 a trainset has 2 Premium cars of 7 (DERIVED: 28.6% of
  cars). The original 4-car set had 1 Premium of 4.
- Seats per car: Wikipedia (SECONDARY, citing WFTV 2018 and Brightline's 2018
  site) says "Premium Service coaches have fifty ... seats in a 2x1 layout,
  while Smart Service coaches have sixty-six ... seats in a 2x2 layout", so the
  original Premium seat share was 50/248 = 20.2% (DERIVED). Brightline's own
  reports give 240 seats for the 4-car set, 306 for 5 cars, 372 for 6 cars and
  "a maximum capacity of 450 seats" for 7 cars, which do not reconcile exactly
  with 50 and 66 per car. I could not verify the 7-car Premium seat count.

### Amtrak Acela: First vs Business

- I found no public Amtrak figure for First Class riders or revenue as a share
  of Acela. Amtrak's monthly performance reports and the FY2025 fact sheets
  report Acela as one route. The NextGen Acela fleet fact sheet (Amtrak, August
  2025, downloaded) describes First Class ("dedicated car at the front of the
  train") but gives no seat count.
- Seat shares (SECONDARY, Wikipedia): legacy Acela "304 (44 in First Class,
  260 in Business Class)", 14.5% First (DERIVED). NextGen Acela: "a 43-seat
  First Class end car" of "a total of 386 seats per trainset", 11.1% First
  (DERIVED). The Wikipedia NextGen figure cites Railway Age (2025-08-28),
  which returned 403 to both my script and WebFetch, so I could not read the
  original.
- Fare ratio: not found in a citable source.

### Eurostar

Not found. Eurostar publishes no class split in its press results, the ORR
links to Eurostar accounts returned the ORR home page, and the only
class-related figure I saw (the CEO telling Skift in March 2025 that up to a
third of US-based passengers choose Premier) is behind a paywall, so I could
not verify it. Treat Eurostar as a gap.

### Shinkansen Green Car

Not found. JR Central's 2025 Integrated Report and 2025 fact sheets mention
"Improvements of Green Car service" and plans to "set fees that are
commensurate with the service" but give no Green Car share of seats, riders
or revenue. Gap.

### Texas Central's own plan

- L.E.K.'s ridership model, as summarized by AECOM for FRA (FEIS Appendix J,
  2019, Table 7, p.16): "376 seats/train (approximately 30 premium class or 53
  economy class per car, 8 cars per train)". OBSERVED.
- DERIVED: 30P + 53(8 - P) = 376 gives P = 2.09, so two premium cars. Two
  premium cars give 60 + 318 = 378 seats, which is the "approximately". Premium
  seat share 60/376 = 16.0%.
- Layout: Texas Central's February 2020 release (Mass Transit copy,
  downloaded) says "two by two and two by one seating only with no middle
  seat". It does not say which class gets which layout.
- Fares: "SP fares tested ranged from $30 to $300, with the average fare for
  Dallas-Houston being $130 to $180. These fares were assumed by L.E.K." (App J
  sec 5.2, p.15). No class-specific fare is public.

### Summary for the model

Two US data points put the premium fare at about 1.9 times standard
(Brightline long distance, 2024 and 2025) and the premium share of riders at
17% to 19%, revenue share 28% to 31%, under capacity limits with premium at
about 20% to 29% of cars. Texas Central's own plan was 16% of seats. A
$40 standard fare with a 1.9 ratio implies a premium fare near $76 (DERIVED:
40 x 1.86 = 74.4; 40 x 1.90 = 76.0). That ratio is Brightline's and is an
ASSUMPTION when carried to Texas.

## 2. Business vs leisure split and willingness to pay

### Dallas-Houston

- L.E.K. 2018 Travel Survey, as reported in FEIS Appendix J (sec 4.3, p.9):
  "the split of the total travel market that is anticipated to be business
  travel grows from 23% in 2017 to 26% in 2050." This is all modes (94% auto),
  not air only. OBSERVED.
- App J Table 9, 2029 forecast mode share, Business / Personal / Total:
  "TCHST 39% 25% 29%", "Auto 56% 73% 69%", "Air 5% 1% 2%". OBSERVED.
- DERIVED business share of HSR riders in 2029: interpolate the business
  market share linearly to 2029, 23% + 3% x 12/33 = 24.1% (ASSUMPTION). Then
  0.39 x 0.241 = 0.094 and 0.25 x 0.759 = 0.190, total 0.284 (Table 9 says
  29%, so rounding is in play). Business share of HSR riders = 0.094 / 0.284
  = about 33%.
- Value of time in L.E.K.'s model (sec 5.1, p.13): "$22.90/hour for personal
  travel and $37.79/hour for business travel", from USDOT shares of earnings
  (70% personal, 100% business) applied to catchment household income.
- L.E.K. capped willingness to pay for a single attribute at "$1,000 for
  business travelers and $750 for personal travelers" when screening survey
  respondents (sec 5.1). This is a data-cleaning threshold, not a WTP
  estimate, so I did not put it in the CSV.
- Air-only business share: not found. The NCTCOG 2015 Dallas Love Field and
  DFW originating passenger surveys (Unison Consulting) include trip purpose,
  but nctcog.org returned 403 to scripts and WebFetch failed with a redirect
  loop, so I could not read them. No DAL, HOU, DFW or IAH survey result is in
  this note.
- Taiwan HSR trip purpose ("40 percent business trips") is already in
  notes/g0_literature.md section 8, from TxDOT's international summary.

### USDOT value of travel time

USDOT, Benefit-Cost Analysis Guidance for Discretionary Grant Programs, 2026
Update (December 2025), Appendix A, Table A-2, "2024 $ per person-hour"
(downloaded; the same values are tabulated across editions in
notes/g0_literature.md section 5):

| Category | Value |
|---|---|
| Personal (local) | $20.10 |
| Business | $34.60 |
| Long-distance intercity personal (>50 miles) | $28.20 |
| HSR competitive with air, personal | $53.50 |
| HSR competitive with air, business | $86.00 |

Quote: "Travel on high-speed rail service that would be competitive with air
travel should be valued at $53.50 per hour for personal travel and $86.00 for
business travel." The business-to-personal ratio for HSR is 86.00/53.50 =
1.61 (DERIVED). The guidance cites the 2016 "Revised Departmental Guidance on
Valuation of Travel Time in Economic Analysis" as the method source.

## 3. Income-qualified fares

A research subagent found and downloaded these sources (files prefixed `s3_`
in data/raw/g9_fares/). I re-grepped the main figures against the downloaded
text before using them: the ACS shares, IBO eligible count and admin cost,
MMR enrollment, MTA OIG misuse count, Sound Transit LIFT riders, King County
evaluation cost, LA Metro duplicates and participants, Clipper START costs,
and Metrolink participants all match. One correction: the subagent divided
Clipper START's Year 2 cost by "13,000 enrollees", but the evaluation's
13,000 is "just under 13,000 applications have been approved" over two
years, so I use the two-year cost over that count instead.

### Eligible population in the corridor

ACS 2024 1-year, table C17002 (ratio of income to poverty level, persons).
`api.census.gov` now redirects keyless requests, so the subagent used the
Census Reporter mirror of the same table. Share below 200% FPL = (total minus
the "2.00 and over" row) / total:

| Geography | Total | 2.00 and over | Below 200% | Share |
|---|---|---|---|---|
| Texas | 30,642,632 | 21,244,788 | 9,397,844 | 30.7% |
| Dallas-Fort Worth-Arlington MSA | 8,238,921 | 6,183,475 | 2,055,446 | 25.0% |
| Houston-Pasadena-The Woodlands MSA | 7,704,439 | 5,276,153 | 2,428,286 | 31.5% |

These are shares of persons, not households, and of residents, not
travelers. Low-income residents make fewer long intercity trips, so the
share of corridor travelers who would qualify is lower than these shares. I
found no source that measures that gap for Texas.

### Programs

| Program | Eligibility and benefit | Enrolled | Eligible | Take-up | Admin cost | Misuse evidence |
|---|---|---|---|---|---|---|
| NYC Fair Fares | <=150% FPL, ages 18-64, 50% off on OMNY | 384,914 (FY2026, MMR) | 938,834 (IBO, ACS 2024) | 41% | $6.9M/yr, $17.93 per enrollee (DERIVED) | MTA OIG: 328 of about 320,000 held two discount cards used on the same or alternating days (0.10%, one misuse type, Q4 2023) |
| King County ORCA LIFT | <=200% FPL, agency-verified, $1 fare on Link | 60,000 (Dec 2019); 83,000 active riders (end 2024, Sound Transit) | 396,000 King County residents 6+ (TAB deck, 2020) | about 15% (2019, DERIVED, mismatched dates) | Not published for LIFT | None found |
| King County Subsidized Annual Pass | <=80% FPL plus a state benefit, free pass | 12,642 (2023) | 54,575 at launch | about 23% (DERIVED, mismatched dates) | $1,098,000 (2023), $86.85 per enrollee (DERIVED), excludes partner agencies' verification work | None found |
| LA Metro LIFE | HUD-based limits ($53,000 for one person, July 2025 to June 2026), self-certification allowed | 396,123 (Nov 2024) | Not published | Not computable; "only 15% of enrollees still using the LIFE Program benefits 6 months after joining" | $2.0M admin in FY25 budget, $5.05 per participant (DERIVED); another report gives $3.16M | 13.6% of 23,696 DPSS enrollees since 2021 were duplicates; FY25 eligibility audit sample of 118 (weighted toward self-certified): 50% confirmed, 42% unreachable, none confirmed ineligible |
| Denver RTD LiVE | <=250% FPL, 50% off, photo ID card mailed, applied via Colorado PEAK | 18,424 active (Aug 2025) | Not published | Not computable | Not published | None found |
| Bay Area Clipper START | <=200% FPL, ages 19-64, 50% off on 22 operators | 19,000 (Mar 2023); 47,200 (2024) | 1.6 million adults (MTC, 2023) | 1.2% (2023) | $1,124,000 Y1 + $969,000 Y2; about $161 per approved application over two years (DERIVED); verification about 35% of admin cost | 87% of applications approved, 2% denied; no measured fraud |
| Metrolink Mobility-4-All | 50% off any ticket for California EBT holders, checked at the ticket machine only | 17,729 active (Apr 2024) | Not published | Not computable | "does not have any ongoing costs" beyond TVM programming and marketing | Not measured; riders are not asked for ID on inspection |

Sources and verbatim quotes are in the CSV rows. Main documents: NYC IBO,
"Expanding Fair Fares" (June 2026); NYC Mayor's Management Report FY2026,
HRA chapter; MTA Office of the Inspector General Report 2024-08 (July 2024);
Sound Transit 2024 Annual Fare Revenue Report; King County Motion 15600;
Seattle Transit Advisory Board income-based fares update (2020-01-07); King
County Metro 2023 Evaluation Report for Income-Based Fares (June 2024); LA
Metro board reports 2024-0285, 2024-0495 and 2025-0208 and the Simpson &
Simpson FY25 LIFE eligibility report; RTD news release of 2025-10-09; MTC news
of 2023-07-05, MTC item 4a of 2025-03-25 and the Nelson\Nygaard draft Clipper
START evaluation (2020-2022); TCRP Synthesis 182 (Metrolink case study).

### What this says about the proposed $20 fare

- Take-up of income-verified discounts runs from about 1% (Clipper START,
  where eligible adults were counted generously) to about 41% (NYC Fair Fares,
  after six years and with automatic enrollment of benefit recipients). NYC's
  "Fast Track" for people already on SNAP or Cash Assistance accounts for about
  two-thirds of new enrollment since 2023 (IBO p.2-3), and the Bay Area's
  CalFresh link now covers "nearly 40%" of Clipper START verifications (MTC,
  March 2026). Programs that piggyback on existing benefit verification enroll
  far more people.
- Admin cost per enrollee per year ranges from about $5 (LA, with
  self-certification) to about $87 (King County free pass) and $161 over two
  years (Clipper START pilot). Verification itself was about a third of Clipper
  START's admin cost.
- Leakage evidence is thin. The only measured cases are NYC's 0.10% holding
  two discount cards and LA's 13.6% duplicate enrollments. LA's audit could not
  reach 42% of sampled self-certified patrons, which is a warning about
  self-certification rather than a fraud rate. Metrolink checks eligibility
  only at the ticket machine. A card scanned at boarding, as proposed, is
  closer to RTD's photo ID design; no program reported a fraud rate under it.
- No US intercity rail or intercity bus income-based fare was found beyond
  Metrolink (a regional commuter railroad). Amtrak offers no income-based
  fare that I or the subagent could find.

## 4. Co-brand credit cards and loyalty

### Airline benchmarks

- Delta, Form 10-K for 2025 (filed 2026-02-10, downloaded), Item 1: "In 2025,
  remuneration from American Express totaled $8.2 billion, which we expect to
  grow to $10 billion over the next few years." MD&A: "Remuneration from
  American Express related to the SkyMiles program were $8.2 billion during
  2025, an increase of approximately 11% compared to 2024." Item 1 also says
  "In 2025, we served over 200 million customers".
  DERIVED: $8.2B / 200M = $41 per customer served, an upper bound because the
  denominator is "over" 200 million.
- American Airlines, Form 10-K for 2025 (SEC EDGAR, downloaded): "During 2025
  and 2024, cash payments from co-branded credit card and other partners were
  $6.2 billion and $6.1 billion, respectively." Item 1: "in 2025, approximately
  224 million passengers boarded our flights". Loyalty revenue from marketing
  services was $3,511M in 2025.
  DERIVED: $6.2B / 224M = $27.68 per passenger boarded. The $6.2B includes
  "other partners", not only the card.
- Both 10-Ks describe what the bank buys: miles sold to the issuer plus a
  marketing component (brand, customer database, cardholder benefits such as
  bag fee waivers, lounge access and priority boarding). Delta allocates the
  payment "based on the relative selling prices of those products and
  services, which generally consist of award travel, baggage fee waivers,
  lounge access, priority boarding and the use of our brand."

How these payments scale: the 10-Ks tie growth to card spend and new
accounts, not to flights. Delta attributes 2025 growth to "spend on American
Express cards and new cardholder acquisitions, which both grew double-digit".
Neither filing gives a payment per active cardholder or per dollar of spend,
and I found no public source that does.

### Rail

- Brightline: a Brightline press release dated 2025-08-20 announces "a
  partnership with Capital One, marking the launch of its first-ever credit
  card affiliate collaboration". I saw this text only in a search-result
  excerpt; the page returned 403 to my script and to WebFetch, so the wording
  is unverified and no dollar terms are known. Brightline's monthly reports
  say its loyalty program launched in April 2025 and that the value of points
  is booked "as contra ticket revenue", reducing reported average fares "by
  $0.20 for the system and $0.35 for long distance in August" (August 2025
  report). No card revenue is disclosed.
- Amtrak Guest Rewards card: see the Amtrak financial statement findings in
  section 5.

### Rule of thumb linking passengers to co-brand revenue

None found. I searched for a published ratio of co-brand revenue to
passengers or to loyalty members and found nothing in a primary or
reputable secondary source. The per-passenger figures above ($28 to $41)
are my divisions, not anyone's rule of thumb, and they come from airlines
with national networks, 200 million or more passengers, premium cabins on
long-haul flights and decades-old card portfolios. A single 240-mile
corridor would sit far below that scale, and a card's value rests on where
points can be spent. Carrying these ratios to Texas would be an ASSUMPTION
with no empirical support, and I would not use them without a much lower
prior.

## 5. Other non-fare revenue

### Brightline: audited revenue by type

Brightline Trains Florida LLC, audited financial statements for 2024 and 2023
(Ernst & Young), revenue disaggregation note, p.14, dollars in thousands. The
copy I used is hosted by Railway Age (Brightline's investor site needs a
login). OBSERVED:

| Line | 2024 | 2023 |
|---|---|---|
| Passenger ticket revenue | 152,486 | 65,117 |
| Passenger food and beverage revenue | 12,495 | 5,917 |
| Ancillary passenger revenue | 7,892 | 5,306 |
| Affiliate revenue (Note 12) | 6,977 | 6,920 |
| Sponsorship and advertising revenue | 5,583 | 2,608 |
| Grant income | 2,051 | 1,650 |
| Other service income | 457 | 144 |
| Total revenue | 187,941 | 87,662 |

- The accounting-policy note says passenger and ancillary revenue covers
  "passenger tickets, food and beverage, baggage, merchandise, parking and
  other on-board and in-station products", and other revenue covers "grants,
  advertising and sponsorship activities, affiliate revenue ... as well as
  third-party rentals of space at our stations and parking garages".
- Affiliate revenue includes $1.0M a year from a $20.0M fee BL West paid for
  "the perpetual use of the Brightline name and mark", recognized over 20 years
  (Note 12).
- Naming rights are named as a revenue source in the monthly reports
  ("advertising, naming rights, and sponsorships") but are not split out. No
  station naming price was found.

DERIVED (2024, 2,763,512 riders):
- Non-ticket share of total revenue: (187,941 - 152,486) / 187,941 = 18.9%.
  This equals the "Ancillary Revenue" line in the monthly reports ($35.5M),
  so the monthly "ancillary" figure includes grants and affiliate revenue.
- Commercial non-fare revenue (food and beverage, ancillary passenger,
  sponsorship and advertising, other service; excluding grants and affiliate):
  26,427 / 187,941 = 14.1% of total revenue, or $9.56 per rider.
- Food and beverage $4.52 per rider; sponsorship and advertising $2.02 per
  rider; food and beverage was 8.2% of ticket revenue.
- 2025 (monthly report, December 2025, year to date): ancillary revenue
  $40.8M of $214.0M total = 19.1%.

### Amtrak

Amtrak audited consolidated financial statements FY2025, Note 3, $ millions
(the subagent downloaded FY2024 and FY2025; I re-read the FY2025 table).
OBSERVED:

| Line | FY2025 | FY2024 |
|---|---|---|
| Ticket | 2,705 | 2,452 |
| Food and beverage | 68 | 63 |
| Commercial development (non-lease) | 64 | 57 |
| Miscellaneous | 48 | 51 |
| Lease revenue (retail space) | 46 | 33 |

- Commercial development is "revenue from communication, parking,
  advertising, and pipe and wire contracts". Miscellaneous is "revenue from
  co-branding commissions and other sources". Amtrak does not separate its
  Guest Rewards co-brand card revenue; the only disclosure is "contracts to
  sell points to partners with contract terms through October 2029".
- DERIVED: food and beverage is 2.5% of ticket revenue (Brightline: 8.2%);
  commercial development plus lease is 4.1% of ticket revenue.
- The September 2025 Monthly Performance Report shows "Other Core Revenue"
  $381.3M and "Ancillary Revenue" $460.2M but does not define them, so I did
  not map them onto the audited lines.

### Right-of-way leases (fiber and transmission)

No private railroad publishes its per-mile rent. Public owners do. All
per-mile values are DERIVED as rate per foot x 5,280.

| Owner | Rate as published | Per mile per year |
|---|---|---|
| MBTA commuter rail, Zone 4 (beyond Route 495), 2026 | $3.172 per linear foot per year, up to 216 strands | $16,748 |
| MBTA commuter rail, Zone 3, 2026 | $5.957 per foot per year | $31,453 |
| MassDOT highway, 2026 | $2.95 per foot per year | $15,576 |
| NCDOT Rail Division, 2025 | fiber "$3.50/foot", annual | $18,480 |
| NCDOT Rail Division, power 69-345 kV | "$1.50/foot" | $7,920 |
| NCDOT Rail Division, power 346-500 kV | "$2.00/foot" | $10,560 |
| Maryland DOT, from July 2023 | $3.50 x (strands/432) per foot per year | $18,480 for 432 strands |
| Iowa DOT, transmission (SOO Green), 2024 | "$21,700 per mile of cable", +3% a year | $21,700 per cable-mile |
| Indiana DOT | "$500 per mile per year" for longitudinal fiber | $500 |
| Colorado DOT, 2024 | $0.10 per foot per year urban, $0.03 rural | $528 urban, $158 rural |

- What a whole state rail network actually collects is much lower than a rate
  card suggests. Vermont's state-owned railroads collected $148,311 a year
  from broadband in the right-of-way on 304 active miles (VTrans Act 43 report,
  December 2025), about $488 per route-mile (DERIVED), because most miles
  carry no fiber.
- SOO Green, an HVDC line buried mostly in railroad right-of-way, pays Iowa
  DOT "annual occupancy fees, starting at approximately $350,000 per year"
  for its highway segment (PNNL Appendix F). Its payment to the railroad is not
  public.
- TxDOT has no published per-mile fiber rate (TTI report 0-7053-R1).
- Nothing public says Texas Central planned fiber, utility or other
  right-of-way revenue.

For the model: a rate card of about $16,000 to $18,500 per mile per year for
one fiber tenant on public rail right-of-way is OBSERVED, but realized revenue
depends on how many miles find a tenant. On a 240-mile line, one tenant end
to end at $16,748 would be about $4.0M a year (DERIVED: 240 x 16,748 =
$4.02M); Vermont's realized average would give about $0.12M (240 x 488).
Both are ASSUMPTIONS when applied to Texas.

### Station naming rights

| Deal | Value | Per year |
|---|---|---|
| SEPTA AT&T Station (2010) | "over $5 million", 5 years (FHWA); WHYY says it "netted SEPTA $3 million" | about $1.0M gross, $0.6M net (DERIVED) |
| SEPTA Jefferson Station (2014) | "$3.9 million, five-year deal" (WHYY, secondary) | $0.78M (DERIVED) |
| MTA Atlantic Av-Barclays Center | "$200,000 a year for the next 20 years" (FHWA) | $0.2M |

No price for a Brightline station name was found.

### Parcels and express on passenger rail

- Amtrak: "mail and express revenue was $83 million, an increase of 19% from
  $70 million in 1997" (Transport Topics op-ed by Amtrak's mail and express
  vice president, FY1998, secondary and self-reported). GAO (RCED-99-181):
  "Fiscal year 1998 revenues were significantly lower than planned (by $186
  million), primarily because of lower than expected express service
  business." Amtrak later
  dropped express; the exact end date was not verified.
- JR East started a freight-only Shinkansen run (Morioka to Tokyo, March
  2026) and "expects annual revenue of about ¥10 billion through the service"
  (Yomiuri via Asia News Network, secondary; a forecast, not an actual).
- No Eurostar or SNCF parcel revenue was found.

## 6. Fare elasticity by segment

All values are own-price elasticities of demand.

| Source | Segment | Value |
|---|---|---|
| Wardman & Shires 2003 (ITS Leeds WP573), Table 15, 250-mile column | Non-London business, short run / long run | -0.55 / -0.81 |
| same | Non-London leisure, short run / long run | -1.02 / -1.50 |
| same | London business, SR / LR | -0.62 / -0.91 |
| same | London leisure, SR / LR | -1.15 / -1.69 |
| same | London First class, SR / LR (non-conditional) | -0.77 / -1.13 |
| TRL593 (Balcombe 2004), Table 6.13, InterCity Cross-Country peak (Kroes et al. 1990) | Employers' business | -0.4 (SP model) / -0.5 (adopted) |
| same | Personal business | -1.0 / -1.0 |
| same | Leisure | -1.6 / -1.5 |
| DfT Rail Demand Forecasting Estimation, Phase 2 (2016) | Long distance non-London, all purposes | -0.67 |
| Gillen, Morrison & Stewart (Finance Canada), Table 5.1 medians | Air, short/medium haul business | -0.73 (IQR -0.61 to -0.80) |
| same | Air, short/medium haul leisure | -1.52 (IQR -0.89 to -1.75) |
| Borjesson 2012 (Swedish Sampers model, model-implied) | Rail business / private | -0.72 / -0.59 |

Notes:
- Wardman & Shires Table 15 is a scanned image in the PDF, so pdftotext does
  not capture it. I rendered printed p.20 and read the values myself; they
  match the subagent's transcription. The overall inter-urban figure of -0.9
  is already in notes/g0_literature.md section 8(a).
- The UK and air evidence agree on ordering: leisure demand is about twice as
  fare-sensitive as business demand (ratio of long-run Non-London leisure to
  business: 1.50 / 0.81 = 1.85; air: 1.52 / 0.73 = 2.08; DERIVED). The Swedish
  model is the exception, with business slightly more elastic, and it is a
  model output rather than observed behavior.
- First class: the only class-specific value found is London First at about
  -1.13 long run, close to Standard full fare (-1.26), not less elastic.
- InterVISTAS 2007 for IATA gives no business/leisure split of its own; it
  reproduces Gillen.
- No observed HSR fare elasticity by trip purpose was found for Spain, Italy,
  Korea or Taiwan. Wardman's 2014 and 2022 meta-analyses with purpose splits
  are paywalled.

## Gaps

Searched for and not found, or found but not readable:

- Acela First Class share of riders or revenue, and the First/Business fare
  ratio. Seat shares are from Wikipedia only.
- Eurostar class shares (the one lead is paywalled) and Shinkansen Green Car
  shares (JR Central publishes none in English).
- Brightline seats per Premium car after the 2025 expansion; the 2018
  figures (50 Premium, 66 Smart) do not reconcile with Brightline's own seat
  totals.
- Share of Dallas-Houston air travelers on business. The NCTCOG 2015 Love
  Field and DFW passenger surveys exist but nctcog.org refused scripts (403)
  and WebFetch hit a redirect loop. No HOU or IAH survey was found.
- Payment per active cardholder or per dollar of card spend for any co-brand
  card; Amtrak's Guest Rewards card revenue (folded into "Miscellaneous");
  Brightline's Capital One terms. No rule of thumb linking passengers to
  co-brand revenue exists in anything I found.
- Take-up and admin cost for LA Metro LIFE and RTD LiVE; ORCA LIFT admin
  cost; fraud rates for ORCA LIFT, LiVE and Clipper START. No US intercity
  income-based fare other than Metrolink's.
- Per-mile rent charged by any private railroad (UP, BNSF, CPKC, FEC) for
  fiber or transmission; Amtrak's NEC fiber lease terms; any Texas Central
  plan for right-of-way revenue.
- Brightline station naming price and the Virgin royalty.
- Observed HSR fare elasticity by trip purpose. Wardman 2014 and 2022 are
  paywalled; the NCHRP 1053 appendices would not download.
- Brightline's 2025 audited statements (only the 2024 statements were found).

Failure records left in data/raw/g9_fares/ (`*.FAILED.json`) document the
fetches that never succeeded.
