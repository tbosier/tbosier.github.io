# Rows for sections 1, 2, 4 and Brightline part of 5. (key, value, unit, year, status, url, detail, accessed)
BLR = "https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-{m}-2025-revenue-{s}ridership-report.pdf"
BL_DEC25 = "https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-december-2025-revenue-and-ridership-report.pdf"
BL_DEC24 = "https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/brightline-florida-december-2024-revenue-ridership-report.pdf"
BL_FS = "https://www.railwayage.com/wp-content/uploads/2025/09/P21927297-P21473236-P21923335.pdf"
APPJ = "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf"
BCA = "https://www.transportation.gov/sites/dot.gov/files/2025-12/Benefit%20Cost%20Analysis%20Guidance%202026%20Update%20%28Final%29.pdf"
DAL = "https://s2.q4cdn.com/181345880/files/doc_financials/2025/q4/DAL-12-31-2025-10K-2-10-26-Filed.pdf"
AAL = "https://www.sec.gov/Archives/edgar/data/6201/000000620126000014/aal-20251231.htm"
WIKI_ACELA = "https://en.wikipedia.org/wiki/Acela_Express_(trainset)"
WIKI_AVELIA = "https://en.wikipedia.org/wiki/Avelia_Liberty"
WIKI_VENTURE = "https://en.wikipedia.org/wiki/Siemens_Venture"
BLM = "Brightline Florida Monthly Revenue and Ridership Reports, April to December 2025, 'Long Distance Ridership and Revenue' tables (URLs listed in notes/g9_fares.md; local copies data/raw/brightline/)"
BLMS = "Brightline Florida Monthly Revenue and Ridership Reports, April to December 2025, 'Short Distance Ridership and Revenue' tables"
D2 = "2026-12-02"; D3 = "2026-12-03"
ROWS = [
 # ---- 1. premium classes
 ("brightline_ld_premium_rider_share_2025_aprdec", 0.1707, "share of long-distance riders", "2025", "DERIVED", BL_DEC25, BLM + ". Premium 242,527 / (242,527 + Smart 1,178,315) summed over Apr-Dec 2025", D2),
 ("brightline_ld_premium_revenue_share_2025_aprdec", 0.2766, "share of long-distance ticket revenue", "2025", "DERIVED", BL_DEC25, BLM + ". Sum(riders x avg fare): Premium $29.44M / (Premium $29.44M + Smart $76.99M)", D2),
 ("brightline_ld_premium_avg_fare_2025_aprdec", 121.38, "USD nominal per one-way ticket", "2025", "DERIVED", BL_DEC25, BLM + ". Rider-weighted mean of monthly Premium average fares ($29.44M / 242,527)", D2),
 ("brightline_ld_smart_avg_fare_2025_aprdec", 65.34, "USD nominal per one-way ticket", "2025", "DERIVED", BL_DEC25, BLM + ". Rider-weighted mean of monthly Smart average fares ($76.99M / 1,178,315)", D2),
 ("brightline_ld_premium_to_smart_fare_ratio_2025_aprdec", 1.858, "ratio", "2025", "DERIVED", BL_DEC25, BLM + ". 121.38 / 65.34; monthly ratios range 1.74 (Jul) to 2.03 (Apr)", D2),
 ("brightline_ld_premium_rider_share_2024_aprdec", 0.1931, "share of long-distance riders", "2024", "DERIVED", BL_DEC25, BLM + " (prior-year columns). Premium 242,768 / (242,768 + 1,014,734)", D2),
 ("brightline_ld_premium_revenue_share_2024_aprdec", 0.3126, "share of long-distance ticket revenue", "2024", "DERIVED", BL_DEC25, BLM + " (prior-year columns). $28.17M / ($28.17M + $61.95M)", D2),
 ("brightline_ld_premium_to_smart_fare_ratio_2024_aprdec", 1.901, "ratio", "2024", "DERIVED", BL_DEC25, BLM + " (prior-year columns). $116.04 / $61.05", D2),
 ("brightline_ld_premium_avg_fare_dec2025", 126.74, "USD nominal per one-way ticket", "2025-12", "OBSERVED", BL_DEC25, "December 2025 report p.3 'Long Distance Ridership and Revenue': 'Premium $ 125.50 $ 126.74 1%'", D2),
 ("brightline_ld_smart_avg_fare_dec2025", 69.03, "USD nominal per one-way ticket", "2025-12", "OBSERVED", BL_DEC25, "December 2025 report p.3: 'Smart $ 62.99 $ 69.03 10%'", D2),
 ("brightline_sd_premium_rider_share_2025_aprdec", 0.1125, "share of short-distance riders", "2025", "DERIVED", BL_DEC25, BLMS + ". Premium 101,514 / 902,049 total, Apr-Dec 2025", D2),
 ("brightline_sd_premium_revenue_share_2025_aprdec", 0.2554, "share of short-distance ticket revenue", "2025", "DERIVED", BL_DEC25, BLMS + ". Sum(riders x avg fare)", D2),
 ("brightline_sd_premium_to_smart_fare_ratio_2025_aprdec", 2.705, "ratio", "2025", "DERIVED", BL_DEC25, BLMS + ". $55.74 / $20.60", D2),
 ("brightline_premium_car_share_after_dec2025", 0.2857, "share of passenger cars per trainset", "2025-12", "DERIVED", BL_DEC25, "2 Premium of 7 passenger cars: Apr 2025 report says 'Premium seat capacity is expected to double ... 10 additional Premium coaches ... will enable us to run 7-car long trainsets'; Mar 2025 report: ten trainsets. Before: 1 of 4 (Wikipedia, Siemens Venture)", D2),
 ("brightline_premium_seat_share_original_4car", 0.2016, "share of seats", "2018", "DERIVED", WIKI_VENTURE, "SECONDARY (Wikipedia citing WFTV 2018 and Brightline site): 'Premium Service coaches have fifty ... seats ... Smart Service coaches have sixty-six'; 50 / (50 + 3 x 66) = 50/248", D3),
 ("acela_legacy_first_class_seat_share", 0.1447, "share of seats", "2000-2025 fleet", "DERIVED", WIKI_ACELA, "SECONDARY (Wikipedia infobox): 'capacity = 304 (44 in First Class, 260 in Business Class)'; 44/304", D3),
 ("acela_nextgen_first_class_seat_share", 0.1114, "share of seats", "2025", "DERIVED", WIKI_AVELIA, "SECONDARY (Wikipedia citing Railway Age 2025-08-28 and On Track On Line): '43-seat First Class end car' of 'a total of 386 seats per trainset'; 43/386", D3),
 ("texas_central_seats_per_train_lek", 376, "seats per 8-car train", "2019", "OBSERVED", APPJ, "FEIS Appendix J (AECOM 2019) Table 7 p.16: '376 seats/train (approximately 30 premium class or 53 economy class per car, 8 cars per train)'", D3),
 ("texas_central_premium_seats_per_car_lek", 30, "seats per car", "2019", "OBSERVED", APPJ, "FEIS Appendix J Table 7 (same quote)", D3),
 ("texas_central_economy_seats_per_car_lek", 53, "seats per car", "2019", "OBSERVED", APPJ, "FEIS Appendix J Table 7 (same quote)", D3),
 ("texas_central_premium_cars_per_train_lek", 2, "cars", "2019", "DERIVED", APPJ, "Solve 30P + 53(8-P) = 376 -> P = 2.09; 2 premium cars give 60 + 318 = 378 seats, matching 'approximately'", D3),
 ("texas_central_premium_seat_share_lek", 0.160, "share of seats", "2019", "DERIVED", APPJ, "60 / 376 (2 premium cars x 30 seats)", D3),
 ("lek_rail_fare_assumed_low", 130, "USD per one-way trip (2019 study, dollar year not stated)", "2019", "OBSERVED", APPJ, "App J sec 5.2 p.15: 'SP fares tested ranged from $30 to $300, with the average fare for Dallas-Houston being $130 to $180. These fares were assumed by L.E.K.'", D3),
 ("lek_rail_fare_assumed_high", 180, "USD per one-way trip (2019 study, dollar year not stated)", "2019", "OBSERVED", APPJ, "App J sec 5.2 (same quote)", D3),
 # ---- 2. business vs leisure, value of time
 ("lek_business_share_travel_market_2017", 0.23, "share of North Texas-Houston trips, all modes", "2017", "OBSERVED", APPJ, "App J sec 4.3 p.9: 'the split of the total travel market that is anticipated to be business travel grows from 23% in 2017 to 26% in 2050'", D3),
 ("lek_business_share_travel_market_2050", 0.26, "share of trips, all modes", "2050", "OBSERVED", APPJ, "App J sec 4.3 p.9 (same quote)", D3),
 ("lek_hsr_mode_share_business_2029", 0.39, "HSR share of business trips", "2029", "OBSERVED", APPJ, "App J Table 9 '2029 Forecast Mode Share': 'TCHST 39% 25% 29%' (Business, Personal, Total)", D3),
 ("lek_hsr_mode_share_personal_2029", 0.25, "HSR share of personal trips", "2029", "OBSERVED", APPJ, "App J Table 9 (same row)", D3),
 ("lek_air_mode_share_business_2029_with_hsr", 0.05, "air share of business trips", "2029", "OBSERVED", APPJ, "App J Table 9: 'Air 5% 1% 2%'", D3),
 ("lek_business_share_of_hsr_riders_2029", 0.33, "share of HSR riders", "2029", "DERIVED", APPJ, "Business market share 2029 interpolated linearly 23% (2017) to 26% (2050) = 24.1% (ASSUMPTION); 0.39 x 0.241 = 0.094; 0.25 x 0.759 = 0.190; 0.094 / 0.284 = 0.33", D3),
 ("lek_vot_personal", 22.90, "USD per hour (study-year dollars)", "2019", "OBSERVED", APPJ, "App J sec 5.1 p.13: 'this is equivalent to $22.90/hour for personal travel and $37.79/hour for business travel'", D3),
 ("lek_vot_business", 37.79, "USD per hour (study-year dollars)", "2019", "OBSERVED", APPJ, "App J sec 5.1 (same quote)", D3),
 ("lek_air_fare_survey_avg", 180, "USD per one-way trip", "2018", "OBSERVED", APPJ, "App J: 'the average fare paid from air travelers in the L.E.K. Travel Survey, which was $180'", D3),
 ("usdot_vtts_hsr_personal", 53.50, "2024 USD per person-hour", "2024", "OBSERVED", BCA, "USDOT BCA Guidance 2026 Update (Dec 2025), Table A-2 note: 'high-speed rail service that would be competitive with air travel should be valued at $53.50 per hour for personal travel and $86.00 for business travel'", D3),
 ("usdot_vtts_hsr_business", 86.00, "2024 USD per person-hour", "2024", "OBSERVED", BCA, "Table A-2 note (same quote)", D3),
 ("usdot_vtts_hsr_business_to_personal_ratio", 1.607, "ratio", "2024", "DERIVED", BCA, "86.00 / 53.50", D3),
 ("usdot_vtts_general_personal", 20.10, "2024 USD per person-hour", "2024", "OBSERVED", BCA, "Table A-2: 'Personal1 $20.10'", D3),
 ("usdot_vtts_general_business", 34.60, "2024 USD per person-hour", "2024", "OBSERVED", BCA, "Table A-2: 'Business2 $34.60'", D3),
 ("usdot_vtts_long_distance_personal", 28.20, "2024 USD per person-hour", "2024", "OBSERVED", BCA, "Table A-2 note 1: 'long-distance intercity personal travel value of $28.20 per hour' (trips over 50 miles)", D3),
 # ---- 4. co-brand
 ("delta_amex_remuneration_2025", 8.2e9, "USD", "2025", "OBSERVED", DAL, "Delta 10-K FY2025 Item 1: 'In 2025, remuneration from American Express totaled $8.2 billion, which we expect to grow to $10 billion over the next few years.'", D3),
 ("delta_customers_served_2025", 200e6, "customers (lower bound)", "2025", "OBSERVED", DAL, "Delta 10-K FY2025 Item 1: 'In 2025, we served over 200 million customers'", D3),
 ("delta_amex_remuneration_per_customer_2025", 41.0, "USD per customer served (upper bound)", "2025", "DERIVED", DAL, "8.2e9 / 200e6 = 41.0; denominator is 'over 200 million', so true ratio is at most 41", D3),
 ("aa_cobrand_cash_payments_2025", 6.2e9, "USD", "2025", "OBSERVED", AAL, "American Airlines 10-K FY2025 MD&A: 'During 2025 and 2024, cash payments from co-branded credit card and other partners were $6.2 billion and $6.1 billion, respectively.'", D3),
 ("aa_passengers_boarded_2025", 224e6, "passengers", "2025", "OBSERVED", AAL, "AA 10-K FY2025 Item 1: 'in 2025, approximately 224 million passengers boarded our flights'", D3),
 ("aa_cobrand_cash_per_passenger_2025", 27.68, "USD per passenger boarded", "2025", "DERIVED", AAL, "6.2e9 / 224e6", D3),
 ("aa_loyalty_marketing_revenue_2025", 3.511e9, "USD", "2025", "OBSERVED", AAL, "AA 10-K FY2025 revenue table: 'Loyalty revenue - marketing services 3,511' ($ millions)", D3),
 # ---- 5. Brightline non-fare (audited 2024)
 ("brightline_2024_total_revenue", 187.941e6, "USD", "2024", "OBSERVED", BL_FS, "Brightline Trains Florida LLC audited FS 2024, revenue disaggregation note (p.14): 'Total revenue ... $ 187,941' ($ thousands)", D3),
 ("brightline_2024_ticket_revenue", 152.486e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Passenger ticket revenue ... $ 152,486'", D3),
 ("brightline_2024_food_beverage_revenue", 12.495e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Passenger food and beverage revenue ... 12,495'", D3),
 ("brightline_2024_ancillary_passenger_revenue", 7.892e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Ancillary passenger revenue ... 7,892' (baggage, merchandise, parking and other per accounting-policy note)", D3),
 ("brightline_2024_sponsorship_advertising_revenue", 5.583e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Sponsorship and advertising revenue ... 5,583'", D3),
 ("brightline_2024_affiliate_revenue", 6.977e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Affiliate revenue (see Note 12) ... 6,977'; includes $1.0M/yr recognized from a $20.0M Brightline name license to BL West", D3),
 ("brightline_2024_grant_income", 2.051e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Grant income ... 2,051'", D3),
 ("brightline_2024_other_service_income", 0.457e6, "USD", "2024", "OBSERVED", BL_FS, "Same table: 'Other service income ... 457'", D3),
 ("brightline_2024_riders", 2763512, "riders", "2024", "OBSERVED", BL_DEC24, "December 2024 report, Year to Date 'Total 2,763,512'", D2),
 ("brightline_2024_nonticket_share_of_total_revenue", 0.1886, "share", "2024", "DERIVED", BL_FS, "(187,941 - 152,486) / 187,941", D3),
 ("brightline_2024_commercial_nonfare_share_of_total_revenue", 0.1406, "share", "2024", "DERIVED", BL_FS, "Excluding affiliate and grant income: (12,495 + 7,892 + 5,583 + 457) / 187,941 = 26,427 / 187,941", D3),
 ("brightline_2024_commercial_nonfare_per_rider", 9.56, "USD per rider", "2024", "DERIVED", BL_FS, "26.427e6 / 2,763,512", D3),
 ("brightline_2024_food_beverage_per_rider", 4.52, "USD per rider", "2024", "DERIVED", BL_FS, "12.495e6 / 2,763,512", D3),
 ("brightline_2024_sponsorship_advertising_per_rider", 2.02, "USD per rider", "2024", "DERIVED", BL_FS, "5.583e6 / 2,763,512", D3),
 ("brightline_2025_ancillary_revenue", 40.8e6, "USD", "2025", "OBSERVED", BL_DEC25, "December 2025 report p.2, Year to Date: 'Ancillary Revenue 3.4 4.1 21% 35.5 40.8 15%' ($ millions); total revenue 214.0", D2),
 ("brightline_2025_ancillary_share_of_total_revenue", 0.1907, "share", "2025", "DERIVED", BL_DEC25, "40.8 / 214.0. Monthly-report 'ancillary' equals audited non-ticket revenue (2024: 35.5 = 187.9 - 152.5), so it includes grants and affiliate revenue", D2),
]
