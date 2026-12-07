## 9. Paying for it, mechanism by mechanism (C9.1, C9.3, C9.4, C10.3)

Sections 9 and 10 were added after the first eight at the author's request,
with their criteria (G9, G10) written before the numbers. This section takes
each way the line could be paid for in turn. The thing to be paid for is the
capital gap: the present value in 2025, at the draw's private cost of capital,
of construction that 50 years of operating cash does not repay. Its median is
{{G10_funding.S1.gap_b.median|b0}} in the diversion model (S1) and {{G10_funding.S2.gap_b.median|b0}} in the reference-class
model (S2), with 95% highest density intervals of {{G10_funding.S1.gap_b.hdi_lo|b0}}-{{G10_funding.S1.gap_b.hdi_hi|b0}} and
{{G10_funding.S2.gap_b.hdi_lo|b0}}-{{G10_funding.S2.gap_b.hdi_hi|b0}}.

| Mechanism | Present value, S1 median (mean) | Share of the S1 gap, median | New money, or who carries it |
|---|---|---|---|
| Fares and other revenue (9.1, 9.2) | already netted out of the gap | | riders |
| Federal grant (9.3) | {{G10_funding.S1.grant_pv_b.median|b1}} ({{G10_funding.S1.grant_pv_b.mean|b1}}) | {{G10_funding.S1.grant_share_of_gap.median|pc0}} | federal taxpayers |
| Federal RRIF loan, interest saving (9.4) | {{G10_funding.S1.rrif_pv_b.median|b1}} ({{G10_funding.S1.rrif_pv_b.mean|b1}}) | {{G10_funding.S1.rrif_share_of_gap.median|pc0}} | federal taxpayers carry default risk |
| Tax-exempt private activity bonds, interest saving (9.4) | {{G10_funding.S1.pab_pv_b.median|b1}} ({{G10_funding.S1.pab_pv_b.mean|b1}}) | {{G10_funding.S1.pab_share_of_gap.median|pc0}} | federal income tax not collected |
| Private equity and foreign lenders (9.5) | $0 | 0% | financing, already priced in the cost of capital |
| Value capture at stations (9.6) | inside the gap: {{G10_funding.S1.vc_in_gap_b.median|b1}} | | station-area owners, or city general funds |
| Availability-payment partnership (9.5) | $0 | 0% | future taxpayers; barred for a private operator |
| All non-tax mechanisms together | {{G10_funding.S1.total_pv_b.median|b1}} ({{G10_funding.S1.total_pv_b.mean|b1}}) | {{G10_funding.S1.total_share_of_gap.median|pc0}} | |
| What is left for taxes (9.7-9.9) | {{G10_funding.S1.rest_b.median|b0}} | | |

The non-tax mechanisms cover the whole gap in {{G10_funding.S1.P_stack_covers|pct}} of S1 draws and
{{G10_funding.S2.P_stack_covers|pct}} of S2 draws; their 95% interval in S1 runs from
{{G10_funding.S1.total_share_of_gap.hdi_lo|pc0}} to {{G10_funding.S1.total_share_of_gap.hdi_hi|pc0}} of the gap. What remains would take a payroll levy in the
Houston and Dallas-Fort Worth metros of about {{G10_funding.S1.payroll_rate_for_rest_pct.median|f2}}% (S1 median; 95% interval
{{G10_funding.S1.payroll_rate_for_rest_pct.hdi_lo|f2}}-{{G10_funding.S1.payroll_rate_for_rest_pct.hdi_hi|f2}}%), or a statewide grocery tax of about {{G10_funding.S1.grocery_rate_for_rest_pct.median|f1}}%, collected for 30
years and discounted at the same private rate. Sections 9.7-9.9 work the taxes
at a 3.2% public borrowing rate instead, which makes them look cheaper. Every
figure in this section is a present-value match, not a bond plan: no
debt-service schedule or coverage test was built.

### 9.1 Fares

Riders are split into business, leisure and income-qualified travelers, each
with its own price sensitivity, and first class is offered as an upgrade
inside the train. The split is calibrated so that, at one common fare, riders
and the overall fare elasticity equal the main model's exactly (tested). The
anchors are sourced: business is 23-26% of the corridor's trips (the sponsor's
survey), leisure travelers are 1.8 to 3 times as price sensitive as business
travelers (UK rail and short-haul air reviews), Brightline sells Premium to 17%
of long-distance riders at about $56 over its standard fare (while its Premium
cars sold out, so that share understates demand), 15-41% of eligible people
enroll in income-qualified transit fares (ORCA LIFT, NYC Fair Fares),
administration runs about $18 a year per enrollee (NYC Fair Fares) to $87 (King
County's subsidized annual pass), spread here over an assumed 3-6 intercity
trips a year, and a first-class seat takes the room of 1.77 standard seats in
Texas Central's car layout. With a first-class fare the operator is assumed to
size the premium cabin to demand, so capacity is counted against an
all-economy train of 424 seats instead of the planned 376. How closely
riders treat the two cabins as substitutes has no source and is a labeled
assumption; treating them as unrelated products invents riders and is shown
as a bound. Non-fare revenue is per rider here (Brightline's $4.52 to $9.56)
instead of a share of the fare, so a $40 fare does not shrink it.

| Diversion model (S1) | Riders, yr 10 | First class | Avg fare | Running costs covered | Ratio | P(V3) |
|---|---|---|---|---|---|---|
| One fare, $125 | {{G9_fares.S1.one_fare_reference.riders_y10.1|f1}}M | | {{G9_fares.S1.one_fare_reference.avg_fare_y10.1|d0}} | {{G9_fares.S1.one_fare_reference.P_V1|pct}} | {{G9_fares.S1.one_fare_reference.bcr.1|f2}} | {{G9_fares.S1.one_fare_reference.P_V3|pct}} |
| One fare, $40 | {{G9_fares.S1.one_fare_40.riders_y10.1|f1}}M | | {{G9_fares.S1.one_fare_40.avg_fare_y10.1|d0}} | {{G9_fares.S1.one_fare_40.P_V1|pct}} | {{G9_fares.S1.one_fare_40.bcr.1|f2}} | {{G9_fares.S1.one_fare_40.P_V3|pct}} |
| $40, $20 income card | {{G9_fares.S1.proposal_40_20.riders_y10.1|f1}}M | | {{G9_fares.S1.proposal_40_20.avg_fare_y10.1|d0}} | {{G9_fares.S1.proposal_40_20.P_V1|pct}} | {{G9_fares.S1.proposal_40_20.bcr.1|f2}} | {{G9_fares.S1.proposal_40_20.P_V3|pct}} |
| $40, $20 card, first class $75 | {{G9_fares.S1.proposal_40_20_first_75.riders_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_75.riders_first_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_75.avg_fare_y10.1|d0}} | {{G9_fares.S1.proposal_40_20_first_75.P_V1|pct}} | {{G9_fares.S1.proposal_40_20_first_75.bcr.1|f2}} | {{G9_fares.S1.proposal_40_20_first_75.P_V3|pct}} |
| $40, $20 card, first class $120 | {{G9_fares.S1.proposal_40_20_first_120.riders_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_120.riders_first_y10.1|f1}}M | {{G9_fares.S1.proposal_40_20_first_120.avg_fare_y10.1|d0}} | {{G9_fares.S1.proposal_40_20_first_120.P_V1|pct}} | {{G9_fares.S1.proposal_40_20_first_120.bcr.1|f2}} | {{G9_fares.S1.proposal_40_20_first_120.P_V3|pct}} |
| Best tested for running costs: {{G9_fares.S1.best_for_v1.F_std|d0}}, half price card, first {{G9_fares.S1.best_for_v1.F_first|d0}} | {{G9_fares.S1.best_for_v1.riders_y10.1|f1}}M | {{G9_fares.S1.best_for_v1.riders_first_y10.1|f1}}M | {{G9_fares.S1.best_for_v1.avg_fare_y10.1|d0}} | {{G9_fares.S1.best_for_v1.P_V1|pct}} | {{G9_fares.S1.best_for_v1.bcr.1|f2}} | {{G9_fares.S1.best_for_v1.P_V3|pct}} |

| Reference class (S2) | Riders, yr 10 | First class | Avg fare | Running costs covered | Ratio | P(V3) |
|---|---|---|---|---|---|---|
| One fare, sponsor's $130-180 | {{G9_fares.S2.one_fare_reference.riders_y10.1|f1}}M | | {{G9_fares.S2.one_fare_reference.avg_fare_y10.1|d0}} | {{G9_fares.S2.one_fare_reference.P_V1|pct}} | {{G9_fares.S2.one_fare_reference.bcr.1|f2}} | {{G9_fares.S2.one_fare_reference.P_V3|pct}} |
| One fare, $40 | {{G9_fares.S2.one_fare_40.riders_y10.1|f1}}M | | {{G9_fares.S2.one_fare_40.avg_fare_y10.1|d0}} | {{G9_fares.S2.one_fare_40.P_V1|pct}} | {{G9_fares.S2.one_fare_40.bcr.1|f2}} | {{G9_fares.S2.one_fare_40.P_V3|pct}} |
| $40, $20 card, first class $75 | {{G9_fares.S2.proposal_40_20_first_75.riders_y10.1|f1}}M | {{G9_fares.S2.proposal_40_20_first_75.riders_first_y10.1|f1}}M | {{G9_fares.S2.proposal_40_20_first_75.avg_fare_y10.1|d0}} | {{G9_fares.S2.proposal_40_20_first_75.P_V1|pct}} | {{G9_fares.S2.proposal_40_20_first_75.bcr.1|f2}} | {{G9_fares.S2.proposal_40_20_first_75.P_V3|pct}} |
| Best tested for running costs: {{G9_fares.S2.best_for_v1.F_std|d0}}, half price card, first {{G9_fares.S2.best_for_v1.F_first|d0}} | {{G9_fares.S2.best_for_v1.riders_y10.1|f1}}M | {{G9_fares.S2.best_for_v1.riders_first_y10.1|f1}}M | {{G9_fares.S2.best_for_v1.avg_fare_y10.1|d0}} | {{G9_fares.S2.best_for_v1.P_V1|pct}} | {{G9_fares.S2.best_for_v1.bcr.1|f2}} | {{G9_fares.S2.best_for_v1.P_V3|pct}} |

"Running costs covered" is the operating test (V1). Construction is repaid in
none of these structures (P(V2) below 1% in every row). What the tables say:

- A $40 fare roughly doubles ridership and lifts the social ratio a little,
  because a cheaper ticket serves more people at nearly the same cost. It also
  turns the operating test from likely to unlikely. At $40 the public would be
  paying to run the trains as well as to build them.
- The $20 income-qualified card adds about {{G9_fares.S1.proposal_40_20.riders_low_y10.1|f1}} million discounted trips a year
  in S1. It barely moves ridership or the social ratio, and it costs the
  operating test ({{G9_fares.S1.one_fare_40.P_V1|pct}} to {{G9_fares.S1.proposal_40_20.P_V1|pct}} of draws), through the
  discount itself, leakage to people who are not eligible, and administration
  (an assumed $3-30 a discounted trip).
- First class earns its space. Added to the $40 and $20 fares at $75, it
  carries about a quarter of riders and lifts the operating test from
  {{G9_fares.S1.proposal_40_20.P_V1|pct}} to {{G9_fares.S1.proposal_40_20_first_75.P_V1|pct}} of draws. At $120 it carries
  fewer and brings in less fare revenue, but the operating test does better still,
  because each first-class seat takes the room of 1.77 standard seats and
  costs more to serve. Price discrimination at a higher standard fare helps
  the operating and social tests a little at once: the best structure tested
  ({{G9_fares.S1.best_for_v1.F_std|d0}} standard, half price with the income card, {{G9_fares.S1.best_for_v1.F_first|d0}} first class)
  covers running costs in {{G9_fares.S1.best_for_v1.P_V1|pct}} of S1 draws against {{G9_fares.S1.one_fare_reference.P_V1|pct}} for one fare.
  It does not touch the construction gap.
- If the two cabins are treated as unrelated products, the $75 first-class
  case gains {{G9_fares.S1.proposal_first_75_nest_1.riders_y10.1|f1}} million riders against {{G9_fares.S1.proposal_40_20_first_75.riders_y10.1|f1}} million; that
  gap is a modeling artifact, not evidence.
- Ratios in this section come from a model in which business travelers are
  less price sensitive, so they sit a little above the main results (section
  8); compare rows within a table, not across sections. The first-class
  calibration uses Brightline's sales while its Premium cars were full, so
  first-class demand here is, if anything, understated.

### 9.2 Other revenue

Year-ten revenue beyond tickets at the $40/$20/$75 structure, S1 medians:
food, parking, sponsorship, advertising and other station sales
{{G9_fares.S1.extras_y10_m.ancillary.1|m0}} (Brightline's $4.52-9.56 per rider; station naming
deals, $0.2-1.0 million a year each in transit, would sit inside its
sponsorship line and are not added again); a co-brand credit card
{{G9_fares.S1.extras_y10_m.card.1|m0}} (assumed 0-25% of what American Airlines receives per
passenger from its card partner, $27.68; Brightline's Capital One terms are not
public; part of an airline's card income buys award seats that displace paid
fares, and that is not deducted, so this is an upper range); fiber on the
right-of-way {{G9_fares.S1.extras_y10_m.fiber.1|m0}} (state DOT and MBTA rate cards,
$488-18,480 a mile a year). A transmission tenant is set to zero: ERCOT's
planned 765-kV path to Houston does not follow this alignment (if one
appeared, 240 miles at $7,920-21,700 a mile would be $1.9-5.2 million a year).
The total is about {{G9_fares.S1.extras_y10_m.total.1|m0}} a year. It matters for the operating
test: without the card and the fiber lease the $40 proposal covers running
costs in {{G9_fares.S1.proposal_first_75_no_extras.P_V1|pct}} of draws instead of {{G9_fares.S1.proposal_40_20_first_75.P_V1|pct}}. Against a construction
gap of tens of billions it is a rounding error. The social test leaves these
payments out, as it leaves out the ancillary revenue in the main model: most
of them are transfers that would be spent elsewhere.

A card program is worth more if the railway is part of a larger loyalty
network (an airline partner, a hotel group) than as a single 240-mile line.
None of the airline figures transfer directly.

### 9.3 Federal grants

The Infrastructure Investment and Jobs Act gave the Federal-State Partnership
for Intercity Passenger Rail $36 billion in advance appropriations for fiscal
2022-2026, with at most $24 billion for the Northeast Corridor
[@g10f_1]. The two largest high-speed rail awards from the rest, both in
December 2023, were $3.07 billion to California and $3.0 billion to Brightline
West [@g10f_3; @g10f_7]. California's money, about $4 billion with a 2010
grant, was terminated on July 16, 2025 [@g10f_4]. This corridor's own $63.9
million Corridor ID grant to Amtrak was terminated on April 14, 2025, with
USDOT calling the project's underwriting "a waste of taxpayer funds"
[@g10f_8; @g10s_12]. The program received $65 million of new money for fiscal
2026, the fiscal 2027 budget request is $0, and the House reauthorization bill
would authorize $18.5 billion for 2027-2031 without advance appropriations
[@g10f_6; @g10f_12; @g10f_13]. Texas's share of the August 2026 awards, more
than $756 million, went to grade separations [@g10f_10].

The model gives a grant a 30% chance of happening and, if it happens, a size
spread evenly from $1 billion to $4 billion, paid at mid-construction. Both
numbers are judgments, not sources. The median grant is therefore zero; the
mean is {{G10_funding.S1.grant_pv_b.mean|b1}} in present value. Federal law caps the federal share
of such a project at 80% of its cost [@g10f_2], which does not bind here. Who
pays: federal taxpayers.

### 9.4 Federal loans and tax-exempt bonds

A loan does not close a gap. It lowers the cost of the money borrowed. A
Railroad Rehabilitation and Improvement Financing loan is priced at the
Treasury rate of similar maturity, with terms up to 75 years after completion
and $35 billion of total credit outstanding [@g10f_16]. The 30-year
inflation-indexed Treasury yield was 3.25% on December 1, 2026 [@g10f_18]. For
a level-payment loan of size L at that rate over 35 years, the saving against
the draw's private cost of capital w is L(1 - AF(w)/AF(3.25%)), where AF is
the annuity factor. Brightline West's $6 billion RRIF request was still
pending in late October 2026 [@g10f_20]; no application by Texas Central or
its successor was found. The loan size is drawn from a triangle on $0-12
billion with its mode at $6 billion (assumed). The saving is an upper bound,
because it treats the whole private cost of capital, equity premium included,
as the alternative. Federal taxpayers carry the default risk.

Private activity bonds let a private line borrow tax-free. The USDOT pool is
capped at $30 billion, and $5.19 billion was unallocated in January 2024
[@g10f_22; @g10f_23]; a line faster than 150 mph has a second route, through
the state's own bond cap at 25% of the issue [@g10f_24]. Brightline West holds
$3.5 billion of allocation and Brightline Florida issued $2.2 billion in 2024
[@g10f_7; @g10f_25]. That precedent cuts both ways: the Florida bonds were cut
to CCC+ in February 2026 after the debt service reserve was tapped, and 17 of
Brightline's parent companies filed for Chapter 11 on September 24, 2026
[@g10f_25; @g10f_28]. The model draws an issue of $0-5 billion (mode $2
billion) and a present-value saving of 0-21.7% of principal (assumed; no
published spread for comparable bonds was found). The cost falls on federal
income tax not collected. Both savings overlap the model's sensitivity with all
capital at a 3.2% Treasury rate (section 8), which is their ceiling, and must
not be added to it.

### 9.5 Private capital and availability payments

Equity and private loans decide who carries the risk, not whether fares repay
construction. Investors expect their money back with a return, and that
return is already in the model's 4-8% real cost of capital. Texas Central
raised $40 million of equity from Japan's JOIN in 2015 and a loan facility of
up to $300 million from JBIC and JOIN in 2018 [@g10f_30; @g10f_31]. JOIN's own
review for Japan's transport ministry reports $367.5 million invested and a
total loss booked in fiscal 2023, and says demand and cost risks were
recognized from the start [@g10s_20]. The Japanese investors were bought out
in January 2025 [@g10f_8]. The lead investor said in August 2025 that the
project "still needs financing before construction can begin" [@g10f_19].

An availability-payment partnership moves the public cost into the future: a
private partner builds and runs the line and the public pays a fixed sum each
year it is available, keeping the revenue risk. Florida's I-595 and Maryland's
Purple Line are the American examples; the Purple Line contract rose from
$5.59 billion to $9.28 billion after the first builder left
[@g10f_46; @g10f_47; @g10f_48]. Under current Texas law the state could not
make such payments to a line run by a private company (9.10). Neither
mechanism closes any of the gap, and both are set to zero.

### 9.6 Value capture around stations

Texas has three tools: tax increment reinvestment zones (Tax Code chapter 311),
public improvement districts (Local Government Code chapter 372, which can pay
for "mass transportation facilities") and transportation reinvestment zones
(Transportation Code section 222.108, which can pay for a rail depot)
[@g10f_33; @g10f_34; @g10f_35]. Texas had 527 active zones raising $3.3
billion in 2025 [@g10f_37]. Houston's downtown zone budgets about $28 million a
year and Memorial Heights about $17 million, after 25-30 years of growth
[@g10f_38; @g10f_39; @g10f_40]. A meta-analysis finds homes within a quarter
mile of a rail station priced 4.2% above the rest and commercial property
16.4% above [@g10f_43]; homes nearest Brightline's Florida stations carry
about a 9% premium [@g10f_44].

The base model already counts value capture inside the gap, drawn from $0-2
billion in present value (median {{G10_funding.S1.vc_in_gap_b.median|b1}}). The evidence supports less:
about $0-0.6 billion for three stations, counting only uplift the line causes
plus development on the sponsor's own land (notes/g10_funding_more.md). The
model keeps the wider range because its rule is to take the railway's side
where the evidence is thin. A zone that captures all growth near a station, not
just growth the line causes, spends tax that would otherwise reach the city's
general fund. The Houston terminal sits at the former Northwest Mall, outside
the downtown core, and the Brazos Valley station is rural; those are the
station types where uplift has been weakest (section 11).

### 9.7 Statewide sales taxes on groceries and gasoline

Annual yields at today's prices, assuming no one changes what they buy (an
upper bound):

| Tax | A year |
|---|---|
| 2% on groceries, statewide, less SNAP purchases | {{G9_funding.yields_b.grocery_2pct_state|b1}} ({{G9_funding.yields_b.interval_grocery_2pct_state.0|b1}}-{{G9_funding.yields_b.interval_grocery_2pct_state.2|b1}}) |
| 2% on gasoline, statewide | {{G9_funding.yields_b.gasoline_2pct_state|b1}} ({{G9_funding.yields_b.interval_gasoline_2pct_state.0|b1}}-{{G9_funding.yields_b.interval_gasoline_2pct_state.2|b1}}) |
| Both, statewide | {{G9_funding.yields_b.both_2pct_state|b1}} |
| Both, only in the 22 Houston, DFW and Brazos counties ({{G9_funding.yields_b.corridor_pop_share|pc0}} of Texans) | {{G9_funding.yields_b.both_2pct_corridor|b1}} |
| A 25% surcharge on the franchise (business margins) tax | {{G9_funding.yields_b.franchise_25pct_surcharge|b1}} |
| Portland TriMet's 0.82% payroll tax on private wages in the Houston and DFW metros | {{G9_funding.yields_b.payroll_trimet_rate_two_metros|b1}} ({{G9_funding.yields_b.interval_payroll_trimet_rate_two_metros.2|b1}} on all wages) |

The grocery base is the Comptroller's own valuation of the food exemption
($4.30 billion of state tax in fiscal 2025, so about $68.8 billion of
spending) less SNAP purchases, which federal rules keep untaxed (about
{{G9_funding.yields_b.snap_carveout_b|b1}} a year, USDA, August 2026 times twelve); the low end
uses the BLS spending survey instead. Gasoline is FHWA's 14.08 billion gallons at the current price, with the
year's lowest and highest prices as the range; the
franchise tax raised $7.08 billion in fiscal 2025; private wages in the two
metros were $527 billion in 2024 (BLS QCEW).

Collected for 30 years from 2027, growing 1-2% a year in real terms
(assumed), and discounted at a 3.2% real rate, the tax's present value is set
against the construction gap net of 50 years of operating cash. This is a
present-value match, not a bond plan: no debt-service schedule or coverage
test was built. At the study's main fares:

| | S1 | S2 |
|---|---|---|
| Construction gap (present value, 2025) | {{G9_funding.S1_reference_fare_tax_backed_3_2.gap_b.1|b0}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.gap_b.1|b0}} |
| Share of draws in which statewide 2% on both covers it | {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_state|pct}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.P_covers_both_2pct_state|pct}} |
| Same, if the base does not grow | {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_state_no_growth|pct}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.P_covers_both_2pct_state_no_growth|pct}} |
| Same, corridor counties only | {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_corridor|pct}} | {{G9_funding.S2_reference_fare_tax_backed_3_2.P_covers_both_2pct_corridor|pct}} |
| Grocery-only rate that closes the median gap | {{G9_funding.S1_reference_fare_tax_backed_3_2.rate_needed_grocery_pct.1|f1}}% | {{G9_funding.S2_reference_fare_tax_backed_3_2.rate_needed_grocery_pct.1|f1}}% |
| Franchise tax surcharge that closes it | {{G9_funding.S1_reference_fare_tax_backed_3_2.franchise_surcharge_needed_pct.1|f0}}% | {{G9_funding.S2_reference_fare_tax_backed_3_2.franchise_surcharge_needed_pct.1|f0}}% |
| Payroll tax rate in the two metros that closes it | {{G9_funding.S1_reference_fare_tax_backed_3_2.payroll_rate_needed_pct.1|f2}}% | {{G9_funding.S2_reference_fare_tax_backed_3_2.payroll_rate_needed_pct.1|f2}}% |
| Median ratio, with each public dollar (construction and operating shortfall, at the social rate) costing $1.25 | {{G9_funding.S1_reference_fare_tax_backed_3_2.bcr_mcpf_1_25.1|f2}} (from {{G9_funding.S1_reference_fare_tax_backed_3_2.bcr.1|f2}}) | {{G9_funding.S2_reference_fare_tax_backed_3_2.bcr_mcpf_1_25.1|f2}} (from {{G9_funding.S2_reference_fare_tax_backed_3_2.bcr.1|f2}}) |

With the $40 proposal the gap grows to {{G9_funding.S1_proposal_tax_backed_3_2.gap_b.1|b0}} (S1), because the public also
covers operating losses.

So enough money exists. Thirty years of a statewide 2% tax on groceries and
gasoline would match the gap in most draws; a payroll tax in the two metros of
about a quarter to a third of a percent closes the median gap, and Portland's
0.82% closes it in every draw. That answers a different question from the one this study
asks. A tax decides who pays. It does not make the benefits larger than the
costs; raising public money has its own cost (OMB Circular A-94 uses 25 cents
on the dollar), so the ratio falls. Three practical problems follow:

- Gasoline money cannot go to rail. Article 8, Section 7-a of the Texas
  Constitution dedicates all taxes on motor fuels to roads and schools, and the
  Comptroller reads a sales tax on fuel the same way. It would take a
  constitutional amendment.
- Groceries and motor fuel are exempt from sales tax today. Taxing groceries
  may need a two-thirds vote under Article 8, Section 19 (untested), SNAP
  purchases must stay untaxed under federal rules, and Houston and Dallas
  already sit at the 8.25% cap.
- Who pays. A 2% grocery tax would cost the poorest fifth of Texas households
  about {{G9_funding.incidence_pct_income.grocery_2pct.0|f2}}% of income and the richest fifth
  {{G9_funding.incidence_pct_income.grocery_2pct.4|f2}}% (scaled from the Comptroller's incidence study
  of the food exemption, which includes SNAP purchases, so the poorest fifth's
  figure is an upper bound); gasoline,
  {{G9_funding.incidence_pct_income.gasoline_2pct.0|f2}}% and {{G9_funding.incidence_pct_income.gasoline_2pct.4|f2}}%. The households that would
  carry the heaviest burden relative to income are the least likely to ride,
  and a $20 fare for the poorest riders does not offset that.

### 9.8 Sales taxes in the corridor counties only

Applied only in the 22 Houston, Dallas-Fort Worth and Brazos Valley counties,
the same 2% on groceries and gasoline yields {{G9_funding.yields_b.both_2pct_corridor|b1}} a year and covers the
S1 gap in {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_corridor|pct}} of draws at a 3.2% borrowing rate. Houston and Dallas already
sit at the 8.25% local sales tax cap (9.7), so this would need the
same legal changes as the statewide version plus a new local authority.

### 9.9 Business taxes

A business tax is the better-precedented route. London paid for part of
Crossrail with a 2% supplement on larger business properties (about £4
billion), Paris funds its transit with a payroll tax of up to 3.2%, Portland's
TriMet with 0.82%, and Washington's Silver Line put 14% of its first phase on a
commercial property district. A payroll levy of about a quarter to a third of a
percent in the two metro areas closes the median gap; at Portland's 0.82% it
covers the gap in {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_payroll_trimet_rate_two_metros|pct}} of draws. The
standard result in public finance is that a payroll tax is paid largely by
workers through lower wages; no income incidence was computed here for the
payroll or franchise options. This study found no Texas law that lets a county or
transit authority levy a general payroll tax, and whether the constitution's
ban on a personal income tax (Article 8, section 24-a, adopted in 2019) would
reach a tax on wages is a question for counsel [@tx_const_art8].
Oil and gas would carry a small part of either business tax: mining is about
6.3% of Texas franchise tax collections and oil and gas about 3.9% of private
wages in the two metros [@txcpa_incidence_2025; @bls_qcew_2024_msa] (section 10.3 puts a number on it).

### 9.10 Texas law: state money is barred

Transportation Code section 199.003, in force since September 1, 2017, says
"the legislature may not appropriate money to pay for a cost of planning,
facility construction or maintenance, or security for, promotion of, or
operation of, high-speed rail operated by a private entity" and that "a state
agency may not accept or use state money" for those costs [@g10f_50; @g10s_15].
Every state budget since 2018-19 has repeated it as a rider on the
Department of Transportation; in 2026-27 it is Rider 38 [@g10f_51; @g10s_17].
House Bill 270, filed in November 2026 for the 90th Legislature, would repeal
section 199.003 effective September 1, 2027; it has only been introduced
[@g10f_52]. Two constitutional limits apply to any state or local payment to a
private railroad: Article 3, sections 51 and 52(a), which forbid grants of
public money to private corporations except for a public purpose with
adequate controls [@g10f_36]. Whether the state could pass federal grant money
through to the line under section 199.003, and whether a city could pay zone
increment to it under section 52, are questions for counsel. Every state tax in
9.7-9.9 assumes this law is repealed or that the line is publicly operated;
public ownership alone would not satisfy it if a private company ran the trains.
