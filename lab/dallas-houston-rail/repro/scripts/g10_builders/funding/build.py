"""Build data/processed/g10_funding_inputs.csv and check quotes against local downloads.

Run: python3 -I build.py <out_csv>
Rows with src=None are not byte-checked (OCR read by eye, derived or assumed rows).
"""
import csv, re, sys, html, os, unicodedata

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "data", "raw", "g10_funding_sources") + "/"
ACC = "2026-12-03"

def norm(s):
    s = unicodedata.normalize("NFKC", s)
    for a, b in [("’", "'"), ("‘", "'"), ("“", '"'), ("”", '"'), ("''", '"'), ("``", '"'),
                 ("–", "-"), ("—", "-"), (" ", " "), ("­", "")]:
        s = s.replace(a, b)
    s = s.replace(chr(0x2010), "-").replace(chr(0x2011), "-")
    s = re.sub(r"\s+", " ", s)
    return s.strip()

_cache = {}
def text(path):
    if path not in _cache:
        raw = open(D + path, encoding="utf-8", errors="replace").read()
        if path.endswith((".html", ".htm")):
            raw = html.unescape(re.sub(r"<[^>]+>", " ", raw))
        _cache[path] = norm(raw)
    return _cache[path]

R = []
def row(name, point, low, high, unit, cls, title, pub, date, url, quote, src):
    R.append(dict(name=name, point=point, low=low, high=high, unit=unit, **{"class": cls},
                  source_title=title, publisher=pub, date=date, url=url, quote=quote, accessed=ACC, _src=src))

IIJA = ("Infrastructure Investment and Jobs Act, Pub. L. 117-58, Division J, Title VIII (FRA)", "U.S. Congress (GPO)", "2021-11-15",
        "https://www.govinfo.gov/content/pkg/PLAW-117publ58/pdf/PLAW-117publ58.pdf")
# ---------------------------------------------------------------- 1 federal grants
row("fsp_iija_advance_appropriation_fy22_26", 36e9, 36e9, 36e9, "USD nominal", "OBSERVED", *IIJA,
    'For an additional amount for "Federal-State Partnership for Intercity Passenger Rail Grants", $36,000,000,000, to remain available until expended',
    "iija.txt")
row("fsp_iija_nec_ceiling", 24e9, 24e9, 24e9, "USD nominal", "OBSERVED", *IIJA,
    "not more than $24,000,000,000 of the amounts made available under this heading in this Act for fiscal years 2022 through 2026 shall be for projects for the Northeast Corridor",
    "iija.txt")
row("fsp_iija_outside_nec_floor", 12e9, 12e9, 12e9, "USD nominal", "DERIVED", "Derived from the two rows above", "this study", "2026-12-03", "",
    "Not a quote. 36e9 - 24e9: the IIJA caps the NEC at $24B, so at least $12B of advance appropriations is for projects off the NEC.", None)
row("fsp_federal_share_max", 0.80, 0.80, 0.80, "share of total project cost", "OBSERVED", "49 U.S.C. 24911(f)(2)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/49/24911",
    "The Federal share of total costs for a project under this section shall not exceed 80 percent, except as specified under paragraph (4).", "dl/usc49_24911.html.txt")
row("cahsr_fsp_national_award_2023", 3.07e9, 3.07e9, 3.07e9, "USD nominal", "OBSERVED", "FRA Moves to Give California HSR's $3.1B to Other States", "Eno Center for Transportation", "2025-10-03",
    "https://enotrans.org/?p=67356",
    "In December 2023, the Biden Administration announced a commitment of $3.07 billion over five years for the California HSR project", "dl/eno_cahsr.html.txt")
row("cahsr_grants_terminated_2025", 4.0e9, 3.1e9 + 0.928e9, 3.1e9 + 0.928e9, "USD nominal", "OBSERVED",
    "Trump Administration Pulls $4B in California High-Speed Rail Funding, But State Has a New Plan", "Engineering News-Record", "2025-07-17",
    "https://www.enr.com/articles/61055-trump-administration-pulls-4b-in-california-high-speed-rail-funding-but-state-has-a-new-plan",
    "The Trump administration on July 16 pulled the plug on $4 billion in grant funding that had already been awarded for the California high-speed rail project. ... The two grants being pulled are a $928-million grant awarded in 2010, and a $3.1-billion grant awarded in 2024",
    "61055-trump-administration-pulls-4b-in-california-high-speed-rail-funding-but-state-has-a-new-plan.html")
row("fsp_national_nofo_sept2025_total", 5.07e9, 5.07e9, 5.07e9, "USD nominal", "OBSERVED", "FRA Moves to Give California HSR's $3.1B to Other States", "Eno Center for Transportation", "2025-10-03",
    "https://enotrans.org/?p=67356",
    "The Federal Railroad Administration on September 22 formally increased the amount of money to be distributed in the next round of Federal-State Partnership for Intercity Passenger Rail (FSP) grants outside the Northeast Corridor from $1.06 billion to $5.07 billion. $3.07 billion of that amount is money that has been taken away from the previous recipient",
    "dl/eno_cahsr.html.txt")
row("nrpp_fsp_national_awarded_aug2026", 5.3e9, 5.3e9, 5.3e9, "USD nominal", "OBSERVED", "Key takeaways from last week's FRA grants", "Rail Passengers Association", "2026-08-21",
    "https://public.narprail.org/happening-now/news/blog/key-takeaways-from-last-weeks-fra-grants/",
    "the FRA announced $5.3 billion for passenger rail projects last week as part of the Federal-State Partnership for Intercity Passenger Rail Program - National (FSP-N), rebranded by the Trump Administration as the National Railroad Partnership Program.",
    "dl/narp_fspn.html.txt")
row("nrpp_texas_txdot_award_aug2026", 756e6, 756e6, 756e6, "USD nominal", "OBSERVED", "TxDOT awarded $756 million for rail grade separation projects", "Texas Department of Transportation", "2026-08-14",
    "https://www.txdot.gov/about/newsroom/statewide/txdot-awarded-755-million-for-rail-grade-separation-projects.html",
    "TxDOT will receive more than $756 million through the National Railroad Partnership Program/Federal Railroad Administration's Federal-State Partnership for Intercity Passenger Rail (FSP) Grant Program to advance 12 critical rail grade separation projects across Texas.",
    "dl/txdot_nrpp.html.txt")
row("brightline_west_fsp_grant_2023", 3.0e9, 3.0e9, 3.0e9, "USD nominal", "OBSERVED",
    "U.S. Department of Transportation approves $2.5 billion in private activity bonds allocation for Brightline West project", "U.S. Department of Transportation (GovDelivery bulletin)", "2024-01-23",
    "https://content.govdelivery.com/accounts/USDOT/bulletins/3866249",
    "In December, DOT also awarded a $3 billion grant from President Biden's infrastructure law to the Nevada Department of Transportation for this project.", "dl/govd_blw_pab.html.txt")
row("texas_hsr_corridor_id_grant_terminated_2025", 63.9e6, 63.9e6, 63.9e6, "USD nominal", "OBSERVED", "Trump officials cut planning grant for Texas high-speed rail between Dallas and Houston", "The Texas Tribune", "2025-04-14",
    "https://www.texastribune.org/2025/04/14/texas-high-speed-rail-planning-grant-cut/",
    "The U.S. Department of Transportation nixed a $63.9 million planning grant for the proposed Texas Central route under an agreement between the Federal Railroad Administration and Amtrak.", "dl/tt2025.html.txt")
row("fy2026_rescission_2010_hsr_funds", 928.6e6, 928.6e6, 928.6e6, "USD nominal", "OBSERVED", "Analysis of FY 2026 THUD rail funding and provisions", "Rail Passengers Association", "2026-01-23",
    "https://www.narprail.org/happening-now/news/blog/analysis-of-fy-2026-thud-rail-funding-and-provisions/",
    "The bill also rescinds $928.6 million in high-speed and intercity passenger rail funds previously appropriated in 2010 under P.L. 111-117.", "dl/narp_fy26.html.txt")
row("fsp_fy2026_annual_appropriation", 65e6, 65e6, 65e6, "USD nominal", "OBSERVED", "Analysis of FY 2026 THUD rail funding and provisions", "Rail Passengers Association", "2026-01-23",
    "https://www.narprail.org/happening-now/news/blog/analysis-of-fy-2026-thud-rail-funding-and-provisions/",
    "the FY 2026 bill includes $65 million for FSP, which is $10 million below FY 2025", "dl/narp_fy26.html.txt")
row("fsp_fy2027_presidents_budget", 0.0, 0.0, 0.0, "USD nominal", "OBSERVED", "American Infrastructure on the Chopping Block", "U.S. Senate Committee on Commerce, Science, and Transportation (minority staff)", "2026-05",
    "https://www.commerce.senate.gov/wp-content/uploads/2026/05/CST-Report-American-Infrastructure-on-the-Chopping-Block.pdf",
    "Federal State Partnership for $7,265,000,000 $0 -$7,265,000,000 -100.00%", "CST-Report-American-Infrastructure-on-the-Chopping-Block.txt")
row("nrp_proposed_authorization_fy27_31", 18.5e9, 0.0, 18.5e9, "USD nominal, authorization subject to appropriation", "OBSERVED",
    "Surface Transportation Reauthorization: Passenger and Freight Rail Issues (R48881)", "Congressional Research Service", "2026-09-09",
    "https://www.everycrsreport.com/files/2026-09-09_R48881_d68df9b89913028be7481d539bea6755cf07723d.pdf",
    "National Intercity Rail Partnership - - - 18,500 ... The bill would not extend advance appropriations for the program.", "dl/crs_r48881.pdf.txt")
row("federal_grant_dallas_houston", 0.75e9, 0.0, 4.0e9, "USD nominal, paid during construction", "ASSUMED", "Constructed range, see notes/g10_funding_more.md section 1", "this study", "2026-12-03", "",
    "Not a quote. Mixture: 70% chance of no award before construction (USDOT terminated the corridor's $63.9M grant in 2025 and called underwriting the project a waste; FY2027 budget asks $0 for FSP; reauthorization bill has no advance appropriations); 30% chance of an award uniform on $1B-$4B (the two largest HSR awards were $3.07B and $3.0B; $4B is about 14% of a $28B capex, Brightline West's grant share). Point = expected value 0.3 x 2.5B.", None)

# ---------------------------------------------------------------- 2 federal loans
row("rrif_outstanding_cap", 35e9, 35e9, 35e9, "USD nominal", "OBSERVED", "49 U.S.C. 22402(e)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/49/22402",
    "The aggregate unpaid principal amounts of obligations under direct loans and loan guarantees made under this section shall not exceed $35,000,000,000 at any one time.", "dl/usc49_22402.html.txt")
row("rrif_rate_rule", None, None, None, "rule", "OBSERVED", "49 U.S.C. 22402(f)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/49/22402",
    "The interest rate on a direct loan under this section shall be not less than the yield on United States Treasury securities of a similar maturity to the maturity of the secured loan on the date of execution of the loan agreement.", "dl/usc49_22402.html.txt")
row("rrif_max_term_after_completion", 75, 35, 75, "years", "OBSERVED", "49 U.S.C. 22402(g)(1)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/49/22402",
    "repayment of the obligation is required to be made within a term that is not longer than the shorter of- (A) 75 years after the date of substantial completion of the project;", "dl/usc49_22402.html.txt")
row("tifia_max_share", 0.49, 0.33, 0.49, "share of eligible project cost", "OBSERVED", "23 U.S.C. 603(b)(2)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/23/603",
    "the amount of a secured loan under this section shall not exceed the lesser of 49 percent of the reasonably anticipated eligible project costs", "dl/usc23_603.html.txt")
row("tifia_max_maturity_after_completion", 35, 35, 75, "years", "OBSERVED", "23 U.S.C. 603(b)(5)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/23/603",
    "35 years after the date of substantial completion of the project", "dl/usc23_603.html.txt")
row("ust_30y_nominal_2026_12_01", 5.41, 5.41, 5.41, "percent", "OBSERVED", "Market Yield on U.S. Treasury Securities at 30-Year Constant Maturity (DGS30)", "Federal Reserve Bank of St. Louis (FRED), from Federal Reserve Board H.15", "2026-12-01",
    "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS30&cosd=2026-10-01", "2026-12-01,5.41", "dl/fred_dgs30.csv")
row("ust_30y_tips_real_2026_12_01", 3.25, 3.25, 3.25, "percent", "OBSERVED", "Market Yield on U.S. Treasury Securities at 30-Year Constant Maturity, Inflation-Indexed (DFII30)", "Federal Reserve Bank of St. Louis (FRED), from Federal Reserve Board H.15", "2026-12-01",
    "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFII30&cosd=2026-10-01", "2026-12-01,3.25", "dl/fred_dfii30.csv")
row("brightline_west_rrif_request", 6e9, 6e9, 6e9, "USD nominal", "OBSERVED", "Brightline West still waiting on federal funding for Las Vegas high-speed rail project", "FOX5 Las Vegas", "2026-10-27",
    "https://www.fox5vegas.com/2026/10/27/brightline-west-still-waiting-federal-funding-las-vegas-high-speed-rail-project/",
    "In March, the company told FOX5 that it was still waiting on a $6 billion federal loan needed to fund the rail line's construction through the federal Railroad Rehabilitation and Improvement Financing program. On Tuesday, the company confirmed it was still working to secure that funding.",
    "dl/fox5_blw.html.txt")
row("rrif_loan_size_dallas_houston", 6e9, 0.0, 12e9, "USD nominal", "ASSUMED", "Constructed range, see notes section 2", "this study", "2026-12-03", "",
    "Not a quote. Point = Brightline West's request ($6B, not approved after more than a year). Low = no loan. High = about one third of a $35B capex, the TIFIA-style share, and one third of the $35B RRIF outstanding cap.", None)
row("rrif_financing_saving_pv", 1.8e9, 0.0, 5.9e9, "USD, PV at loan draw", "DERIVED", "Derived; see notes section 2", "this study", "2026-12-03", "",
    "Not a quote. Saving = L x (1 - AF(w,N)/AF(r,N)), AF = level-annuity factor, r = 3.25% real (30-year TIPS, 2026-12-01). Point L=$6B, w=6%, N=35: 0.300 x 6 = $1.8B. Low L=0. High L=$12B, w=8%, N=46: 0.488 x 12 = $5.9B. Ignores the borrower-paid credit risk premium and treats the model's whole WACC as the alternative cost, so it is an upper bound on the true federal subsidy.", None)

# ---------------------------------------------------------------- 3 PABs
row("pab_national_cap", 30e9, 30e9, 30e9, "USD nominal", "OBSERVED", "26 U.S.C. 142(m)(2)(A)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/26/142",
    "The aggregate amount allocated by the Secretary of Transportation under subparagraph (C) shall not exceed $30,000,000,000.", "dl/usc26_142.html.txt")
row("pab_hsr_facility_speed_threshold", 150, 150, 150, "miles per hour (maximum speed must exceed)", "OBSERVED", "26 U.S.C. 142(i)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/26/142",
    "using vehicles that are reasonably expected to be capable of attaining a maximum speed in excess of 150 miles per hour between scheduled stops", "dl/usc26_142.html.txt")
row("pab_hsr_facility_share_outside_state_cap", 0.75, 0.75, 1.0, "share of bond issue (1.0 if all financed property is government-owned)", "OBSERVED", "26 U.S.C. 146(g)(4)", "Legal Information Institute (Cornell)", "current",
    "https://www.law.cornell.edu/uscode/text/26/146",
    "75 percent of any exempt facility bond issued as part of an issue described in paragraph (11) of section 142(a) (relating to high-speed intercity rail facilities ),", "dl/usc26_146.html.txt")
row("pab_capacity_remaining_jan2024", 5.19e9, 5.19e9, 5.19e9, "USD nominal", "OBSERVED", "U.S. DOT Approves $2.5B for Vegas-to-California High-Speed Rail", "Engineering News-Record", "2024-01-23 (updated 2024-01-25)",
    "https://enr.com/articles/58019-us-dot-approves-25b-for-vegas-to-california-high-speed-rail",
    "According to DOT's Build America Bureau, of the $30 billion Congress authorized for private activity bonds, the bureau has issued $16.96. It has approved, but not yet issued an additional $7.85 billion, including the $2.5 billion just announced for the Brightline project. That leaves $5.19 billion in available capacity.",
    "dl/enr_blw_pab.html.txt")
row("brightline_west_pab_allocation_total", 3.5e9, 3.5e9, 3.5e9, "USD nominal", "OBSERVED",
    "U.S. Department of Transportation approves $2.5 billion in private activity bonds allocation for Brightline West project", "U.S. Department of Transportation (GovDelivery bulletin)", "2024-01-23",
    "https://content.govdelivery.com/accounts/USDOT/bulletins/3866249",
    "DOT previously approved a private activity bond allocation of $1 billion for Brightline West in 2020, bringing the total allocation for this project to $3.5 billion.", "dl/govd_blw_pab.html.txt")
row("brightline_florida_pab_allocation_2017", 1.15e9, 1.15e9, 1.15e9, "USD nominal", "OBSERVED", "Florida train project gets $1.15 billion private activity bond allocation (Bond Buyer, reprinted by CDFA)", "The Bond Buyer / Council of Development Finance Agencies", "2017-12-27",
    "https://www.cdfa.net/cdfa/cdfaweb.nsf/pages/35233/$file/Florida%20train%20project%20gets%20%241.15%20billion%20private%20activity%20bond%20allocation.pdf",
    "the U.S. Department of Transportation on Friday approved a $1.15 billion private activity bond allocation for Phase 2 of the project from West Palm Beach to Orlando.", "dl/cdfa_bf_pab.pdf.txt")
row("brightline_florida_2024_pab_issue", 2.2e9, 2.2e9, 2.2e9, "USD nominal", "OBSERVED", "KBRA Downgrades Ratings for Brightline Florida's $2.2 Billion Revenue Bonds to CCC+ From BB", "Kroll Bond Rating Agency", "2026-02-06",
    "https://www.kbra.com/publications/PYBfJKpc/kbra-downgrades-ratings-for-brightline-floridas-2.2-billion-revenue-bonds-to-ccc-from-bb",
    "KBRA downgrades to CCC+ from BB its ratings for the Florida Development Finance Corporation's (FDFC) aggregate $2.2 billion revenue bonds (Brightline Florida LLC issue, series 2024, tax-exempt), associated with the Brightline Florida passenger rail project.",
    "dl/kbra_bf.html.txt")
row("brightline_funded_debt_total_2026", 7.1e9, 7.1e9, 7.1e9, "USD nominal", "OBSERVED", "Brightline Florida parent companies seek to restructure $2.5 billion in debt through Chapter 11 bankruptcy", "Mass Transit", "2026-09-29",
    "https://www.masstransitmag.com/management/article/55408388/brightline-brightline-florida-parent-companies-seek-to-restructure-25-billion-in-debt-through-chapter-11-bankruptcy",
    "Brightline's parent companies, operating company and affiliates carry about $7.1 billion in funded debt, according to a sworn declaration filed by Goddard . About $2.5 billion of that sits with the 17 companies that filed for bankruptcy",
    "dl/mtm_ch11.html.txt")
row("brightline_rsa_new_capital_2026", 490e6, 490e6, 490e6, "USD nominal", "OBSERVED", "Brightline Florida parent companies seek to restructure $2.5 billion in debt through Chapter 11 bankruptcy", "Mass Transit", "2026-09-29",
    "https://www.masstransitmag.com/management/article/55408388/brightline-brightline-florida-parent-companies-seek-to-restructure-25-billion-in-debt-through-chapter-11-bankruptcy",
    "Brightline entered into a restructuring support agreement (RSA) with its bond insurer, Assured Guaranty, and a group of mutual fund bondholders, to carry out the restructuring, under which they committed to provide $490 million in new long-term financing.",
    "dl/mtm_ch11.html.txt")
row("pab_allocation_dallas_houston", 2.0e9, 0.0, 5.0e9, "USD nominal", "ASSUMED", "Constructed range, see notes section 3", "this study", "2026-12-03", "",
    "Not a quote. High = roughly the $5.19B unallocated capacity in Jan 2024 (later allocations not found). Point = between Brightline Florida's 2024 $2.2B issue and Brightline West's $3.5B allocation, shaded down because the cap is shared nationally. Low = none.", None)
row("pab_financing_saving_pv", 0.36e9, 0.0, 1.07e9, "USD, PV at issue", "ASSUMED", "Constructed; see notes section 3", "this study", "2026-12-03", "",
    "Not a quote. Saving = B x (1 - AF(rt,30)/AF(rt x (1-k),30)), rt = 8% nominal taxable project-bond yield (assumed), k = tax-exempt yield discount (assumed 20-30%). k=25%: 0.182; k=30%: 0.217. Point B=$2B x 0.18; high B=$5B x 0.217 = $1.07B; low 0.", None)

# ---------------------------------------------------------------- 4 private capital
row("join_equity_texas_central_2015", 40e6, 40e6, 40e6, "USD nominal", "OBSERVED", "Bullet Train Developer Locks In Up To $300M Investment From Japanese Backers", "Bisnow", "2018-09-24",
    "https://www.bisnow.com/news/houston/technology/bullet-train-developer-locks-in-300m-investment-from-japanese-backers-93176",
    "JOIN had invested $40M in equity into Texas Central in 2015 .", "dl/bisnow2018.html.txt")
row("jbic_join_loan_2018", 300e6, 300e6, 300e6, "USD nominal (ceiling)", "OBSERVED", "Equity Participation for the development of High-Speed Railway Project in Texas, United States", "Japan Bank for International Cooperation", "2018-09-10",
    "https://www.jbic.go.jp/en/information/press/press-2018/0910-011388.html",
    "Through the investment to JTHSR, JBIC and the Japan Overseas Infrastructure Investment Corporation for Transport & Urban Development (JOIN) provide a loan amounting up to USD300 million to Texas Central Rail Holdings, LLC in the United States.",
    "dl/jbic2018.html.txt")
row("texas_central_capital_commitments_2019", 450e6, 450e6, 450e6, "USD nominal", "OBSERVED", "Texas high-speed rail project between Dallas and Houston in limbo (title per URL slug)", "The Texas Tribune", "2022-08-30",
    "https://www.texastribune.org/2022/08/30/texas-high-speed-rail-dallas-houston/",
    "In 2019, Texas Central announced it had raised $450 million in capital commitments for the project, which included the $300 million loan from the Japan Bank of International Cooperation.", "dl/tt2022.html.txt")
row("texas_central_private_investment_claimed_2021", 700e6, 450e6, 700e6, "USD nominal", "OBSERVED", "Texas high-speed rail project between Dallas and Houston in limbo (title per URL slug)", "The Texas Tribune", "2022-08-30",
    "https://www.texastribune.org/2022/08/30/texas-high-speed-rail-dallas-houston/",
    "In written testimony to Congress in 2021, Aguilar, the CEO at the time, said the company had made $700 million in private investments into the project.", "dl/tt2022.html.txt")
row("brightline_west_equity_due", 400e6, 400e6, 400e6, "USD nominal", "OBSERVED", "Brightline West's future may rely on $6 billion federal loan", "Planetizen", "2026-09-17",
    "https://www.planetizen.com/news/2026/09/138434-brightline-wests-future-may-rely-6-billion-federal-loan",
    "Brightline West, the proposed all electric, high-speed rail line connecting Las Vegas to California, has until Nov. 2 to make a $400 million equity investment into the project", "dl/planetizen_blw.html.txt")
row("private_equity_gap_reduction", 0.0, 0.0, 0.0, "USD", "ASSUMED", "Reasoning, see notes section 4", "this study", "2026-12-03", "",
    "Not a quote. Equity is already the expensive part of the model's 4-8% real WACC; it is a source of financing that must be repaid with a return, not a contribution, so it closes none of the capital gap.", None)

# ---------------------------------------------------------------- 5 value capture
CPA = ("Chapter 311 Tax Increment Financing Executive Summary 2026", "Texas Comptroller of Public Accounts", "2026 (biennial report, covers 2024-2025)",
       "https://comptroller.texas.gov/economy/development/prop-tax/ch311/exec-summary-2026.php")
row("tx_active_tirz_2025", 527, 527, 527, "zones", "OBSERVED", *CPA, "In 2025, there were 527 active TIRZs created by 220 cities and one county across the state.", "dl/cpa_311_2026.html")
row("tx_tirz_revenue_2025", 3.3e9, 3.3e9, 3.3e9, "USD nominal per year", "OBSERVED", *CPA, "In 2025, TIRZs generated $3.3 billion in revenue, a slight decrease of 2.5 percent from $3.4 billion in 2024.", "dl/cpa_311_2026.html")
row("tx_tirz_captured_value_2025", 176.9e9, 176.9e9, 176.9e9, "USD nominal", "OBSERVED", *CPA, "the captured appraised value in 2025 was $176.9 billion, a 7 percent increase over the $165.4 billion reported in 2024", "dl/cpa_311_2026.html")
T3 = ("TIRZ 03 Main Street/Market Square, Fiscal Year 2025 Budget Detail (scanned)", "City of Houston, Economic Development Division", "2024",
      "https://www.houstontx.gov/sites/default/files/migrated/ecodev/tirzdocs/budgetsfy25/tirz3.pdf")
row("hou_tirz3_increment_fy2025_budget", 28464251, 26207081, 30876349, "USD nominal per year", "OBSERVED", *T3,
    "Incremental property tax revenue | FY2024 Budget $30,876,349 | FY2024 Estimate $26,207,081 | FY2025 Budget $28,464,251 [table row on page 2 of 18; scanned, read by eye and OCR; components sum to each total]", None)
T5 = ("TIRZ 05 Memorial Heights, Fiscal Year 2024 budget (scanned)", "City of Houston, Economic Development Division", "2023",
      "https://www.houstontx.gov/sites/default/files/migrated/ecodev/tirzdocs/budgetsfy24/tirz5.pdf")
row("hou_tirz5_increment_fy2024_budget", 16819080, 12527985, 16819080, "USD nominal per year", "OBSERVED", *T5,
    "Incremental property tax revenue | FY2023 Budget $10,642,697 | FY2023 Estimate $12,527,985 | FY2024 Budget $16,819,080 [page 2 of 25; scanned, read by eye]", None)
row("hou_tirz5_base_year_taxable_value", 67807537, 67807537, 67807537, "USD nominal", "OBSERVED", *T5,
    "Base Year Taxable Value: 67,807,537 [budget profile page; OCR]", None)
row("hou_tirz5_projected_taxable_value_ty2023", 4303543686, 4303543686, 4303543686, "USD nominal", "OBSERVED", *T5,
    "Projected Taxable Value (TY2023): 4,303,543,686 [budget profile page; OCR]", None)
row("hou_tirz5_acres", 1455.73, 1455.73, 1455.73, "acres", "OBSERVED", "Fiscal Year 2026 Budget, Section XII, Tax Increment Reinvestment Zones", "City of Houston", "2025",
    "https://www.houstontx.gov/sites/default/files/migrated/budget/26budprop/XII_TAX.pdf",
    "#5 / Memorial Heights RDA 12/18/1996 12/31/2048 1,455.73", "dl/hou_xii_26.pdf.txt")
row("hou_tirz5_implied_capture_rate", 0.00397, 0.00397, 0.00397, "USD increment per USD captured value", "DERIVED", "Derived from the three TIRZ 5 rows above", "this study", "2026-12-03", "",
    "Not a quote. 16,819,080 / (4,303,543,686 - 67,807,537) = 0.397%. City of Houston increment only (county and ISD lines are zero in this zone).", None)
row("hou_city_tirz_increment_fy2023", 186e6, 186e6, 236e6, "USD nominal per year", "OBSERVED", "Houston Tax Increment Reinvestment Zones Regressively Redistribute Property Tax Burden", "Rice University's Baker Institute for Public Policy", "2024-11-13",
    "https://www.bakerinstitute.org/research/houston-tax-increment-reinvestment-zones-regressively-redistribute-property-tax-burden",
    "According to Houston's 2023 ACFR, the city contributed $186 million in tax increments, and other participating entities contributed $50 million in fiscal year (FY) 2023.", "dl/baker_tirz.html.txt")
row("dallas_downtown_connection_tif_value_2025", 9.3e9, 465.2e6, 9.3e9, "USD nominal (2025 assessed; low = initial 2005 value)", "OBSERVED", "2025 Tax Increment Finance Districts Status Report", "Dallas County Planning & Development", "2025-12-16",
    "https://www.dallascounty.org/Assets/uploads/docs/plandev/2025-TIF-Annual-Report-and-District-Status-Update.pdf",
    "Downtown Connection Dallas 2005 $465.2 million $9.3 billion $3.1 billion", "dl/dalco_tif_2025.pdf.txt")
DPR = ("The Impact of Railway Stations on Residential and Commercial Property Value: A Meta-analysis (Debrezion, Pels, Rietveld), J. Real Estate Finance and Economics 35:161-180",
       "Tinbergen Institute (abstract page) / Springer", "2007", "https://tinbergen.nl/publication/170233/the-impact-of-railway-stations-on-residential-and-commercial-property-value-a-meta-analysis")
row("rail_station_premium_residential", 0.042, 0.042, 0.042, "share of price, within 1/4 mile", "OBSERVED", *DPR,
    "Where the price gap between the railway station zone and the rest is about 4.2% for the average residence, it is about 16.4% for the average commercial property.", "dl/dpr_tin.html.txt")
row("rail_station_premium_commercial", 0.164, 0.164, 0.164, "share of price, within 1/4 mile", "OBSERVED", *DPR,
    "Where the price gap between the railway station zone and the rest is about 4.2% for the average residence, it is about 16.4% for the average commercial property.", "dl/dpr_tin.html.txt")
row("brightline_station_residential_premium", 0.09, 0.09, 0.134, "share of price, walking distance vs outer ring", "OBSERVED", "Now boarding: Brightline and South Florida real estate", "University of Florida Warrington College of Business, Bergstrom Real Estate Center", "2023-07-17",
    "https://warrington.ufl.edu/news/now-boarding/",
    "Nevertheless, when aggregating these effects, the overall impact was roughly a 9% premium of residential property prices located closest to a Brightline station.", "dl/ufl_bl.html.txt")
MCG = ("The Impact of High-Speed Rail on Housing Prices: A Systematic Literature Review (supervised research project, not peer reviewed)", "McGill University, Transportation Research at McGill (S. Poppel, supervised by A. El-Geneidy)", "2026-07",
       "https://tram.mcgill.ca/Teaching/srp/documents/SaraP.pdf")
row("hsr_land_premium_fukuoka_within_5km", 0.313, 0.169, 0.313, "share of residential land price (Fukuoka; low = Kumamoto)", "OBSERVED", *MCG,
    "HSR stations in Fukuoka and Kumamoto increased residential land prices by 31.3% and 16.9% within 5 km of each station", "dl/mcg_raw.txt")
row("hsr_land_premium_japan_announcement", 0.0187, 0.0173, 0.0187, "share of residential land price near a terminal station", "OBSERVED", *MCG,
    "In Japan, residential land prices rose by 1.73-1.87% near a terminal station", "dl/mcg_raw.txt")
row("hsr_premium_taiwan_tainan", 0.0, 0.0, 0.0, "share of residential price", "OBSERVED", *MCG,
    "Andersson et al. (2010) found no meaningful relationship between HSR and residential prices.", "dl/mcg_raw.txt")
row("brightline_miamicentral_investment", 1e9, 1e9, 1e9, "USD nominal (company claim)", "OBSERVED", "Now boarding: Brightline and South Florida real estate", "University of Florida Warrington College of Business", "2023-07-17",
    "https://warrington.ufl.edu/news/now-boarding/",
    "MiamiCentral, which Brightline says is the heart of its $1 billion investment in transit-oriented retail, residential and commercial development in downtown Miami.", "dl/ufl_bl.html.txt")
row("station_area_acres_half_mile", 502.65, 502.65, 502.65, "acres", "ASSUMED", "Geometry", "this study", "2026-12-03", "",
    "Not a quote. pi x 0.5^2 square miles x 640 acres per square mile.", None)
row("vc_attributable_pv_three_stations", 8.5e6, 0.0, 108e6, "USD, PV at opening", "ASSUMED", "Constructed; see notes section 5", "this study", "2026-12-03", "",
    "Not a quote. Per urban station: annual capture R = 502.65 acres x value/acre x uplift x captured tax rate, ramping linearly over 10 years, 30-year zone, discounted at w. Low: uplift 0 (Taiwan). Point: $3.0M/acre (TIRZ 5: $2.96M/acre), 5% uplift, 0.55% rate, w=6% -> R=$0.42M/yr, PV $4.2M. High: $6M/acre, 16% (commercial meta-analysis), 0.8%, w=4% -> R=$3.9M/yr, PV $51.7M. Brazos Valley (rural): point $0.13M, high $4.3M. Sum of two urban + one rural.", None)
row("vc_gross_tirz_increment_pv_three_stations", 0.21e9, 0.045e9, 0.61e9, "USD, PV at opening", "ASSUMED", "Constructed; see notes section 5", "this study", "2026-12-03", "",
    "Not a quote. A TIRZ of TIRZ 3 / TIRZ 5 size around each urban station capturing all growth: increment ramps linearly to R over 25 years (20 in high case), 30-year zone. Low R=$5M/yr, w=8% -> $22.6M each; point R=$17M (TIRZ 5 FY2024), w=6% -> $104M each; high R=$30M (TIRZ 3 FY2024 budget), w=4% -> $299M each; two urban stations, rural adds little. Mostly a transfer from city general funds, not new money.", None)
row("vc_joint_development_pv", 0.1e9, 0.0, 0.5e9, "USD, PV at opening", "ASSUMED", "Constructed; see notes section 5", "this study", "2026-12-03", "",
    "Not a quote. Sponsor-owned station land developed Brightline-style. Brightline's reported MiamiCentral and West Palm sales were about $0.72B gross ($159M + $450M + $115M) on a claimed $1B investment; profit is a fraction of gross. Point $0.1B, high $0.5B, low 0.", None)
row("vc_new_money_total_pv", 0.11e9, 0.0, 0.61e9, "USD, PV at opening", "DERIVED", "Sum of attributable capture and joint development rows", "this study", "2026-12-03", "",
    "Not a quote. 8.5M + 0.1B (point); 0 + 0 (low); 108M + 0.5B (high). Excludes the gross TIRZ increment, which is a transfer.", None)

# ---------------------------------------------------------------- 6 availability payments
I595 = ("I-595 Corridor Roadway Improvements project profile", "FHWA Center for Innovative Finance Support", "undated",
        "https://www.fhwa.dot.gov/ipd/project_profiles/fl_i595.aspx")
row("i595_availability_payments_pv_2009", 1833.6e6, 1833.6e6, 1833.6e6, "USD 2009, PV at 5%", "OBSERVED", *I595,
    "$1,833.6 million (present value in 2009 dollars, given a 5% discount rate) - total final acceptance and availability payments over the 35-year contract", "dl/fhwa_i595.html.txt")
row("i595_max_availability_payment", 65.9e6, 65.9e6, 65.9e6, "USD 2009 per year", "OBSERVED", *I595,
    "availability payments ($65.9 million annual Maximum Availability Payment [MAP] in 2009", "dl/fhwa_i595.html.txt")
row("purple_line_p3_contract_2016", 5.59e9, 5.59e9, 5.59e9, "USD nominal", "OBSERVED", "MDOT MTA: Purple Line won't open until late 2026 and project costs have gone up too", "Mass Transit", "2022-01-14",
    "https://masstransitmag.com/home/article/21253204/mdot-mta-purple-line-wont-open-until-late-2026-and-project-costs-have-gone-up-too",
    "In 2016, the P3 Agreement cost was $5.59 billion. Updated costs put the P3 Agreement at $9.28 billion - a $3.69 billion increase.", "dl/mtm_purple22.html.txt")
row("purple_line_p3_contract_2022", 9.28e9, 9.28e9, 9.28e9, "USD nominal", "OBSERVED", "MDOT MTA: Purple Line won't open until late 2026 and project costs have gone up too", "Mass Transit", "2022-01-14",
    "https://masstransitmag.com/home/article/21253204/mdot-mta-purple-line-wont-open-until-late-2026-and-project-costs-have-gone-up-too",
    "In 2016, the P3 Agreement cost was $5.59 billion. Updated costs put the P3 Agreement at $9.28 billion - a $3.69 billion increase.", "dl/mtm_purple22.html.txt")
row("purple_line_2024_compensation", 425e6, 425e6, 425e6, "USD nominal", "OBSERVED", "MTA and Purple Line Transit Partners announce updated opening date for light rail line", "Maryland Transit Administration", "2024-03-01",
    "https://www.mta.maryland.gov/articles/431",
    "the Maryland Transit Administration will provide compensation to Purple Line Transit Partners of up to $425 million.", "dl/mta431.html.txt")
row("availability_payment_gap_reduction", 0.0, 0.0, 0.0, "USD", "ASSUMED", "Reasoning, see notes section 6", "this study", "2026-12-03", "",
    "Not a quote. An availability-payment P3 replaces up-front public capital with a stream of public payments of at least equal present value at the payer's discount rate; it moves the cost in time, it does not remove it.", None)

# ---------------------------------------------------------------- 7 Texas law
row("tx_hsr_definition_speed_threshold", 110, 110, 110, "miles per hour", "OBSERVED", "Texas Transportation Code Sec. 199.003", "Texas Legislature (statutes)", "added 2017 (S.B. 977), eff. 2017-09-01",
    "https://statutes.capitol.texas.gov/Docs/TN/htm/TN.199.htm",
    "the legislature may not appropriate money to pay for a cost of planning, facility construction or maintenance, or security for, promotion of, or operation of, high-speed rail operated by a private entity; and (2) a state agency may not accept or use state money to pay for a cost described by Subdivision (1).",
    "TN.199.txt")
row("tx_gaa_2026_27_txdot_rider38", 110, 110, 110, "miles per hour", "OBSERVED", "General Appropriations Act for the 2026-27 Biennium (S.B. 1, 89th Leg.), Art. VII, Department of Transportation Rider 38", "Legislative Budget Board", "2025-09-25",
    "https://www.lbb.texas.gov/Documents/GAA/General_Appropriations_Act_2026_2027.pdf",
    "None of the funds appropriated above to the Department of Transportation from state funds may be used for the purposes of subsidizing or assisting in the planning, facility construction or maintenance, security for, or operation of high-speed rail operated by a private entity.",
    "gaa2026_2027.txt")

def main(out):
    bad = 0
    for r in R:
        src = r.pop("_src")
        if src is None:
            r["_check"] = "not byte-checked"
            continue
        t = text(src)
        frags = [f for f in re.split(r" \.\.\. ", norm(r["quote"])) if f]
        ok = all(f in t for f in frags)
        if not ok:
            bad += 1
            print("FAIL", r["name"], [f for f in frags if f not in t][:1])
        r["_check"] = "ok" if ok else "FAIL"
    cols = ["name", "point", "low", "high", "unit", "class", "source_title", "publisher", "date", "url", "quote", "accessed"]
    with open(out, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        for r in R:
            w.writerow({k: ("" if r[k] is None else r[k]) for k in cols})
    n_ok = sum(r["_check"] == "ok" for r in R)
    print(f"rows {len(R)}; byte-checked ok {n_ok}; failed {bad}; not checked {sum(r['_check']=='not byte-checked' for r in R)}")
    for r in R:
        if r["_check"] == "not byte-checked":
            print("  unchecked:", r["name"], r["class"])

if __name__ == "__main__":
    main(sys.argv[1])
