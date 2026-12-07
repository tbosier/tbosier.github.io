## 10. Oil, gas and the people who drive (C10.1, C10.2)

The oil and gas industry is the strongest political force in Texas, so a
fair question about any rail line here is what it would cost that industry
and what it would give it. This section answers with a ledger: every flow of
money the line would move toward or away from the industry, computed from the
same 20,000 draws as the rest of the model, with a mean, a median and a 95%
highest density interval (the shortest range that holds 95% of the draws) for
each row. It starts with the driver, because the industry's loss is the
gasoline drivers stop buying.

### 10.1 What a drive to Dallas costs

A 2024 Toyota Camry LE with the 2.5-liter engine, the last model year sold
without a hybrid, is rated 39 mpg on the highway [@fueleconomy_47090]. At 75
mph that is about {{G9_driving.mpg.at_75mph|f1}} mpg, from rescaling
fueleconomy.gov's speed curve [@fueleconomy_drivehabits] on the assumption
(not from a source) that the label holds at 65 mph. The round trip from
downtown Houston to downtown Dallas is {{G9_driving.round_trip_miles|f0}} miles
by road (OSRM routing on OpenStreetMap; no TxDOT figure was found) [@osrm].
With Texas regular at ${{G9_driving.gas_price.now|f2}} a gallon (EIA, week of
November 30, 2026) [@eia_weekly_tx]:

| Round trip, one car | Low | Central | High |
|---|---|---|---|
| Gasoline only | {{G9_driving.fuel.low|d0}} | {{G9_driving.fuel.central|d0}} | {{G9_driving.fuel.high|d0}} |
| Gasoline, wear and extra depreciation | {{G9_driving.marginal.low|d0}} | {{G9_driving.marginal.central|d0}} | {{G9_driving.marginal.high|d0}} |
| Full cost at the IRS 2025 rate (70 cents a mile) | | {{G9_driving.full.irs_2025|d0}} | |

The low column is 39 mpg at the year's lowest price ($2.32); the high column is
80 mph at the year's highest ($3.96). Wear and depreciation come from AAA's
2025 driving costs [@aaa_ydc_2025_brochure], the full cost from the IRS
mileage rate [@irs_mileage_rates]. To DFW Airport instead of downtown Dallas
the gasoline is about {{G9_driving.fuel_dfw_central|d0}}.

Most people decide on the gasoline. Against {{G9_driving.fuel.central|d0}}, a
$40 fare is $80 round trip for one person, $160 for two and $320 for a family
of four. On full cost a solo traveler comes out ahead on the train at any fare
up to about $165 each way; on gasoline alone, a party of two is better off
driving at any fare above about $11, and a family of four above about $6. The
train's market is the solo business or weekend traveler who values two hours
of free time, and the person who would otherwise fly; families driving to see
relatives are mostly out of reach. The model does not use this calculation
directly (its car diversion is a prior), but it agrees in direction: at $40
the diversion model draws a median
{{G9_fares.S1.one_fare_40.riders_car_y10.1|f1}} million riders from cars in
year ten, against {{G9_fares.S1.one_fare_reference.riders_car_y10.1|f1}}
million at $125.

### 10.2 What drivers and governments gain and lose

Year-10 flows, $ million a year, for the riders who would otherwise have
driven, and for the fuel taxes their cars would have paid. S1 is the
diversion model, S2 the sponsor's forecast with its errors (section 5).

{{@ledger_info_y10}}

Drivers who switch stop buying about
{{G10_ledger.S1.rows.info_fuel_spend.y10_m.median|mm}} of gasoline a year in
S1 ({{G10_ledger.S2.rows.info_fuel_spend.y10_m.median|mm}} in S2) and save
about half again as much in wear [@aaa_ydc_2025_brochure], but they pay the
railway {{G10_ledger.S1.rows.info_fares_drivers.y10_m.median|mm}} in fares.
They spend more, not less. They switch because they value the two hours, the
safety and the free time, and the model's consumer surplus already counts
that gain (section 5). The car is cheaper in cash for almost everyone who
drives today, which is why car diversion is the model's most uncertain input.

Texas loses about {{G10_ledger.S1.rows.info_tx_fuel_tax.y10_m.median|mm}} a
year of motor fuel tax in S1 and
{{G10_ledger.S2.rows.info_tx_fuel_tax.y10_m.median|mm}} in S2, at 20 cents a
gallon [@g10u_10]; jet fuel put into aircraft pays no state motor fuel tax
[@g10u_12]. The federal government loses 18.4 cents a gallon on gasoline and
4.4 cents on commercial jet fuel [@g10u_13]. The gallons are
{{G10_ledger.S1.loss_share_of_tx_gasoline_y10.median|pct}} of Texas gasoline
in S1 and {{G10_ledger.S2.loss_share_of_tx_gasoline_y10.median|pct}} in S2
[@eia_seds_f15], so the state's fuel tax receipts fall by the same share.

Gasoline sellers lose about
{{G10_ledger.S1.rows.info_gas_revenue.y10_m.median|mm}} a year of sales
revenue before tax in S1, and refiners
{{G10_ledger.S1.rows.info_jet_revenue.y10_m.median|mm}} of jet fuel sales.
Revenue overstates the loss, because most of it paid for crude oil and for
running refineries and stations; the ledger in 10.3 counts margins. The full
cost of the car miles avoided, at AAA's 66 cents a mile, is a bound: only a
household that gives up a car saves insurance, registration and the
depreciation that comes with age.

The last rows bound what the energy industry could lose (the full crude value
of the gallons) and what it would pay if the funding gap of section 9 were
closed by a business tax. They are information, not part of the ledger's
totals. The two business-tax rows are present values at the cost of capital,
the gap's basis, and their year-10 column is the levy's first year.

### 10.3 The energy-industry ledger

Each row is a formula applied to each draw of the model. The losses are
margins on fuel not sold: the Gulf Coast refining spread on gasoline and jet
fuel, the Texas wholesale and retail margin on gasoline, and a share of the
crude value. The gains are what the industry's own firms and producers would
get: the travel time and money saved by their staff, their share of wider
economic benefits, and gas burned to make the line's power. Two nets are
shown. The narrow one counts only the staff-travel gain, which is part of the
user benefits the base model already counts. The wide one adds wider economic
benefits, which the base model sets to zero, and gross gas sales, which
overstate the producers' margin. Present values are at 7% over 30 years of
service, like the benefit-cost test; $ million.

S1 is the diversion model. S2 is the sponsor's forecast multiplied by the
ratio of actual to forecast ridership on past rail projects, whose median is
about 0.46 (section 5); it is not the sponsor's ridership. The sponsor's
forecast at face value is shown separately below.

{{@ledger_pv}}

Year 10 of service, $ million a year:

{{@ledger_y10}}

The sponsor's forecast at face value (S2 with the ratio set to 1), $ million:

{{@ledger_face}}

What the numbers say:

1. **The industry's loss is small.** At the median the four loss rows come to
   {{G10_ledger.S1.totals.loss.y10_m.median|mm}} a year in S1,
   {{G10_ledger.S2.totals.loss.y10_m.median|mm}} in S2 and
   {{G10_ledger.S2_face.totals.loss.y10_m.median|mm}} at the sponsor's
   forecast taken at face value, when the line would take
   {{G10_ledger.S2_face.loss_share_of_tx_gasoline_y10.median|pct}} of Texas
   gasoline off the market. The largest single row is the refiners' gasoline
   spread, which is gross of refinery operating cost and so overstates their
   loss. Prices are 2023-2025 monthly medians; in 2026, after attacks on
   tankers in the Persian Gulf, the gasoline spread averaged $0.92 and jet
   $1.45 a gallon, two to two and a half times the medians used
   [@g10u_2; @g10u_6; @g10u_5]. A year like that would double the refining
   rows or more.
2. **The industry probably loses a little on net, and the sign is not
   settled.** Counting only the gain the base model counts, the net is
   positive in {{G10_ledger.S1.P_net_core_pos_pv|pct}} of draws in S1,
   {{G10_ledger.S2.P_net_core_pos_pv|pct}} in S2 and
   {{G10_ledger.S2_face.P_net_core_pos_pv|pct}} at face value (median
   {{G10_ledger.S2_face.totals.net_core.pv_m.median|mm}} in present value).
   Adding wider benefits and gross gas sales raises those shares to
   {{G10_ledger.S1.P_net_wide_pos_pv|pct}},
   {{G10_ledger.S2.P_net_wide_pos_pv|pct}} and
   {{G10_ledger.S2_face.P_net_wide_pos_pv|pct}}. Every 95% interval spans
   zero. The ordering of gains and losses is not a finding; what is a finding
   is the size. Every row is in the tens of millions of dollars a year at
   most, against an industry with 34,059 extraction jobs in Harris County
   alone [@bls_qcew_2024_county].
3. **A business tax would cost the industry as much as the line or more.** If
   the gap left after grants and federal credit were closed by a payroll tax
   in the two metros, oil and gas firms would pay about
   {{G10_ledger.S1.rows.info_tax_payroll_og.y10_m.median|mm}} of it in its
   first year (S1 median), by their 3.7-5.1% share of private wages
   [@bls_qcew_2024_msa]. If it were closed by a franchise-tax surcharge, the
   mining sector, which pays 5.5-16.1% of the franchise tax [@g10g_35], would
   pay about {{G10_ledger.S1.rows.info_tax_franchise_og.y10_m.median|mm}} a
   year. Both are statutory shares; who finally bears a business tax is not
   known (section 9.9). Comparing annual medians (the levy's first year
   against the fuel-margin loss in year 10 of service), the payroll share is
   {{G10_ledger.S1.ratio_payroll_levy_to_loss_y10|f1}} times the loss in S1,
   {{G10_ledger.S2.ratio_payroll_levy_to_loss_y10|f1}} in S2 and
   {{G10_ledger.S2_face.ratio_payroll_levy_to_loss_y10|f1}} at face value; the
   franchise share is {{G10_ledger.S1.ratio_franchise_levy_to_loss_y10|f1}},
   {{G10_ledger.S2.ratio_franchise_levy_to_loss_y10|f1}} and
   {{G10_ledger.S2_face.ratio_franchise_levy_to_loss_y10|f1}} times. More
   riders mean more lost fuel and a smaller gap to fund, so the two move in
   opposite directions. The present values in the table are on different
   bases (the tax at the cost of capital from 2027, the fuel at 7% over the
   years of service) and should not be divided.

Each row's formula, and what it overlaps:

- Gasoline gallons are the model's cars off the road (riders who would have
  driven, divided by car occupancy, times 240 miles, divided by 23.4 mpg)
  [@fhwa_vm1_2024]. Spreads and margins are EIA series: Gulf Coast gasoline
  and jet spot minus WTI, Texas retail minus Gulf Coast spot and taxes
  [@g10u_1; @g10u_2; @g10u_3; @g10u_6].
- Jet fuel is the diverted flyers times 6.0-9.5 gallons a passenger, from the
  FAA's fuel burn per block hour and 2025 Dallas-Houston block times at the
  high end and ICCT's 36 passenger-miles a gallon at the low end
  [@g10u_7; @g10u_8; @g10u_9], times an assumed 30-100% of that fuel actually
  saved: airlines cut flights only as loads fall.
- Crude producers lose an assumed 0-20% of the crude value. No sourced
  elasticity was found; the lost gallons are a fraction of a percent of Texas
  gasoline and Gulf Coast refiners export much of what they make, so
  producers probably sell nearly as much crude either way. The full crude
  value is shown in 10.2 as a bound.
- Gas for the line's power is train energy at 0.036-0.059 kWh a seat-km (the
  upper end is the sponsor's own Draft EIS [@g10g_44]), times 1.0-1.88 for
  stations and facilities (the same table), times 44-85% made from gas (the
  ERCOT average is 44% [@eia_tie_2026_05_13]; added load is met by gas more
  often than average, but no measured share was found), times EIA's average
  gas heat rate of 7,689-7,781 Btu/kWh [@eia_epa_8_1], times Henry Hub at
  $2.2-3.5 [@g10u_14; @g10u_5]. It is gross sales, not margin, and so an
  upper bound.
- Business travel is the model's consumer surplus, times the business share
  of riders (35-65% of air-diverted riders, assumed; 18-26% of car-diverted
  riders, assumed around the sponsor's survey, which puts business at 23% of
  North Texas-Houston trips by all modes in 2017 and 26% in 2050 [@g10g_1]),
  times the energy firms' share
  of business trips, 3-15% (assumed: no source splits these trips by industry;
  oil and gas is 3.6% of Harris County private jobs and the energy and mining
  cluster 9.4% of Houston metro jobs [@g10g_2; @g10g_3]).
- Wider economic benefits are 2-20% of user benefits, below the 10-30% UK
  appraisal finds where it applies [@g10g_14; @g10g_16]. Most measured
  agglomeration effects fade within 45-80 minutes of travel, and a 150-minute
  door-to-door trip is well past that; the UK review concludes that
  long-distance effects "appear to be real but are hard to identify"
  [@g10g_12; @g10g_19]. Oil and gas takes 2-12% of them. The
  base model counts no wider benefits, so this row is a share of a
  sensitivity.
- Hiring is the author's hypothesis (section 10.4), shown in 10.2 as an
  illustration and kept out of the totals: no source sizes any link of the
  chain, so by this study's own rule it is unsized. The illustration is hires
  a year the train makes possible (the chain's lowest and highest products,
  1.2 and 1,175, used as the 5th and 95th percentiles, which makes the tail
  wider than the memo's judgment) times a one-time gain per hire of $1,200 to
  $85,466, from the cost of a hire to the cost of relocating a homeowner
  [@g10g_23; @g10g_24; @g10g_25]. It also overlaps the wider benefits.
- Carbon: the majors' internal carbon prices ($0-135 a tonne) apply to their
  own operations and none to business travel [@g10g_28; @g10g_29; @g10g_30;
  @g10g_31; @g10g_32; @g10g_33]. The row in 10.2 values the avoided emissions
  of energy staff's trips anyway; it is on no one's books and under $1 million
  a year.

Rows not sized, and why:

- **Eminent domain.** The Texas Supreme Court held in *Miles v. Texas
  Central* (2022) that the company is a railroad with the power to condemn
  land [@miles_2022]. The Texas Pipeline Association filed in support of that
  reading because the same rules let pipelines cross private land
  [@miles_amicus_tpa; @g10g_38]. A legislature that narrowed the railroad's
  power could narrow the pipelines' too [@g10g_43]. This is the energy
  industry's best-documented interest in the project, it is about law, and no
  dollar figure for it exists.
- **Construction diesel and materials.** Diesel's share of the construction
  cost was not found in the time available; the named construction contracts
  went to civil and electrical firms, not energy firms.
- **Real estate near stations** owned by energy firms, and **reputation**
  (being seen to back a low-carbon project) were not sized. No energy firm was
  found to have claimed either.

### 10.4 Why the energy industry might want it

The full evidence memo is `notes/g9_energy.md`, with the public positions in
`notes/g10_gains.md`. The case, from strongest to weakest:

- The two metros are specialized in opposite directions. Harris County has
  34,059 oil and gas extraction jobs; Dallas, Tarrant and Collin together have
  5,368. Dallas and Collin have 97,920 computer systems design jobs to Harris
  County's 31,144, and the DFW metro has 2.9 times Houston's software
  developers and 2.5 times its data scientists (these count jobs where people
  work) [@bls_qcew_2024_county; @bls_oews_2025]. Energy companies want
  software and data people; most of those jobs are up the road. That
  complementarity is the structural reason for a fast link, and it is real.
- The author's hypothesis, that tech workers who moved to Dallas or Austin
  from California and New York will not move again to Houston and would
  commute some days a week, fits the evidence without being tested by it.
  About 91,000 Houston-area jobs are held by DFW residents in Census LEHD
  records (home and work addresses, not commuters) [@lehd_lodes_2023]; 12% of
  employees hired since 2020 live more than 50 miles from their employer,
  fully remote workers included, and 30% in the information sector
  [@g10g_26]. Against it: ExxonMobil has expected headquarters staff in the
  office five days a week since 2021, which a 240-mile commute cannot meet
  [@communityimpact_2022_exxon]; Exxon and Chevron are building large
  engineering and data science centers in Bengaluru [@exxon_india_2023;
  @jpt_2025_chevron]; and IRS records show fewer Californians moving to the DFW
  counties in 2023-24 than in 2021-22 (the IRS changed its matching method
  between those years) [@irs_soi_2324; @irs_soi_2122]. As illustration only:
  2,000 workers riding twice a week would be about 370,000 trips a year,
  about 13% of the sponsor's first-year forecast of 2.8 million and 6% of its
  6.5 million for 2029 [@g10g_1].
- Business travel. About 3.7 million business trips a year cross between the
  two regions (2017, all modes) [@g10g_1]. An air day trip costs about $450
  with parking; at the sponsor's assumed fare a rail day trip is $260-360
  before station parking and saves about an hour each way (the fares are in
  different price years, so the gap is indicative). The energy firms' share of
  the riders' consumer surplus is the ledger's largest gain.
- Headquarters consolidation. Exxon left Irving for Spring, Chevron is moving
  from California, and others followed in 2026 [@communityimpact_2022_exxon;
  @ghp_2024_chevron; @ghp_2026_hq]. Consolidation raises the value of a link
  for staff left in North Texas after mergers, and also shows that the largest
  firms have chosen to bring people to Houston rather than run two
  headquarters.
- Weak or negative: energy finance in Dallas (the largest upstream private
  equity fund family checked is in Houston, and the new Dallas exchanges are
  electronic); construction contracts; traction electricity (a few million
  dollars a year to all generators, about 0.1% of ERCOT's load even at the
  sponsor's whole-system figure [@ercot_2025_annual; @g10g_44]); a
  transmission line on the right-of-way (ERCOT's planned path runs through
  East Texas [@ercot_2025_backbone]).

Who has said what. The Greater Houston Partnership and the Dallas Regional
Chamber, whose members include the largest energy firms, support the line and
filed in its favor in *Miles* [@g10g_37; @g10g_40; @miles_amicus_ghp;
@miles_amicus_drc]. No energy trade group or company registered on any of the
high-speed rail bills whose witness lists this study checked (2015 to 2025),
though energy companies registered on general eminent-domain bills heard the
same day [@g10g_42]. No public position by the Texas Oil and Gas Association,
any oil or gas company or any generator was found. On the record this study
found, the industry has been silent on the line, apart from one legal brief
about pipelines.

One more reason, argued here rather than found in a source: the strongest
version of the talent argument is the household. A data scientist whose
spouse works in Dallas, or whose children are in school there, may be a hire
a Houston firm cannot make today, and a 90-minute train would let that
household keep two jobs in two cities on a two- or three-day office schedule.
No source sizes it. If energy firms believe it, the test is cheap: commit to a
corporate pass program or a station sponsorship before construction. This
study found no public record of any doing so.

The inputs of the ledger, with their sources (the browser model lets a reader
change any of them):

{{@ledger_params}}
