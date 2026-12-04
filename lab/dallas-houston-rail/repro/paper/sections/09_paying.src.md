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

<<TIERS>>

### 9.2 Other revenue

<<OTHER>>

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
[@g10f_25; @g10f_27]. The model draws an issue of $0-5 billion (mode $2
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

<<TAXES_TBL>>

<<TAXES_PROB>>

### 9.8 Sales taxes in the corridor counties only

Applied only in the 22 Houston, Dallas-Fort Worth and Brazos Valley counties,
the same 2% on groceries and gasoline yields {{G9_funding.yields_b.both_2pct_corridor|b1}} a year and covers the
S1 gap in {{G9_funding.S1_reference_fare_tax_backed_3_2.P_covers_both_2pct_corridor|pct}} of draws at a 3.2% borrowing rate. Houston and Dallas already
sit at the 8.25% local sales tax cap [@tx_const_art8], so this would need the
same legal changes as the statewide version plus a new local authority.

### 9.9 Business taxes

<<BUSINESS>>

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
9.7-9.9 assumes this law is repealed or that the line is publicly owned.
