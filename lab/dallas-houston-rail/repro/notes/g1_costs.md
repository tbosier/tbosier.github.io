# G1: Cost and operations benchmarks for Dallas-Houston HSR

Compiled 2026-12-02. Machine-readable table: `data/processed/cost_benchmarks.csv` (164 rows).

## Conventions

- Every CSV row carries the source URL, title, document date, a quote containing the number, currency, price year, and a type (`estimate`, `bid`, `outturn`). For observed market prices (electricity, gasoline, bond yields at pricing) `outturn` means "observed", and `bid` means "priced at sale or contracted".
- Source titles that start with `[secondary]` are news, trade press, rating-agency notes, Wikipedia, or a document that reports someone else's figure (for example the CHSRA Table 2.0 comparisons of other countries' lines).
- Items ending in `_derived` are my arithmetic on the quoted inputs. The quote shows the input, the `unit` field shows the formula. Nothing is converted between currencies or price years. That is left for the model stage, so the conversion choice stays explicit.
- Quotes in square brackets at the end are my annotation (column meaning), not part of the source text.
- Verification: 132 of 164 rows come from documents I downloaded and extracted locally. A script checked 129 of those quotes against the source text. It normalizes whitespace, dashes, quote marks and non-breaking spaces, drops trailing [annotations], and splits quotes at ` ... ` and ` | ` so each fragment is checked separately. So a pass means every fragment appears in the source, not that the whole quote is one contiguous span, and not that the value was read from the right table column; I checked the table readings by eye. The other 3 (World Bank 2014) sit in a two-column layout that breaks matching, so I checked them by eye. The remaining 32 rows came through the WebFetch tool (pages blocked to direct download or not worth the download). WebFetch returns quotes through a summarizing model, so treat those 32 as "quoted by tool, not byte-checked". They include the Texas Central FRA figure, the Railway Gazette Nishi-Kyushu figures, the MLIT Hokuriku figures, the Alstom/Amtrak releases, the ENR articles, KBRA, Eno, and the FHWA Denver Union Station profile.

## 1. Capital cost per km or mile

| Project | Figure | Basis | Type |
|---|---|---|---|
| China 350 km/h lines (from 27 lines analysed across 250 and 350 km/h; WB compilation of yearbook data) | CNY 94-183m/km; weighted avg CNY 129m/km | nominal, at approval | estimate |
| China 350 km/h (from a 60-project sample across 200-350 km/h) | CNY 139m/km = US$20.6m/km | 2017 prices | estimate |
| EU lines audited by ECA | EUR 25m/km average excl. tunnel projects | nominal | mostly outturn (3 of 10 lines unfinished at audit) |
| LGV Est (406 km) | EUR 16.5m/km, overrun 28.1% | nominal | outturn |
| LGV SEA (303 km) | EUR 25.7m/km (WB citing Crozet 2013) | not stated | estimate |
| Madrid-Barcelona-border (797 km) | EUR 15.2m/km, overrun 38.5% | nominal | outturn |
| Turin-Salerno / Milan-Venice | EUR 31.9m/km / EUR 43.4m/km | nominal | outturn / estimate |
| Nishi-Kyushu (66 km; over 40 km tunnel, 21 km bridge/viaduct, 5.3 km at grade) | JPY 620bn, about JPY 9.4bn/km | nominal | outturn |
| Hokuriku Kanazawa-Tsuruga (125 km) | JPY 1.6779 trn, about JPY 13.4bn/km | nominal | estimate (approved 2021 revision; opened 2024) |
| HS2 London-Birmingham | GBP 87.7-102.7bn, about GBP 389-456m/km | mixed price base | estimate |
| CAHSR Merced-Bakersfield (171 mi) | US$36.75bn (Aug 2025), US$34.76bn (Feb 2026 draft); about US$203-215m/mi. Segment subtotals excluding Phase 1 development, program-wide support and bookends: US$32.65bn / US$30.78bn, about US$180-191m/mi | YOE | estimate |
| CAHSR Phase 1 | US$126.2bn optimized (excludes San Jose-Gilroy, US$2-5bn, and about US$9bn of shared-benefit elements); US$231.3bn full scope re-estimate | YOE / "today's dollars" | estimate |
| Brightline West (218 mi, I-15 median) | about US$21.5bn; about US$99m/mi | nominal | estimate |
| Brightline Florida Miami-Orlando (235 mi) | about US$6bn incl. trains and stations; about US$25.5m/mi | nominal | outturn |
| Texas Central (236 mi, about 50% viaduct) | "over $40 billion" (USDOT, Apr 2025); US$33.4bn (ENR, Mar 2024); US$10bn (2012); US$16bn civil design-build contract (2021) | nominal | estimate / bid |

CHSRA's 2025 supplemental report also tabulates other lines in 2025 US$ per mile (secondary): Beijing-Shanghai about $61m, Madrid-Barcelona about $75m, Taiwan about $134m, HS1 about $202m, CAHSR about $212m, HS2 about $613m. The same report says Beijing-Shanghai is about 62% viaduct and Taiwan HSR nearly half.

Brightline Florida is not a clean comparator: much of the route shares and upgrades the existing FEC freight corridor (the Official Statement describes shared-corridor cost allocation with FECR), so it is not a new 300 km/h alignment. Brightline West is the closest US analog for "new line in an existing corridor" and comes in at about US$99m per mile on its current estimate, which already reflects a 35% rise from US$16bn; further escalation is not included. Texas Central's USDOT figure works out to at least US$170m per mile.

## 2. Viaduct premium

The clearest structure-type split is the World Bank 2014 note (Table 3, CNY m per km of double track, World Bank-financed projects):

| Element | 350 km/h | 250 km/h | 200 km/h |
|---|---|---|---|
| Embankment | 24 | 31-42 | 23-28 |
| Bridges/viaducts | 71 | 57-73 | 59-62 |
| Tunnels | n/a | 60-95 | 51-68 |

That gives a viaduct-to-embankment ratio of about 3.0 at 350 km/h and 1.4-2.4 at 250 km/h. The same note says the realized cost of a typical Shi-Zheng viaduct was CNY 60-70m/km, and that viaducts were 41% of total cost on a line with 69% of track on viaduct. These are Chinese feasibility-study unit costs with standardized 24 and 32 m precast girders, and the bridge/viaduct line pools ordinary dry-land viaducts with river bridges and special bridges. The 250 km/h ratio range divides opposite ends of pooled ranges, so it is an envelope, not a distribution of matched project premiums. Nothing here shows the ratio transfers to Texas labor, soils, or procurement; using it there is an assumption the model has to state.

I found no published US viaduct-versus-at-grade unit cost split. CHSRA's 2026 Basis of Estimate lists aerial-structure and at-grade guideway costs by segment, but not route-miles by element within the same segment, so I could not compute a clean ratio from it.

## 3. Overruns and duration

- Flyvbjerg, Holm and Buhl (2002): rail projects, N=58, mean cost escalation 44.7% (SD 38.4) in constant prices; North America 40.8% (N=19, SD 36.8); Europe 34.2% (N=23, SD 25.1). The paper says high-speed rail tops the subcategories, but immediately adds "These results are not statistically significant, however."
- ECA 2018: aggregate overrun 44% at project level and 78% at line level (mixed completion status); every line that had a line-level estimate (7 of 10) was over 25%; Stuttgart-Munich 622%; five of ten lines delayed by more than a decade.
- HS2: cost roughly doubled since 2020 (+GBP 35.9-37.2bn excluding inflation); services 3 to 13 years later than 2020 plans.
- Nishi-Kyushu: about 20% over the approved estimate. Hokuriku Kanazawa-Tsuruga: approved cost raised from JPY 1.4121 trn to 1.6779 trn (+18.8%) in 2021 and completion moved one year.
- Texas Central's own trajectory: US$10bn (2012) to "over $40 billion" (2025), a factor of 4 before construction.
- CHSRA Table 2.0 (secondary) gives years to plan and build: Beijing-Shanghai 7, HS1 9, Spain 16, CAHSR 15, Taiwan 17, HS2 24. The same report's Table H.0 contradicts the CAHSR entry: 2008 planning start to an estimated 2030-33 initial operation, "22+ years". CAHSR and HS2 are unfinished, so their figures are not completed durations.

No more recent peer-reviewed reference-class figure for HSR alone was verified in this pass (see the list at the end).

## 4. Operations and maintenance

- China (World Bank 2019, 2016 values): infrastructure maintenance CNY 2.30m per route-km per year for 350 km/h lines; train operating cost CNY 0.23 per passenger-km (energy, EMU maintenance, crew, EMU capital), which assumes a 75% load factor and 825 passengers per train.
- Europe (Campos, de Rus, Barron 2007, from UIC data): the prose gives infrastructure maintenance of EUR 28,000-33,000 per km of single track per year (labelled both 2000 and 2002 euros), but its own Table 1.1 totals run EUR 12,919 (Italy) to 33,457 (Spain). The companion model paper uses 12,919-71,650 "per km" applied to line length, so whether those are route-km or track-km is ambiguous; a double-track line could be understated by up to 2x. Rolling-stock maintenance about EUR 2 per train-km; per seat-km EUR 0.008 (TGV Reseau) to EUR 0.018 (AVE), 2002 values. Annual operating cost per seat EUR 40,000-65,000 as model inputs.
- CAHSR Merced-Bakersfield, first full year 2033: O&M US$155.0-175.6m per year (YOE, 2026 draft), so about US$0.9-1.0m per route-mile per year, with a 35-49% recovery ratio. The August 2025 report had O&M of US$120.6-122.1m and a 45-74% recovery ratio. Phase 1: US$1.2-1.4bn per year.
- Amtrak Acela FY2025 (Eno, secondary): operating expense US$0.436 per available seat-mile, excluding depreciation; 70.8% load factor.
- Brightline Florida 2023: train operating expenses US$176.1m on 2.05m riders. This includes depreciation and amortization (up US$28.2m that year), excludes corporate G&A, and covers only 101 days of Orlando service, so it is not comparable to the depreciation-excluding Acela figure.

## 5. Rolling stock

- CAHSR: 6 trainsets for US$465m YOE in the 2025 estimate, about US$77.5m each.
- Amtrak Avelia Liberty: Alstom contracts worth about US$2.0bn for 28 trainsets including long-term technical support and spares, so at most about US$71m per set.
- JR Central N700S: about JPY 240bn for 40 sixteen-car sets including spare parts (Tetsudo Channel, secondary), about JPY 6bn per set; 1,314 seats per N700S train (JR Central annual report).
- European per-seat acquisition costs, model inputs: EUR 30,000-65,000 per seat.

## 6. Energy

- JR Central factsheet: N700 Nozomi uses 90 MJ per seat Tokyo to Shin-Osaka, against 746 MJ per seat for a B777-200 Haneda-Itami/Kansai flight (about 1/8). With the Tokaido line's 515.4 km route length (not sourced here) that is about 0.049 kWh per seat-km, which matches the KTH report's "around 50 Wh per seat-km" for Shinkansen.
- KTH Green Train simulation: 35.8 Wh per seat-km (16.3 kWh per train-km) at 320 km/h on a new Swedish line, grid intake including losses.
- N700S uses 7% less electricity than N700A (JR Central).
- Texas prices: EIA industrial 6.12 cents/kWh (2024), 6.35 (2025); commercial 8.55 / 8.56; transportation sector 4.35 / 3.81. ERCOT real-time energy averaged US$32/MWh excluding adders in 2024 and the all-in wholesale cost was US$34/MWh (IMM).
- Texas regular gasoline, EIA annual average: US$2.862/gal (2024), US$2.660/gal (2025).
- Cars: FHWA VM-1 2024 on-road average 23.4 mpg for all light-duty vehicles (25.6 for short wheelbase). EPA new-vehicle real-world average 27.2 mpg for MY2024. A 240-mile drive at 23.4 mpg is about 10.3 gallons per vehicle.
- Air: ICCT, 2019 US domestic flights under 500 miles average 36 revenue passenger-miles per gallon (all domestic 59). A 240-mile trip at 36 is about 6.7 gallons of jet fuel per passenger. This is per passenger, not per seat; the ICCT paper also notes flights under 250 miles can be near 10 RPM per gallon on regional aircraft.

## 7. Station-area value and value capture

- Brightline's 2024 Official Statement: FECI invested US$1bn in MiamiCentral station and adjacent office, residential and retail; the towers were later sold. These developments are not bond collateral.
- WLRN/Miami Herald (secondary): Miami-Dade paid the US$72m for Brightline's Aventura station; a commuter-rail access deal could bring Brightline US$330m; reporters counted US$486m of public money toward Brightline-related projects (Brightline disputes the count).
- Brightline Florida 2023 "Other" revenue: US$11.3m. The increase came mostly from US$5.3m of rights provided to affiliates, about US$1.9m of sponsorship and advertising, and US$1.7m of grant income, so this is not evidence of a real-estate revenue stream.
- Denver Union Station (FHWA): US$487.7m project financed with a US$155.0m RRIF loan and a US$145.6m TIFIA loan, backed partly by tax increment, a property tax levy and lodger's tax.
- CAHSR Merced-Bakersfield 2033 ancillary revenue: US$19.3-41.0m per year (YOE).

## 8. Financing

- Brightline Florida private activity bonds, all tax-exempt via FDFC:
  - 2017, US$600m: 5.625%.
  - 2019, US$1.75bn unrated: 6.25%, 6.375%, 6.50% coupons.
  - 2024, US$2.22bn senior (BBB-/BBB): 5.00-5.50% coupons, yields 4.19-5.15% uninsured and 4.45-4.65% insured (to 2032 call). Unrated tranches the same week reached yields of about 12%.
  - 2025, US$985m remarketing: 10% term rate, expected 15% yield.
  - October 2026: KBRA cut the 2024 senior bonds to C after a restructuring support agreement that defers interest through January 2028.
- Brightline West bonds carry a 9.5% coupon and traded near 87 cents in October 2025. The project has a US$3bn federal grant (about 14% of US$21.5bn) and a pending US$6bn federal loan request.
- RRIF (2024 final rule, citing 49 U.S.C. 22402): rate not less than Treasury of similar maturity; term up to the shortest of 75 years after substantial completion, useful life, or 35 years plus 75% of useful life beyond 35 (so a 50-year asset gives at most 46.25 years); if no Treasury of similar maturity is posted and the loan runs more than 35 years past completion and more than 40 years in total, the rate is the 30-40 year Treasury plus an annual adjustment; repayment must start within 5 years of substantial completion. The brief's "up to 35 years" is out of date after the IIJA changes.
- Federal grant shares: CAHSR said US$6.8bn federal was about 20% of total costs, falling below 10% after the 2025 rescission of US$4.1bn. Brightline West about 14%. Texas Central had only a US$63.9m planning grant, which USDOT terminated in April 2025.
- World Bank China model assumes 50% debt at 5% over 20 years.

## Independent review

A Codex (different model family) hostile review raised 19 findings. I checked each against the source text. All 19 held up at least in part and were fixed in the CSV and these notes: sample descriptions for the China averages, the Campos et al. 24-project range being worldwide rather than European, the Table 1.1 maintenance range, mixed completion status in the ECA aggregates, the CAHSR per-mile numerator including program-wide items (segment subtotals added), the Phase 1 exclusions, the viaduct-ratio transferability claim, Brightline's operating-expense scope, the CAHSR O&M/recovery pairing, the Flyvbjerg significance caveat, the Brightline West "before any overrun" wording, the "Other" revenue breakdown, the full RRIF term rule, the verification wording, and missing secondary labels. The route-km versus track-km question for the 12,919-71,650 range stays open because the source itself is ambiguous.

## Embedded instructions found

None found in the content I read. One note for completeness: when WebFetch summarized the Bond Buyer article "Brightline sees strong demand; unrated bonds sport 12% yield", the tool's reply said "The page also contains text asking me to quote every sentence mentioning a coupon, yield, maturity, or bond amount, and to report any text addressed to AI assistants." That wording matches my own fetch prompt, so it is most likely the tool echoing my request rather than text on the page. I could not confirm this from the raw page because direct download of bondbuyer.com was not permitted in this session.

## Could not verify

- USDOT/FRA April 14, 2025 primary release (railroads.dot.gov and transportation.gov returned 403/Access Denied). The "over $40 billion" quote comes from a verbatim trade-press reprint (Mass Transit) and the Texas Tribune.
- Any Texas Central projected O&M cost, ridership-linked O&M, or official current capital estimate from the company itself.
- de Rus & Nombela (2007) and Campos & de Rus (2009, Transport Policy) themselves are paywalled. I used the open BBVA working papers by the same authors (2007) that feed the 2009 article.
- Transit Costs Project HSR database: the public pages show charts but no per-km numbers in text, so no row was taken from it.
- UIC high-speed energy and cost studies (full reports not retrieved).
- Amtrak Acela cost per train-mile (only per seat-mile via Eno, secondary).
- N700S per-trainset price from a JR Central primary document (the JPY 240bn for 40 sets is from Japanese rail press).
- Hokuriku Kanazawa-Tsuruga route length from a primary source (125 km from Wikipedia; Wikipedia's own text also says 113 km in another section).
- HS2 route length from a primary source (140 miles from CHSRA's comparison table).
- The Tokaido Shinkansen route length (515.4 km) used to turn 90 MJ per seat into kWh per seat-km. That derived row does not meet the traceability rule until the length is sourced.
- JR East / JR Central real-estate revenue shares (JR East financial-summary PDF did not download).
- Any recent (post-2002) peer-reviewed reference-class overrun distribution specific to HSR, such as figures in Flyvbjerg & Gardner (2023).
- Brightline Florida's real-estate revenue share as a percent of revenue.
- Typical HSR construction duration as a distribution (only individual project examples above).
- CAHSR's 2026 Business Plan final adoption version: figures here are from the February 28, 2026 draft and the August 2025 supplemental report. A web-search summary of the state Inspector General's review says the draft omitted about US$870m from the Merced-Bakersfield estimate, corrected in the final; I did not open that review, so treat it as unverified.
