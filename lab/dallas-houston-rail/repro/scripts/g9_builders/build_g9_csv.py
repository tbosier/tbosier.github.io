"""Build data/processed/g9_funding_inputs.csv from the raw files in data/raw/g9_funding.

Run with: .venv/bin/python -I build_g9_csv.py
Values read from structured files (EIA weekly series, Census, ACS, BEA, Comptroller
allocation JSON, fueleconomy.gov XML) are parsed here. Values from PDFs, statutes and
web pages are typed in with the table/page they came from; each was checked against the
extracted text of the archived raw file (see notes/g9_funding.md for the exceptions).
"""
import csv
import json
import pathlib
import re
import statistics as st
import zipfile

ROOT = pathlib.Path("/home/taylo/projects/testRandomShiz/hsr_texas")
RAW = ROOT / "data" / "raw" / "g9_funding"
OUT = ROOT / "data" / "processed" / "g9_funding_inputs.csv"
ACC = "2026-12-03"

rows = []
vals = {}


def add(key, value, unit, year, status, url, detail, accessed=ACC):
    assert key not in vals, key
    assert status in ("OBSERVED", "DERIVED", "ASSUMPTION")
    vals[key] = value
    if isinstance(value, float):
        value = round(value, 6)
    rows.append(dict(key=key, value=value, unit=unit, year=year, status=status,
                     source_url=url, source_detail=detail, accessed=accessed))


# ---------------------------------------------------------------- sources
U_TC151 = "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.151.htm"
U_TC162 = "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.162.htm"
U_TC321 = "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.321.htm"
U_TC171 = "https://statutes.capitol.texas.gov/Docs/TX/htm/TX.171.htm"
U_TN451 = "https://statutes.capitol.texas.gov/Docs/TN/htm/TN.451.htm"
U_CN8 = "https://statutes.capitol.texas.gov/Docs/CN/htm/CN.8.htm"
U_CPA_SALES = "https://comptroller.texas.gov/taxes/sales/"
U_INCID = "https://comptroller.texas.gov/transparency/reports/tax-exemptions-and-incidence/2025/96-463.pdf"
U_GUIDE = "https://content.govdelivery.com/attachments/TXCOMPT/2025/12/18/file_attachments/3499192/96-1774.pdf"
U_MF21 = "https://www.fhwa.dot.gov/policyinformation/statistics/2024/mf21.cfm"
U_MF33 = "https://www.fhwa.dot.gov/policyinformation/statistics/2024/mf33ga.cfm"
U_SEDS = "https://www.eia.gov/state/seds/data.php?incfile=/state/seds/sep_fuel/html/fuel_mg.html&sid=TX"
U_PRIME = "https://www.eia.gov/dnav/pet/pet_cons_prim_dcu_STX_a.htm"
U_EIA_GC = "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_R30_DPG&f=W"
U_EIA_TX = "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_STX_DPG&f=W"
U_EIA_HOU = "https://www.eia.gov/dnav/pet/hist/LeafHandler.ashx?n=PET&s=EMM_EPMR_PTE_Y44HO_DPG&f=W"
U_EIA_TXA = "https://www.eia.gov/dnav/pet/pet_pri_gnd_dcus_stx_a.htm"
U_AAA_TX = "https://gasprices.aaa.com/?state=TX"
U_BEA = "https://apps.bea.gov/regional/zip/SAPCE.zip"
U_BLS = "https://www.bls.gov/cex/tables/geographic/mean/cu-msa-south-2-year-average-2023-2024.xlsx"
U_PEP_CBSA = "https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/metro/totals/cbsa-est2025-alldata.csv"
U_PEP_ST = "https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/state/totals/NST-EST2025-ALLDATA.csv"
U_ACS = "https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b11001.dat"
U_ITEP = "https://itep.org/whopays/texas-who-pays-7th-edition/"
U_A94 = "https://www.whitehouse.gov/wp-content/uploads/2025/12/a094.pdf"
U_A94_2023 = "https://bidenwhitehouse.archives.gov/wp-content/uploads/2023/11/CircularA-94.pdf"
U_M2523 = "https://www.whitehouse.gov/wp-content/uploads/2025/02/M-25-23-Rescission-and-Reinstatement-of-Circular-No.-A-94.pdf"
U_EO13771 = "https://www.reginfo.gov/public/pdf/eo13771/EO13771_marginal_excess_tax_burden.pdf"
U_NBER1043 = "https://www.nber.org/papers/w1043"
U_GLA = "https://www.london.gov.uk/md3465-crossrail-business-rates-supplement-approval-policies-2026-27"
U_IDFM26 = "https://echanges.dila.gouv.fr/OPENDATA/AMF/523/2026/01/FC523610843_20260119.pdf"
U_IDFM25 = "https://echanges.dila.gouv.fr/OPENDATA/AMF/523/2024/12/FC523564339_20241216.pdf"
U_SP = "https://entreprendre.service-public.gouv.fr/vosdroits/F31031?lang=fr"
U_TRIMET_TAX = "https://trimet.org/taxinfo/"
U_TRIMET_BUD = "https://trimet.org/budget/pdf/2027-adopted-budget.pdf"
U_FHWA_DULLES = "https://www.fhwa.dot.gov/ipd/value_capture/case_studies/silver_line_dulles_metrorail_special_assessment_district.aspx"
U_FAIRFAX = "https://www.fairfaxcounty.gov/taxes/real-estate/tax-rates"
U_TXMTA = "https://data.texas.gov/resource/qsh8-tby8.json?$where=type='MTA'"
U_FE_VEH = "https://www.fueleconomy.gov/ws/rest/vehicle/47090"
U_FE_2025 = "https://www.fueleconomy.gov/ws/rest/vehicle/menu/model?year=2025&make=Toyota"
U_TOYOTA = "https://pressroom.toyota.com/toyota-unveils-the-powerful-and-purely-hybrid-next-generation-camry/"
U_FE_SPEED = "https://www.fueleconomy.gov/feg/driveHabits.jsp"
U_OSRM = "https://router.project-osrm.org/route/v1/driving/"
U_IRS = "https://www.irs.gov/tax-professionals/standard-mileage-rates"
U_AAA_YDC = "https://newsroom.aaa.com/wp-content/uploads/2025/09/AAA-Brochure-Your-Driving-Cost-9.2025.pdf"
U_AAA_FS = "https://newsroom.aaa.com/wp-content/uploads/2025/09/UPDATE-AAA-Fact-Sheet-Your-Driving-Cost-9.2025-1.pdf"

# ================================================================ 1. law
add("tx_state_sales_tax_rate", 6.25, "percent", 2026, "OBSERVED", U_TC151,
    "Tax Code Sec. 151.051(b): 'The sales tax rate is 6-1/4 percent of the sales price'")
add("tx_local_sales_tax_cap", 2.0, "percent", 2026, "OBSERVED", U_TC321,
    "Tax Code Sec. 321.101(f): combined rate of all local sales and use taxes may not exceed two percent at any location; same cap for transit authorities in Transp. Code Sec. 451.405(a)")
add("tx_max_combined_sales_tax_rate", 8.25, "percent", 2026, "OBSERVED", U_CPA_SALES,
    "Comptroller sales tax page: 'up to 2 percent ... for a maximum combined rate of 8.25 percent'")
add("tx_food_for_home_consumption_sales_tax_exempt", 1, "boolean (1 = exempt)", 2026, "OBSERVED", U_TC151,
    "Tax Code Sec. 151.314(a): 'Food products for human consumption are exempted'; (c) excludes soft drinks, candy, ice, supplements; (c-2) excludes prepared food")
add("tx_motor_fuel_sales_tax_exempt", 1, "boolean (1 = exempt)", 2026, "OBSERVED", U_TC151,
    "Tax Code Sec. 151.308(a)(2): exempts 'motor fuels and special fuels as defined, taxed, or exempted by Chapter 162'")
add("tx_gasoline_tax_cents_per_gallon", 20, "cents per gallon", 2026, "OBSERVED", U_TC162,
    "Tax Code Sec. 162.102: 'The gasoline tax rate is 20 cents for each net gallon'; unchanged since 1991 per Comptroller Field Guide Dec 2025")
add("tx_gasoline_tax_share_available_school_fund", 0.25, "share of net gasoline tax", 2026, "OBSERVED", U_TC162,
    "Tax Code Sec. 162.503(a)(1) and Tex. Const. Art. 8 Sec. 7-a: one-fourth to the Available School Fund; the rest to the State Highway Fund (and $7.3M/yr to the County and Road District Highway Fund)")
add("tx_franchise_tax_rate", 0.75, "percent of taxable margin", 2026, "OBSERVED", U_TC171,
    "Tax Code Sec. 171.002(a)")
add("tx_franchise_tax_rate_retail_wholesale", 0.375, "percent of taxable margin", 2026, "OBSERVED", U_TC171,
    "Tax Code Sec. 171.002(b)")
add("tx_franchise_tax_rate_ez", 0.331, "percent of apportioned revenue", 2026, "OBSERVED", U_GUIDE,
    "Comptroller 'A Field Guide to the Taxes of Texas' (Dec 2025), franchise tax footnote 6: E-Z filers (<= $20M revenue) pay 0.331 percent")
add("tx_franchise_no_tax_due_threshold_statute", 2.47, "million USD total revenue", 2024, "OBSERVED", U_TC171,
    "Tax Code Sec. 171.002(d)(2): $2.47 million, indexed under Sec. 171.006")
add("tx_franchise_no_tax_due_threshold_2026_27", 2.65, "million USD total revenue", 2026, "OBSERVED", U_GUIDE,
    "Field Guide Dec 2025, franchise tax page: threshold 'is $2.65 million for 2026-27'")

# ================================================================ 1. base: gasoline
add("tx_gasoline_highway_gallons_2024", 14_080_721_000, "gallons", 2024, "OBSERVED", U_MF21,
    "FHWA Highway Statistics 2024 Table MF-21, Texas, total highway use, gasoline column: 14,080,721 thousand gallons (Dec 2025 release)")
add("tx_gasoline_total_gallons_2024", 15_080_376_811, "gallons", 2024, "OBSERVED", U_MF33,
    "FHWA Highway Statistics 2024 Table MF-33GA, Texas, Total: gross gasoline/gasohol reported by distributors, includes non-highway use and losses")
add("tx_gasoline_gallons_per_year", vals["tx_gasoline_highway_gallons_2024"], "gallons", 2024, "OBSERVED", U_MF21,
    "Central value = MF-21 highway gasoline use 2024 (the base on which the 20 cent tax falls). See cross-checks below")
add("tx_gasoline_tax_revenue_fy2025", 2_879_829_784, "USD", 2025, "OBSERVED", U_GUIDE,
    "Comptroller Field Guide Dec 2025, Motor Fuel Taxes, Revenue by Source, Gasoline Tax, fiscal 2025 (Sep 2024-Aug 2025)")
add("tx_motor_fuel_taxes_revenue_fy2025", 3_918_009_302, "USD", 2025, "OBSERVED", U_GUIDE,
    "Field Guide Dec 2025, motor fuel taxes total fiscal 2025 (gasoline + diesel + LNG/CNG)")
add("tx_gasoline_net_gallons_implied_fy2025", vals["tx_gasoline_tax_revenue_fy2025"] / 0.20, "gallons", 2025, "DERIVED", U_GUIDE,
    "tx_gasoline_tax_revenue_fy2025 / $0.20 per gallon; revenue is net of refunds so this is approximate")
seds_kbbl = 347_210
add("tx_motor_gasoline_consumption_seds_2023", seds_kbbl * 1000 * 42, "gallons", 2023, "DERIVED", U_SEDS,
    "EIA SEDS Table F10 2023, Texas total motor gasoline consumption 347,210 thousand barrels x 42 gal/bbl (includes blended ethanol)")
prime_kgpd = 38_545.3
add("tx_gasoline_prime_supplier_2021", prime_kgpd * 1000 * 365, "gallons", 2021, "DERIVED", U_PRIME,
    "EIA prime supplier sales, Texas motor gasoline 2021: 38,545.3 thousand gallons per day x 365; series ends 2021 (release 6/1/2022)")

# ---- EIA weekly retail prices


def eia_weekly(text):
    toks = [x.strip() for x in text.split("\n") if x.strip()]
    out, ym = [], None
    for i, x in enumerate(toks):
        m = re.fullmatch(r"(\d{4})-([A-Z][a-z]{2})", x)
        if m:
            ym = int(m.group(1))
            continue
        m = re.fullmatch(r"(\d\d)/(\d\d)", x)
        if m and ym and i + 1 < len(toks) and re.fullmatch(r"\d\.\d{3}", toks[i + 1]):
            out.append((f"{ym}-{m.group(1)}-{m.group(2)}", float(toks[i + 1])))
    return out


def html_text(p):
    import html as _h
    t = p.read_text(errors="replace")
    t = re.sub(r"(?is)<(script|style).*?</\1>", " ", t)
    t = re.sub(r"(?i)<br\s*/?>|</p>|</div>|</tr>|</td>|</th>|</h\d>", "\n", t)
    t = re.sub(r"<[^>]+>", " ", t)
    return _h.unescape(t).replace("\xa0", " ")


for tag, fname, url, label in [("gulf_coast", "eia_gulf_coast_regular_weekly_history.htm", U_EIA_GC, "Gulf Coast (PADD 3) regular, all formulations"),
                               ("tx", "eia_texas_regular_weekly_history.htm", U_EIA_TX, "Texas regular, all formulations"),
                               ("houston", "eia_houston_regular_weekly_history.htm", U_EIA_HOU, "Houston regular, all formulations")]:
    s = eia_weekly(html_text(RAW / fname))
    last = s[-1]
    l52 = s[-52:]
    k = "gulf_coast_regular_price" if tag == "gulf_coast" else f"{tag}_regular_price"
    add(k, last[1], "USD per gallon", 2026, "OBSERVED", url, f"EIA weekly retail {label}, week of {last[0]} (release 12/1/2026)")
    if tag in ("gulf_coast", "tx"):
        add(f"{k}_52wk_mean", st.mean(v for _, v in l52), "USD per gallon", 2026, "DERIVED", url,
            f"mean of 52 weekly values {l52[0][0]} to {l52[-1][0]}")
        mn = min(l52, key=lambda r: r[1]); mx = max(l52, key=lambda r: r[1])
        add(f"{k}_52wk_min", mn[1], "USD per gallon", 2026, "OBSERVED", url, f"lowest weekly value in the 52 weeks to {l52[-1][0]}: week of {mn[0]}")
        add(f"{k}_52wk_max", mx[1], "USD per gallon", 2026, "OBSERVED", url, f"highest weekly value in the 52 weeks to {l52[-1][0]}: week of {mx[0]}")
        y25 = [v for d, v in s if d.startswith("2025-")]
        add(f"{k}_2025_mean", st.mean(y25), "USD per gallon", 2025, "DERIVED", url, f"mean of {len(y25)} weekly values dated 2025")
add("tx_regular_price_2025_annual_eia", 2.660, "USD per gallon", 2025, "OBSERVED", U_EIA_TXA,
    "EIA Texas Gasoline and Diesel Retail Prices, annual, Regular, 2025 (cross-check of the weekly mean)")
add("aaa_tx_regular_price", 3.0408, "USD per gallon", 2026, "OBSERVED", U_AAA_TX,
    "AAA gas prices page, 'Today's AAA Texas Avg.' regular, price as of 12/3/26")
add("aaa_houston_regular_price", 3.0376, "USD per gallon", 2026, "OBSERVED", U_AAA_TX, "AAA Texas page, Houston metro, Regular current avg, 12/3/26")
add("aaa_dallas_regular_price", 2.9291, "USD per gallon", 2026, "OBSERVED", U_AAA_TX, "AAA Texas page, Dallas metro, Regular current avg, 12/3/26")

# ================================================================ 1. base: food and fuel from the Comptroller
add("tx_food_exemption_value_fy2025", 4301.6, "million USD of state sales tax", 2025, "OBSERVED", U_INCID,
    "Tax Exemptions & Tax Incidence (Jan 2025), Table 2 'Value of Sales Tax Exemptions', 151.314 Food for home consumption, 2025")
add("tx_food_exemption_value_fy2026", 4482.7, "million USD of state sales tax", 2026, "OBSERVED", U_INCID, "same table, 2026 column")
add("tx_food_exemption_value_fy2027", 4647.6, "million USD of state sales tax", 2027, "OBSERVED", U_INCID, "same table, 2027 column")
add("tx_motor_fuels_exemption_value_fy2025", 4538.8, "million USD of state sales tax", 2025, "OBSERVED", U_INCID,
    "Table 2, 151.308 Items taxed by other law, Motor fuels, 2025 (all motor fuels, not only gasoline)")
add("tx_motor_fuels_exemption_value_fy2027", 4764.9, "million USD of state sales tax", 2027, "OBSERVED", U_INCID, "same table, 2027 column")
for fy in (2025, 2027):
    add(f"tx_food_at_home_taxable_base_fy{fy}", vals[f"tx_food_exemption_value_fy{fy}"] / 0.0625, "million USD", fy, "DERIVED", U_INCID,
        f"tx_food_exemption_value_fy{fy} / 0.0625 (state rate); implied spending on exempt food for home consumption")
add("tx_motor_fuels_taxable_base_fy2025", vals["tx_motor_fuels_exemption_value_fy2025"] / 0.0625, "million USD", 2025, "DERIVED", U_INCID,
    "tx_motor_fuels_exemption_value_fy2025 / 0.0625; gasoline + diesel + other motor fuels")

# BEA
import io
zf = zipfile.ZipFile(RAW / "bea_SAPCE.zip")
txt = zf.read("SAPCE1_TX_1997_2025.csv").decode("latin-1")
for r in csv.DictReader(io.StringIO(txt)):
    d = (r.get("Description") or "").strip()
    if (r.get("GeoName") or "").strip() != "Texas":
        continue
    if r["LineCode"] == "9":
        add("bea_tx_food_bev_off_premises_2025", float(r["2025"]), "million USD", 2025, "OBSERVED", U_BEA,
            f"BEA SAPCE1 Texas line 9 '{d}', 2025; includes alcohol, soft drinks and candy, so it overstates the exempt base")
    if r["LineCode"] == "11":
        add("bea_tx_gasoline_energy_goods_2025", float(r["2025"]), "million USD", 2025, "OBSERVED", U_BEA, f"BEA SAPCE1 Texas line 11 '{d}', 2025")

# BLS CE
z = zipfile.ZipFile(RAW / "bls_cex_msa_south_2023-2024.xlsx")
ss = re.findall(r"<si>(.*?)</si>", z.read("xl/sharedStrings.xml").decode(), re.S)
ss = ["".join(re.findall(r"<t[^>]*>([^<]*)</t>", s)) for s in ss]
cells = {}
for attrs, inner in re.findall(r"<c ([^>]*?)(?:/>|>(.*?)</c>)", z.read("xl/worksheets/sheet1.xml").decode(), re.S):
    ref = re.search(r'r="([A-Z]+\d+)"', attrs).group(1)
    v = re.search(r"<v>([^<]*)</v>", inner or "")
    t = re.search(r't="(\w+)"', attrs)
    val = v.group(1) if v else ""
    if t and t.group(1) == "s" and val:
        val = ss[int(val)]
    cells[ref] = val
assert cells["G3"].replace("\n", " ").startswith("Dallas") and cells["H3"] == "Houston"
assert cells["A24"] == "Food at home" and cells["A4"].startswith("Number of consumer units") and cells["A48"] == "Gasoline and other fuels"
for col, tag in (("B", "south"), ("G", "dfw"), ("H", "houston")):
    add(f"bls_ce_consumer_units_{tag}", float(cells[f"{col}4"]) * 1000, "consumer units", "2023-2024", "OBSERVED", U_BLS,
        f"BLS CE Table 3024 (Dec 2025), row 'Number of consumer units (in thousands)', column {col}")
    add(f"bls_ce_food_at_home_per_cu_{tag}", float(cells[f"{col}24"]), "USD per consumer unit per year", "2023-2024", "OBSERVED", U_BLS,
        f"BLS CE Table 3024, row 'Food at home', column {col}")
    add(f"bls_ce_gasoline_per_cu_{tag}", float(cells[f"{col}48"]), "USD per consumer unit per year", "2023-2024", "OBSERVED", U_BLS,
        f"BLS CE Table 3024, row 'Gasoline and other fuels', column {col}")
for tag in ("dfw", "houston"):
    add(f"bls_ce_food_at_home_total_{tag}_msa", vals[f"bls_ce_food_at_home_per_cu_{tag}"] * vals[f"bls_ce_consumer_units_{tag}"] / 1e6,
        "million USD per year", "2023-2024", "DERIVED", U_BLS, f"bls_ce_food_at_home_per_cu_{tag} x bls_ce_consumer_units_{tag}")

# Census
pep = {}
for r in csv.DictReader(open(ROOT / "data" / "raw" / "census_pep" / "cbsa-est2025-alldata.csv", encoding="latin-1")):
    pep[(r["CBSA"], r["STCOU"])] = (r["NAME"], int(r["POPESTIMATE2025"]))
for r in csv.DictReader(open(RAW / "NST-EST2025-ALLDATA.csv", encoding="latin-1")):
    if r["NAME"] == "Texas":
        tx_pop = int(r["POPESTIMATE2025"])
add("tx_population_2025", tx_pop, "persons", 2025, "OBSERVED", U_PEP_ST, "Census PEP Vintage 2025 NST-EST2025-ALLDATA, Texas, POPESTIMATE2025 (July 1)")
hh = {}
for line in open(RAW / "acsdt5y2024-b11001.dat", encoding="latin-1"):
    if line.startswith("0400000US48|") or re.match(r"0500000US48\d{3}\|", line):
        g, e = line.split("|")[:2]
        hh[g[-5:] if g.startswith("05") else "48"] = int(e)
add("tx_households_acs_2020_2024", hh["48"], "households", "2020-2024", "OBSERVED", U_ACS, "ACS 5-year 2020-2024 table B11001_E001, Texas")
add("tx_food_at_home_ce_based", vals["bls_ce_food_at_home_per_cu_south"] * hh["48"] / 1e6, "million USD per year", "2023-2024", "DERIVED", U_BLS,
    "bls_ce_food_at_home_per_cu_south x tx_households_acs_2020_2024; treats a household as a consumer unit and Texas as the South average. CE is known to undercount spending relative to PCE")

named = {"48201": "Harris", "48113": "Dallas", "48439": "Tarrant", "48157": "Fort Bend", "48339": "Montgomery",
         "48085": "Collin", "48121": "Denton", "48041": "Brazos"}
hou = [k[1] for k in pep if k[0] == "26420" and k[1]]
dfw = [k[1] for k in pep if k[0] == "19100" and k[1]]
assert len(hou) == 10 and len(dfw) == 11, (len(hou), len(dfw))
cty_pop = {k[1]: v[1] for k, v in pep.items() if k[1]}
groups = {
    "corridor_named8": list(named),
    "houston_msa": hou,
    "dfw_msa": dfw,
    "corridor_full": sorted(set(hou) | set(dfw) | {"48041"}),
}
for g, fips in groups.items():
    p = sum(cty_pop[f] for f in fips)
    h = sum(hh[f] for f in fips)
    add(f"{g}_population_2025", p, "persons", 2025, "DERIVED", U_PEP_CBSA,
        f"sum of POPESTIMATE2025 over {len(fips)} counties: {', '.join(sorted(fips))} (file fetched 2026-12-02 by the project)", accessed="2026-12-02")
    add(f"{g}_pop_share_of_tx", p / tx_pop, "share", 2025, "DERIVED", U_PEP_CBSA, f"{g}_population_2025 / tx_population_2025")
    add(f"{g}_households", h, "households", "2020-2024", "DERIVED", U_ACS, f"sum of B11001_E001 over the same {len(fips)} counties")
    add(f"{g}_hh_share_of_tx", h / hh["48"], "share", "2020-2024", "DERIVED", U_ACS, f"{g}_households / tx_households_acs_2020_2024")

# ---- static 2 percent yields (no behavioral response)
add("tax_rate_proposed", 2.0, "percent", 2026, "ASSUMPTION", "", "the proposal under study: 2 percent on gasoline and on food for home consumption")
gal = vals["tx_gasoline_gallons_per_year"]; p = vals["tx_regular_price"]
add("rev_2pct_gasoline_tx_retail", 0.02 * gal * p / 1e6, "million USD per year", 2026, "DERIVED", U_MF21,
    "0.02 x tx_gasoline_gallons_per_year x tx_regular_price (tax on full pump price, static, no demand response)")
add("gasoline_excise_federal_plus_state", 0.384, "USD per gallon", 2026, "ASSUMPTION", U_GUIDE,
    "20 cents state (Tax Code 162.102) + 18.4 cents federal. The 18.4 cent federal rate is not in a downloaded source here; it is the long-standing federal rate and should be checked")
add("rev_2pct_gasoline_tx_ex_excise", 0.02 * gal * (p - 0.384) / 1e6, "million USD per year", 2026, "DERIVED", U_MF21,
    "0.02 x gallons x (tx_regular_price - gasoline_excise_federal_plus_state), if the tax applies to the price before excise")
add("rev_2pct_motor_fuels_tx_cpa_base_fy2025", 0.02 * vals["tx_motor_fuels_taxable_base_fy2025"], "million USD per year", 2025, "DERIVED", U_INCID,
    "0.02 x tx_motor_fuels_taxable_base_fy2025 (all motor fuels incl. diesel, Comptroller base)")
for fy in (2025, 2027):
    add(f"rev_2pct_food_tx_fy{fy}", 0.02 * vals[f"tx_food_at_home_taxable_base_fy{fy}"], "million USD per year", fy, "DERIVED", U_INCID,
        f"0.02 x tx_food_at_home_taxable_base_fy{fy}; equals the exemption value x 2/6.25")
add("corridor_spending_per_capita_equal_to_state", 1, "boolean", 2026, "ASSUMPTION", "",
    "corridor revenue = statewide revenue x population share; ignores that metro incomes, prices and fuel use per person differ from the state average")
for g in ("corridor_named8", "corridor_full"):
    s = vals[f"{g}_pop_share_of_tx"]
    add(f"rev_2pct_gasoline_{g}", vals["rev_2pct_gasoline_tx_retail"] * s, "million USD per year", 2026, "DERIVED", "",
        f"rev_2pct_gasoline_tx_retail x {g}_pop_share_of_tx")
    add(f"rev_2pct_food_{g}_fy2025", vals["rev_2pct_food_tx_fy2025"] * s, "million USD per year", 2025, "DERIVED", "",
        f"rev_2pct_food_tx_fy2025 x {g}_pop_share_of_tx")

# ================================================================ 1. incidence
q = ["q1", "q2", "q3", "q4", "q5"]
for qq, v in zip(["q1_upper", "q2_upper", "q3_upper", "q4_upper"], [41105, 72978, 117008, 195292]):
    add(f"txcpa_household_income_{qq}", v, "USD per year", 2027, "OBSERVED", U_INCID, "Texas Tax Incidence section, quintile bounds, fiscal 2027 forecast")
for name, tbl, pct in [
    ("sales_tax", "Table 1 (total limited sales and use tax), 'Tax as Percent of Total Income'", [7.4, 4.5, 3.6, 2.7, 1.8]),
    ("food_exemption", "Table 4 (exemption for food for home consumption, 151.314), 'Exemption as Percent of Total Income'", [1.4, 0.7, 0.4, 0.3, 0.1]),
    ("gasoline_tax", "Table 46 (total gasoline tax), 'Tax as Percent of Total Income'", [0.6, 0.3, 0.3, 0.2, 0.1]),
    ("franchise_tax", "Table 20 (total franchise tax), 'Tax as Percent of Total Income'", [0.6, 0.4, 0.4, 0.3, 0.2]),
]:
    for qq, v in zip(q, pct):
        add(f"txcpa_{name}_{qq}_pct_income", v, "percent of household income", 2027, "OBSERVED", U_INCID, f"Tax Exemptions & Tax Incidence Jan 2025, {tbl}, {qq.upper()}")
for name, s, exp in [("sales_tax", -0.252, 20.2), ("gasoline_tax", -0.231, 14.7), ("franchise_tax", -0.084, 36.9)]:
    add(f"txcpa_{name}_suits_index", s, "index (-1 regressive to +1 progressive)", 2027, "OBSERVED", U_INCID, f"incidence table for {name}, 'Suits Index'")
    add(f"txcpa_{name}_exported_share", exp, "percent", 2027, "OBSERVED", U_INCID, f"incidence table for {name}, 'Exported' percent of total")
add("txcpa_food_exemption_exported_share", 2.7, "percent", 2027, "OBSERVED", U_INCID, "Table 4, Exported")
for qq in q:
    add(f"food_2pct_burden_{qq}_pct_income", vals[f"txcpa_food_exemption_{qq}_pct_income"] * 2 / 6.25, "percent of household income", 2027, "DERIVED", U_INCID,
        f"txcpa_food_exemption_{qq}_pct_income x 2/6.25 (the exemption value is the 6.25% tax forgone); inherits the source's one-decimal rounding")
add("txcpa_gasoline_tax_total_fy2027", 2946.2, "million USD", 2027, "OBSERVED", U_INCID, "Table 46, total gasoline tax revenue, fiscal 2027 forecast")
gratio = vals["rev_2pct_gasoline_tx_retail"] / vals["txcpa_gasoline_tax_total_fy2027"]
add("gasoline_2pct_to_current_tax_ratio", gratio, "ratio", 2026, "DERIVED", U_INCID,
    "rev_2pct_gasoline_tx_retail / txcpa_gasoline_tax_total_fy2027 (mixes a 2026 price with a FY2027 revenue forecast)")
for qq in q:
    add(f"gasoline_2pct_burden_{qq}_pct_income", vals[f"txcpa_gasoline_tax_{qq}_pct_income"] * gratio, "percent of household income", 2027, "DERIVED", U_INCID,
        f"txcpa_gasoline_tax_{qq}_pct_income x gasoline_2pct_to_current_tax_ratio; assumes a 2% price tax is distributed like the 20 cent per-gallon tax; inherits one-decimal rounding")
itep = {"lowest20": (8.1, 3.7), "second20": (7.3, 3.7), "middle20": (6.2, 3.2), "fourth20": (5.1, 2.6),
        "next15": (4.0, 2.0), "next4": (2.6, 1.1), "top1": (1.5, 0.2)}
for g, (se, gs) in itep.items():
    add(f"itep_tx_sales_excise_{g}_pct_income", se, "percent of family income", 2023, "OBSERVED", U_ITEP, f"ITEP Who Pays 7th ed. (Jan 2024), Texas, 'Sales & Excise Taxes', {g}; 2024 law at 2023 incomes")
    add(f"itep_tx_general_sales_individuals_{g}_pct_income", gs, "percent of family income", 2023, "OBSERVED", U_ITEP, f"same table, 'General Sales-Individuals', {g}")

# ================================================================ 1. MCPF
add("mcpf_omb_a94", 1.25, "multiplier on public expenditure", 1992, "OBSERVED", U_A94,
    "OMB Circular A-94 (1992) Sec. 11: 'a reasonable estimate is 25 cents per dollar of revenue'; supplementary analysis multiplies public costs by 1.25. Reinstated by OMB M-25-23 (Apr 8, 2025)")
add("mcpf_omb_a94_2023_rescinded", 1.25, "multiplier on public expenditure", 2023, "OBSERVED", U_A94_2023,
    "Circular A-94 rev. Nov 9 2023 Sec. 11.a: same 25 percent, renamed marginal cost of public funds, 'may include'; revoked by M-25-23")
add("mcpf_bsw1982_low", 1.34, "multiplier", 1982, "DERIVED", U_NBER1043,
    "1 + 0.34; Ballard, Shoven, Whalley NBER WP 1043 abstract: marginal welfare loss 'in the range of 34 cents to 48 cents' per extra dollar")
add("mcpf_bsw1982_high", 1.48, "multiplier", 1982, "DERIVED", U_NBER1043, "1 + 0.48; same abstract")
add("mcpf_omb_eo13771_note_low", 1.40, "multiplier", "not stated", "DERIVED", U_EO13771,
    "1 + 0.40; OMB/OIRA note 'Marginal Excess Tax Burden as a Potential Cost Under E.O. 13771': 'Other empirical research has yielded estimates ... roughly 40 to 50 percent'. Year of note not printed in the file")
add("mcpf_omb_eo13771_note_high", 1.50, "multiplier", "not stated", "DERIVED", U_EO13771, "1 + 0.50; same note")

# ================================================================ 2. business taxes and precedents
add("tx_franchise_tax_revenue_fy2025", 7_080_303_603, "USD", 2025, "OBSERVED", U_GUIDE, "Field Guide Dec 2025, Franchise Tax, Revenue by Source, TOTAL fiscal 2025")
add("tx_sales_tax_revenue_fy2025", 49_058_906_717, "USD", 2025, "OBSERVED", U_GUIDE, "Field Guide Dec 2025, State Tax Revenue by Source fiscal 2025, Sales and Use Taxes")
add("tx_franchise_tax_revenue_fy2027_cpa_incidence", 7671.0, "million USD", 2027, "OBSERVED", U_INCID, "Table 20 total franchise tax revenue, fiscal 2027 forecast")
add("rev_franchise_surcharge_10pct", 0.10 * vals["tx_franchise_tax_revenue_fy2025"] / 1e6, "million USD per year", 2025, "DERIVED", U_GUIDE,
    "illustration only: a surcharge of 10 percent of current franchise liability (0.075 pp on the 0.75% rate) = 0.10 x tx_franchise_tax_revenue_fy2025, static")
# Crossrail BRS
add("crossrail_brs_multiplier", 0.02, "GBP per GBP of rateable value", 2026, "OBSERVED", U_GLA, "GLA MD3465 (signed 13 Jan 2026): BRS multiplier 2p per pound of rateable value")
add("crossrail_brs_threshold_2026_27", 92000, "GBP rateable value", 2026, "OBSERVED", U_GLA, "MD3465: threshold rises from GBP 75,000 to GBP 92,000 for 2026-27 after the 2026 revaluation")
add("crossrail_brs_threshold_2025_26", 75000, "GBP rateable value", 2025, "OBSERVED", U_GLA, "MD3465, prior threshold")
add("crossrail_brs_hereditaments_2026_27", 41820, "properties", 2026, "OBSERVED", U_GLA, "MD3465: 41,820 hereditaments expected to be liable in 2026-27")
add("crossrail_brs_yield_2026_27", 290.1, "million GBP", 2026, "OBSERVED", U_GLA, "MD3465 para 4.24: 2p multiplier would raise approximately GBP 290.1 million in 2026-27")
add("crossrail_brs_cumulative_to_mar2027", 4.0, "billion GBP", 2027, "OBSERVED", U_GLA, "MD3465 para 4.36: around GBP 4.0 billion of BRS revenues collected by 31 March 2027 since 2010-11")
add("crossrail_gla_contribution_to_mar2026", 6.942, "billion GBP", 2026, "OBSERVED", U_GLA,
    "MD3465 para 1.5: GLA contributed GBP 6.942bn to Crossrail by 31 Mar 2026, all but GBP 48.5m financed from BRS and MCIL (developer levy) revenues")
add("crossrail_original_brs_contribution", 4.1, "billion GBP", "not stated", "OBSERVED", U_GLA, "MD3465 para 1.1/4.2: GBP 4.1bn = GBP 3.3bn GLA borrowing + GBP 0.8bn direct contribution from BRS revenues")
add("crossrail_residual_debt_mar2026", 3.6, "billion GBP", 2026, "OBSERVED", U_GLA, "MD3465: residual Crossrail debt forecast GBP 3.6bn at 31 Mar 2026; BRS may run to 31 Mar 2041")
# Versement mobilite
add("idfm_vm_rate_central_zone", 3.20, "percent of payroll", 2025, "OBSERVED", U_IDFM25,
    "IDFM budget report 20241211-218 (BP 2025): central-zone rate raised from 2.95% to 3.20% by the 2024 finance law, first full year 2025. Which departments form the central zone is not stated in this source")
add("idfm_vm_rate_central_zone_before", 2.95, "percent of payroll", 2024, "OBSERVED", U_IDFM25, "same passage")
add("idfm_vm_employer_threshold", 11, "employees", 2026, "OBSERVED", U_IDFM26, "BP 2026 report sec. 1.1: paid by Ile-de-France employers 'de plus de 11 salaries' on payroll; service-public.fr says 'au moins 11 salaries'")
add("idfm_vm_revenue_2024_actual", 6211.10, "million EUR", 2024, "OBSERVED", U_IDFM26, "IDFM BP 2026 report 20251210-314, table 'Recettes de fonctionnement', Execution 2024")
add("idfm_vm_revenue_2025_budget", 6436.76, "million EUR", 2025, "OBSERVED", U_IDFM26, "same table, BP 2025")
add("idfm_vm_revenue_2026_budget", 6636.00, "million EUR", 2026, "OBSERVED", U_IDFM26, "same table, Proposition BP2026")
add("idfm_operating_revenue_2026_budget", 14076.3, "million EUR", 2026, "OBSERVED", U_IDFM26, "BP 2026 report: LES RECETTES DE FONCTIONNEMENT 14 076,3 MEUR")
add("idfm_vm_share_operating_revenue_2026", vals["idfm_vm_revenue_2026_budget"] / vals["idfm_operating_revenue_2026_budget"], "share", 2026, "DERIVED", U_IDFM26,
    "idfm_vm_revenue_2026_budget / idfm_operating_revenue_2026_budget (operating revenue includes accounting entries of 480 MEUR)")
# TriMet
add("trimet_payroll_tax_rate", 0.8237, "percent of wages", 2026, "OBSERVED", U_TRIMET_TAX, "TriMet tax information page (updated Feb 2026): 'The transit tax rate is 0.8237% of the wages paid by an employer'; same rate on self-employment net earnings")
add("trimet_payroll_tax_revenue_fy2025", 522_193_732, "USD", 2025, "OBSERVED", U_TRIMET_BUD, "TriMet FY2027 Adopted Budget, Table 4 Budgetary Trends - Revenues, Payroll Taxes, FY2025 Actual")
add("trimet_payroll_tax_revenue_fy2024", 511_423_193, "USD", 2024, "OBSERVED", U_TRIMET_BUD, "same table, FY2024 Actual")
add("trimet_payroll_tax_revenue_fy2027_adopted", 560_738_300, "USD", 2027, "OBSERVED", U_TRIMET_BUD, "same table, FY2027 Adopted (employer 538.3M + self-employment 17.5M per text, plus other)")
add("trimet_payroll_tax_share_of_revenue_fy2027", 58.8, "percent of budgeted revenues less beginning fund balance", 2027, "OBSERVED", U_TRIMET_BUD, "FY2027 Adopted Budget text: 'making up 58.8% of all budgeted revenues, less beginning fund balance'")
# Dulles
add("dulles_phase1_tid_contribution", 400, "million USD", 2014, "OBSERVED", U_FHWA_DULLES, "FHWA value capture case study: 'For Phase 1: $400 million from the Phase I tax district'")
add("dulles_phase2_tid_contribution", 330, "million USD", "not stated", "OBSERVED", U_FHWA_DULLES, "same page: '$330 million from the Phase II tax district' (plus $185M TIFIA loan)")
add("dulles_phase1_project_cost", 2906, "million USD", 2014, "OBSERVED", U_FHWA_DULLES, "same page, Phase 1 total sources of funds")
add("dulles_phase2_project_cost", 2778, "million USD", "not stated", "OBSERVED", U_FHWA_DULLES, "same page, Phase 2 total sources of funds")
add("dulles_phase1_tid_share_of_cost", 400 / 2906, "share", 2014, "DERIVED", U_FHWA_DULLES, "dulles_phase1_tid_contribution / dulles_phase1_project_cost")
add("dulles_phase1_tid_rate_2026", 0.09, "USD per 100 USD assessed value", 2026, "OBSERVED", U_FAIRFAX, "Fairfax County tax rates page: Phase 1 Dulles Rail TID (commercial property only) $0.090 for 2024, 2025, 2026 (2026 proposed in FY2027 budget)")
add("dulles_phase2_tid_rate_2026", 0.12, "USD per 100 USD assessed value", 2026, "OBSERVED", U_FAIRFAX, "same page: Phase 2 TID $0.120 (2026), $0.140 (2025), $0.160 (2024)")
add("dulles_phase1_tid_rate_cap", 0.40, "USD per 100 USD assessed value", "not stated", "OBSERVED", U_FHWA_DULLES, "FHWA case study: TID allows up to $0.40, but finance plan may not require more than $0.29")
# Texas transit sales taxes
mta = json.loads((RAW / "txcpa_mta_sales_tax_allocations.json").read_text())
for nm, key, rate in [("Dallas MTA", "dart", 1.0), ("Houston MTA", "metro_houston", 1.0), ("Fort Worth MTA", "trinity_metro", 0.5), ("Denton CTA", "dcta", 0.5)]:
    r = [x for x in mta if x["name"] == nm and x["report_year"] == "2025" and x["report_month"] == "12"][0]
    assert float(r["current_rate"]) == rate
    add(f"{key}_sales_tax_rate", rate, "percent", 2025, "OBSERVED", U_TXMTA, f"data.texas.gov qsh8-tby8, {nm}, current_rate")
    add(f"{key}_sales_tax_allocations_cy2025", float(r["payments_to_date"]), "USD", 2025, "OBSERVED", U_TXMTA,
        f"data.texas.gov qsh8-tby8 (Comptroller allocations), {nm}, report Dec 2025 payments_to_date = sum of Jan-Dec 2025 allocations; allocations lag sales by about two months")
add("metro_houston_implied_taxable_sales_cy2025", vals["metro_houston_sales_tax_allocations_cy2025"] / 0.01 / 1e6, "million USD", 2025, "DERIVED", U_TXMTA,
    "metro allocations / 1%; approximate (allocations are net of the Comptroller's service charge and of timing)")
add("dart_implied_taxable_sales_cy2025", vals["dart_sales_tax_allocations_cy2025"] / 0.01 / 1e6, "million USD", 2025, "DERIVED", U_TXMTA, "dart allocations / 1%; same caveats")

# ================================================================ 3. Camry trip
veh = (RAW / "fueleconomy_vehicle_47090.xml").read_text()
g = lambda tag: re.search(fr"<{tag}>([^<]*)</{tag}>", veh).group(1)
assert g("year") == "2024" and g("model") == "Camry LE/SE" and g("displ") == "2.5" and g("drive") == "Front-Wheel Drive"
for k, tag in (("city", "city08"), ("hwy", "highway08"), ("comb", "comb08")):
    add(f"camry_2024_{k}_mpg", int(g(tag)), "mpg", 2024, "OBSERVED", U_FE_VEH, f"fueleconomy.gov vehicle 47090: 2024 Toyota Camry LE/SE, 2.5 L 4 cyl, Automatic (S8), FWD, regular gasoline; field {tag}")
fe25 = (RAW / "fueleconomy_2025_toyota_models.xml").read_text()
camry25 = re.findall(r"<text>(Camry[^<]*)</text>", fe25)
assert camry25 and all("HEV" in m for m in camry25)
add("camry_2025_hybrid_only", 1, "boolean", 2025, "OBSERVED", U_TOYOTA,
    "Toyota pressroom: 'The 2025 Toyota Camry will be an exclusively Hybrid Electric Vehicle (HEV)'; fueleconomy.gov 2025 Toyota model list shows only: " + "; ".join(camry25))
# distance
for a, b, k in [("houston_city_hall", "dallas_city_hall", "road_miles_houston_dallas_downtown"),
                ("houston_city_hall", "dfw_airport", "road_miles_houston_downtown_dfw_airport")]:
    j = json.loads((RAW / f"osrm_{a}_to_{b}.json").read_text())
    mi = j["routes"][0]["distance"] / 1609.344
    add(k, mi, "miles", 2026, "OBSERVED", U_OSRM,
        f"OSRM demo router on OpenStreetMap data, fastest route {a} to {b} (points geocoded by Nominatim, see nominatim_*.json); one way. A routing-engine figure, not a TxDOT published distance")
add("road_miles_houston_dallas_project_param", 240, "miles", 2026, "ASSUMPTION", "src/hsr/params.py",
    "project parameter road_miles: 'I-45 downtown Dallas to downtown Houston is roughly 240 mi' (no source cited in the project)")
# speed adjustment
f = lambda e, s: (-0.00063 * e ** 2 + 0.01345 * e - 0.34192) * s + 0.0533 * e ** 2 - 0.3580 * e + 30.0424
hwy = vals["camry_2024_hwy_mpg"]
for s in (55, 65, 70, 75, 80):
    add(f"fe_speed_model_camry_mpg_at_{s}", f(hwy, s), "mpg (steady cruise, model)", 2026, "DERIVED", U_FE_SPEED,
        "fueleconomy.gov driveHabits.jsp calc_mpg_simple(epampg, speed) = (-0.00063e^2+0.01345e-0.34192)s + 0.0533e^2-0.3580e+30.0424, e = 39 (ORNL SAE 2013-01-1113). Page: estimates run higher than on-road mpg, so use ratios")
add("mpg_ratio_75_vs_65", f(hwy, 75) / f(hwy, 65), "ratio", 2026, "DERIVED", U_FE_SPEED, "fe_speed_model_camry_mpg_at_75 / _at_65")
add("mpg_ratio_80_vs_65", f(hwy, 80) / f(hwy, 65), "ratio", 2026, "DERIVED", U_FE_SPEED, "fe_speed_model_camry_mpg_at_80 / _at_65")
add("label_hwy_mpg_equivalent_speed", 65, "mph", 2026, "ASSUMPTION", "", "the EPA highway label is treated as holding at about 65 mph; no source gives a speed equivalence for the 5-cycle label")
add("trip_mpg_low_cost", hwy, "mpg", 2026, "ASSUMPTION", U_FE_VEH, "label highway mpg holds for the whole trip")
add("trip_mpg_central", hwy * vals["mpg_ratio_75_vs_65"], "mpg", 2026, "DERIVED", U_FE_SPEED, "camry_2024_hwy_mpg x mpg_ratio_75_vs_65 (cruising at 75 mph)")
add("trip_mpg_high_cost", hwy * vals["mpg_ratio_80_vs_65"], "mpg", 2026, "DERIVED", U_FE_SPEED, "camry_2024_hwy_mpg x mpg_ratio_80_vs_65 (cruising at 80 mph, or 75 with load, wind and city ends)")
add("trip_price_low", vals["tx_regular_price_52wk_min"], "USD per gallon", 2026, "DERIVED", U_EIA_TX, "= tx_regular_price_52wk_min")
add("trip_price_central", vals["tx_regular_price"], "USD per gallon", 2026, "DERIVED", U_EIA_TX, "= tx_regular_price (latest week)")
add("trip_price_high", vals["tx_regular_price_52wk_max"], "USD per gallon", 2026, "DERIVED", U_EIA_TX, "= tx_regular_price_52wk_max")
for dest, dk in (("downtown", "road_miles_houston_dallas_downtown"), ("dfw", "road_miles_houston_downtown_dfw_airport")):
    rt = 2 * vals[dk]
    add(f"round_trip_miles_{dest}", rt, "miles", 2026, "DERIVED", U_OSRM, f"2 x {dk}")
    for case in ("low", "central", "high"):
        mpg = vals[{"low": "trip_mpg_low_cost", "central": "trip_mpg_central", "high": "trip_mpg_high_cost"}[case]]
        add(f"camry_round_trip_fuel_{dest}_{case}", rt / mpg * vals[f"trip_price_{case}"], "USD", 2026, "DERIVED", "",
            f"round_trip_miles_{dest} / trip_mpg_{'low_cost' if case=='low' else 'high_cost' if case=='high' else 'central'} x trip_price_{case}")
add("irs_mileage_rate_2024", 0.67, "USD per mile", 2024, "OBSERVED", U_IRS, "IRS standard mileage rates table: 2024 business 67 cents (IR-2023-239)")
add("irs_mileage_rate_2025", 0.70, "USD per mile", 2025, "OBSERVED", U_IRS, "IRS table: 2025 business 70 cents (IR-2024-312)")
add("irs_mileage_rate_2026_h1", 0.725, "USD per mile", 2026, "OBSERVED", U_IRS, "IRS table: 2026 (Jan 1 - June 30) business 72.5 cents (IR-2025-128)")
add("irs_mileage_rate_2026_h2", 0.76, "USD per mile", 2026, "OBSERVED", U_IRS, "IRS table: 2026 (July 1 - Dec 31) business 76 cents (IR-2026-29)")
add("aaa_2025_medium_sedan_cost_per_mile_15k", 0.6637, "USD per mile", 2025, "OBSERVED", U_AAA_YDC, "AAA Your Driving Costs 2025 brochure, Medium Sedan, Total Cost 15k mi/yr, total cost per mile $0.6637 (average of five top-selling 2025 models)")
add("aaa_2025_gas_medium_sedan_cost_per_mile_15k", 0.664, "USD per mile", 2025, "OBSERVED", U_AAA_YDC, "same brochure, 'Let's Dive Deeper', Medium Sedan Gas, cost per mile $0.664")
add("aaa_2025_medium_sedan_fuel_cents_per_mile", 11.13, "cents per mile", 2025, "OBSERVED", U_AAA_YDC, "same brochure, Operating Costs, fuel")
add("aaa_2025_medium_sedan_maintenance_cents_per_mile", 11.91, "cents per mile", 2025, "OBSERVED", U_AAA_YDC, "same brochure, Operating Costs, maintenance")
add("aaa_2025_medium_sedan_depreciation_change_10k_vs_15k", 354, "USD per year", 2025, "OBSERVED", U_AAA_YDC, "same brochure, Total Cost 10k mi/yr, 'decreased depreciation -$354'")
add("aaa_2025_gas_price_assumed", 3.151, "USD per gallon", 2025, "OBSERVED", U_AAA_FS, "AAA fact sheet Sept 2025: regular averaged $3.151/gallon in the 12 months ending 5/25")
add("marginal_depreciation_per_mile", 354 / 5000, "USD per mile", 2025, "DERIVED", U_AAA_YDC, "aaa_2025_medium_sedan_depreciation_change_10k_vs_15k / 5,000 miles")
add("marginal_nonfuel_cost_per_mile", 0.1191 + 354 / 5000, "USD per mile", 2025, "DERIVED", U_AAA_YDC, "maintenance 11.91 cents + marginal_depreciation_per_mile; excludes insurance, registration, finance (fixed per year)")
for dest in ("downtown", "dfw"):
    rt = vals[f"round_trip_miles_{dest}"]
    add(f"camry_round_trip_marginal_{dest}_central", vals[f"camry_round_trip_fuel_{dest}_central"] + rt * vals["marginal_nonfuel_cost_per_mile"], "USD", 2026, "DERIVED", "",
        f"camry_round_trip_fuel_{dest}_central + round_trip_miles_{dest} x marginal_nonfuel_cost_per_mile")
    for case, k in (("low", "aaa_2025_gas_medium_sedan_cost_per_mile_15k"), ("central", "irs_mileage_rate_2025"), ("high", "irs_mileage_rate_2026_h2")):
        add(f"camry_round_trip_full_cost_{dest}_{case}", rt * vals[k], "USD", 2026, "DERIVED", "", f"round_trip_miles_{dest} x {k}")

OUT.parent.mkdir(parents=True, exist_ok=True)
with open(OUT, "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=["key", "value", "unit", "year", "status", "source_url", "source_detail", "accessed"])
    w.writeheader()
    w.writerows(rows)
print(len(rows), "rows ->", OUT)
for r in rows:
    if r["status"] == "DERIVED" or r["key"].startswith(("tx_regular", "gulf")):
        print(f"{r['key']:55s} {r['value']}")
