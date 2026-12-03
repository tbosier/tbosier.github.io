D3 = "2026-12-03"
MBTA = "https://mbtarealty.com/wp-content/uploads/2026/04/Fiber-Optic-Rate-Card-MBTA-and-MassDOT-2026.pdf"
NCDOT = "https://connect.ncdot.gov/resources/Rail-Division-Resources/Documents/08_Encroachment%20Rate%20Schedule.pdf"
VT = "https://legislature.vermont.gov/Documents/2026/Workgroups/House%20Transportation/Reports%20and%20Resources/W~Agency%20of%20Transportation~Act%2043%20Railroad%20ROW%20Report~12-16-2025.pdf"
MDMD = "https://mdot.maryland.gov/ResourceSharing/FiberResourceSharing-StandardPricingSchedule2023.pdf"
PNNL = "https://www.pnnl.gov/sites/default/files/media/file/Appendix%20F%20-%20Transmission%20in%20ROW%20Case%20Studies.pdf"
TTI = "https://static.tti.tamu.edu/tti.tamu.edu/documents/0-7053-R1.pdf"
MIKPMG = "https://rosap.ntl.bts.gov/view/dot/93560/dot_93560_DS1.pdf"
CDOT = "https://www.codot.gov/programs/intelligent-transportation-systems/fiber-leases-right-of-way-use"
AMFS = "https://www.amtrak.com/content/dam/projects/dotcom/english/public/documents/corporate/financial/Amtrak-Audited-Consolidated-Financial-Statements-FY2025.pdf"
FHWA = "https://www.fhwa.dot.gov/ipd/fact_sheets/value_cap_naming_rights.aspx"
WHYY = "https://whyy.org/articles/septa-drops-at-t-renames-ex-pattison-station-for-nrg-energy"
TT = "https://www.ttnews.com/articles/natural-order-amtrak"
GAO = "https://www.govinfo.gov/content/pkg/GAOREPORTS-RCED-99-181/html/GAOREPORTS-RCED-99-181.htm"
ANN = "https://asianews.network/?p=265081"
WS = "https://eprints.whiterose.ac.uk/2059/1/ITS34_WP573_uploadable.pdf"
TRL = "https://www.trl.co.uk/uploads/trl/documents/TRL593%20-%20The%20Demand%20for%20Public%20Transport.pdf"
DFT = "https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/610059/phase2-rail-demand-forecasting-estimation-study.pdf"
GIL = "https://web.archive.org/web/20090430065625id_/http://www.fin.gc.ca:80/consultresp/Airtravel/airtravStdy_2-eng.asp"
BOR = "https://www.transportportal.se/SWoPEc/CTS2012-12.pdf"
W15 = "Wardman & Shires 2003, ITS Leeds WP573, Table 15 'Illustrative Elasticities: Inter Urban Rail', printed p.20 (scanned image, read from page render), 250 miles column"
ROWS = [
 # ---- 5. ROW leases
 ("mbta_rail_fiber_rent_zone4_per_mile_year", 16748, "USD per mile per year", "2026", "DERIVED", MBTA, "MBTA/MassDOT Fiber Optic Rate Card 2026 p.1: 'Zone 4 Rate $3.172 per linear foot per year' (commuter rail beyond Route 495, up to 216 strands); 3.172 x 5,280", D3),
 ("mbta_rail_fiber_rent_zone3_per_mile_year", 31453, "USD per mile per year", "2026", "DERIVED", MBTA, "Same card: 'Zone 3 Rate $5.957 per linear foot per year'; 5.957 x 5,280", D3),
 ("massdot_highway_fiber_rent_per_mile_year", 15576, "USD per mile per year", "2026", "DERIVED", MBTA, "Same card: 'Rate Per Linear Foot per year $2.95'; 2.95 x 5,280", D3),
 ("ncdot_rail_fiber_rent_per_mile_year", 18480, "USD per mile per year", "2025", "DERIVED", NCDOT, "NCDOT Rail Division Encroachment Rate Schedule: 'Per Fiber Optic Cable $3500.00 $3.50/foot'; 'The fees shown in this spreadsheet are annual rates'; 3.50 x 5,280", D3),
 ("ncdot_rail_power_69_345kv_rent_per_mile_year", 7920, "USD per mile per year", "2025", "DERIVED", NCDOT, "Same: 'Power Lines Between 69KV and 345KV $1500.00 $1.50/foot'; 1.50 x 5,280", D3),
 ("ncdot_rail_power_346_500kv_rent_per_mile_year", 10560, "USD per mile per year", "2025", "DERIVED", NCDOT, "Same: 'Power Lines Between 346KV and 500KV $2000.00 $2.00/foot'; 2.00 x 5,280", D3),
 ("vermont_state_rail_row_broadband_revenue", 148311, "USD per year", "2025", "OBSERVED", VT, "VTrans Act 43 Railroad ROW Report (2025-12-16) p.3: 'broadband infrastructure located in the rights-of-way; $148,311.00'", D3),
 ("vermont_state_rail_row_broadband_revenue_per_route_mile", 488, "USD per route-mile per year", "2025", "DERIVED", VT, "148,311 / 304 active route-miles; averaged over all miles, occupied or not", D3),
 ("maryland_dot_fiber_rent_432strand_per_mile_year", 18480, "USD per mile per year", "2023", "DERIVED", MDMD, "MDOT Standard Pricing Schedule (eff. 2023-07-01): $3.50 x (strands/432) per linear foot per year; 3.50 x 5,280", D3),
 ("iowa_dot_transmission_occupancy_fee_per_mile", 21700, "USD per mile of cable per year", "2024", "OBSERVED", PNNL, "PNNL Appendix F (Transmission in ROW case studies), SOO Green: 'In 2024, the fee was $21,700 per mile of cable, and it increases by 3 percent each year'", D3),
 ("soo_green_iowa_dot_annual_occupancy_fee", 350000, "USD per year", "start of operation", "OBSERVED", PNNL, "PNNL Appendix F: 'annual occupancy fees, starting at approximately $350,000 per year'", D3),
 ("indiana_dot_fiber_rent_per_mile_year", 500, "USD per mile per year", "c.2025", "OBSERVED", MIKPMG, "Michigan DOT / KPMG SPR-1773 (May 2026): '$500 per mile per year for longitudinal fiber or conduit installations in limited-access' ROW (Indiana)", D3),
 ("colorado_dot_fiber_rent_urban_per_mile_year", 528, "USD per mile per year", "2024", "DERIVED", CDOT, "CDOT fiber leases page: $0.10 per foot per year in urban counties; 0.10 x 5,280 (rural $0.03 -> $158)", D3),
 # ---- 5. Amtrak non-ticket
 ("amtrak_fy2025_ticket_revenue", 2705e6, "USD", "FY2025", "OBSERVED", AMFS, "Amtrak audited FS FY2025, Note 3 revenue table ($ millions)", D3),
 ("amtrak_fy2025_food_beverage_revenue", 68e6, "USD", "FY2025", "OBSERVED", AMFS, "Note 3: 'Food and beverage 68 63' (FY2025, FY2024)", D3),
 ("amtrak_fy2025_commercial_development_revenue", 64e6, "USD", "FY2025", "OBSERVED", AMFS, "Note 3: 'Commercial development (non-lease) 64 57'; 'commercial development revenue from communication, parking, advertising, and pipe and wire contracts'", D3),
 ("amtrak_fy2025_lease_revenue", 46e6, "USD", "FY2025", "OBSERVED", AMFS, "Note 3 lease revenue 46 (rental income 'for retail space')", D3),
 ("amtrak_fy2025_miscellaneous_revenue", 48e6, "USD", "FY2025", "OBSERVED", AMFS, "Note 3: 'Miscellaneous 48 51'; 'miscellaneous revenue from co-branding commissions and other sources'. Co-brand card revenue is not separated", D3),
 ("amtrak_fy2025_food_beverage_to_ticket_ratio", 0.025, "ratio", "FY2025", "DERIVED", AMFS, "68 / 2,705", D3),
 ("amtrak_fy2025_commercial_plus_lease_to_ticket_ratio", 0.0407, "ratio", "FY2025", "DERIVED", AMFS, "(64 + 46) / 2,705", D3),
 ("brightline_2024_food_beverage_to_ticket_ratio", 0.082, "ratio", "2024", "DERIVED", "https://www.railwayage.com/wp-content/uploads/2025/09/P21927297-P21473236-P21923335.pdf", "12,495 / 152,486 (Brightline audited FS 2024)", D3),
 # ---- 5. naming rights
 ("septa_att_station_naming_gross_per_year", 1.0e6, "USD per year", "2010-2015", "DERIVED", FHWA, "FHWA value-capture naming-rights fact sheet: SEPTA AT&T Station 'over $5 million', 5-year contract; 5.0 / 5 (SECONDARY WHYY 2018 says it 'netted SEPTA $3 million', $0.6M/yr)", D3),
 ("septa_jefferson_station_naming_per_year", 0.78e6, "USD per year", "2014-2019", "DERIVED", WHYY, "SECONDARY (WHYY 2018): '$3.9 million, five-year deal with Thomas Jefferson University Hospitals'; 3.9 / 5", D3),
 ("mta_atlantic_barclays_naming_per_year", 0.2e6, "USD per year", "2009-2029", "OBSERVED", FHWA, "FHWA fact sheet: '$200,000 a year for the next 20 years to rename the Pacific Street-Atlantic Avenue Station'", D3),
 # ---- 5. parcels
 ("amtrak_mail_express_revenue_fy1998", 83e6, "USD nominal", "FY1998", "OBSERVED", TT, "SECONDARY (Transport Topics op-ed by Amtrak's mail and express VP): 'mail and express revenue was $83 million, an increase of 19% from $70 million in 1997'", D3),
 ("jr_east_cargo_shinkansen_expected_revenue", 10e9, "JPY per year (forecast)", "2026", "OBSERVED", ANN, "SECONDARY (Yomiuri via Asia News Network, 2026-03-27): JR East 'expects annual revenue of about ¥10 billion through the service'. A forecast, not an actual", D3),
 # ---- 6. elasticities
 ("rail_fare_elast_uk_nonlondon_business_lr_250mi", -0.81, "elasticity", "2003 review", "OBSERVED", WS, W15 + ": Non London Business LR", D3),
 ("rail_fare_elast_uk_nonlondon_business_sr_250mi", -0.55, "elasticity", "2003 review", "OBSERVED", WS, W15 + ": Non London Business SR", D3),
 ("rail_fare_elast_uk_nonlondon_leisure_lr_250mi", -1.50, "elasticity", "2003 review", "OBSERVED", WS, W15 + ": Non London Leisure LR", D3),
 ("rail_fare_elast_uk_nonlondon_leisure_sr_250mi", -1.02, "elasticity", "2003 review", "OBSERVED", WS, W15 + ": Non London Leisure SR", D3),
 ("rail_fare_elast_uk_london_first_lr_250mi", -1.13, "elasticity", "2003 review", "OBSERVED", WS, W15 + ": London First LR-NC (non-conditional); SR-NC -0.77", D3),
 ("rail_fare_elast_uk_london_full_lr_250mi", -1.26, "elasticity", "2003 review", "OBSERVED", WS, W15 + ": London Full LR-NC; London Reduced LR-NC -1.89", D3),
 ("rail_fare_elast_intercity_employers_business", -0.5, "elasticity", "1987 study", "OBSERVED", TRL, "TRL593 (Balcombe 2004) Table 6.13 'Peak period rail fare elasticities for Intercity Cross-Country rail services', Kroes et al. (1990): Employers' business -0.4 (SP model) / -0.5 (adopted)", D3),
 ("rail_fare_elast_intercity_personal_business", -1.0, "elasticity", "1987 study", "OBSERVED", TRL, "TRL593 Table 6.13: Personal business -1.0 / -1.0", D3),
 ("rail_fare_elast_intercity_leisure", -1.5, "elasticity", "1987 study", "OBSERVED", TRL, "TRL593 Table 6.13: Leisure -1.6 (SP) / -1.5 (adopted)", D3),
 ("rail_fare_elast_uk_long_distance_nonlondon_all", -0.67, "elasticity", "2016", "OBSERVED", DFT, "DfT Rail Demand Forecasting Estimation Phase 2 (2016), summary table: Long Distance Non-London -0.67 (London -0.73), all purposes", D3),
 ("air_fare_elast_short_haul_business_median", -0.73, "elasticity (median)", "2002-2003 review", "OBSERVED", GIL, "Gillen, Morrison & Stewart for Finance Canada, Table 5.1: short/medium-haul business median 0.730 (IQR 0.608-0.798; 18 estimates)", D3),
 ("air_fare_elast_short_haul_leisure_median", -1.52, "elasticity (median)", "2002-2003 review", "OBSERVED", GIL, "Gillen et al. Table 5.1: short/medium-haul leisure median 1.520 (IQR 0.885-1.745; 19 estimates)", D3),
 ("hsr_model_fare_elast_sweden_business", -0.72, "elasticity (model-implied)", "2012", "OBSERVED", BOR, "Borjesson 2012 (Sampers model): 'The rail fare elasticity is -0.72 for business trips and -0.59 for private trips'", D3),
 ("hsr_model_fare_elast_sweden_private", -0.59, "elasticity (model-implied)", "2012", "OBSERVED", BOR, "Borjesson 2012 (same quote)", D3),
]
