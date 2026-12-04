# G10: What oil and gas companies could gain from a Dallas-Houston line

Compiled December 3, 2026 for criterion C10.1 (the gain side of the
energy-industry ledger). All sources were accessed on that date. Every number
here has a row in `data/processed/g10_gains_inputs.csv` (75 rows: name, point,
low, high, unit, class, source_title, publisher, date, url, quote, accessed).
The quotes in the CSV are the long form; the tables below shorten them.

Builds on `notes/g9_energy.md`, which already covers where the industry sits,
the two-city worker hypothesis, business travel, eminent domain and
electricity. This note puts numbers with ranges on each gain so the model can
draw them.

Classes used in the CSV:

- observed: read directly in the source document or data file.
- estimated: my arithmetic on observed values; the formula is in the quote
  column.
- assumed: a judgment range. The quote column says what anchors it and why.
- unverified: seen only in a search summary or a secondary citation; the
  primary document could not be opened. Do not use without checking.
- not disclosed: the source says it does not publish the number.

Who read what. I read the BLS, BEA, Comptroller, USDOT, FAA, SHRM, Atlas, GHP,
JOLTS and DEIS material myself. Three research agents read the rest (internal
carbon prices and EPA factors; wider economic benefits literature; public
positions). Their quotes come from documents they downloaded and converted
with pdftotext or read as HTML; I re-checked the DEIS power table myself
because it changed a conclusion. I did not re-read every agent quote against
its source, so a hostile review should spot-check them.

Raw files I downloaded are in `data/raw/g10_gains/`, each with a
`.provenance.json` (url, retrieval time, sha256, bytes): BEA CAGDP2 (Texas),
the Comptroller FTA 2021 franchise tax slides, SHRM 2025 recruiting
benchmarks, Atlas 2025 relocation survey, GHP Economy at a Glance March 2026,
FAA value-of-time section, BLS JOLTS API response, and the PUC Docket 50852
complaint whose exhibit reproduces DEIS Section 3.9. The agents' downloads were
scratch files and are not archived.

Security check. I grepped the text of every file I downloaded for text aimed
at AI assistants ("ignore previous", "AI assistant", "language model",
"system prompt" and similar) and found none. The three agents report the same:
no text aimed at AI systems in anything they fetched. Two false positives were
checked and dismissed by the agents: bp's report mentions "a new AI Assistant
feature" in its own operations, and a Bisnow page's only "Assistant" matches
are job-title menu values.

## Summary

| Mechanism | Point | Range | Unit | Strength |
|---|---|---|---|---|
| 1. Energy share of Houston-Dallas business trips | 8% | 3-15% | share of business trips | Weak (assumed) |
| 2. Value of business travel time on HSR | $86.00 | $68.86-103.14 | 2024 $/hour | Strong (federal guidance) |
| 3. Wider economic benefits, all | 8% | 2-20% | of user benefits | Weak for this distance |
| 3. Share of those WEBs accruing to oil and gas | 4% | 2-12% | of WEBs | Assumed |
| 4. Train-enabled energy hires | 54 | 1-1,175 | hires per year | Unproven hypothesis |
| 4. Gain per train-enabled hire | $20,000 | $1,200-85,466 | $ one-time | Assumed |
| 5. Internal carbon price, Houston majors | $60 | $0-135 | $/t CO2e | Observed, but not applied to travel |
| 6. Mining share of Texas franchise tax | 6.3% | 5.5-16.1% | share of tax | Observed |
| 6. Oil and gas share of two-metro private wages | 3.9% | 3.7-5.1% | share of wages | Observed (derived) |
| 7. Energy-industry public support for the line | none found | | | Observed absence |
| 8. Electricity sales to generators | $4.65M | $3.1-15.9M | $ per year | Small |

None of these is a forecast. Items 1, 3 and 4 rest on assumed links that no
public source measures.

## 1. Energy companies' share of Houston-Dallas business travel

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| lek_business_share_market_2017 | 0.23 | 0.23 | 0.26 | share of all trips | observed | FEIS App. J (AECOM 2019) | "business travel grows from 23% in 2017 to 26% in 2050" |
| harris_og_share_private_jobs_2024 | 3.58% | 2.75% | 3.58% | share of private jobs | estimated | BLS QCEW 2024 | NAICS 211+213+486+324 = 77,392 of 2,161,981 Harris private jobs; 2.75% of Houston MSA |
| dallasfed_houston_energy_mining_emp_share_2023 | 9.4% | | | share of Houston employment | observed | Dallas Fed, At the Heart of Texas | "In 2023, the energy and mining cluster accounted for 9.4 percent of Houston's employment" |
| ghp_houston_oil_gas_extraction_gdp_share_2024 | 3.8% | | | share of metro GDP | observed | GHP Glance, Mar 2026 | "Oil & Gas Extraction 28.7 3.8 ... TOTAL 758.3"; "from 7.7 percent in '14 to 3.8 percent in '24" |
| bea_harris_mining_gdp_share_2024 | 3.91% | 3.68% | 3.91% | share of county GDP | estimated | BEA CAGDP2 | $23.41B of $598.54B (2024); 3.68% in 2025 |
| houston_broad_energy_gdp_share | 22.5% | 20% | 25% | share of GDP | unverified | InnovationMap search summary of a GHP outlook (~2021) | "from 35-40% ... to 20-25%" |
| energy_share_hou_dal_business_trips | 8% | 3% | 15% | share of business trips | assumed | this study | see reasoning |

Reasoning for the assumed share. Business trips start at both ends. At the
Houston end, oil and gas is 2.7-3.6% of private jobs on the narrow NAICS
definition and 9.4% on the Dallas Fed's broad cluster. At the Dallas end it is
0.4% of private jobs in Dallas, Tarrant and Collin. A blended job share of
roughly 2-5% is then multiplied by an assumed trip intensity of 1.5-3 times
the average, because energy headquarters staff are well paid and deal with
counterparties in both cities. That gives about 3-15%, point 8%. Nothing I
found splits Dallas-Houston business trips by industry: no NHTS, ATS or GBTA
table by industry of employer was found, and the BTS "U.S. Business Travel"
profile (1995 ATS) returned 403.

For scale only: 23% of the 16.0 million trip 2017 market is about 3.7 million
business trips a year; 3-15% of that is about 110,000-550,000 energy business
trips, most of them by car.

Strength: weak. The job and GDP shares are solid; the step from them to trip
shares is a judgment.

Case against: video calls replaced some day trips after 2020 (not measured
for this corridor), and the business-trip saving to firms is already inside the
model's user benefits, so counting it again as an "energy gain" would double
count. It belongs in the ledger only as an attribution of existing user
benefits, not as an addition.

## 2. Value of business travel time

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| vtts_business_hsr_competitive_with_air | 86.00 | 68.86 | 103.14 | 2024 $/h | observed (range derived) | USDOT BCA Guidance 2026 Update, Table A-2 (Dec 2025) | "Travel on high-speed rail service that would be competitive with air travel should be valued at $53.50 per hour for personal travel and $86.00 for business travel." |
| vtts_range_air_hsr_business_2015 | 63.20 | 50.60 | 75.80 | 2015 $/h | observed | FAA Economic Values, Sec. 1, Table 1-1 (reproduces USDOT 2016 VTTS) | "Business $25.40 $63.20 $20.30--$30.50 $50.60--$75.80" |
| vtts_business_surface | 34.60 | | | 2024 $/h | observed | USDOT BCA 2026 Update | "Business2 $34.60" |

The range is the 2016 guidance's plausible range for air and HSR business
travel (0.80 to 1.20 times the point) applied to the 2024-dollar point. The
USDOT 2016 VTTS PDF itself returned 403; the FAA document reproduces its
table. L.E.K.'s own calibration for this market implied $37.79/hour for
business travel (FEIS App. J), far below USDOT's HSR value, which is a reason
to treat $86 as the upper-middle of what this market reveals.

Strength: strong as a federal convention. It is a value for the traveler's
employer under the cost-saving approach; it is already in the model as the
basis of business user benefits.

## 3. Wider economic benefits and agglomeration

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| graham2007_elasticity_whole_economy | 0.119 | 0.077 | 0.237 | elasticity | observed | Graham, JTRC DP 2007-11 (companion to JTEP 2007) | "elasticity ... for the whole economy of 0.119 (12%)" |
| graham2007_sdg_addition_to_user_benefits | 15% | 10% | 20% | of user benefits | observed | same | "additions to conventional user benefits of somewhere between 10%-20%" |
| melo2009_mean_elasticity | 0.058 | 0.041 | 0.058 | elasticity | unverified | RSUE 2009 via Ahlfeldt-Feddersen and Mare-Graham | "find a mean elasticity of 5.8%"; "median estimate of 0.041" |
| tag_a24_elasticity_economy | 0.043 | 0.021 | 0.083 | elasticity | observed | DfT TAG A2.4, Table C1 (2025) | "Economy (weighted average) 0.043 1.655" |
| tag_productivity_share_of_user_benefits | 20% | 10% | 30% | of user benefits | observed | TAG A2.4 Section 6 | "generally in the range of 10% to 30% of total TEE user benefits" |
| tag_imperfect_competition_share_business_benefits | 13.4% | | | of business user benefits | observed | TAG A2.1 (May 2026) | "13.4% of Business User benefits" |
| hs2_phase1_wei_share_user_benefits | 24.2% | 24.2% | 26.5% | of user benefits | estimated | HS2 Phase One FBC, Table 2.12 (Apr 2020) | WEIs 6,620 / user benefits 27,310 (GBP m) |
| hs2_phase1_agglomeration_share_user_benefits | 14.9% | 14.9% | 17.6% | of user benefits | estimated | same | 4,070 / 27,310; full Y 13,670 / 77,490 |
| ahlfeldt_feddersen_mp_elasticity | 0.125 | 0.125 | 0.185 | elasticity | observed | JEG 2018 accepted version | "declines by 50% every 30 minutes of travel time, diminishing to 1% after about 200 minutes" |
| heuermann_schmieder_commuting_elasticity | 0.25 | 0.05 | 0.8 | elasticity | observed | JEG 2019 / NBER w24507 | "a reduction in travel time by 1% raises the number of commuters between regions by 0.25%" |
| laird_tveter_long_distance_rule | 45 | | | minutes | observed | DfT, Laird and Tveter (Mar 2023) | "small relative to the other benefit categories ... once distances between places of economic mass exceed 45 minutes" |
| rice_venables_patacchini_cutoff | 80 | | | minutes | observed | CEP DP0642 | "ceasing to be important beyond approximately 80 minutes" |
| web_agglomeration_share_user_benefits_dal_hou | 4% | 0% | 12% | of user benefits | assumed | this study | see reasoning |
| web_all_share_user_benefits_dal_hou | 8% | 2% | 20% | of user benefits | assumed | this study | see reasoning |
| energy_share_of_web | 4% | 2% | 12% | of WEBs | assumed | this study | see reasoning |

Reasoning (assumed rows). Dallas and Houston are about 150 minutes apart door
to door by HSR (90 minutes on the train plus access, egress and wait, my
estimate). That is past every decay threshold found: TAG's 45-minute rule of
thumb, Rice, Venables and Patacchini's 80 minutes, and Ahlfeldt and
Feddersen's 30-minute half-life (their weight at 150 minutes is about 3%).
HS2's 15-18% agglomeration and 24-27% total WEIs are the best documented
intercity benchmark, but HS2's links are shorter (London-Birmingham about 49
minutes) and London's producer-services base is unlike anything on this
corridor, so HS2 is treated as above the range. The upper end stays above zero
because Heuermann and Schmieder find the commuting response to HSR peaks at
350-550 km, which includes this corridor's 386 km. Imperfect competition adds
about 3-5 points: TAG's 13.4% of business user benefits times a 25-40%
business share of user benefits. The model's `wider_benefit_share` runs 0 in
the base case and 0.2 as a sensitivity; this range sits inside that.

Apportioning to oil and gas: point 4%, the industry's share of two-metro
private wages (item 6). Low 2%, because agglomeration elasticities are highest
in producer services, not extraction. High 12%, the Harris County oil, gas and
chemicals share of private wages.

Strength: weak. The elasticities are well studied for urban areas; nobody has
identified long-distance agglomeration in a way the DfT accepts. Laird and
Tveter: "Within the UK there have been several consultancy studies that have
attempted to estimate 'long distance' agglomeration elasticities. None of this
work has been published nor, as far as we are aware, has it been accepted by
peers."

Case against: USDOT's December 2025 guidance says to describe agglomeration
qualitatively and not to quantify it; TAG keeps WEIs out of the initial BCR;
Qin (2017, JEG) finds Chinese counties bypassed by upgraded lines lost GDP, so
some of any gain is relocation from elsewhere in Texas, not a net national
gain.

Not verified: Graham and Melo (2011, TRR 2261) on HS2 inter-regional
agglomeration being "very small indeed" was seen only in a search snippet; the
ITF Roundtable 155 figure of about 10% for UK HSR was Cloudflare-blocked; the
range across Melo et al.'s 729 estimates was not confirmed (the closest primary
figure is Graham and Gibbons 2018, 1,043 estimates from -0.800 to 0.658, mean
0.046).

## 4. Hiring and talent (the author's hypothesis)

Observed and secondary inputs:

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| shrm_cost_per_hire_nonexec_median_2025 | 1,200 | | | $ per hire | observed | SHRM 2025 recruiting benchmarks | "the cost-per-hire for nonexecutive roles was $1,200" |
| shrm_cost_per_hire_exec_median_2025 | 10,625 | | | $ per hire | observed | same | "the 2025 cost-per-hire for executive roles reached $10,625" |
| werc_domestic_transfer_cost_homeowner_2022 | 85,466 | | | $ per transfer | unverified | Worldwide ERC 2022 report (search summary) | "The average cost of a homeowner transfer in 2022 was $85,466" |
| werc_domestic_transfer_cost_renter_2022 | 33,532 | | | $ per transfer | unverified | same | "for renters it was $33,532" |
| atlas_lump_sum_most_common_2024 | 11,250 | 10,000 | 12,499 | $ lump sum | observed | Atlas Van Lines 2025 survey | "In 2024, $10,000-$12,499 was still the most common amount offered." |
| atlas_share_cos_citing_family_ties_decline_2024 | 35% | | | share of companies | observed | same | "Family Issues/Ties 35% ... Spouse/Partner's Employment 15%" |
| atlas_share_cos_with_any_decline_2024 | 58% | 51% | 78% | share of companies | observed | same | "42% of companies did not have any employees decline to move"; 78% of large companies |
| nber_share_post2020_hires_over_50mi_2024 | 12% | 10% | 30% | share of employees | observed | NBER w33582 (rev. Nov 2025) | "among employees hired after March 2020, 12% live more than 50 miles from their employer as of 2024" |
| jolts_hires_rate_mining_logging_2024 | 36.3% | 36.3% | 37.5% | hires / jobs per year | estimated | BLS JOLTS API | sum of monthly NSA rates, 2024 and 2025 |
| heuermann_schmieder_commuting_elasticity | 0.25 | 0.05 | 0.8 | elasticity | observed | JEG 2019 | see item 3 |

The SHRM averages ($5,475 nonexecutive, $35,879 executive) appeared only in
search summaries of a SHRM page and are not used. The SHRM definition of
cost-per-hire includes relocation costs, so it overlaps the relocation rows.
The Worldwide ERC report now redirects to talenteverywhere.org and returned
403; an archived copy was not fetched (the permission system declined the
Wayback request and I did not work around it).

Energy companies' tech hiring volume in Houston: no public number found.
Searches found job-board snapshots (Built In, Dice) and a GHP claim, via search
summary, that about two-thirds of the region's tech jobs are in sectors such as
energy, medicine and aerospace. None is a count of hires.

Sizing chain (every link assumed):

| name | point | low | high | unit | anchor |
|---|---|---|---|---|---|
| houston_energy_employment_base | 150,000 | 77,392 | 305,960 | jobs | QCEW narrow floor; Dallas Fed 9.4% of 3,254,897 covered jobs as ceiling |
| energy_share_tech_professional_roles | 0.20 | 0.10 | 0.30 | share | no source; OEWS has no occupation by industry by metro table |
| external_hire_rate_professional | 0.12 | 0.08 | 0.20 | per year | below JOLTS mining 36%, which covers all occupations |
| houston_energy_prof_hires_per_year | 3,600 | 619 | 18,358 | hires/yr | product |
| share_hires_marginal_dfw_nonmover | 0.03 | 0.01 | 0.08 | share | NBER 12% distant hires; Atlas 35% family ties; DFW 2.9x Houston's software developers |
| share_employers_allowing_1_3_office_days | 0.5 | 0.2 | 0.8 | share | Exxon HQ five days a week since 2021 (g9 memo) |
| train_enabled_energy_hires_per_year | 54 | 1.2 | 1,175 | hires/yr | product |
| gain_per_train_enabled_hire | 20,000 | 1,200 | 85,466 | $ one-time | SHRM median; Atlas lump sum; ERC homeowner (unverified) |
| hiring_gain_per_year | 1.08 | 0.0015 | 100.4 | $M/yr | product |

The low and high multiply every link's extreme, so they bracket far wider
than a 90% interval; for a Monte Carlo, sample each link independently instead.
At the point, 54 hires riding two round trips a week for 46 weeks is about
10,000 one-way trips a year, under 0.2% of the sponsor's 6.5 million forecast.

Strength: unproven. The ingredients are real (the talent pools, the rise of
distant hires, family ties as the top reason relocations are declined), but no
source measures how many Houston energy offers DFW residents turn down because
of the move, and no energy company has said so publicly.

Case against: (a) a five-day office policy, as at ExxonMobil headquarters,
rules the train out; (b) a fully remote hire needs no train, so the train only
matters for one-to-three-day hybrid roles; (c) the majors are building data
teams in Bengaluru (g9 memo); (d) the worker's own time and fare savings are
already in user benefits, so only the employer's match surplus is new, and
that surplus is unmeasured; (e) the commuting evidence (Heuermann and
Schmieder) comes from German regions with dense rail and is driven by workers
keeping homes in larger cities while taking jobs in smaller ones; whether it
carries over to a single US corridor between two cities of similar size is
unknown.

## 5. Internal carbon prices and business travel emissions

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| icp_exxonmobil_advanced_economies | | 9 | 150 | $/t CO2, 2025$ | observed | ExxonMobil Advancing Climate Solutions 2026, p.35 | "ExxonMobil GHG emissions prices 2025-2050 9-150"; "For 2025 and 2026, we have not applied GHG emission prices ... in countries where there is no existing GHG emission price." |
| icp_exxonmobil_emerging_economies | | 4 | 60 | $/t CO2 | observed | same | "Emerging economies ... 4-60" |
| icp_chevron | | | | | not disclosed | Chevron Climate Change Resilience Report 2023 (upd. Mar 2024), p.38 | "we do not disclose our carbon-price forecasts or carbon costs. We support a carbon price." |
| icp_conocophillips_sensitivity | 60 | | | $/t CO2e | observed | ConocoPhillips Sustainability Report 2025, p.20 | "including an estimate of $60 per tonne CO2e as a sensitivity" |
| icp_shell_psv_2050 | | 50 | 230 | $/t CO2e, 2050 | observed | Shell Annual Report 2025 | "$50/tCO2e ... to $185/tCO2e (EU/UK) and $230/tCO2e (Norway)"; "PSVs do not consider costs that may be applicable to Scope 3 emissions." |
| icp_bp_central | 135 | 67 | 200 | $/t CO2e, 2024$ | observed | bp Annual Report and 20-F 2025, p.20 | "rising from $67/tCO2e in 2026 to $135/tCO2e in 2030 and $200/tCO2e by 2050" |
| icp_occidental_shadow | 50 | | | $/t CO2e | observed | Oxy 2025 CDP questionnaire, 5.10.1 | "Minimum actual price used ... 50 ... Maximum actual price used ... 50" |
| icp_houston_majors_range | 60 | 0 | 135 | $/t CO2e | assumed | this study | see below |
| scope3_business_travel_disclosed | 0 | | | count of six | observed | company reports | Oxy: business travel "Not relevant"; Exxon: categories other than 11 "not provided"; Shell: "quantitatively and qualitatively insignificant" |
| epa_ef_air_short_haul | 0.207 | | | kg CO2/passenger-mile | observed | EPA GHG Emission Factors Hub, Jan 2025, Table 10 | "Air Travel - Short Haul (< 300 miles) 0.207" |
| epa_ef_passenger_car | 0.297 | | | kg CO2/vehicle-mile | observed | same | "Passenger Car 0.297" |
| epa_ef_intercity_rail_national | 0.096 | 0.023 | 0.149 | kg CO2/passenger-mile | observed | same | national average; NEC 0.023; other routes 0.149 |

Shell USA and bp America publish no separate figures. Exxon's often-quoted
"$80/t in OECD countries" does not appear in the 2026 report (the agent did
not open older reports).

Range reasoning (assumed): point $60 (ConocoPhillips; Oxy $50 and bp $67 in
2026 are close). Low $0 because Exxon applies no price in places without a
policy in 2025-2026, Texas has none, and Chevron does not disclose. High $135,
bp's 2030 central price.

Size of what this could value. An energy employee who switches a Dallas-Houston
round trip from air to HSR avoids about 2 x 240 x 0.207 = 99 kg CO2 of air
emissions, minus the train's share of grid emissions (the model computes that
from `kwh_per_seat_km` and `grid_kg_co2_mwh`). At $60/t that is under $6 per
round trip. The EPA car factor is per vehicle-mile, so a car comparison needs
the model's occupancy.

Strength: observed, but the mechanism is close to nil. Every internal price
found covers the company's own Scope 1 and 2 emissions in investment
screening. None covers Scope 3, and none of the six publishes a business-travel
emissions figure or target. A company gains nothing on its books from its
employees' lower travel emissions unless it chooses to.

## 6. Who pays a business tax

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| franchise_tax_mining_share | 6.3% | 5.54% | 16.11% | share of franchise tax | observed | Comptroller, Tax Exemptions & Tax Incidence, Jan 2025, Table 20 (FY2027) | "Mining $486.5 6.3% ... Total $7,671.0 100.0%" |
| franchise_tax_mining_share_2007_2019 | 5.54% | 5.54% | 16.11% | share by report year | observed | Comptroller slides, FTA 2021 conference | "Mining 478,068 16.11% 232,794 5.54%" |
| og_share_private_wages_harris_2024 | 9.49% | 7.74% | 11.76% | share of private wages | estimated | BLS QCEW 2024 | $18.37B of $193.60B; 7.74% of Houston MSA wages; 11.76% with chemicals |
| og_share_private_wages_dfw_2024 | 0.91% | 0.81% | 1.20% | share of private wages | estimated | BLS QCEW 2024 | $2.36B of $257.75B (Dallas, Tarrant, Collin) |
| og_share_private_wages_two_metros_2024 | 3.93% | 3.69% | 5.11% | share of two-MSA private wages | estimated | BLS QCEW 2024 | ($18.37B + $2.36B) / ($237.42B + $290.05B) |
| og_share_private_wages_texas_2024 | 4.56% | 4.56% | 5.89% | share of Texas private wages | estimated | BLS QCEW 2024 | $41.67B of $913.88B; 5.89% with chemicals |

Notes. "Mining" in the Comptroller tables is NAICS 21, so it captures
extraction and oilfield services but not refining (in Manufacturing, 16.4% of
the tax) or pipelines (in Utilities and Transportation, 5.1%); I found no
split of those. The industry's share swings with oil prices: 16.1% in 2007,
5.5% in 2019, 6.3% forecast for FY2027. The Comptroller also finds most of the
franchise tax is passed on (notes/g9_funding.md), so the industry's share of
the initial payment overstates what its owners bear.

The MSA files suppress every energy NAICS code, so the two-metro wage share
uses Harris for Houston and Dallas, Tarrant and Collin for DFW, divided by full
MSA wages. Outer counties (Fort Bend, Montgomery, Denton) are missing from the
numerator, so 3.9% is a floor for this definition. The low drops refining
(NAICS 324); the high adds chemicals (NAICS 325).

Strength: observed. This sizes a cost, not a gain, and belongs on the loss side
of the ledger.

## 7. Public positions

| name | position | date | class | source | quote (short) |
|---|---|---|---|---|---|
| position_ghp_2023 | support | 2023-08-09 | observed | GHP statement (Bob Harvey) | "applauds the new collaboration between Amtrak and Texas Central Railway and stands firm in our commitment to high-speed rail investment in Texas" |
| position_ghp_amicus_2021 | support | 2021-12-10 | observed | GHP amicus letter, No. 20-0393 | "submits this letter brief in support of the Texas Central project" |
| position_drc_2023 | support | 2023-08-10 | observed | DRC statement (Dale Petroskey) | "For nearly a decade, the Dallas Regional Chamber has worked in support of a high-speed passenger rail connecting Dallas and Houston" |
| position_drc_2025 | support (generic HSR) | 2025-02 | observed | DRC 2025 AFI talking points | "promote multimodal transportation options, including high-speed rail" |
| position_tpa_amicus_2022 | legal support only | 2022-02-17 | observed | TPA amicus letter | "in support of and concurring with certain of the arguments made by Texas Central" |
| position_txoga | none found | 2015-2025 | observed | witness lists; Texas Tribune | Staples testified only on general eminent-domain bills |
| position_named_energy_companies | none found | 2019, 2021 | observed | witness lists SB 421 (2019), Mar 30, 2021 hearing | registered on general eminent-domain bills only, not on HSR bills |
| position_generators_nrg_vistra_calpine | none found | | observed | searches | no statement, no power agreement found |

Other observed points from the agent's review of Texas Legislature witness
lists (2015 SB 1601; 2017 SB 975, 977, 979, 981; 2019 House HSR subcommittee;
2021 HB 3312, HB 3633; 2023 HB 2357; 2025 HB 483, HB 2003): GHP and the DRC
registered against the anti-HSR bills; no energy trade group or company
registered on any of them. At the March 30, 2021 hearing, energy companies
registered on general eminent-domain bills (HB 2730, HB 901) but not on the two
HSR bills heard the same day. GHP's June 24, 2022 statement on the Supreme
Court ruling is now a 404 on houston.org; Bisnow quotes it ("We have been and
remain proponents of Texas Central Railroad's project"). No GHP statement was
found for 2025-2026, after Amtrak's exit. Texas Central's former CEO Carlos
Aguilar came from BrightSource Energy (solar) and sat on the ERCOT board from
October 2021 (search summaries only). John Kleinheinz, the 2025 controlling
investor, runs an investment firm; no evidence it is an energy company.

Reading: the business chambers that count energy firms among their largest
members support the line. The energy industry itself, through its trade
groups and companies, has said nothing on the line in any public record found.
TPA's filing protected pipelines' condemnation power, not the train.

## 8. Electricity

| name | point | low | high | unit | class | source | quote (short) |
|---|---|---|---|---|---|---|---|
| traction_energy_gwh_per_year | 136.7 | 91.5 | 190.7 | GWh/yr | estimated | model inputs | 24-36 trains/dir/day x 2 x 365 x 376 seats x 386 km x 0.036-0.050 kWh/seat-km |
| traction_share_ercot_load | 0.028% | 0.019% | 0.039% | of ERCOT 2025 load | estimated | ERCOT 2025 annual report | over "more than 488 million megawatt-hours" |
| traction_revenue_to_generators | 4.65 | 3.11 | 6.48 | $M/yr | estimated | x $34/MWh (model) | |
| deis_power_total_mwh_per_year | 467,143 | | | MWh/yr | observed | DEIS Sec. 3.9, Table 3.9-15 (in PUC Docket 50852 exhibit) | "the total energy (electrical) demand of the Build Alternatives is estimated to be 467,143 MWh per,year ... including power losses" |
| deis_power_trains_mwh_per_year | 248,200 | | | MWh/yr | observed | same | "HSR Trains (80 per day) 680.0 2,320 248,200" |
| electricity_sales_deis_all_facilities | 15.88 | | | $M/yr | estimated | 467,143 MWh x $34 | |

Finding that matters for the model. The sponsor's own DEIS (AECOM, 2016
estimate) puts train energy at 680 MWh a day for 80 trains, 8.5 MWh per train
trip, which is about 0.059 kWh per seat-km at 376 seats and 386 km. That is
above the model's `kwh_per_seat_km` range of 0.036-0.050. Stations,
maintenance facilities, substations and signaling nearly double the total to
467 GWh a year. The model's traction figure is therefore probably low, and its
whole-system electricity use is about 2.4-5 times lower than the DEIS. Even
the DEIS total is about 0.1% of ERCOT's 2025 load and about $16 million a year
at wholesale prices, so the conclusion in `notes/g9_energy.md` (a rounding
error for generators) holds.

The FRA engineering report with the traction power section (DEIS Appendix F)
returned 403, so peak demand in MW and the substation count were not found.
The DEIS table was read in an exhibit to a landowner's complaint, not in the
FRA's own copy; the complaint reproduces DEIS pages with their page headers.

Generators: no statement from NRG, Vistra, Calpine, CenterPoint or Oncor, and
no power or interconnection agreement, was found (item 7).

Strength: observed and small.

## What was not found

- Any split of Dallas-Houston business trips by industry (item 1).
- Energy companies' tech hiring volumes in Houston; any measure of offers
  declined by DFW residents because of the move (item 4).
- A primary copy of the Worldwide ERC relocation costs (redirected, 403).
- The JTEP text of Graham (2007), the full Melo et al. (2009) paper, Graham and
  Melo (2011), and ITF Roundtable 155 (paywalled or bot-blocked).
- A Scope 3 business-travel figure for any of the six majors; Chevron's
  internal price (not disclosed); separate Shell USA or bp America figures.
- Refining and pipeline shares of the franchise tax (inside Manufacturing and
  Utilities and Transportation).
- Any public position on the line by TXOGA, any oil or gas company, or any
  generator.
- Peak traction power demand in MW (FRA Appendix F returned 403).

## Overlaps for the ledger total

- Items 1, 2 and 4 overlap with the model's user benefits. Business time
  savings and commuters' savings are already counted for all riders; giving the
  energy share of them its own row is an attribution, not an addition.
- Item 3 WEBs are additional to user benefits by construction, but the model
  base case sets them to zero; any energy share of them is a share of a
  sensitivity.
- Item 4's hiring gain overlaps item 3: better matching from a bigger labor
  pool is one of the channels agglomeration elasticities capture.
- Item 5 adds nothing on firms' books (no Scope 3 pricing) and, if valued at
  a social carbon cost, would duplicate the model's emissions accounting.
- Item 6 is a cost.
- Item 8 is revenue to generators, partly owned by Houston and Dallas energy
  firms; it is independent of the others.

## References

1. AECOM for FRA. DHHSR FEIS Appendix J, Ridership Demand Forecasting Methodology Assessment. 2019. https://railroads.dot.gov/sites/fra.dot.gov/files/2020-05/J1%20DHHSR%20FEIS_Appendix%20J%20Ridership%20Demand%20Forecasting%20Methodology%20Assessment.pdf (read from data/raw/g9_fares). Accessed 2026-12-03.
2. U.S. Bureau of Labor Statistics. QCEW 2024 annual averages, Harris, Dallas, Tarrant, Collin counties, Houston and DFW MSAs, Texas. 2025. https://data.bls.gov/cew/data/api/2024/a/area/48201.csv (and sibling files in data/raw/g9_energy, data/raw/g9_funding). Accessed 2026-12-03.
3. Federal Reserve Bank of Dallas. Houston-Pasadena-The Woodlands: Texas' Gulf Coast hub and nation's energy capital. Undated (2023 data). https://www.dallasfed.org/research/heart/houston. Accessed 2026-12-03.
4. Greater Houston Partnership. Houston: The Economy at a Glance, March 2026. https://wpb.houston.org/app/uploads/2026/03/Glance-March-2026-Final.pdf. Accessed 2026-12-03.
5. U.S. Bureau of Economic Analysis. CAGDP2, GDP by county and industry, 2001-2025. https://apps.bea.gov/regional/zip/CAGDP2.zip. Accessed 2026-12-03.
6. InnovationMap. Economic outlook tag page (GHP outlook summary). Circa 2021. https://houston.innovationmap.com/tag/economic-outlook. Search summary only. Accessed 2026-12-03.
7. U.S. Department of Transportation. Benefit-Cost Analysis Guidance for Discretionary Grant Programs, 2026 Update. December 2025. https://www.transportation.gov/sites/dot.gov/files/2025-12/Benefit%20Cost%20Analysis%20Guidance%202026%20Update%20%28Final%29.pdf. Accessed 2026-12-03.
8. Federal Aviation Administration. Economic Values for FAA Investment and Regulatory Decisions, Section 1: Treatment of Time. 2020 (PDF metadata). https://www.faa.gov/sites/faa.gov/files/regulations_policies/policy_guidance/benefit_cost/econ-value-section-1-tx-time.pdf. Accessed 2026-12-03.
9. Graham, D.J. Agglomeration Economies and Transport Investment. JTRC Discussion Paper 2007-11, OECD/ITF, December 2007. https://www.oecd.org/content/dam/oecd/en/publications/reports/2007/12/agglomeration-economies-and-transport-investment_g17a1b8f/234743465814.pdf. Accessed 2026-12-03.
10. Graham, D.J. Agglomeration, productivity and transport investment. Journal of Transport Economics and Policy 41(3): 317-343, 2007. Not read (paywalled).
11. Melo, P.C., Graham, D.J. and Noland, R.B. A meta-analysis of estimates of urban agglomeration economies. Regional Science and Urban Economics 39(3): 332-342, 2009. https://econpapers.repec.org/RePEc:eee:regeco:v:39:y:2009:i:3:p:332-342 (abstract only). Accessed 2026-12-03.
12. Graham, D.J. and Gibbons, S. Quantifying Wider Economic Impacts of Agglomeration for Transport Appraisal: Existing Evidence and Future Directions. DfT, May 2018. https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/706671/agglomeration-elasticities-existing-evidence-and-future-priorities.pdf. Accessed 2026-12-03.
13. Graham, D.J., Gibbons, S. and Martin, R. Working paper on agglomeration and distance decay (title per file name), Imperial College London and LSE, January 2009. https://personal.lse.ac.uk/GIBBONS/Papers/Agglomeration%20and%20Distance%20Decay%20Jan%202009.pdf. Accessed 2026-12-03.
14. UK Department for Transport. TAG Unit A2.4, Appraisal of Productivity Impacts. November 2025 (page updated 2025-05-29, corrected 2025-12-11). https://assets.publishing.service.gov.uk/media/693812f633c7ace9c4a41e46/tag-unit-a2-4-productivity-impacts-may-25.pdf. Accessed 2026-12-03.
15. UK Department for Transport. TAG Unit A2.1, Wider Economic Impacts Appraisal. May 2026. https://assets.publishing.service.gov.uk/media/6a0342f14fb0713aa63ea817/tag-unit-a2-1-wider-economic-impacts-appraisal.pdf. Accessed 2026-12-03.
16. UK Department for Transport. High Speed Two Phase One Full Business Case. April 2020. https://assets.publishing.service.gov.uk/media/5fc51d7b8fa8f54755392863/full-business-case-hs2-phase-one.pdf. Accessed 2026-12-03.
17. Ahlfeldt, G.M. and Feddersen, A. From periphery to core: measuring agglomeration effects using high-speed rail. Journal of Economic Geography 18(2): 355-390, 2018. Accepted version: https://researchonline.lse.ac.uk/id/eprint/69763/1/Ahlfeldt_Periphery%20to%20core_2017.pdf. Accessed 2026-12-03.
18. Heuermann, D.F. and Schmieder, J.F. The effect of infrastructure on worker mobility: evidence from high-speed rail expansion in Germany. Journal of Economic Geography 19(2): 335-372, 2019. NBER WP 24507, April 2018: https://www.nber.org/papers/w24507. Accessed 2026-12-03.
19. Laird, J. and Tveter, E. Agglomeration and transport appraisal: new developments and research directions. Report to DfT, 31 March 2023. https://assets.publishing.service.gov.uk/media/6706522a3b919067bb482e7e/dft-agglomeration-transport-appraisal-new-developments-research-directions.pdf. Accessed 2026-12-03.
20. Rice, P., Venables, A.J. and Patacchini, E. CEP Discussion Paper DP0642, July 2004 (published in Regional Science and Urban Economics 36(6), 2006). Abstract read. https://econpapers.repec.org/paper/cepcepdps/dp0642.htm. Accessed 2026-12-03.
21. Venables, A.J., Laird, J. and Overman, H. Transport Investment and Economic Performance (TIEP) report to DfT, dated 9/10/14. https://eprints.whiterose.ac.uk/id/eprint/83528/1/Venables%2C%20Laird%20and%20Overman%20%282014%29%20TIEP_Report.pdf. Accessed 2026-12-03.
22. Qin, Y. Journal of Economic Geography 17(3), 2017, on high-speed rail upgrades and bypassed counties in China. Abstract via EconPapers. Accessed 2026-12-03.
23. SHRM. 2025 Recruiting Executives Benchmarking: Insights to Maximize Recruitment (data brief). 2025. https://www.shrm.org/content/dam/en/shrm/research/2025-recruiting-benchmarking-report.pdf. Accessed 2026-12-03.
24. Worldwide ERC. U.S. Domestic Transfer Volume and Cost Report 2022. https://www.worldwideerc.org/media/js2om3em/us-domestic-transfer-volume-and-cost-report-2022.pdf. Not opened (redirect, 403); search summary only. Accessed 2026-12-03.
25. Atlas Van Lines. 58th Annual Corporate Relocation Survey 2025 (booklet). 2025. https://www.atlasvanlines.com/hubfs/2025%20Corporate%20Relocation%20Survey%20Booklet.pdf. Accessed 2026-12-03.
26. Akan, M., Barrero, J.M., Bloom, N., Bowen, T., Buckman, S.R., Davis, S.J. and Kim, H. The New Geography of Labor Markets. NBER Working Paper 33582, March 2025, revised November 2025. https://www.nber.org/papers/w33582 (read from data/raw/g9_energy). Accessed 2026-12-03.
27. U.S. Bureau of Labor Statistics. JOLTS series JTU110099000000000HIR and JTU540099000000000HIR via public API v1. https://api.bls.gov/publicAPI/v1/timeseries/data/. Accessed 2026-12-03.
28. ExxonMobil. Advancing Climate Solutions 2026 Report. May 2026. https://corporate.exxonmobil.com/-/media/global/files/advancing-climate-solutions/2026/2026-advancing-climate-solutions-report.pdf. Accessed 2026-12-03.
29. Chevron. 2023 Climate Change Resilience Report (updated March 2024). https://www.chevron.com/-/media/chevron/sustainability/documents/climate-change-resilience-report.pdf. Accessed 2026-12-03.
30. ConocoPhillips. Sustainability Report 2025. 2026. https://static.conocophillips.com/files/resources/conocophillips-2025-sustainability-report.pdf. Accessed 2026-12-03.
31. Shell plc. Annual Report and Accounts 2025 (Form 6-K). 2026-03-12. https://www.sec.gov/Archives/edgar/data/1306965/000162828026017027/shellannualreportandacco.htm. Accessed 2026-12-03.
32. BP p.l.c. Annual Report and Form 20-F 2025. 2026-03-06. https://www.sec.gov/Archives/edgar/data/313807/000031380726000006/bp-20251231.htm. Accessed 2026-12-03.
33. Occidental Petroleum. 2025 CDP Corporate Questionnaire. 2025-09-17. https://www.oxy.com/siteassets/documents/sustainability/oxy_cdp_submission_2025.pdf. Accessed 2026-12-03.
34. U.S. EPA Center for Corporate Climate Leadership. Emission Factors for Greenhouse Gas Inventories. 2025-01-15. https://www.epa.gov/system/files/documents/2025-01/ghg-emission-factors-hub-2025.pdf. Accessed 2026-12-03.
35. Texas Comptroller of Public Accounts. Tax Exemptions & Tax Incidence. January 2025. https://comptroller.texas.gov/transparency/reports/tax-exemptions-and-incidence/2025/96-463.pdf (read from data/raw/g9_funding). Accessed 2026-12-03.
36. Reynolds, B. and Mirzashvili, I. (Texas Comptroller). The Texas Franchise Tax. FTA Revenue Estimating and Tax Research Conference, 2021. https://taxadmin.org/wp-content/uploads/resources/21rev_est/reynolds.pdf. Accessed 2026-12-03.
37. Greater Houston Partnership. Statement Regarding Latest Developments on Texas Central High-Speed Rail. 2023-08-09. https://houston.org/news/statement-regarding-latest-developments-texas-central-high-speed-rail. Accessed 2026-12-03.
38. Texas Supreme Court. Miles v. Texas Central Railroad & Infrastructure, No. 20-0393, docket (amicus filings of GHP 2021-12-10, GHP and North Texas Commission 2022-01-10, DRC 2022-01-10, TPA 2022-02-17). https://search.txcourts.gov/Case.aspx?cn=20-0393&coa=cossup. Accessed 2026-12-03.
39. Gillespie, L. Texas Supreme Court clears high-speed rail eminent domain hurdle. Bisnow, 2022-06-24. https://www.bisnow.com/news/houston/construction-development/texas-supreme-court-clears-high-speed-rail-eminent-domain-hurdle-113541. Accessed 2026-12-03.
40. Dallas Regional Chamber. Statement from Dale Petroskey regarding Texas Central and Amtrak high-speed rail collaboration. 2023-08-10. https://www.dallaschamber.org/?p=20149. Accessed 2026-12-03.
41. Dallas Regional Chamber. 2025 AFI Brief Talking Points. February 2025. https://www.dallaschamber.org/wp-content/uploads/2025/02/2025-AFI-Brief-Talking-Points.pdf. Accessed 2026-12-03.
42. Texas Legislature Online. Witness lists: SB 421 (86R, House L&RM, 2019-04-25) https://capitol.texas.gov/tlodocs/86R/witlistbill/html/SB00421H.htm; House L&RM 2021-03-30 https://capitol.texas.gov/tlodocs/87R/witlistmtg/html/C3602021033008001.HTM; SB 1601 (84R) https://capitol.texas.gov/tlodocs/84R/witlistbill/html/SB01601S.htm; SB 977 (85R) https://capitol.texas.gov/tlodocs/85R/witlistbill/html/SB00977S.htm; House Transportation HSR subcommittee 2019-04-16 https://capitol.texas.gov/tlodocs/86R/witlistmtg/html/C4702019041608001.HTM; HB 2357 (88R) https://capitol.texas.gov/tlodocs/88R/witlistbill/html/HB02357H.htm; House Transportation 2025-04-17 https://capitol.texas.gov/tlodocs/89R/witlistmtg/html/C4702025041708001.HTM. Accessed 2026-12-03.
43. Collier, K. GOP senator, oil industry clash over proposed eminent domain reforms. Texas Tribune, 2019-03-04. https://www.texastribune.org/2019/03/04/gop-senator-oil-industry-clash-over-proposed-eminent-domain-reforms/. Accessed 2026-12-03.
44. JBJQ Ranch. Complaint against ERCOT, PUC of Texas Docket 50852, with exhibit reproducing Dallas to Houston HSR Draft EIS Section 3.9 (Table 3.9-15, AECOM 2016). Filed 2020-06-11. https://ercot.com/files/docs/2020/06/11/50852_JBJQ_Ranch_Complaint_Against_ERCOT_Pursuant_to_Proc._Rule_22.251.PDF. Accessed 2026-12-03.
45. ERCOT. 2025 Annual Report. 2026-03-19. https://www.ercot.com/files/docs/2026/03/19/2025-ERCOT-Annual-Report-Final-Single-Pages-March-19-2026.pdf (read from data/raw/g9_energy). Accessed 2026-12-03.
