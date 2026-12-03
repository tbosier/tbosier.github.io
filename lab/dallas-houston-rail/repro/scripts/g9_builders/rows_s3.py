D3 = "2026-12-03"
ACS = "https://api.censusreporter.org/1.0/data/show/acs2024_1yr?table_ids=C17002&geo_ids=04000US48,31000US19100,31000US26420"
IBO = "https://www.ibo.nyc.gov/assets/ibo/downloads/pdf/infrastructure/2026/2026-june-expanding-fair-fares.pdf"
MMR = "https://www.nyc.gov/assets/operations/downloads/pdf/mmr2026/hra.pdf"
MTAIG = "https://mtaig.ny.gov/Dashboard/24-08%20.pdf"
ST = "https://www.soundtransit.org/st_sharepoint/download/sites/PRDA/ActiveDocuments/Report%20-%202024%20Annual%20Fare%20Revenue%20Report%20-%2007-10-25.pdf"
KCM15600 = "https://aqua.kingcounty.gov/Council/Clerk/OldOrdsMotions/Motion%2015600.pdf"
TAB20 = "https://www.seattle.gov/Documents/Departments/Transit/Seattle%20TAB%20income%20based%20fares%20update%201.7.20.pdf"
KCEVAL = "https://mkcclegisearch.kingcounty.gov/View.ashx?M=F&ID=13063870&GUID=7E0296CA-E261-43A2-9310-6A3885586BDF"
LA0495 = "https://datamade-metro-pdf-merger.s3.amazonaws.com/2024-0495.pdf"
LA0208 = "https://datamade-metro-pdf-merger.s3.amazonaws.com/2025-0208.pdf"
LA0285 = "https://datamade-metro-pdf-merger.s3.amazonaws.com/2024-0285.pdf"
LAAUP = "https://libraryarchives.metro.net/DB_Attachments/Simpson%20FY25/FY25%202nd%20half%20(Jan-June)%20Metro%20LIFE%20Eligibility%20Final%20Report.pdf"
RTD = "https://www.rtd-denver.com/community/news/live-program-growth-expands-affordable-transit-access"
MTCNEWS = "https://mtc.ca.gov/news/clipperr-start-pilot-extended-through-june-30-2025"
MTCUPD = "https://mtc.legistar.com/View.ashx?M=F&ID=13945479&GUID=875500A9-59DE-4984-BB78-3EE2B00395BA"
MTCEVAL = "https://es.mtc.ca.gov/sites/default/files/documents/2023-06/Draft_Clipper_Start_Evaluation_Technical_Memo_July_2020_July_2022.pdf"
TCRP = "https://nap.nationalacademies.org/resource/29210/9780309994958_508.pdf"
ROWS = [
 ("acs_share_below_200pct_fpl_texas", 0.3067, "share of persons for whom poverty status is determined", "2024", "DERIVED", ACS, "ACS 2024 1-year C17002 (Census Reporter mirror; api.census.gov now requires a key): (30,642,632 - 21,244,788 '2.00 and over') / 30,642,632", D3),
 ("acs_share_below_200pct_fpl_dfw_msa", 0.2495, "share of persons", "2024", "DERIVED", ACS, "C17002, MSA 19100: (8,238,921 - 6,183,475) / 8,238,921", D3),
 ("acs_share_below_200pct_fpl_houston_msa", 0.3152, "share of persons", "2024", "DERIVED", ACS, "C17002, MSA 26420: (7,704,439 - 5,276,153) / 7,704,439", D3),
 ("acs_persons_below_200pct_fpl_dfw_msa", 2055446, "persons", "2024", "DERIVED", ACS, "8,238,921 - 6,183,475", D3),
 ("acs_persons_below_200pct_fpl_houston_msa", 2428286, "persons", "2024", "DERIVED", ACS, "7,704,439 - 5,276,153", D3),
 ("nyc_fair_fares_enrolled_fy2026", 384914, "persons", "FY2026", "OBSERVED", MMR, "Mayor's Management Report FY2026, HRA: 'In Fiscal 2026, a total of 384,914 people were enrolled in the program'", D3),
 ("nyc_fair_fares_eligible", 938834, "persons", "2024 ACS basis", "OBSERVED", IBO, "NYC IBO, Expanding Fair Fares (June 2026), Figure 5: 'Total Eligible for Fair Fares 938,834' (income at or below 150% FPL, ages 18-64)", D3),
 ("nyc_fair_fares_takeup", 0.41, "enrolled / eligible", "FY2026", "DERIVED", IBO, "384,933 / 938,834 = 0.410 (IBO text: 'About 385,000 of the nearly 940,000 New Yorkers who qualify for Fair Fares are enrolled')", D3),
 ("nyc_fair_fares_admin_cost", 6.9e6, "USD per year", "FY2026", "OBSERVED", IBO, "IBO Figure 8, current-enrollment column: 'Administrative Costs $6.9' ($ millions; staffing, advertising, IT, mailing, other)", D3),
 ("nyc_fair_fares_admin_cost_per_enrollee", 17.93, "USD per enrollee per year", "FY2026", "DERIVED", IBO, "6.9e6 / 384,933", D3),
 ("nyc_fair_fares_discount", 0.50, "share of full fare", "2026", "OBSERVED", IBO, "IBO p.2: 50% discount on subway and eligible bus fares", D3),
 ("nyc_fair_fares_misuse_share_mtaig", 0.001025, "share of enrollees", "2023 Q4", "DERIVED", MTAIG, "MTA OIG Report 2024-08: '328 customers owned two or more discounted MetroCards that were used on the same day or alternating days' of '320,000 in the Fair Fares program'; 328/320,000. One misuse type only", D3),
 ("orca_lift_active_riders_2024", 83000, "riders", "2024", "OBSERVED", ST, "Sound Transit 2024 Annual Fare Revenue Report: 'over 83,000 active ORCA LIFT riders' (eligibility at or below 200% FPL)", D3),
 ("orca_lift_enrolled_dec2019", 60000, "persons", "2019", "OBSERVED", KCM15600, "King County Motion 15600 attachment, p.3-1: 'approximately 60,000 individuals are enrolled in ORCA LIFT'", D3),
 ("orca_lift_eligible_king_county", 396000, "persons", "c.2019", "OBSERVED", TAB20, "Seattle Transit Advisory Board deck 2020-01-07, slide 12: '200% FPL 20%, 396k people' (King County, ages 6+)", D3),
 ("orca_lift_takeup_2019", 0.152, "enrolled / eligible", "2019", "DERIVED", TAB20, "60,000 / 396,000; dates and age bases of the two numbers differ", D3),
 ("kc_subsidized_annual_pass_admin_cost_per_enrollee", 86.85, "USD per enrollee per year", "2023", "DERIVED", KCEVAL, "King County Metro 2023 Income-Based Fares Evaluation, Table 5 p.23: operations total $1,098,000; '12,642 people enrolled in or renewed'; 1,098,000 / 12,642. Excludes partner agencies' in-kind verification", D3),
 ("la_metro_life_participants_2024", 396123, "persons", "2024-11", "OBSERVED", LA0495, "LA Metro board report 2024-0495: 'Today, there are 396,123 total LIFE participants.'", D3),
 ("la_metro_life_admin_budget_fy25", 2.0e6, "USD per year", "FY2025", "OBSERVED", LA0208, "Board report 2025-0208: '$2.0 million for administrative services' of a $33.5M LIFE budget ($28.0M fare subsidies)", D3),
 ("la_metro_life_admin_cost_per_participant", 5.05, "USD per participant per year", "FY2025", "DERIVED", LA0208, "2.0e6 / 396,123; report 2024-0495 gives $3,161,427 for admin, which would be $7.98", D3),
 ("la_metro_life_6month_retention", 0.15, "share of enrollees still using benefits after 6 months", "2025", "OBSERVED", LA0208, "Board report 2025-0208: 'only 15% of enrollees still using the LIFE Program benefits 6 months after joining'", D3),
 ("la_metro_life_duplicate_enrollment_share", 0.136, "share of new DPSS enrollees", "2021-2024", "OBSERVED", LA0285, "Board report 2024-0285 p.5: 'DPSS has enrolled 23,696 new participants since September 2021 (3,222 or 13.6% were found to be duplicate'", D3),
 ("rtd_live_active_participants_aug2025", 18424, "persons", "2025-08", "OBSERVED", RTD, "RTD news 2025-10-09: '18,424 active participants, a 26 percent jump from 14,609 participants in August 2024' (at or below 250% FPL, 50% off, photo ID card)", D3),
 ("clipper_start_enrolled_2024", 47200, "persons", "2024", "OBSERVED", MTCUPD, "MTC item 4a, 2025-03-25, p.2: 'In 2024, the number of enrollees has increased to 47,200'", D3),
 ("clipper_start_eligible_adults", 1.6e6, "adults", "2023", "OBSERVED", MTCNEWS, "MTC news 2023-07-05: 'enrollees (approximately 19,000) is far below the total number of Bay Area adults (1.6 million adults) who qualify'", D3),
 ("clipper_start_takeup_2023", 0.0119, "enrolled / eligible", "2023", "DERIVED", MTCNEWS, "19,000 / 1,600,000", D3),
 ("clipper_start_admin_cost_two_years", 2.093e6, "USD", "2020-2022", "DERIVED", MTCEVAL, "Nelson\\Nygaard draft evaluation Figure 31 p.5-37: Year 1 $1,124,000 + Year 2 $969,000 (eligibility verification $373,000 and $364,000)", D3),
 ("clipper_start_admin_cost_per_approved_enrollee_two_years", 161.0, "USD per approved application over two years", "2020-2022", "DERIVED", MTCEVAL, "2,093,000 / 13,000 ('just under 13,000 applications have been approved')", D3),
 ("clipper_start_verification_cost_share", 0.352, "share of admin cost", "2020-2022", "DERIVED", MTCEVAL, "(373,000 + 364,000) / 2,093,000 = 0.352", D3),
 ("metrolink_mobility4all_active_participants_apr2024", 17729, "persons", "2024-04", "OBSERVED", TCRP, "TCRP Synthesis 182 Metrolink case study: 'By April 2024, the Mobility-4-All program had a total of 17,729 active participants' (50% off with California EBT card)", D3),
 ("metrolink_mobility4all_forgone_revenue_2023", 670000, "USD", "2023", "OBSERVED", TCRP, "TCRP Synthesis 182: 'Metrolink estimated that it had $670,000 in forgone revenue for the calendar year 2023'", D3),
]
