"""Write a .provenance.json sidecar next to every raw file in data/raw/g9_energy."""
import hashlib
import json
import os
import sys
from datetime import datetime, timezone

RAW = sys.argv[1]
B = "https://data.bls.gov/cew/data/api/2024/a/area/"
TX = "https://search.txcourts.gov/SearchMedia.aspx?"
PD = "US Government work, public domain"
M = {
    "brightline-florida-october-2024-revenue-ridership-report.pdf": ("https://www.gobrightline.com/content/dam/brightline/pdfs/investor-relations/brightline-florida-october-2024-revenue-ridership-report.pdf", "Brightline investor report; saved from WebFetch binary capture", "Company investor disclosure; research copy"),
    "EDG2026_BE-Fortune1000_2026new.pdf": ("https://www.dallaschamber.org/wp-content/uploads/2026/06/EDG2026_BE-Fortune1000_2026new.pdf", "Dallas Regional Chamber Economic Development Guide 2026, Fortune 1000 page", "Chamber publication; research copy"),
    "EDG2026_BE-MajorCosHQs.pdf": ("https://www.dallaschamber.org/wp-content/uploads/2026/03/EDG2026_BE-MajorCosHQs.pdf", "Dallas Regional Chamber EDG 2026, major companies and HQs", "Chamber publication; research copy"),
    "eia_seds_F15_motor_gasoline.pdf": ("https://www.eia.gov/state/seds/sep_fuel/html/pdf/fuel_use_mg.pdf", "EIA SEDS 2024 Table F15 motor gasoline", PD),
    "ercot_2025_annual_report.pdf": ("https://www.ercot.com/files/docs/2026/03/19/2025-ERCOT-Annual-Report-Final-Single-Pages-March-19-2026.pdf", "ERCOT 2025 annual report", "ERCOT publication; research copy"),
    "ercot_765kv_eastern_backbone_memo_2025-12-01.pdf": ("https://www.ercot.com/files/docs/2025/12/01/14.1-25RPG025-AEP-Texas-CPS-Energy-Oncor-and-CNP-Texas-765-kV-STEP-Eastern-Backbone-Project.pdf", "ERCOT board item 14.1 independent review, Eastern Backbone", "ERCOT publication; research copy"),
    "harris_county_fortune500_2025.pdf": ("https://hcoed.harriscountytx.gov/docs/businessclimate/Fortune_500_Report_2025.pdf", "Harris County EDO Fortune 500 report 7/2025; saved from WebFetch binary capture", "Local government publication"),
    "irs_2324inpublicmigdoc.pdf": ("https://www.irs.gov/pub/irs-soi/2324inpublicmigdoc.pdf", "IRS SOI migration data users guide 2023-2024", PD),
    "irs_countyinflow2122.csv": ("https://www.irs.gov/pub/irs-soi/countyinflow2122.csv", "IRS SOI county-to-county inflows 2021-2022", PD),
    "irs_countyinflow2223.csv": ("https://www.irs.gov/pub/irs-soi/countyinflow2223.csv", "IRS SOI county-to-county inflows 2022-2023", PD),
    "irs_countyinflow2324.csv": ("https://www.irs.gov/pub/irs-soi/countyinflow2324.csv", "IRS SOI county-to-county inflows 2023-2024", PD),
    "miles_amicus_drc_2022-01-10.pdf": (TX + "MediaVersionID=6516b086-a915-4b83-bf76-4375de80928a&coa=cossup&DT=BRIEFS&MediaID=e38cf4e6-3872-47a8-aa80-00f5f1377d58", "Miles v. TCR, No. 20-0393, amicus brief of Dallas Regional Chamber et al.", "Public court record"),
    "miles_amicus_ghp_2022-01-10.pdf": (TX + "MediaVersionID=1700963a-d578-418a-a15e-514021d9c916&coa=cossup&DT=BRIEFS&MediaID=cfc4e29b-abc6-4d2c-80f3-89d79af09c92", "Miles v. TCR amicus brief of Greater Houston Partnership and North Texas Commission", "Public court record"),
    "miles_amicus_texas_pipeline_association_2022-02-17.pdf": (TX + "MediaVersionID=3eedff40-8dd5-420b-92eb-1fa16f26e3f7&coa=cossup&DT=BRIEFS&MediaID=f1305b0b-33a6-4952-90c7-8a20a3bb5174", "Miles v. TCR amicus letter of Texas Pipeline Association", "Public court record"),
    "miles_amicus_tpa_filing_notice_2022-02-17.pdf": (TX + "MediaVersionID=e023669d-951a-4e08-b08c-31774f164b1b&coa=cossup&DT=AMICUS%20CURIAE%20LETTER&MediaID=beda4f4b-41fd-4413-add3-bf96bd3a6e63", "Clerk's filing notice for the TPA letter (not the letter itself)", "Public court record"),
    "miles_v_tcr_200393.pdf": ("https://www.txcourts.gov/media/1454463/200393.pdf", "Miles v. TCR majority opinion 2022-06-24", "Public court record"),
    "miles_v_tcr_200393c1.pdf": ("https://www.txcourts.gov/media/1454464/200393c1.pdf", "Hecht concurrence", "Public court record"),
    "miles_v_tcr_200393d1.pdf": ("https://www.txcourts.gov/media/1454466/200393d1.pdf", "Dissent", "Public court record"),
    "nber_w33582.pdf": ("https://www.nber.org/system/files/working_papers/w33582/w33582.pdf", "Akan et al., The New Geography of Labor Markets, NBER w33582, rev. Nov 2025", "Copyright the authors; research copy"),
    "nyu_rudin_supercommuter_report_2012.pdf": ("https://wagner.nyu.edu/files/rudincenter/supercommuter_report.pdf", "Moss and Qing 2012; curl got 403, saved from WebFetch binary capture", "Copyright NYU; research copy"),
    "oews_api_metro.json": ("https://api.bls.gov/publicAPI/v2/timeseries/data/", "POST seriesid OEUM00{2642,1910,1242}0000000{151252,152051,150000}{01,04}, startyear 2024, endyear 2025; only May 2025 returned", PD),
    "tx_od_main_JT00_2023.csv.gz": ("https://lehd.ces.census.gov/data/lodes/LODES8/tx/od/tx_od_main_JT00_2023.csv.gz", "LEHD LODES8 Texas OD main, all jobs, 2023", PD),
}
for code in ("48085", "48113", "48201", "48439", "48453", "C1242", "C1910", "C2642"):
    M[f"qcew_2024_a_{code}.csv"] = (B + code + ".csv", f"BLS QCEW 2024 annual averages, area {code}", PD)

for f in sorted(os.listdir(RAW)):
    if f.endswith(".provenance.json"):
        continue
    p = os.path.join(RAW, f)
    url, note, lic = M[f]
    with open(p, "rb") as fh:
        h = hashlib.sha256(fh.read()).hexdigest()
    rec = {"url": url, "final_url": url, "method": "POST" if f.endswith(".json") else "GET",
           "retrieved_utc": datetime.fromtimestamp(os.path.getmtime(p), timezone.utc).isoformat(timespec="seconds"),
           "http_status": 200, "sha256": h, "bytes": os.path.getsize(p), "licence": lic, "note": note}
    with open(p + ".provenance.json", "w") as fh:
        json.dump(rec, fh, indent=2)
    print(f, h[:12])
