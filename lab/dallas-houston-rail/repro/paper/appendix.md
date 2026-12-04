# Mathematical appendix

Every equation here is implemented in `src/hsr/`. File and function names are
given with each block. Money is real 2024 dollars. Year t = 0 is 2025 and
flows occur at the end of each year. Each quantity is computed for every
Monte Carlo draw i; the index i is dropped below.

## A1. Discounting and debt (`finance.py`)

Level-payment annuity factor and debt service on principal K at rate r over
n years:

```
a(r, n) = r / (1 - (1 + r)^(-n)),      a(0, n) = 1/n
D       = K a(r, n)
```

Present value of a flow x_t at rate r: `PV = sum_t x_t (1 + r)^(-t)`.

## A2. Air-rail share curve (`air_curve.py`)

For city pair observation j with rail time T_j (hours) and rail share s_j of
the air-plus-rail market:

```
y_j = logit(s_j) = a + b (T_j - 2.5) + e_j,    e_j ~ N(0, sigma^2)
```

Prior, Normal-Inverse-Gamma:

```
(a, b) | sigma^2 ~ N(m0, sigma^2 V0),   m0 = (0, 0),  V0 = diag(4, 4)
sigma^2          ~ InvGamma(a0 = 2, b0 = 0.5)
```

With design matrix X = [1, T - 2.5], the posterior is conjugate:

```
Vn = (V0^-1 + X'X)^-1
mn = Vn (V0^-1 m0 + X'y)
an = a0 + J/2
bn = b0 + (y'y + m0' V0^-1 m0 - mn' Vn^-1 mn) / 2
```

The posterior predictive at a new time T_new is Student-t on the logit scale
with 2 an degrees of freedom, location x_new' mn and scale
sqrt(bn/an (1 + x_new' Vn x_new)), where x_new = (1, T_new - 2.5). Draws are mapped back with
the inverse logit. Validation holds out every observation of one city pair at
a time.

## A3. Markets and timeline (`model.py`)

```
N_air(t) = A_2025 (1 + g)^t m,      N_car(t) = C_2025 (1 + g)^t m
```

m is the demand multiplier (1 except in the frontier grid). Construction starts
in year t_s = round(U(3, 6)) and lasts D = round(U(6, 10)) years. It opens after
year t_o = t_s + D. The operating year is k = t - t_o, and the ramp-up factor is
rho_k = 0.50, 0.75 and 0.90 for k = 1, 2, 3, then 1 [@fra_feis_2020_appj].

## A4. Diversion shares at the reference fare

S1 (diversion):

```
s_air,0 = draw from the A2 predictive at T_new = 1.40 + U(0, 0.75)
s_car,0 ~ Beta(3, 17)
```

S2 (reference class): with L(t) the sponsor's path (6.5M in 2029 growing
geometrically to 13.6M in 2050 [@fra_feis_2020_appj]) and q lognormal with mean 0.605 and SD 0.524
(all 27 projects in Flyvbjerg, Holm and Buhl 2005; the 25-project sensitivity
uses mean 0.486, SD 0.281 [@flyvbjerg_2005]),

```
R_ref(t) = L(t) q m
R_a(t)   = min(0.14 R_ref(t), 0.97 N_air(t))
s_air,0  = R_a / N_air
s_car,0  = (0.87 R_ref - R_a) / N_car
induced share = 0.13
```

## A5. Fare response and consumer surplus

Segment m in {air, car} chooses between the train and its old mode with a
binary logit. The two segments share one cost coefficient lambda > 0:

```
s_m(F) = 1 / (1 + exp(-(alpha_m - lambda F)))
```

Calibration at the reference fare F0 (S1: $125, an analyst choice; S2: the
sponsor's assumed fare, a draw from U(130, 180) per draw [@fra_feis_2020_appj], times 1.28 in the
2017-dollar sensitivity), given an elasticity draw epsilon ~ N(-0.9, 0.42)
truncated to [-2, -0.2] [@wardman_shires_2003]:

```
w        = sum_m R_m,0 (1 - s_m,0) / sum_m R_m,0,     R_m,0 = N_m s_m,0
lambda   = -epsilon / (F0 w)
alpha_m  = logit(s_m,0) + lambda F0
```

This makes the aggregate own-fare elasticity of diverted riders equal epsilon
at F0, since dR_m/dF = -lambda R_m (1 - s_m). Note that lambda is proportional
to 1/F0, so for fixed shares and elasticity the dollar value of consumer
surplus scales with the reference fare. Section 8 of the paper reports that
dependence. The test
`test_fare_elasticity_matches_sampled_value` checks it numerically.

Riders, with induced share phi:

```
R_div = sum_m N_m s_m(F)
R_ind = R_div phi / (1 - phi)
R     = rho_k (R_div + R_ind)
```

Consumer surplus is the logit log-sum, measured from the old mode. Induced
riders are the fixed multiple phi/(1 - phi) of diverted riders at every fare,
so the surplus consistent with total demand scales the same way:

```
CS_div = sum_m (N_m / lambda) ln(1 + exp(alpha_m - lambda F))
CS     = rho_k CS_div / (1 - phi)
```

By the envelope theorem dCS_div/dF = -R_div, so dCS/dF = -R. The test
`test_consumer_surplus_derivative_is_minus_ridership` checks this in both
structures with induced trips included.

## A6. Service and operating cost

Trains per day each direction, with seats S = 376 [@fra_feis_2020_appj] and maximum load factor 0.70:

```
n(t) = max(n_min, R(t) / (365 * 2 * S * 0.70))
TM(t) = 2 n(t) 365 L                      (train-miles)
OM(t) = c_inf L + c_tm TM + c_pax R
```

Rolling stock is bought, not accrued. With fleet(t) = 15 max(1, n(t)/36) and
M(t) its running maximum, purchases are M(t) - M(t-1) (the opening 15 are in K) [@fra_feis_2020_vol1],
and every purchase is repeated 30 years later as a replacement:

```
RS(t) = P_set [ (M(t) - M(t-1)) + (M(t-30) - M(t-31)) ]
```

Revenue is `Rev = R F (1 + a)`, where a is the ancillary share.

## A7. Capital

```
K = E (1 + o)
E ~ U(28, 42) $B
o ~ N(0.447, 0.384) truncated to [-0.2, 2.5]
capex_t = K / D   for t_s < t <= t_o
```

In the frontier grid, K is set directly as the as-built cost and no overrun is
applied.

## A8. The three tests

At the real cost of capital w over H_f = 50 years of operation:

```
V1:  PV_w(Rev - OM - RS) > 0
V2:  PV_w(Rev - OM - RS) + VC (1 + w)^(-t_o) - PV_w(capex) > 0
```

At the social rate r (0.07, or 0.031 in sensitivity) over H_s = 30 years [@usdot_bca_2025_12; @usdot_bca_2024_11]:

```
crash(t) = R_car(t) rho_k (240 / occupancy) c_crash
resid    = 0.85 c K max(0, 1 - H_s / 75) (1 + r)^(-(t_o + H_s)),   c ~ U(0.6, 0.9)
B        = PV_r(CS) + PV_r(R F) + PV_r(crash) + PV_r(u CS) + resid
C        = PV_r(capex) + PV_r(OM + RS)
V3:  B / C > 1
```

c is the share of all-in capital that is construction; 0.85 is the civil share
of construction in the FEIS [@fra_feis_2020_vol2]. u is the wider-benefit uplift (0 in the base case, 0.2 in sensitivity). Fare
revenue appears in B because CS is measured net of the fare. The sum
CS + R F is what riders would be willing to pay.

## A9. Energy and emissions

```
seat-km = TM 1.609344 S
GWh     = seat-km e / 10^6,                e ~ U(0.036, 0.050) kWh per seat-km
sales   = GWh 10^3 p,                      p ~ U(34, 63.5) $/MWh
CO2 net = (VMT_avoided / 23.4) 8.49 + R_air 6.7 * 9.75 - GWh 10^3 * 332.9    (kg)
```

The air term assumes every diverted air passenger removes 6.7 gallons of jet
fuel [@icct_2021], so it is an upper bound.

## A10. All-viaduct premium (`analysis.elevated`)

The reference viaduct share is f = 129/235 [@fra_feis_2020_vol1]. Let r be the viaduct-to-embankment
cost ratio per mile [@worldbank_2014] and g the share of capital that is the line itself:

```
premium = g (r / (f r + (1 - f)) - 1),     r ~ U(1.4, 3.0),  g ~ U(0.45, 0.65)
```

This is the share of total capital that savings on land, crossings and drainage
would have to recover.

## A11. Valuation cross-check (`analysis.vtts_check`)

For a switcher from mode m, the generalized-cost saving is

```
G_air = v_hsr (T_air - T_rail) + (F_air + x - F)
G_car = v_car (T_car - T_rail) + 240 c_op / occupancy - F - z
```

where v_hsr = 86.00 b + 53.50 (1 - b) with b ~ U(0.3, 0.5), v_car = 28.20 [@usdot_bca_2025_12], and
c_op = $0.2904 a mile [@aaa_ydc_2026_brochure]. Door-to-door times are drawn from the ranges in
`notes/g3_params.md`. The rule-of-a-half benefit per switcher is (1/2) max(G, 0).

## A12. Robustness levers (`model.simulate`, `analysis.robustness`)

```
OM'(t)   = m_om OM(t)                                   operating cost scale
q(t)     = q + (1 - q) c min(1, k/10)                   S2 shortfall closing by year 10
s'_air,0 = min(0.97, m_cap s_air,0)                     capture instead of market size
s'_car,0 = (m_cap (N_air s_air,0 + N_car s_car,0) - N_air s'_air,0) / N_car
B'       = B - PV_r(g R_air F_air)                      airline surplus lost, margin g
```

Operating cash in year t is Rev - OM - RS, undiscounted; the worst cumulative
position is min over t of its running sum, floored at zero.

## A13. Tiered fares (`tiers.py`)

Each origin market m splits into types tau in {business, leisure,
low-income enrolled, low-income not enrolled} with shares pi_m,tau (business
share by origin; eligible share by origin times take-up u). Each type has its
own cost coefficient lambda kappa_tau, with raw multipliers 1/r for business
(r = leisure / business elasticity ratio), 1 for leisure and h for low-income,
scaled per draw and year so that

```
sum_m sum_tau N_m s_m,0 (1 - s_m,0) pi_m,tau kappa_tau = sum_m N_m s_m,0 (1 - s_m,0)
```

which keeps the aggregate elasticity at F0 equal to the base model's. Every
type has the base share s_m,0 at F0: alpha_m,tau = logit(s_m,0) + lambda
kappa_tau F0. The train's utility, with standard fare F (F_low for enrolled
low-income riders) and an optional first-class fare F_1, is a nested log-sum
with cabin nest parameter mu:

```
V = alpha - l F                                         (no first class)
V = alpha + mu ln(exp(-l F / mu) + exp((beta - l F_1) / mu)),   l = lambda kappa_tau
P(first | rail) = 1 / (1 + exp(-((beta - l F_1) + l F) / mu))
```

beta is solved per draw by bisection so that the rider-weighted first-class
share at F = F0, F_1 = F0 + D equals the sourced share, with D Brightline's
dollar premium [@brightline_2025_04; @brightline_2025_05; @brightline_2025_06; @brightline_2025_07; @brightline_2025_08; @brightline_2025_09; @brightline_2025_10; @brightline_2025_11; @brightline_2025_12]. Consumer surplus is sum over m, tau of N_m pi_m,tau ln(1 +
exp(V)) / l, so dCS/dF = -(standard riders) and dCS/dF_1 = -(first-class
riders) (tested). Train count uses seat equivalents R + R_first (a - 1), with
a = 53/30 standard seats per first-class seat [@fra_feis_2020_appj]. Operating cost adds a per-trip
first-class service cost and an administration cost per discounted trip.
Revenue to the operator subtracts leakage, a share of standard tickets sold at
F_low; the social test counts the gross fare, since leakage is a transfer.
In G9 runs the ancillary share of fare revenue is replaced by revenue per
rider plus fixed annual streams (naming, fiber, transmission), all outside the
social test.

## A14. Funding (`g9.funding`)

For a tax with annual yield Y (static, 2025), real base growth g ~ U(0.01,
0.02), collected for 30 years from t = 2 and discounted at rate r (the draw's
cost of capital, or 3.2% real for tax-backed bonds [@fred_dfii30]):

```
PV_tax = Y sum_{t=2}^{31} (1 + g)^(t-2) (1 + r)^(-t)
gap    = max(0, -NPV_fin)            at the same r
covers = PV_tax >= gap
rate needed on a base X = 100 gap / (X sum_{t=2}^{31} (1 + g)^(t-2) (1 + r)^(-t))
```

With a marginal cost of public funds M on the tax-funded share s = min(1,
gap / PV_capex):

```
BCR_M = BCR / (1 + (M - 1) s)
```

## References for this appendix

Numbered separately from the paper's list.

{{@references}}
