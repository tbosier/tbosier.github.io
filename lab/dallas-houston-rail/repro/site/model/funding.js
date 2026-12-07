/*
 * Funding by mechanism for the browser page: a port of hsr.g10.stack and the tax
 * arithmetic of hsr.g9.funding and hsr.g10.funding_by_mechanism.
 *
 * The capital gap is the base model's: gap = max(0, -npv_fin_b), the present value
 * in 2025, at the draw's real cost of capital, of construction that 50 years of
 * operating cash do not repay. Every mechanism is valued on the same basis.
 *
 * Non-tax mechanisms (g10.stack), per draw, $B:
 *   disc  = (1 + wacc)^-(start_lag + build_years / 2)          mid-construction
 *   grant = grant_b * disc
 *   rrif  = rrif_loan_b * max(0, 1 - A(wacc, T) / A(rrif_rate_real, T)) * disc,
 *           A(r, T) = (1 - (1 + r)^-T) / r, or T when |r| < 1e-12
 *   pab   = pab_b * pab_saving_share * disc
 * Taxes (g9.funding): a yield of Y $B a year collected from t = start for `years`
 * years, growing at g a year in real terms, is worth Y * pv1 with
 *   pv1 = sum_{t = start}^{start + years - 1} (1 + g)^(t - start) (1 + wacc)^-t.
 * Yields are rate x base, static (no change in what people buy), from g10spec.json.
 *
 * Shares of the gap follow g10: v / gap where gap > 0, NaN where the gap is NaN, else 1.
 * A draw the model cannot value (npv_fin_b is NaN) keeps NaN through the gap, the
 * leftover and the rates, as numpy does, and counts as not covered.
 */

import { Rng, checkDist, sampleDist, mean, percentile, hdi } from "./engine.js";

/** Present value of $1 a year for T years at rate r (g10._annuity). */
export function annuity(r, T) {
  return Math.abs(r) < 1e-12 ? T : (1 - Math.pow(1 + r, -T)) / r;
}

/** Present value at t = 0 of $1 a year from t = start for `years` years, growing at g (g9._pv_annuity). */
export function pvAnnuity(rate, growth, start, years) {
  let s = 0;
  for (let t = start; t < start + years; t++) s += Math.pow(1 + growth, t - start) * Math.pow(1 + rate, -t);
  return s;
}

/**
 * g10.stack. p: {wacc_real, start_lag, build_years}; f: {grant_b, rrif_loan_b,
 * rrif_rate_real, rrif_term, pab_b, pab_saving_share}; all arrays of n draws.
 */
export function stack(p, f) {
  const n = p.wacc_real.length;
  const grant = new Float64Array(n), rrif = new Float64Array(n), pab = new Float64Array(n), total = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const w = p.wacc_real[i];
    const disc = Math.pow(1 + w, -(p.start_lag[i] + p.build_years[i] / 2.0));
    grant[i] = f.grant_b[i] * disc;
    const save = 1 - annuity(w, f.rrif_term[i]) / annuity(f.rrif_rate_real[i], f.rrif_term[i]);
    rrif[i] = f.rrif_loan_b[i] * Math.max(save, 0) * disc; // NaN stays NaN, as np.clip does
    pab[i] = f.pab_b[i] * f.pab_saving_share[i] * disc;
    total[i] = grant[i] + rrif[i] + pab[i];
  }
  return { grant, rrif, pab, total };
}

export const TAX_KEYS = ["grocery", "gasoline", "franchise", "payroll"];

/**
 * Annual yields in $B for a tax choice. taxes: {grocery_pct, gasoline_pct,
 * corridor_only, franchise_pct, payroll_pct}. Grocery and gasoline are statewide
 * sales-tax rates in percent; corridor_only scales both by the corridor's share of
 * the state's population (g9: "_corridor"). franchise_pct is a surcharge on the
 * franchise tax in percent of its revenue; payroll_pct is a payroll-tax rate in
 * the Dallas-Fort Worth and Houston metros, on private wages.
 */
export function taxYields(g10, taxes) {
  const b = g10.bases_b;
  const scope = taxes.corridor_only ? b.corridor_pop_share : 1;
  return {
    grocery: (taxes.grocery_pct || 0) / 100 * b._base_grocery_state * scope,
    gasoline: (taxes.gasoline_pct || 0) / 100 * b._base_gasoline_state * scope,
    franchise: (taxes.franchise_pct || 0) / 100 * b._base_franchise_revenue,
    payroll: (taxes.payroll_pct || 0) / 100 * b._base_payroll_two_metros,
  };
}

/**
 * The funding run, per draw.
 *   npvFin   per-draw npv_fin_b of simulate
 *   p        simulate's _params (wacc_real, start_lag, build_years)
 *   f        funding draws (see drawFunding)
 *   gTax     per-draw real growth of the tax bases
 *   choice   {grant, rrif, pab: booleans; taxes: see taxYields}
 * Returns per-draw arrays and the annual yields.
 */
export function fundingRun(g10, npvFin, p, f, gTax, choice) {
  const n = npvFin.length;
  const ts = g10.tax_stream;
  const s = stack(p, f);
  const y = taxYields(g10, choice.taxes || {});
  const scope = choice.taxes && choice.taxes.corridor_only ? g10.bases_b.corridor_pop_share : 1;
  const gap = new Float64Array(n), pv1 = new Float64Array(n), total = new Float64Array(n), rest = new Float64Array(n);
  const covered = new Uint8Array(n), payrollRate = new Float64Array(n), groceryRate = new Float64Array(n);
  const mech = {};
  const used = [];
  for (const k of ["grant", "rrif", "pab"]) if (choice[k]) { mech[k] = s[k]; used.push(k); }
  for (const k of TAX_KEYS) if (y[k] > 0) { mech[k] = new Float64Array(n); used.push(k); }
  for (let i = 0; i < n; i++) {
    const g = -npvFin[i];
    gap[i] = Math.max(g, 0); // NaN stays NaN, as np.clip does
    pv1[i] = pvAnnuity(p.wacc_real[i], gTax[i], ts.start_t, ts.years);
    let tot = 0;
    for (const k of used) {
      if (TAX_KEYS.includes(k)) mech[k][i] = y[k] * pv1[i];
      tot += mech[k][i];
    }
    total[i] = tot;
    const r = gap[i] - tot;
    rest[i] = Math.max(r, 0);
    covered[i] = tot >= gap[i] ? 1 : 0;
    payrollRate[i] = 100 * rest[i] / pv1[i] / g10.bases_b._base_payroll_two_metros;
    groceryRate[i] = 100 * rest[i] / pv1[i] / (g10.bases_b._base_grocery_state * scope);
  }
  const share = {};
  for (const k of [...used, "total"]) {
    const v = k === "total" ? total : mech[k];
    const a = new Float64Array(n);
    for (let i = 0; i < n; i++) a[i] = Number.isNaN(gap[i]) ? NaN : gap[i] > 0 ? v[i] / gap[i] : 1.0;
    share[k] = a;
  }
  return { gap, pv1, mech, used, total, rest, covered, share, yields_b: y, payroll_rate_for_rest_pct: payrollRate,
    grocery_rate_for_rest_pct: groceryRate, grocery_scope: scope };
}

/**
 * Draw the funding inputs: g10spec.fund_params (each replaced by params[name] when
 * given), the grant (an award when a uniform draw is below grant_prob) and the tax
 * bases' real growth (g10spec.tax_stream, replaced by params.tax_base_growth). Each
 * has its own stream keyed by the seed and its name, like the engine's inputs.
 */
export function fundingParams(g10) {
  const ts = g10.tax_stream;
  return [...g10.fund_params, {
    name: "tax_base_growth", cls: "assumed", dist: ts.growth_dist, args: ts.growth_args.slice(),
    unit: "real growth of each tax base a year", source: ts.growth_source, note: "", summary: "",
  }];
}

export function drawFunding(g10, { n, seed, params = {}, zq }) {
  if (!(zq > 0)) throw new Error("drawFunding needs zq, the lognormal_q z-score from spec.json");
  const out = {};
  for (const p of fundingParams(g10)) {
    const o = Object.prototype.hasOwnProperty.call(params, p.name) ? params[p.name] : null;
    const dist = o ? o.dist : p.dist, args = o ? o.args : p.args;
    checkDist(p.name, dist, args);
    out[p.name] = sampleDist(new Rng(seed, "fund:" + p.name), dist, args, n, zq);
  }
  const u = new Rng(seed, "fund:grant_u");
  out.grant_b = new Float64Array(n);
  for (let i = 0; i < n; i++) out.grant_b[i] = u.random() < out.grant_prob[i] ? out.grant_award_b[i] : 0.0;
  return out;
}

/**
 * mean, median and 95% HDI (src/hsr/hdi.py summary, without p_pos), over the finite
 * draws only; n_nonfinite counts the rest so the page can say how many were left out.
 * With every draw finite this is exactly the Python summary.
 */
export function summary(x, mass = 0.95) {
  const fin = Float64Array.from(x).filter(Number.isFinite);
  const [lo, hi] = hdi(fin, mass);
  return { mean: fin.length ? mean(fin) : NaN, median: fin.length ? percentile(fin, 50) : NaN, hdi_lo: lo, hdi_hi: hi,
    n_nonfinite: x.length - fin.length };
}
