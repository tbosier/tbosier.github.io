"""Build data/processed/g9_energy_inputs.csv from data/raw/g9_energy plus cited literature.

Run: python3 -I g9_energy_build.py <project_root>
Stdlib only. Reads raw files; never writes outside data/processed/ and data/raw/g9_energy/.
"""
import csv
import gzip
import hashlib
import json
import os
import sys
from datetime import datetime, timezone

ROOT = sys.argv[1]
RAW = os.path.join(ROOT, "data", "raw", "g9_energy")
OUT = os.path.join(ROOT, "data", "processed", "g9_energy_inputs.csv")
ACC = "2026-12-03"

rows = []


def add(key, value, unit, year, status, url, detail, accessed=ACC):
    rows.append(dict(key=key, value=value, unit=unit, year=year, status=status,
                     source_url=url, source_detail=detail, accessed=accessed))


# ---------------------------------------------------------------- QCEW 2024
QCEW_URL = "https://data.bls.gov/cew/data/api/2024/a/area/{}.csv"
counties = {"48201": "harris", "48113": "dallas", "48439": "tarrant", "48085": "collin", "48453": "travis"}
inds = {"211": "oil_gas_extraction", "213": "mining_support", "486": "pipeline_transport",
        "324": "petroleum_coal_products_mfg", "2211": "electric_power", "5415": "computer_systems_design"}
q = {}
for fips, name in counties.items():
    with open(os.path.join(RAW, f"qcew_2024_a_{fips}.csv")) as fh:
        for r in csv.DictReader(fh):
            if r["own_code"] == "5" and r["industry_code"] in inds:
                emp = int(r["annual_avg_emplvl"])
                disc = r["disclosure_code"]
                q[(name, r["industry_code"])] = (emp, disc, int(r["avg_annual_pay"]))
                val = "" if disc == "N" else emp
                st = "suppressed" if disc == "N" else "observed"
                add(f"qcew_emp_{name}_naics{r['industry_code']}", val, "jobs (annual avg, private)", 2024, st,
                    QCEW_URL.format(fips),
                    f"BLS QCEW 2024 annual averages, county {fips}, own_code 5, NAICS {r['industry_code']} "
                    f"({inds[r['industry_code']]}); disclosure_code='{disc}'; avg_annual_pay={r['avg_annual_pay']}")
# Metro files: energy NAICS suppressed at MSA level
add("qcew_msa_energy_naics_suppressed", "N", "flag", 2024, "observed",
    QCEW_URL.format("C2642"),
    "In the MSA files C2642 (Houston), C1910 (DFW) and C1242 (Austin), private NAICS 211, 213, 486, 324 and 2211 "
    "carry disclosure_code N (suppressed), except DFW NAICS 221 = 10,445. County files are used instead.")
dfw3_211 = sum(q[(c, "211")][0] for c in ("dallas", "tarrant", "collin"))
add("qcew_emp_dfw3_naics211", dfw3_211, "jobs", 2024, "derived", QCEW_URL.format("48113"),
    "Sum of Dallas + Tarrant + Collin counties, private NAICS 211 (Denton and outer DFW counties not included)")
add("qcew_ratio_harris_to_dfw3_naics211", round(q[("harris", "211")][0] / dfw3_211, 2), "ratio", 2024, "derived",
    QCEW_URL.format("48201"), "Harris NAICS 211 / (Dallas+Tarrant+Collin NAICS 211)")
add("qcew_avg_pay_harris_naics211", q[("harris", "211")][2], "USD per year", 2024, "observed",
    QCEW_URL.format("48201"), "Average annual pay, private NAICS 211, Harris County")

# ---------------------------------------------------------------- OEWS May 2025 via BLS API
with open(os.path.join(RAW, "oews_api_metro.json")) as fh:
    d = json.load(fh)
OE_URL = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
metro = {"0026420": "houston", "0019100": "dfw", "0012420": "austin"}
occ = {"151252": "software_developers", "152051": "data_scientists", "150000": "computer_math_all"}
dt = {"01": ("emp", "jobs"), "04": ("mean_wage", "USD per year")}
oe = {}
for s in d["Results"]["series"]:
    sid = s["seriesID"]
    m, o, t = sid[4:11], sid[17:23], sid[23:25]
    v = [x for x in s["data"] if x["year"] == "2025"]
    if not v:
        continue
    val = int(v[0]["value"])
    oe[(metro[m], occ[o], dt[t][0])] = val
    add(f"oews_{dt[t][0]}_{metro[m]}_{occ[o]}", val, dt[t][1], 2025, "observed", OE_URL,
        f"BLS OEWS May 2025 metro estimate, series {sid} (SOC {o[:2]}-{o[2:]}), retrieved via BLS public API v2")
for o in ("software_developers", "data_scientists"):
    r = (oe[("dfw", o, "emp")] + oe[("austin", o, "emp")]) / oe[("houston", o, "emp")]
    add(f"oews_ratio_dfw_plus_austin_to_houston_{o}", round(r, 2), "ratio", 2025, "derived", OE_URL,
        "(DFW + Austin) / Houston, May 2025 OEWS employment")

# population per 1,000 for software developers
pop = {"houston": 7904627, "dfw": 8477157, "austin": 2620945}
for m, p in pop.items():
    add(f"oews_software_developers_per_1000_residents_{m}",
        round(1000 * oe[(m, "software_developers", "emp")] / p, 2), "jobs per 1,000 residents", 2025, "derived",
        OE_URL, "OEWS May 2025 software developers / Census PEP V2025 July 1 2025 MSA population "
        "(data/processed/census_msa_population.csv)")

# ---------------------------------------------------------------- IRS SOI county inflows
IRS_URL = "https://www.irs.gov/pub/irs-soi/countyinflow{}.csv"
cty = {"113": "dallas", "439": "tarrant", "085": "collin", "121": "denton", "453": "travis",
       "491": "williamson", "201": "harris", "157": "fortbend", "339": "montgomery"}
groups = {"dfw4": ["dallas", "tarrant", "collin", "denton"], "austin2": ["travis", "williamson"],
          "houston3": ["harris", "fortbend", "montgomery"]}
irs = {}
for y in ("2122", "2223", "2324"):
    with open(os.path.join(RAW, f"irs_countyinflow{y}.csv"), encoding="utf-8-sig", errors="replace") as fh:
        for r in csv.DictReader(fh):
            if int(r["y2_statefips"]) != 48:
                continue
            c = r["y2_countyfips"].zfill(3)
            if c not in cty:
                continue
            s, cc = int(r["y1_statefips"]), int(r["y1_countyfips"])
            n1, n2, agi = int(r["n1"]), int(r["n2"]), int(r["agi"])
            key = None
            if s == 6 and cc != 0:
                key = "CA"
            elif s == 36 and cc != 0:
                key = "NY"
            elif s == 97 and cc == 3:
                key = "interstate"
            if key and n2 >= 0:
                a = irs.setdefault((y, cty[c], key), [0, 0, 0])
                a[0] += n1; a[1] += n2; a[2] += agi
yrlab = {"2122": "2021-2022", "2223": "2022-2023", "2324": "2023-2024"}
for y in ("2122", "2324"):
    for g, members in groups.items():
        for k in ("CA", "NY"):
            n2 = sum(irs.get((y, m, k), [0, 0, 0])[1] for m in members)
            add(f"irs_inmigrants_{k.lower()}_to_{g}_{y}", n2, "individuals (n2)", yrlab[y], "derived",
                IRS_URL.format(y),
                f"IRS SOI county-to-county inflows {yrlab[y]}: sum of n2 over origin counties in "
                f"{'California' if k == 'CA' else 'New York'} into {', '.join(members)} counties. "
                "County pairs under 20 returns are folded into 'Other flows', so this is a lower bound.")
for m in cty.values():
    for k in ("CA", "NY"):
        n1, n2, agi = irs.get(("2324", m, k), [0, 0, 0])
        add(f"irs_inmigrants_{k.lower()}_to_{m}_2324", n2, "individuals (n2)", "2023-2024", "derived",
            IRS_URL.format("2324"), f"Sum of n2 for {k} origin counties into {m} county; returns n1={n1}; "
            f"AGI per return USD thousands={round(agi / n1, 1) if n1 else ''}")
    inter = irs.get(("2324", m, "interstate"), [0, 0, 0])[1]
    ca = irs.get(("2324", m, "CA"), [0, 0, 0])[1]
    add(f"irs_ca_share_of_interstate_inmigrants_{m}_2324", round(ca / inter, 3), "share", "2023-2024",
        "derived", IRS_URL.format("2324"), "CA-origin n2 / 'Total Migration-Different State' n2")

# ---------------------------------------------------------------- LODES 2023 OD
LODES_URL = "https://lehd.ces.census.gov/data/lodes/LODES8/tx/od/tx_od_main_JT00_2023.csv.gz"
DFW = set("48085 48113 48121 48139 48231 48251 48257 48367 48397 48439 48497".split())
HOU = set("48015 48039 48071 48157 48167 48201 48291 48339 48407 48473".split())
AUS = set("48021 48055 48209 48453 48491".split())


def reg(c):
    return "DFW" if c in DFW else "HOU" if c in HOU else "AUS" if c in AUS else "other"


tot, se3 = {}, {}
with gzip.open(os.path.join(RAW, "tx_od_main_JT00_2023.csv.gz"), "rt") as fh:
    rd = csv.reader(fh)
    next(rd)
    for r in rd:
        k = (reg(r[1][:5]), reg(r[0][:5]))  # (home, work)
        tot[k] = tot.get(k, 0) + int(r[2])
        se3[k] = se3.get(k, 0) + int(r[8])
        if r[0][:5] == "48201":
            k2 = (reg(r[1][:5]), "HARRIS")
            tot[k2] = tot.get(k2, 0) + int(r[2])
for (h, w), lab in [(("DFW", "HOU"), "dfw_home_houston_work"), (("HOU", "DFW"), "houston_home_dfw_work"),
                    (("AUS", "HOU"), "austin_home_houston_work"), (("DFW", "HARRIS"), "dfw_home_harris_work")]:
    add(f"lodes_jobs_{lab}", tot[(h, w)], "primary+secondary jobs (JT00)", 2023, "derived", LODES_URL,
        "Census LEHD LODES8 Texas OD main file 2023, all jobs; home/work aggregated to 2023 MSA county sets "
        "(DFW 11 counties, Houston 10 incl. San Jacinto, Austin 5). Workplace of multi-establishment employers is imputed, so "
        "these are recorded home-work pairs, not observed commutes.")
    if w != "HARRIS":
        add(f"lodes_jobs_{lab}_earn_over_3333_month", se3[(h, w)], "jobs (SE03)", 2023, "derived", LODES_URL,
            "Same, restricted to SE03 (earnings over $3,333 per month)")
hou_jobs = sum(v for (h, w), v in tot.items() if w == "HOU")
add("lodes_share_houston_jobs_held_by_dfw_residents", round(tot[("DFW", "HOU")] / hou_jobs, 4), "share", 2023,
    "derived", LODES_URL, "DFW-resident jobs located in Houston MSA / jobs located in Houston MSA held by Texas residents (the OD main file covers in-state residents only)")

# ---------------------------------------------------------------- literature and other sources
L = [
    # HQ geography
    ("fortune500_hq_texas_2025", 54, "companies", 2025, "observed",
     "https://comptroller.texas.gov/economy/economic-data/hq/2025/statewide.php",
     "Texas Comptroller: 'In 2025, Texas was home to 54 Fortune 500 companies'; 'Of the 54 headquarters in Texas, 23 were in the energy sector'; Houston MSA 26, DFW 21"),
    ("fortune500_hq_texas_energy_2025", 23, "companies", 2025, "observed",
     "https://comptroller.texas.gov/economy/economic-data/hq/2025/statewide.php", "Same page; energy sector count"),
    ("fortune500_hq_houston_msa_2025", 26, "companies", 2025, "observed",
     "https://comptroller.texas.gov/economy/economic-data/hq/2025/statewide.php", "Houston-Pasadena-The Woodlands MSA"),
    ("fortune500_hq_dfw_msa_2025", 21, "companies", 2025, "observed",
     "https://comptroller.texas.gov/economy/economic-data/hq/2025/statewide.php", "Dallas-Fort Worth-Arlington MSA"),
    ("fortune500_hq_harris_county_2025", 25, "companies", 2025, "observed",
     "https://hcoed.harriscountytx.gov/docs/businessclimate/Fortune_500_Report_2025.pdf",
     "Harris County EDO, 7/2025. Energy names on the list: ExxonMobil #8, Phillips 66 #28, ConocoPhillips #75, Enterprise Products #78, Plains GP #92, NRG #153, Baker Hughes #155, Occidental #159, EOG #183, Quanta #184, Halliburton #194, Targa #256, Cheniere #275, Kinder Morgan #289, APA #422, NOV #443, CenterPoint #450, Par Pacific #474, KBR #480 (19 of 25 energy or energy services by my classification). Chevron not listed."),
    ("fortune500_hq_houston_msa_2026", 27, "companies", 2026, "observed",
     "https://www.dallaschamber.org/wp-content/uploads/2026/06/EDG2026_BE-Fortune1000_2026new.pdf",
     "Dallas Regional Chamber EDG 2026 chart 'U.S. Metropolitan Areas With the Most Fortune 500 Headquarters (2026 and change from 2025)': Houston 27 (+1), DFW 24 (+2)"),
    ("fortune500_hq_dfw_msa_2026", 24, "companies", 2026, "observed",
     "https://www.dallaschamber.org/wp-content/uploads/2026/06/EDG2026_BE-Fortune1000_2026new.pdf",
     "DFW Fortune 1000 energy names in the same guide: Energy Transfer #53, Vistra #251, HF Sinclair, Atmos Energy #707, Matador Resources #826, Range Resources (Fort Worth); engineering: Fluor #292, Jacobs, Primoris"),
    ("chevron_houston_area_employees_2024", 7000, "employees", 2024, "secondary",
     "https://houston.org/news/chevron-announces-headquarters-relocation-houston",
     "GHP 2024-08-02: 'roughly 7,000 employees in the Houston area'; 'approximately 2,000 employees in San Ramon'; 'all corporate functions to migrate to Houston over the next five years'"),
    ("exxon_hq_move_announced", "2022-01-31", "date", 2022, "secondary",
     "https://communityimpact.com/houston/spring-klein/business/2022/01/31/exxonmobil-announces-relocation-of-corporate-headquarters-to-city-place-in-spring",
     "Irving to 385-acre Spring campus; 'expected to be completed by mid-2023'; campus 'can accommodate up to 10,000 employees and visitors'"),
    ("exxon_pioneer_acquisition_close", "2024-05-03", "date", 2024, "unverified",
     "https://corporate.exxonmobil.com/news/news-releases/2024/0503_ExxonMobil-completes-acquisition-of-Pioneer-Natural-Resources",
     "Exxon release dated 2024-05-03 per URL; Pioneer HQ was Irving. Not opened; date from URL and search summary"),
    ("exxon_pioneer_warn_layoffs_nov2024", 397, "workers", 2024, "unverified",
     "https://dallasnews.com/business/jobs/2024/11/14/exxon-laying-off-almost-400-workers-at-irvings-pioneer-natural-resources",
     "Search summary of Dallas Morning News 2024-11-14: WARN notice for 397, mostly Las Colinas (Irving); Exxon said >1,900 Pioneer workers offered jobs. Not opened (paywall)"),
    ("expand_energy_hq_to_houston_announced", "2026-02-09", "date", 2026, "secondary",
     "https://houston.org/news/houston-attracts-major-energy-investment-with-hq-moves-and-expansions",
     "GHP 2026-02-17: Expand Energy moving HQ Oklahoma City to Houston; Devon-Coterra $58B merger, combined Devon HQ in Houston after expected Q2 2026 close"),
    ("exxon_hq_office_days_per_week", 5, "days", 2023, "secondary",
     "https://fortune.com/2023/05/15/exxon-corporate-headquarters-god-pod-moves-dallas-houston-campus/",
     "Fortune 2023-05-15: 'Employees at Exxon's headquarters have been expected to be in office five days a week since 2021'"),
    # finance
    ("encap_capital_commitments", 47e9, "USD", 2026, "observed", "https://www.encapinvestments.com/",
     "EnCap home page: '$47 Billion' capital commitments; offices Houston (9651 Katy Fwy) and San Antonio; no Dallas office listed"),
    ("ngp_capital_commitments", 25e9, "USD", 2026, "observed", "https://www.ngpenergy.com/",
     "NGP home page: '$25B' capital commitments; address 2850 N. Harwood Street, Dallas"),
    ("nyse_texas_hq", "Dallas", "city", 2025, "observed", "https://www.nyse.com/markets/nyse-texas",
     "'based in Dallas'; 'launched in 2025 as a fully electronic equities exchange'"),
    ("energy_transfer_txse_listing_effective", "2026-10-05", "date", 2026, "secondary",
     "https://www.hppr.org/hppr-news/2026-09-14/100-billion-pipeline-company-energy-transfer-will-move-stock-listing-from-new-york-to-dallas",
     "KERA via HPPR 2026-09-14: Energy Transfer and affiliates 'together worth nearly $100 billion' moving primary listings from NYSE to TXSE; shares expected to trade on TXSE Oct. 5; Kelcy Warren reported (WSJ) to own 30% of TXSE Group"),
    ("txse_started_trading", "2026-06/07", "month", 2026, "secondary",
     "https://www.texastribune.org/2026/07/03/texas-stock-exchange-launch-trading/",
     "Texas Tribune 2026-07-03: TXSE, 'a Dallas-based startup', 'commenced trading on Monday' (exact date not given in text)"),
    # migration / talent / hybrid
    ("bloom_share_post2020_hires_50mi_plus", 0.12, "share", 2024, "observed",
     "https://www.nber.org/system/files/working_papers/w33582/w33582.pdf",
     "Akan, Barrero, Bloom et al., NBER w33582 (rev. Nov 2025), Gusto payroll data: 'among employees hired after March 2020, 12% live more than 50 miles from their employer as of 2024'"),
    ("bloom_share_all_50mi_plus_2019", 0.04, "share (upper bound, 'under 4%')", 2019, "observed",
     "https://www.nber.org/system/files/working_papers/w33582/w33582.pdf", "'rose from under 4% in 2019 to nearly 10% in 2024'"),
    ("bloom_share_information_sector_50mi_plus", 0.30, "share", 2024, "observed",
     "https://www.nber.org/system/files/working_papers/w33582/w33582.pdf", "'30% of employees in the Information sector reside more than 50 miles away'"),
    ("bloom_share_earners_200k_50mi_plus", 0.20, "share", 2024, "observed",
     "https://www.nber.org/system/files/working_papers/w33582/w33582.pdf", "Earners over $200,000: about 8% in 2019, 20% in 2024"),
    ("nyu_supercommuters_dfw_to_harris_2009", 51900, "workers (potential)", 2009, "observed",
     "https://wagner.nyu.edu/files/rudincenter/supercommuter_report.pdf",
     "Moss & Qing, NYU Rudin Center, Feb 2012, from LEHD OnTheMap: 'Dallas-Fort Worth to Houston, TX 2.7% (51,900 total)'; +218% 2002-09. Authors: figures 'should be interpreted as potential or likely super-commuters, since the data only reflects residential location'"),
    ("nyu_supercommuters_houston_to_dallas_county_2009", 44300, "workers (potential)", 2009, "observed",
     "https://wagner.nyu.edu/files/rudincenter/supercommuter_report.pdf", "'Houston to Dallas, TX 3.3% (44,300 total)'"),
    ("exxon_bengaluru_geologists_data_scientists", 900, "employees (more than)", 2023, "observed",
     "https://corporate.exxonmobil.com/locations/india/newsroom/12172023_technology-and-talent-driving-the-future-of-energy",
     "ExxonMobil India news 2023-12-17: 'Today it has more than 900 geologists and data scientists'"),
    ("chevron_engine_bengaluru_investment", 1e9, "USD", 2024, "secondary",
     "https://jpt.spe.org/twa/chevron-invests-1-billion-to-establish-engineering-center-in-india",
     "JPT 2025-02-26: '$1 billion to establish the Engineering and Innovation Excellence Center (ENGINE)'; 'aims to recruit 600 employees by the end of 2025'; digital twins, ML predictive maintenance, AI subsurface"),
    ("brightline_commuter_passholders_historic", 1700, "passholders", 2025, "observed",
     "https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/2025/brightline-florida-december-2025-revenue-and-ridership-report.pdf",
     "Dec 2025 report: 'Historically, the commuter pass product generated ~30,000 - 40,000 rides a month from ~1,700 passholders'; ~660 passholders and 18,000 rides in Dec 2025; 'Brightline for Business ... 135 companies under contract'"),
    ("brightline_longhaul_business_share_oct2024", 0.25, "share of long-haul survey responders", 2024, "observed",
     "https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/brightline-florida-october-2024-revenue-ridership-report.pdf",
     "'Approximately 25% stated their primary reason for travel is business, up from 20% in September 2024'"),
    # business travel market
    ("lek_business_share_total_market_2017", 0.23, "share of all North Texas-Houston trips", 2017, "observed",
     "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf",
     "FEIS App J (AECOM 2019, summarizing L.E.K. 2018 survey): 'the split of the total travel market that is anticipated to be business travel grows from 23% in 2017 to 26% in 2050'. Local copy data/raw/g9_fares/feis_appendix_j_aecom_2019.pdf"),
    ("lek_total_market_trips_2017", 16.0e6, "trips per year", 2017, "observed",
     "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf",
     "'16.0 million trips (15.0 million auto, 0.9 million air, and 0.1 million bus)'; 'average number of business trips per year per resident traveler is 1.4' (denominator is all resident travelers, business and personal). The 16.0M is a model estimate, not a count"),
    ("lek_business_trips_2017_derived", round(0.23 * 16.0e6), "trips per year", 2017, "derived",
     "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf",
     "23% x 16.0M; cross-check 1.4 business trips x 2.7M resident travelers = 3.78M"),
    ("lek_2029_air_share_business", 0.05, "mode share with HSR", 2029, "observed",
     "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf",
     "Table 9: business TCHST 39%, auto 56%, air 5%; personal TCHST 25%, auto 73%, air 1%"),
    ("nhts_od_dfw_hou_work_purpose_trips_2022", 4604095, "person trips per year (imputed purpose)", 2022, "derived",
     "https://nhts.ornl.gov/od/assets/data/", "data/processed/nhts_od_citypair_annual.csv DFW-HOU 2022: purpose_work 4,604,095 of 12,063,638 (38.2%); purpose is an imputed variable per the OD dictionary"),
    ("dot_od_dfw_hou_avg_fare_2025", 212.48, "USD each way, nominal", 2025, "derived",
     "https://data.transportation.gov/resource/yj5y-b2ir.json",
     "data/processed/air_car_citypair_annual.csv DFW-HOU 2025 passenger-weighted average fare; all passengers, not business only"),
    ("dot_od_dfw_hou_passengers_2025", 657033, "one-way O&D passengers per year, both directions", 2025, "derived",
     "https://data.transportation.gov/resource/yj5y-b2ir.json", "data/processed/air_car_citypair_annual.csv DFW-HOU 2025"),
    ("dal_garage_a_daily_rate", 24, "USD per day", 2024, "observed",
     "https://content.govdelivery.com/accounts/TXDALLAS/bulletins/3bacf07",
     "City of Dallas bulletin 2024-10-09, effective 2024-10-18: Garage A 'from $16 to $24 (all levels)'; valet $35"),
    ("hou_garage_daily_max", 25, "USD per day incl. tax", 2026, "observed",
     "https://www.fly2houston.com/parking/hou-parking-rates/", "Houston Airports: garage 'Daily Max Rate' $25.00 with tax ($23.09 before tax); ecopark $10.00/24 h; no effective date"),
    ("sponsor_fare_assumption_low", 130, "USD each way", 2019, "observed",
     "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf",
     "App J: L.E.K. forecast assumed average fare $130-180 (price year not stated); see notes/g7_review.md"),
    ("sponsor_fare_assumption_high", 180, "USD each way", 2019, "observed",
     "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf", "Same"),
    # transmission / power
    ("ercot_eastern_backbone_cost", 9.384e9, "USD", 2025, "observed",
     "https://www.ercot.com/files/docs/2025/12/01/14.1-25RPG025-AEP-Texas-CPS-Energy-Oncor-and-CNP-Texas-765-kV-STEP-Eastern-Backbone-Project.pdf",
     "ERCOT independent review, board item 14.1, 2025-12-01: 'estimated cost of approximately $9.384 billion'; 'approximately 1,108.8 miles of new right of way'; ISD 2030-2032"),
    ("ercot_eastern_backbone_new_row_miles", 1108.8, "miles", 2025, "observed",
     "https://www.ercot.com/files/docs/2025/12/01/14.1-25RPG025-AEP-Texas-CPS-Energy-Oncor-and-CNP-Texas-765-kV-STEP-Eastern-Backbone-Project.pdf", "Same"),
    ("ercot_eastern_backbone_dallas_to_houston_area_path_miles", round(152.4 + 292.8, 1), "miles", 2025, "derived",
     "https://www.ercot.com/files/docs/2025/12/01/14.1-25RPG025-AEP-Texas-CPS-Energy-Oncor-and-CNP-Texas-765-kV-STEP-Eastern-Backbone-Project.pdf",
     "Watermill (Dallas Co.) to Martin Lake (Rusk Co.) 152.4 mi + Martin Lake to Hillje (Wharton Co.) 292.8 mi; route runs through East Texas, not the I-45 / Texas Central alignment"),
    ("ercot_eastern_backbone_cost_per_new_row_mile", round(9.384e9 / 1108.8 / 1e6, 2), "USD million per mile (all-in incl. substations)", 2025, "derived",
     "https://www.ercot.com/files/docs/2025/12/01/14.1-25RPG025-AEP-Texas-CPS-Energy-Oncor-and-CNP-Texas-765-kV-STEP-Eastern-Backbone-Project.pdf", "9.384e9 / 1108.8"),
    ("ercot_765kv_core_plan_cost", 32.99e9, "USD", 2024, "observed",
     "https://www.ercot.com/files/docs/2025/12/01/14.1-25RPG025-AEP-Texas-CPS-Energy-Oncor-and-CNP-Texas-765-kV-STEP-Eastern-Backbone-Project.pdf",
     "'The total construction cost estimate for 765-kV STEP Core Plan is approximately $32.99 billion'"),
    ("ercot_energy_consumed_2025", 488e6, "MWh", 2025, "observed",
     "https://www.ercot.com/files/docs/2026/03/19/2025-ERCOT-Annual-Report-Final-Single-Pages-March-19-2026.pdf",
     "'customers consumed more than 488 million megawatt-hours (MWh) of electricity in 2025'"),
    ("ercot_gas_share_generation_2021_2025_avg", 0.44, "share", "2021-2025", "secondary",
     "https://www.eia.gov/todayinenergy/detail.php?id=67685",
     "EIA Today in Energy 2026-05-13: gas 'accounting for an average 44% of electricity generation from 2021 to 2025'"),
    ("ercot_gas_share_generation_2025", 0.41, "share", 2025, "unverified",
     "https://www.bakerinstitute.org/electricity-in-texas/", "Search summary of Baker Institute page; not opened"),
    ("soo_green_precedent", "underground HVDC in railroad ROW", "text", 2018, "unverified",
     "https://www.wri.org/snapshots/community-benefits-snapshots-soo-green-transmission-line-community-engagement-and-benefits",
     "Search summary of WRI snapshot: ~350-mile underground HVDC mostly along Canadian Pacific corridor; railroads objected to overhead lines; landowners challenged railroad authority to grant transmission rights. Not opened"),
    # eminent domain
    ("tpa_amicus_miles_date", "2022-02-17", "date", 2022, "observed",
     "https://search.txcourts.gov/Case.aspx?cn=20-0393&coa=cossup",
     "Texas Pipeline Association amicus letter (Thomas A. Zabel) 'in support of and concurring with certain of the arguments made by Texas Central'; local copy miles_amicus_texas_pipeline_association_2022-02-17.pdf"),
    ("tpa_members", 48, "member companies", 2022, "observed",
     "https://search.txcourts.gov/Case.aspx?cn=20-0393&coa=cossup", "TPA letter: 'The TPA consists of 48 members'; 'Texas holds one-sixth of America's pipeline infrastructure'"),
    ("miles_vote", "5-3", "vote", 2022, "observed", "https://www.txcourts.gov/media/1454463/200393.pdf",
     "Majority Lehrmann; Hecht concurrence: 'Miles' argument would not only shut down new railways, but new pipelines as well.'"),
    ("tcr_parcels_acquired_share_2025", 0.25, "share of parcels", 2025, "secondary",
     "https://www.texastribune.org/2025/04/14/texas-high-speed-rail-planning-grant-cut/",
     "From notes/g0_literature.md: 'Texas Central has acquired about 25% of the parcels needed to build the route'"),
    # contracts
    ("webuild_lane_civil_contract", 16e9, "USD", 2021, "observed",
     "https://www.webuildgroup.com/en/media/press-releases/webuild-and-lane-construction-mega-high-speed-rail-contract-with-texas-central",
     "Webuild 2021-06-15: 'final agreement worth $16 billion'; '17,000 direct jobs'; '$7.3 billion worth of materials from U.S. suppliers across 37 states'; no Texas-specific procurement stated. Current status of contract after 2025 ownership change not verified"),
    ("kiewit_systems_contract", 1.6e9, "USD", 2021, "secondary",
     "https://progressiverailroading.com/high_speed_rail/news/Texas-Central-signs-16B-pact-with-Kiewit-for-bullet-train-electric-system-installation--63387",
     "Progressive Railroading 2021-05-04: '$1.6 billion contract with Kiewit' for traction power, signaling, communications"),
    # gasoline
    ("texas_motor_gasoline_2024_kbbl", 351166, "thousand barrels", 2024, "observed",
     "https://www.eia.gov/state/seds/sep_fuel/html/pdf/fuel_use_mg.pdf", "EIA SEDS Table F15, Texas total"),
    ("texas_motor_gasoline_2024_gal", 351166 * 1000 * 42, "gallons", 2024, "derived",
     "https://www.eia.gov/state/seds/sep_fuel/html/pdf/fuel_use_mg.pdf", "351,166 thousand bbl x 42"),
    ("amtrak_claimed_fuel_saving", 65e6, "gallons per year (all fuels, sponsor claim)", 2023, "secondary",
     "https://media.amtrak.com/2023/08/texas-central-and-amtrak-seek-to-explore-high-speed-rail-service-opportunities-between-dallas-and-houston/",
     "From notes/g0_literature.md: 'saving 65 million gallons of fuel while removing 12,500 cars per day from I-45'"),
]
for row in L:
    add(*row)


for o in ("software_developers", "data_scientists"):
    add(f"oews_ratio_dfw_only_to_houston_{o}", round(oe[("dfw", o, "emp")] / oe[("houston", o, "emp")], 2), "ratio", 2025,
        "derived", OE_URL, "DFW / Houston, May 2025 OEWS employment (Austin has no station on the proposed line)")
add("ercot_all_in_wholesale_cost_2024", 34, "USD per MWh", 2024, "secondary",
    "https://potomaceconomics.com/wp-content/uploads/2025/06/2024-State-of-the-Market-Report.pdf",
    "From data/processed/cost_benchmarks.csv: 'The all-in cost of electricity fell ... to $34 per MWh in 2024' (IMM)")
add("usdot_vtts_business_hsr_competitive_with_air", 86.00, "USD (2024) per person-hour", 2025, "secondary",
    "https://www.transportation.gov/sites/dot.gov/files/2025-12/Benefit%20Cost%20Analysis%20Guidance%202026%20Update%20%28Final%29.pdf",
    "From notes/g0_literature.md: 'Travel on high-speed rail service that would be competitive with air travel should be valued at ... $86.00 for business travel' (Table A-2, 2024 $)")
add("texas_regular_gasoline_price_2025", 2.66, "USD per gallon", 2025, "secondary",
    "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_STX_DPG&f=A", "From data/processed/cost_benchmarks.csv")
add("illustrative_two_city_workers", 2000, "workers (assumption, not an estimate)", 2029, "assumed", "",
    "Illustration only: 2,000 workers x 2 round trips/week x 2 one-way trips x 46 weeks = 368,000 one-way trips = 5.7% of 6.5M")
add("illustrative_two_city_trips", 2000 * 2 * 2 * 46, "one-way trips per year", 2029, "derived", "", "From the illustrative row above")

# gasoline diversion estimate (derived)
gal_tx = 351166 * 1000 * 42
hsr_trips, from_auto = 6.5e6, 0.73
for occ_, lab in ((2.01, "occ2.01"), (1.61, "occ1.61")):
    veh = hsr_trips * from_auto / occ_
    gal = veh * 240 / 23.4
    add(f"gasoline_diverted_gal_{lab}", round(gal), "gallons per year", 2029, "derived",
        "https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf",
        f"6.5M sponsor HSR trips (2029) x 73% from auto / {occ_} persons per vehicle x 240 mi / 23.4 mpg (FHWA VM-1 2024). "
        f"Occupancy {occ_}: {'NHTS 2017 trips >50 mi, derived in notes/g0_literature.md' if occ_ > 2 else '1995 ATS, notes/g0_literature.md'}")
    add(f"gasoline_diverted_share_texas_{lab}", round(gal / gal_tx, 5), "share of Texas 2024 gasoline", 2029,
        "derived", "https://www.eia.gov/state/seds/sep_fuel/html/pdf/fuel_use_mg.pdf", "Previous row / 14.75B gal")
add("amtrak_claim_share_texas_gasoline", round(65e6 / gal_tx, 5), "share", 2023, "derived",
    "https://www.eia.gov/state/seds/sep_fuel/html/pdf/fuel_use_mg.pdf", "65M gal / Texas 2024 gasoline; upper bound since the claim covers all fuels")

# traction electricity (derived, assumptions stated)
pkm = 6.5e6 * 386.2
for wh_seat_km, lf, lab in ((0.050, 0.6, "high"), (0.0358, 0.8, "low")):
    gwh = pkm * wh_seat_km / lf / 1e6
    add(f"traction_energy_gwh_{lab}", round(gwh), "GWh per year", 2029, "derived",
        "https://www.ercot.com/files/docs/2026/03/19/2025-ERCOT-Annual-Report-Final-Single-Pages-March-19-2026.pdf",
        f"6.5M trips x 386.2 km x {wh_seat_km} kWh/seat-km / load factor {lf} (assumed). kWh/seat-km from notes/g1_costs.md "
        f"(Shinkansen ~0.05; KTH 0.0358). Share of ERCOT 2025 consumption = {gwh / 488e3:.5f}")

# fixed column order and write
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=["key", "value", "unit", "year", "status", "source_url", "source_detail", "accessed"])
    w.writeheader()
    for r in rows:
        w.writerow(r)
print(f"wrote {len(rows)} rows to {OUT}")
keys = [r["key"] for r in rows]
assert len(keys) == len(set(keys)), "duplicate keys"
for r in rows:
    if r["key"].startswith(("gasoline", "traction", "lodes", "irs_inmigrants_ca_to_", "oews_ratio", "qcew_ratio", "qcew_emp_dfw3", "amtrak_claim_share")):
        print(r["key"], r["value"], "|", r["source_detail"][-90:])
