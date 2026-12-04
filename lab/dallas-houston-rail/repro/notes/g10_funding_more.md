# G10: Paying for the line without new taxes

Compiled 2026-12-03 for criterion C10.3. This note covers the non-tax mechanisms: federal grants, federal loans, private activity bonds, private equity and foreign lenders, value capture around stations, availability-payment partnerships, and the Texas law that bars state money for private high-speed rail. The tax mechanisms (statewide and corridor sales taxes on groceries and gasoline, a franchise surcharge, a payroll levy) are in `notes/g9_funding.md` and are not repeated here.

Machine-readable table: `data/processed/g10_funding_inputs.csv` (74 rows: 60 OBSERVED, 4 DERIVED, 10 ASSUMED).

## Conventions

- OBSERVED: copied from a source, with a verbatim quote. DERIVED: my arithmetic on observed rows; the quote column says "Not a quote" and gives the formula. ASSUMED: a choice no source settles; the quote column gives the reasoning.
- The capital gap the study uses is the present value of construction not repaid by fares, about $26 to $41 billion in 2024 dollars. "Share of gap" below divides each mechanism's point, low and high by that range. Grant and loan figures are nominal dollars paid during construction, so the share is approximate; the difference between a nominal construction-period dollar and a 2024 present-value dollar is small next to the ranges.
- Verification. 56 of the 60 OBSERVED rows were checked by a script against text I downloaded: whitespace, quote marks and dashes normalized, quotes split at " ... " and each fragment searched for. The other 4 come from two scanned Houston budget PDFs with no text layer. I read those tables by eye from rendered page images and by OCR, and checked that the component lines add to each total (TIRZ 3: 20,836,833 + 189,744 + 3,927,790 + 3,509,884 = 28,464,251; FY2024 estimate column 26,207,081 likewise). The base and projected taxable values for TIRZ 5 come from OCR of the profile page only.
- Downloads and the builder (`build.py`, which writes the CSV and runs the quote check) are outside the project at `/tmp/claude-1000/g10/` because I was asked to write only the two deliverables. Move them under `data/raw/g10_funding/` and `scripts/` if the table should be rebuildable. That directory can be cleared by the system.
- Texas statutes were fetched from `tcss.legis.texas.gov/resources/...`, the host that serves the text behind `statutes.capitol.texas.gov`; the CSV gives the statutes URL.

## Summary

| Mechanism | Point | Low | High | Share of $26-41B gap (point; high) | New money or a shift? |
|---|---|---|---|---|---|
| 1. Federal grants | $0.75B | $0 | $4.0B | 1.8-2.9%; 9.8-15% | New money from federal taxpayers |
| 2. RRIF loan, financing saving | $1.8B | $0 | $5.9B | 4.4-6.9%; 14-23% | Lower interest cost; federal taxpayers carry the default risk |
| 3. Private activity bonds, interest saving | $0.36B | $0 | $1.07B | 0.9-1.4%; 2.6-4.1% | Lower interest cost paid for by lost federal income tax |
| 4. Private equity and foreign lenders | $0 | $0 | $0 | 0% | Financing that must earn a return, already inside the WACC |
| 5. Value capture, new money (attributable uplift plus joint development) | $0.11B | $0 | $0.61B | 0.3-0.4%; 1.5-2.3% | New money from station-area owners and the sponsor's own land |
| 5b. Value capture, gross TIRZ increment (transfer) | $0.21B | $0.045B | $0.61B | 0.5-0.8%; 1.5-2.3% | Mostly diverts city general-fund growth |
| 6. Availability-payment P3 | $0 | $0 | $0 | 0% | Shifts public cost into the future |

Rows 2 and 3 overlap: both lower the cost of the same borrowed dollars, and both overlap with the model's choice of WACC. The model already runs a sensitivity with all capital at a 3.2 percent real Treasury rate (`src/hsr/analysis.py`, `treasury_real_3_2pct`), which is the ceiling on what cheap federal credit can do. Do not add rows 2 and 3 to that run. Row 5b is not additive with any tax row in G9 either, because it spends city property tax that would otherwise go to the general fund.

On these numbers the new-money and cost-saving rows (1, 2, 3, 5) sum to about $3.0 billion at their central values, 7 to 12 percent of the gap. Their highs sum to about $11.6 billion, 28 to 45 percent, but that needs every high at once, including a $12 billion RRIF loan and a $4 billion grant under a federal government that canceled this corridor's grant, and rows 2 and 3 overlap. The capital gap stays mostly open without a tax.

## 1. Federal grants

**Size.** The IIJA gave the Federal-State Partnership for Intercity Passenger Rail (FSP) $36 billion in advance appropriations, $7.2 billion a year for FY2022 to FY2026, and capped the Northeast Corridor at $24 billion, so at least $12 billion went to projects elsewhere (the "National" program) [1]. The federal share of an FSP project may not exceed 80 percent of total cost [2].

Largest awards to high-speed rail:

| Project | Award | Date | What happened |
|---|---|---|---|
| California HSR (FSP-National) | $3.07 billion | announced December 2023 [3] | Terminated July 16, 2025 together with a $928 million 2010 grant, about $4 billion in all [4]. California sued, then dropped the suit in December 2025, saying "the federal government is not a reliable, constructive, or trustworthy partner" [5]. The FY2026 appropriations act rescinded $928.6 million of the 2010 high-speed rail money [6], [14]. |
| Brightline West (FSP-National, to Nevada DOT) | $3.0 billion | December 2023 [7] | Not terminated as far as I found; the project's $6 billion RRIF loan is still pending (section 2). |
| Dallas-Houston (Corridor ID Step 3, to Amtrak) | $63.9 million | 2024 | Terminated April 14, 2025; USDOT said underwriting the project "is a waste of taxpayer funds" [8]. |

**What is left.** On September 22, 2025 FRA withdrew its open FSP-National notice and reissued it at $5.07 billion, of which $3.07 billion was the money taken back from California [3]. FRA announced about $5.3 billion of selections in August 2026 under the program's new name, the National Railroad Partnership Program [9]. Texas did well, but for grade separations, not high-speed rail: TxDOT reported more than $756 million for 12 grade separation projects [10]. The search summary of FRA's selection list gave $5.32 billion awarded out of $6.23 billion available; FRA's site refused my download, so that pair is not in the CSV.

**Status as of December 2026.**
- FY2026: the Consolidated Appropriations Act, 2026 was signed February 3, 2026 [11]. It gave FSP $65 million of new annual money and rejected a House plan to move $2.3 billion of FY2026 FSP advance appropriations to Amtrak operations [6].
- FY2027: the President's budget asks $0 for FSP [12].
- The IIJA authorizations were extended to December 11, 2026 [13]. The House reauthorization bill (BUILD America 250 Act, H.R. 8870), as ordered reported, would rename FSP the National Intercity Rail Partnership with $18.5 billion authorized for FY2027 to FY2031, but "The bill would not extend advance appropriations for the program" [13]. So any future money depends on annual appropriations. I found no report of the bill passing the House as of the sources I read (CRS, September 9, 2026).

**Plausible range for this line (ASSUMED).** Point $0.75 billion, low $0, high $4.0 billion. Reasoning: the current administration ended this corridor's only grant and called the project a waste; the FY2027 budget zeroes FSP; the reauthorization bill has no guaranteed money. A large award before construction would need a change in federal policy. I model it as a 70 percent chance of nothing and a 30 percent chance of an award spread evenly between $1 billion and $4 billion. $3 billion is the size of both prior high-speed rail awards; $4 billion is about 14 percent of a $28 billion capex, the grant share Brightline West received [CSV `federal_grant_dallas_houston`]. The point value is the mixture's mean.

**Legal path.** Federal: 49 U.S.C. 24911 as amended by IIJA Sec. 22307, which makes eligible "privately operated intercity passenger rail service if an eligible applicant is involved" [1]. Texas: Transportation Code Sec. 199.003 bars the legislature from appropriating money, and any state agency from using state money, for privately operated high-speed rail (section 7). Sec. 199.003(b)(1) says "money", not "state money", so whether TxDOT could even pass federal grant money through to the project is a question for counsel. The 2026-27 rider limits only "state funds". In practice the applicant would have to be Amtrak (as in 2024) or a city, county or other non-state public body. The 20 percent non-federal share would come from the sponsor or local governments.

**Who pays.** Federal taxpayers, nationwide.

**Precedent.** Brightline West: $3 billion grant toward a $21.5 billion line [7], [15].

## 2. Federal loans: RRIF and TIFIA

**Terms.**
- RRIF (49 U.S.C. 22402): rate "not less than the yield on United States Treasury securities of a similar maturity"; total outstanding RRIF credit capped at $35 billion; term up to the shortest of 75 years after substantial completion, the asset's useful life, or 35 years plus 75 percent of useful life beyond 35 [16]. The statute sets no share of project cost; the borrower pays a credit risk premium unless appropriations cover it [16].
- TIFIA (23 U.S.C. 603): up to 49 percent of eligible project costs; rate not less than Treasury of similar maturity; final maturity 35 years after substantial completion, or up to 75 years for assets with a life over 50 years [17]. I did not verify TIFIA eligibility for a privately owned intercity high-speed line; RRIF is the program written for railroads, and Brightline West applied to RRIF.
- Treasury rates on December 1, 2026: 30-year nominal 5.41 percent, 30-year inflation-indexed 3.25 percent [18]. A RRIF loan is priced at the nominal yield; the inflation-indexed yield is its approximate real equivalent and matches the model's 3.2 percent "Treasury real" case.
- Build America Bureau: runs both programs and the PAB allocations. Its pages and pipeline reports refused automated download, so I could not check its project pipeline.

**Texas Central and RRIF.** I found no public record of a RRIF or TIFIA application by Texas Central or its successor. The lead investor said in August 2025 that "some public funding will likely be needed" and "we'll have to use some of the facilities that are in place to fund high-speed rail in the U.S." [19]. KPRC reported in September 2026 that there are no federal dollars in the project (see `notes/g0_literature.md`).

**Size (DERIVED).** A loan does not close the gap; it lowers the cost of the money borrowed. For a level-payment loan of size L at the Treasury rate r over N years, the saving against borrowing at the model's real WACC w is L x (1 - AF(w,N)/AF(r,N)), with AF the annuity factor. With r = 3.25 percent real:

| N | w = 4% | w = 6% | w = 8% |
|---|---|---|---|
| 35 years | 9.9% of L | 30.0% | 43.8% |
| 46 years | 11.9% | 34.5% | 48.8% |

Loan size (ASSUMED): point $6 billion (Brightline West's request), low $0, high $12 billion (about a third of capex). Saving: point $1.8 billion (L = $6B, w = 6%, N = 35), low $0, high $5.9 billion (L = $12B, w = 8%, N = 46). This is an upper bound on the true subsidy: it ignores the credit risk premium the borrower pays and treats the whole WACC, equity premium included, as the alternative cost of the borrowed slice.

**Who pays.** Federal taxpayers bear the risk of default. If the project repays, the cost to them is small.

**Precedent and status.** Brightline West asked for a $6 billion RRIF loan and, as of October 27, 2026, "was still working to secure that funding" [20]. It had missed a March 31, 2026 date for a $400 million equity investment and had until November 2 to make it [21]. Construction Dive describes RRIF terms as "up to 35 years" [15]; that is out of date, as the statute quoted above allows longer.

## 3. Private activity bonds

**Size.** Two federal routes:
- The USDOT pool for qualified surface transportation facilities, capped at $30 billion after the IIJA doubled it from $15 billion [22]. In January 2024 the Build America Bureau said $16.96 billion had been issued and $7.85 billion approved but not issued, "That leaves $5.19 billion in available capacity" [23]. I did not find a later total.
- Exempt-facility bonds for "high-speed intercity rail facilities", defined by vehicles "reasonably expected to be capable of attaining a maximum speed in excess of 150 miles per hour" [22]. Only 25 percent of such an issue counts against the state's private activity bond volume cap (75 percent is excluded, 100 percent if the property is government-owned) [24]. A 205 mph Shinkansen-type line would qualify. I did not find Texas's current state volume cap or how much of it is committed.

Allocation for this line (ASSUMED): point $2 billion, low $0, high $5 billion.

Interest saving (ASSUMED): tax exemption lowers the yield investors require. With a taxable project-bond yield of 8 percent nominal and a tax-exempt yield 20 to 30 percent lower, the present-value saving over 30 years is 14.7 to 21.7 percent of principal. Point $2B x 0.18 = $0.36 billion; high $5B x 0.217 = $1.07 billion. I did not find a published spread for comparable bonds; CBO's 2009 study of tax-preferred bonds refused download.

**Legal path.** Federal: 26 U.S.C. 142(a)(11) and (i), or 142(m) with a USDOT allocation. Texas: a conduit issuer is needed (Florida used the Florida Development Finance Corporation [25]). Whether a Texas state conduit could issue for this project under Sec. 199.003 is unsettled; a local conduit avoids the question.

**Who pays.** Bondholders are repaid from project revenue. The interest subsidy is paid by federal taxpayers through income tax not collected.

**Precedent and its 2025-2026 distress.**
- Brightline Florida: USDOT approved $1.15 billion for Phase 2 in December 2017 [26]; the 2024 refinancing was $2.2 billion of tax-exempt bonds issued through the Florida Development Finance Corporation [25].
- Distress: KBRA cut those bonds to CCC+ from BB on February 6, 2026, after the January 2026 interest payment required a draw from the debt service reserve, and warned of "a potential default by January 2027" [25]. Fitch followed S&P with a second downgrade in January 2026 [27]. Seventeen parent companies filed for Chapter 11 on September 24, 2026; the operating company did not. Brightline's group carries about $7.1 billion of funded debt, $2.5 billion of it in the filed companies, and bondholders and Assured Guaranty committed $490 million of new financing [28]. WLRN reports more than $2 billion of comprehensive losses since 2017 and $762 million of interest paid from 2017 to 2025 against $562 million of revenue [29].
- Brightline West: $3.5 billion of PAB allocation ($1 billion in 2020, $2.5 billion in January 2024) [7].

The lesson for this study: tax-exempt private debt can build a private line, but it does not make one pay. The bonds carry the ridership risk, and in Florida that risk arrived.

## 4. Private equity and foreign partners

**What Texas Central raised.**

| Item | Amount | Date | Source |
|---|---|---|---|
| JOIN equity in Texas Central | $40 million | 2015 | [30] |
| JBIC and JOIN loan to Texas Central Rail Holdings | up to $300 million | agreement August 31, 2018; announced September 10, 2018 | [31] |
| Capital commitments announced, including the $300 million loan | $450 million | 2019 | [32] |
| Private investment claimed by the CEO in written testimony to Congress | $700 million | 2021 | [32] |
| Japanese investors bought out; John Kleinheinz becomes lead investor | not disclosed | January 2025 | [8] |

**Size (ASSUMED): $0 of the gap.** Equity and private loans are financing, not contributions. Investors expect their money back with a return, and that cost is already in the model's 4 to 8 percent real WACC. Private capital decides who carries the risk and who builds the line, not whether fares repay construction.

**Legal path.** No special authority needed. Foreign lenders such as JBIC lend as commercial lenders. Texas law already treats the project as private, which is why Sec. 199.003 applies.

**Who pays.** The investors, if the line loses money.

**Status.** Kleinheinz said in August 2025 that the project "still needs financing before construction can begin" [19]. I found no new equity raise in 2026.

**Precedent.** Brightline West's $400 million equity requirement (section 2) and Brightline Florida's restructuring (section 3) show how hard it has been to raise the last tranche of private money for US intercity rail in 2025-2026.

## 5. Value capture around stations

**Legal paths in Texas.**
- Tax Increment Reinvestment Zone (Tax Code Ch. 311). A city or county may designate a zone "if the governing body determines that development or redevelopment would not occur solely through private investment in the reasonably foreseeable future" [33]. Each taxing unit pays its increment into the zone's fund; units other than the creating city may keep up to 15 percent [33]. The zone ends at its set date or when its obligations are paid [33].
- Public Improvement District (Local Government Code Ch. 372). Improvements may include "acquisition, construction, improvement, or rerouting of mass transportation facilities" [34]. Creation needs a petition from owners of more than 50 percent of the appraised value and more than half of the owners or area [34]. Assessments are apportioned "on the basis of special benefits accruing to the property" [34]. This is the Dulles Rail district model in `notes/g9_funding.md`.
- Transportation Reinvestment Zone (Transportation Code Ch. 222). Sec. 222.108 lets a city or county create a zone "for one or more transportation projects", and "transportation project" includes Sec. 370.003 projects, which include "a passenger or freight rail facility, including ... a depot" [35]. Increment "must be used to fund the transportation project or projects for which the zone was designated" [35].
- Limits. Sec. 199.003 binds the legislature and state agencies, not cities and counties, so on its text it does not block local value capture. But Texas Constitution Art. 3 Sec. 52(a) forbids the legislature to authorize a city or county "to lend its credit or to grant public money or thing of value in aid of, or to any individual, association or corporation whatsoever" [36]. Paying local increment to a private railroad would need a public-purpose structure (for example, the public body owns the station). A question for counsel; I did not research the case law.

**Texas scale.** 527 active TIRZs in 2025; $3.3 billion of revenue; $176.9 billion of captured appraised value [37].

**Comparable zones.**

| Zone | Annual increment | Year | Notes |
|---|---|---|---|
| Houston TIRZ 3, Main Street/Market Square (downtown) | $28,464,251 | FY2025 budget | $30,876,349 FY2024 budget; $26,207,081 FY2024 estimate; created 1995; 1,061 acres [38], [39] |
| Houston TIRZ 5, Memorial Heights | $16,819,080 | FY2024 budget | $12,527,985 FY2023 estimate; created 1996; 1,455.73 acres; base year taxable value $67.8 million, projected TY2023 $4.30 billion [39], [40] |
| All Houston zones, city share | $186 million (plus $50 million from other units) | FY2023 | [41] |
| Dallas Downtown Connection TIF | value grew from $465.2 million (2005) to $9.3 billion (2025) | 2025 | Dallas County ended its participation in 2020 [42] |

TIRZ 5's increment over its captured value is 0.397 percent (DERIVED); it is city increment only, since the county and school district lines are zero in that zone. These increments took 25 to 30 years to build, and they capture all growth in the zone, including growth that would have happened without it. The Baker Institute shows the cost lands on the city's general fund: in FY2023 Houston rebated about 12 percent of its property tax assessment to TIRZs [41].

**Empirical land value uplift.**
- Debrezion, Pels and Rietveld (2007) meta-analysis of railway stations: within a quarter mile, "the price gap between the railway station zone and the rest is about 4.2% for the average residence, it is about 16.4% for the average commercial property"; commuter rail shows larger effects than light or heavy rail [43].
- Brightline, South Florida: a University of Florida study of transactions from 2009 to 2022 found "roughly a 9% premium of residential property prices located closest to a Brightline station" (13.4 percent after announcement, minus 13 percent during construction, 10.4 percent at opening) [44].
- High-speed rail, from a July 2026 McGill systematic review of 26 studies (a supervised student project, not peer reviewed): Fukuoka and Kumamoto residential land rose 31.3 and 16.9 percent within 5 km of Kyushu Shinkansen stations; Japanese land near a planned terminal rose 1.73 to 1.87 percent at announcement; in Tainan, Taiwan, with a suburban station 30 to 40 minutes from the center, "no meaningful relationship" [45]. The review finds the biggest premiums at central stations in large, well-connected cities and negligible or negative effects at peripheral stations. I did not find Korean or Spanish station studies in what I read.
- Brightline's own development: the company calls MiamiCentral "the heart of its $1 billion investment in transit-oriented retail, residential and commercial development"; reported sales include $159 million for two office towers (2019), about $450 million for the Miami apartment towers and $115 million for the West Palm Beach tower [44]. The real estate did not prevent the 2026 restructuring.

The sponsor's Houston terminal is at the former Northwest Mall, outside the downtown core, and the Brazos Valley station is rural. Those are the station types the review finds weakest.

**Size for three stations (ASSUMED, PV at opening).**
- (a) Capture of uplift caused by the line. Per urban station: half-mile radius (503 acres) x value per acre x uplift x captured tax rate, ramping in over 10 years, 30-year zone. Point: $3.0 million per acre (TIRZ 5 is $2.96 million), 5 percent uplift, 0.55 percent rate, 6 percent discount gives $0.42 million a year and $4.2 million PV. High: $6 million per acre, 16 percent, 0.8 percent, 4 percent gives $3.9 million a year and $52 million PV. Low: no uplift (Taiwan). Brazos Valley adds $0.13 million (point) to $4.3 million (high). Three stations: point $8.5 million, low $0, high $108 million.
- (b) Joint development on the sponsor's own land, Brightline style: point $0.1 billion, low $0, high $0.5 billion. Brightline's reported sales total about $0.72 billion gross on a claimed $1 billion investment, and profit is a fraction of gross.
- New money, (a) plus (b): **point $0.11 billion, low $0, high $0.61 billion.**
- (c) Gross TIRZ increment, for comparison only: a TIRZ 3 or 5-sized zone at each urban station capturing all growth, ramping over 20 to 25 years: point $0.21 billion, low $0.045 billion, high $0.61 billion. This is mostly a transfer from city general funds.

The model's current `value_capture_pv_b`, uniform on $0 to $2 billion and described as a generous upper bound, sits above everything here. A range of about $0 to $0.6 billion is better supported.

**Who pays.** Under (a), owners near stations through a share of their tax growth. Under (c), every other city taxpayer. Under (b), buyers of the sponsor's real estate.

**Status.** No TIRZ, PID or TRZ has been created for this project as far as I found.

## 6. Availability-payment P3s

**How they work.** A private partner designs, builds, finances, operates and maintains the asset. The public owner pays a fixed annual "availability payment" once the asset is in service, reduced if performance standards are missed. The public owner keeps the revenue risk: on the Purple Line, "State assumes all revenue risk, PLTP paid through availability payments" [46]. The partner's debt is repaid from those payments, often with TIFIA and PABs in the stack.

**US examples.**
- I-595, Florida (first US availability-payment transportation project): $1,833.6 million in present value (2009 dollars, 5 percent discount) of final acceptance and availability payments over a 35-year contract; maximum availability payment $65.9 million a year in 2009 dollars; financed with $781.1 million of bank debt, a $603 million TIFIA loan and $207.7 million of equity [47].
- Purple Line, Maryland: the P3 agreement rose from $5.59 billion (2016) to $9.28 billion (2022) after the original builder left [48], [46]. In March 2024 Maryland agreed to pay up to $425 million more and moved the service deadline to Winter 2027 [49].

**Size: $0 of the gap.** The public sector still pays for the asset, through payments of at least equal present value at its own discount rate, plus the partner's higher cost of capital and margin. What moves is timing and construction risk; the Purple Line shows that risk can come back to the public owner when a partner walks away.

**Legal path.** Sec. 199.003 covers high-speed rail "operated by a private entity", so a state availability payment to a line run by a private concessionaire is barred under current law. A line operated by a public body, with private partners only designing, building and maintaining it, would fall outside the statute's text; that is a different project from the private one studied here. A city, county or regional authority is not bound by Sec. 199.003 but is bound by Art. 3 Sec. 52. H.B. 270 (section 7) would repeal Sec. 199.003 and direct TxDOT to sign a comprehensive development agreement for an I-35 line. I did not research which Texas statutes authorize availability-payment contracts for rail.

**Who pays.** Future taxpayers of the paying government.

## 7. Texas law that bars state money for private high-speed rail

**Transportation Code Sec. 199.003, USE OF STATE MONEY FOR HIGH-SPEED RAIL** (added by S.B. 977, 2017, effective September 1, 2017) [50]:

> (a) For the purposes of this section, "high-speed rail" means intercity passenger rail service that is reasonably expected to reach speeds of at least 110 miles per hour. (b) Except as required by federal law or other state law, including the National Environmental Policy Act of 1969 (42 U.S.C. Section 4321 et seq.): (1) the legislature may not appropriate money to pay for a cost of planning, facility construction or maintenance, or security for, promotion of, or operation of, high-speed rail operated by a private entity; and (2) a state agency may not accept or use state money to pay for a cost described by Subdivision (1).

Subsection (c) requires semiannual expense reports; subsection (d) keeps TxDOT's regulatory, oversight, environmental review and coordination roles.

**General Appropriations Act 2026-27, Article VII, Department of Transportation, Rider 38, "Limitation on Expenditures for High-speed Rail"** [51]:

> a. None of the funds appropriated above to the Department of Transportation from state funds may be used for the purposes of subsidizing or assisting in the planning, facility construction or maintenance, security for, or operation of high-speed rail operated by a private entity. If the Department of Transportation acts as a joint-lead agency with a federal agency under 40 C.F.R. Sec. 1506.2, this section does not prevent the Department of Transportation from using state funds to exercise its authority for oversight and coordination of federal processes and programs. For the purposes of this section, high-speed rail means intercity passenger rail service that is reasonably expected to reach speeds of at least 110 miles per hour.

Part b requires a report every six months of FTE hours and expenses on private high-speed rail work. The 2024-25 act has the same rider as Rider 39 [51].

**A correction to G9.** `notes/g9_funding.md` lists as unverified "a news item (oilandgas360, Nov 2026)" about a proposed rider. Search results show that page's "November 4, 2026" is the site's banner date; the article is about Sen. Charles Schwertner's 2017 rider. The enacted language is Rider 38 above, and the statute has been law since 2017.

**Pending change.** H.B. 270 (90th Legislature, filed by Rep. Bucy) would direct TxDOT to sign a comprehensive development agreement for high-speed rail from Dallas to Waco, Austin and San Antonio, and its Section 2 reads "Section 199.003, Transportation Code, is repealed", effective September 1, 2027 [52]. It is an introduced bill; the session opens in January 2027. Newsweek (November 24, 2026) reports the filing date as November 9 and describes the political setting [53]; I did not verify that setting. Repeal of Sec. 199.003 alone would not repeal a rider in the next appropriations act.

**Other constitutional limits that apply to any state or local payment to a private railroad:** Art. 3 Sec. 51 ("The Legislature shall have no power to make any grant or authorize the making of any grant of public moneys to any individual, association of individuals, municipal or other corporations whatsoever") and Art. 3 Sec. 52(a) (quoted in section 5) [36]. Courts allow payments that serve a public purpose with adequate controls; I did not research that case law.

## Checks and gaps

- **Not found:** a Texas Central RRIF or TIFIA application; the Build America Bureau's current PAB totals and pipeline (site refused automated download); FRA's own August 2026 selection list (refused); Texas's state private activity bond volume cap; a published tax-exempt versus taxable yield spread for comparable bonds; Korean or Spanish HSR station value studies; the full text of the Debrezion et al. paper (abstract only); the outcome of Brightline's Chapter 11 after September 2026; whether H.B. 270 or the BUILD America 250 Act has moved since the sources above; the Purple Line's actual opening.
- **Secondary sources used for numbers:** the McGill review (student project) for the Japanese and Taiwanese results; Rail Passengers Association for FY2026 appropriation details and the August 2026 award total; Eno for the 2023 California award and 2025 NOFO; ENR for the January 2024 PAB capacity (it cites the Bureau); Bisnow for JOIN's 2015 equity; the Texas Tribune for Texas Central's 2019 and 2021 figures.
- **Scanned budgets:** the four Houston TIRZ rows were read from images, not text (see Conventions).
- **Text aimed at AI assistants.** I searched every downloaded file, raw HTML included, for instructions addressed to AI tools or language models and found none. Two pages carry ordinary site features that mention AI (an "Ask ENR AI" menu item on ENR, an unrelated AI-product headline on Construction Dive); neither is addressed to an assistant. The one page read only through WebFetch (Comptroller TIRZ summary) was also downloaded and checked; WebFetch reported no such text.
- **Hostile review.** Not run on this note; C10.8 covers the G10 material.

## References

All accessed 2026-12-03.

1. Infrastructure Investment and Jobs Act, Pub. L. 117-58, Division J Title VIII (FSP appropriation) and Sec. 22307. U.S. Congress (GPO), 2021-11-15. https://www.govinfo.gov/content/pkg/PLAW-117publ58/pdf/PLAW-117publ58.pdf
2. 49 U.S.C. 24911. Legal Information Institute, current. https://www.law.cornell.edu/uscode/text/49/24911
3. "FRA Moves to Give California HSR's $3.1B to Other States." Eno Center for Transportation, 2025-10-03. https://enotrans.org/?p=67356
4. "Trump Administration Pulls $4B in California High-Speed Rail Funding, But State Has a New Plan." Engineering News-Record, 2025-07-17. https://www.enr.com/articles/61055-trump-administration-pulls-4b-in-california-high-speed-rail-funding-but-state-has-a-new-plan
5. "California drops lawsuit seeking to reinstate federal funding for high-speed rail project." PBS NewsHour (AP), 2025-12-27. https://www.pbs.org/newshour/politics/california-drops-lawsuit-seeking-to-reinstate-federal-funding-for-high-speed-rail-project
6. "Analysis of FY 2026 THUD rail funding and provisions." Rail Passengers Association, 2026-01-23. https://www.narprail.org/happening-now/news/blog/analysis-of-fy-2026-thud-rail-funding-and-provisions/
7. "U.S. Department of Transportation approves $2.5 billion in private activity bonds allocation for Brightline West project." USDOT (GovDelivery), 2024-01-23. https://content.govdelivery.com/accounts/USDOT/bulletins/3866249
8. "Trump officials cut planning grant for Texas high-speed rail between Dallas and Houston." The Texas Tribune, 2025-04-14. https://www.texastribune.org/2025/04/14/texas-high-speed-rail-planning-grant-cut/
9. "Key takeaways from last week's FRA grants." Rail Passengers Association, 2026-08-21. https://public.narprail.org/happening-now/news/blog/key-takeaways-from-last-weeks-fra-grants/
10. "TxDOT awarded $756 million for rail grade separation projects." Texas Department of Transportation, 2026-08-14. https://www.txdot.gov/about/newsroom/statewide/txdot-awarded-755-million-for-rail-grade-separation-projects.html
11. "Consolidated Appropriations Act of 2026 becomes law, funds transit through Sept. 30." Mass Transit, 2026-02-10. https://www.masstransitmag.com/management/news/55356488/consolidated-appropriations-act-of-2026-becomes-law-funds-transit-through-sept-30
12. "American Infrastructure on the Chopping Block." U.S. Senate Committee on Commerce, Science, and Transportation, minority staff, May 2026. https://www.commerce.senate.gov/wp-content/uploads/2026/05/CST-Report-American-Infrastructure-on-the-Chopping-Block.pdf
13. Goldman, B. "Surface Transportation Reauthorization: Passenger and Freight Rail Issues" (R48881). Congressional Research Service, 2026-09-09. https://www.everycrsreport.com/files/2026-09-09_R48881_d68df9b89913028be7481d539bea6755cf07723d.pdf
14. "Transportation, Housing and Urban Development, and Related Agencies Appropriations Act, 2026" (bill summary). House Committee on Appropriations (majority), 2026, undated. https://appropriations.house.gov/sites/evo-subsites/republicans-appropriations.house.gov/files/evo-media-document/final-fy26-thud-minibus-4-summary.pdf
15. "Las Vegas high-speed rail project may hinge on $6B federal loan." Construction Dive (Industry Dive), published 2026-09-17, updated 2026-10-12. https://www.constructiondive.com/news/brightline-west-florida-financials-private-sector/830649/
16. 49 U.S.C. 22402. Legal Information Institute, current. https://www.law.cornell.edu/uscode/text/49/22402
17. 23 U.S.C. 603. Legal Information Institute, current. https://www.law.cornell.edu/uscode/text/23/603
18. FRED series DGS30 and DFII30 (Federal Reserve Board H.15), observation 2026-12-01. Federal Reserve Bank of St. Louis. https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS30&cosd=2026-10-01 and https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFII30&cosd=2026-10-01
19. "'We're not going away': Texas high-speed rail investor says project is shovel-ready." KBTX, 2025-08-11. https://www.kbtx.com/2025/08/11/were-not-going-away-texas-high-speed-rail-investor-says-project-is-shovel-ready/
20. "Brightline West still waiting on federal funding for Las Vegas high-speed rail project." FOX5 Las Vegas, 2026-10-27. https://www.fox5vegas.com/2026/10/27/brightline-west-still-waiting-federal-funding-las-vegas-high-speed-rail-project/
21. "Brightline West's future may rely on $6 billion federal loan." Planetizen, 2026-09-17. https://www.planetizen.com/news/2026/09/138434-brightline-wests-future-may-rely-6-billion-federal-loan
22. 26 U.S.C. 142. Legal Information Institute, current. https://www.law.cornell.edu/uscode/text/26/142
23. "U.S. DOT Approves $2.5B for Vegas-to-California High-Speed Rail." Engineering News-Record, 2024-01-23, updated 2024-01-25. https://enr.com/articles/58019-us-dot-approves-25b-for-vegas-to-california-high-speed-rail
24. 26 U.S.C. 146(g). Legal Information Institute, current. https://www.law.cornell.edu/uscode/text/26/146
25. "KBRA Downgrades Ratings for Brightline Florida's $2.2 Billion Revenue Bonds to CCC+ From BB." Kroll Bond Rating Agency, 2026-02-06. https://www.kbra.com/publications/PYBfJKpc/kbra-downgrades-ratings-for-brightline-floridas-2.2-billion-revenue-bonds-to-ccc-from-bb
26. "Florida train project gets $1.15 billion private activity bond allocation." The Bond Buyer, reprinted by the Council of Development Finance Agencies, 2017-12-27. https://www.cdfa.net/cdfa/cdfaweb.nsf/pages/35233/$file/Florida%20train%20project%20gets%20%241.15%20billion%20private%20activity%20bond%20allocation.pdf
27. "A second debt downgrade and default warning for Brightline." WUSF, 2026-01-27. https://www.wusf.org/transportation/2026-01-27/a-second-debt-downgrade-and-default-warning-for-brightline
28. "Brightline Florida parent companies seek to restructure $2.5 billion in debt through Chapter 11 bankruptcy." Mass Transit, 2026-09-29. https://www.masstransitmag.com/management/article/55408388/brightline-brightline-florida-parent-companies-seek-to-restructure-25-billion-in-debt-through-chapter-11-bankruptcy
29. "Brightline obtains $490 million to restructure its debt. Bankruptcy judge must approve." WLRN, 2026-09-25. https://www.wlrn.org/transportation/2026-09-25/brightline-trains-florida-bankruptcy-debt
30. "Bullet Train Developer Locks In Up To $300M Investment From Japanese Backers." Bisnow, 2018-09-24. https://www.bisnow.com/news/houston/technology/bullet-train-developer-locks-in-300m-investment-from-japanese-backers-93176
31. "Equity Participation for the development of High-Speed Railway Project in Texas, United States." Japan Bank for International Cooperation, 2018-09-10. https://www.jbic.go.jp/en/information/press/press-2018/0910-011388.html
32. "Texas high-speed train company loses leaders and slows land acquisition." The Texas Tribune, 2022-08-30. https://www.texastribune.org/2022/08/30/texas-high-speed-rail-dallas-houston/
33. Texas Tax Code Ch. 311 (Secs. 311.003, 311.013, 311.017). Texas Legislature, current. https://statutes.capitol.texas.gov/Docs/TX/htm/TX.311.htm
34. Texas Local Government Code Ch. 372 (Secs. 372.003, 372.005, 372.015). Texas Legislature, current. https://statutes.capitol.texas.gov/Docs/LG/htm/LG.372.htm
35. Texas Transportation Code Ch. 222 (Secs. 222.106-222.108) and Sec. 370.003. Texas Legislature, current. https://statutes.capitol.texas.gov/Docs/TN/htm/TN.222.htm ; https://statutes.capitol.texas.gov/Docs/TN/htm/TN.370.htm
36. Texas Constitution Art. 3, Secs. 51 and 52. Texas Legislature, current. https://statutes.capitol.texas.gov/Docs/CN/htm/CN.3.htm
37. "Chapter 311 Tax Increment Financing Executive Summary 2026." Texas Comptroller of Public Accounts, 2026. https://comptroller.texas.gov/economy/development/prop-tax/ch311/exec-summary-2026.php
38. TIRZ 03 Main Street/Market Square, FY2025 budget (scanned). City of Houston Economic Development Division, 2024. https://www.houstontx.gov/sites/default/files/migrated/ecodev/tirzdocs/budgetsfy25/tirz3.pdf
39. Fiscal Year 2026 Budget, Section XII, Tax Increment Reinvestment Zones, page XII-49. City of Houston, 2025. https://www.houstontx.gov/sites/default/files/migrated/budget/26budprop/XII_TAX.pdf
40. TIRZ 05 Memorial Heights, FY2024 budget (scanned). City of Houston Economic Development Division, 2023. https://www.houstontx.gov/sites/default/files/migrated/ecodev/tirzdocs/budgetsfy24/tirz5.pdf
41. "Houston Tax Increment Reinvestment Zones Regressively Redistribute Property Tax Burden." Rice University's Baker Institute for Public Policy, 2024-11-13. https://www.bakerinstitute.org/research/houston-tax-increment-reinvestment-zones-regressively-redistribute-property-tax-burden
42. "2025 Tax Increment Finance Districts Status Report." Dallas County Planning & Development, 2025-12-16. https://www.dallascounty.org/Assets/uploads/docs/plandev/2025-TIF-Annual-Report-and-District-Status-Update.pdf
43. Debrezion, G., Pels, E., Rietveld, P. "The Impact of Railway Stations on Residential and Commercial Property Value: A Meta-analysis." Journal of Real Estate Finance and Economics 35:161-180, 2007 (abstract via Tinbergen Institute). https://tinbergen.nl/publication/170233/the-impact-of-railway-stations-on-residential-and-commercial-property-value-a-meta-analysis
44. "Now boarding." University of Florida Warrington College of Business, Bergstrom Real Estate Center, 2023-07-17. https://warrington.ufl.edu/news/now-boarding/
45. Poppel, S. (supervised by A. El-Geneidy). "The Impact of High-Speed Rail on Housing Prices: A Systematic Literature Review." McGill University supervised research project, July 2026. https://tram.mcgill.ca/Teaching/srp/documents/SaraP.pdf
46. "Briefing on the Purple Line." Maryland Department of Legislative Services, House Appropriations Transportation and the Environment Subcommittee, 2022-02-11. https://mgaleg.maryland.gov/meeting_material/2022/app%20-%20132890617746772560%20-%20T&E%20Briefing%20-%20Purple%20line%202.11.22.pdf
47. "I-595 Corridor Roadway Improvements" project profile. FHWA Center for Innovative Finance Support, undated. https://www.fhwa.dot.gov/ipd/project_profiles/fl_i595.aspx
48. "MDOT MTA: Purple Line won't open until late 2026 and project costs have gone up too." Mass Transit, 2022-01-14. https://masstransitmag.com/home/article/21253204/mdot-mta-purple-line-wont-open-until-late-2026-and-project-costs-have-gone-up-too
49. "Maryland Transit Administration and Purple Line Transit Partners announce updated opening date for light rail line." Maryland Transit Administration, 2024-03-01. https://www.mta.maryland.gov/articles/431
50. Texas Transportation Code Sec. 199.003. Texas Legislature, added 2017. https://statutes.capitol.texas.gov/Docs/TN/htm/TN.199.htm
51. General Appropriations Act for the 2026-27 Biennium, Art. VII, Department of Transportation, Rider 38 (page VII-27); and General Appropriations Act for the 2024-25 Biennium, Rider 39. Legislative Budget Board, 2025-09-25 and 2023. https://www.lbb.texas.gov/Documents/GAA/General_Appropriations_Act_2026_2027.pdf ; https://www.lbb.texas.gov/Documents/GAA/General_Appropriations_Act_2024_2025.pdf
52. H.B. 270, 90th Legislature, Regular Session, introduced version. Texas Legislature, filed November 2026. https://capitol.texas.gov/tlodocs/90R/billtext/html/HB00270I.htm
53. "Could Texas get a high speed rail line?" Newsweek, 2026-11-24. https://www.newsweek.com/texas-high-speed-rail-12758044
