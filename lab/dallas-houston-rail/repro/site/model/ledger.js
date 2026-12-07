/*
 * Energy-industry ledger for the browser page: a line-by-line port of
 * hsr.g10.ledger_rows (src/hsr/g10.py). The inputs, row labels and totals come
 * from ledger_spec.js, which scripts/export_g10_spec.py writes from the Python
 * source; scripts/ledger_parity.mjs checks this file against Python at fixed
 * inputs.
 *
 * Interface the page relies on:
 *
 *   LEDGER_SPEC = { params: [{name, cls, dist, args, unit, source}], rows: [{key, label, side, note}],
 *                   totals: [{key, label, note}] }
 *   ledger(o, ledgerDraws, funding) -> { rows: {[key]: {y10_m, pv_m}}, totals: {...} }
 *
 *   o            engine.js simulate output, with o._params (input draws)
 *   ledgerDraws  {[name]: Float64Array}, one array of n draws per LEDGER_SPEC.params
 *   funding      funding.js fundingRun result; the ledger reads gap, pv1 and the
 *                non-tax mechanisms the reader switched on (mech.grant, mech.rrif, mech.pab)
 *
 * Every row is $M: y10_m in year 10 of service, pv_m the present value at the
 * social rate over the social window, except the two business-tax rows, whose PV
 * is at the cost of capital (the gap's basis) and whose year-10 column is the
 * levy's first year.
 */

import { LEDGER_SPEC_DATA } from "./ledger_spec.js";

export const LEDGER_SPEC = {
  params: LEDGER_SPEC_DATA.params,
  rows: LEDGER_SPEC_DATA.rows,
  totals: LEDGER_SPEC_DATA.totals,
  horizon: LEDGER_SPEC_DATA.horizon,
};

/** Present value of $1 a year for T years at rate r (g10._annuity). */
function annuity(r, T) {
  return Math.abs(r) < 1e-12 ? T : (1 - Math.pow(1 + r, -T)) / r;
}

/**
 * The formulas for one draw i. o and p hold arrays (model outputs and inputs), ld
 * the ledger draws, fund {gap_b, nontax_b, pv1} arrays. Writes into rows[key].y10_m[i]
 * and rows[key].pv_m[i].
 */
function one(i, o, p, ld, fund, rows) {
  const r = p.social_rate[i], H = p.ops_years_soc[i];
  const jetScale = ld.jet_gal_per_pax_ledger[i] / p.jet_gal_per_pax[i] * ld.flight_cut_passthrough[i];
  const powScale = ld.kwh_per_seat_km_ledger[i] / p.kwh_per_seat_km[i] * ld.facilities_mult[i];
  const G = [o.gasoline_mgal_y10[i], o.pv_gasoline_mgal_soc[i]];
  const J = [o.jet_mgal_y10[i] * jetScale, o.pv_jet_mgal_soc[i] * jetScale];
  const E = [o.gwh_y10[i] * powScale, o.pv_gwh_soc[i] * powScale];
  const V = [o.vmt_avoided_y10_m[i], o.pv_vmt_avoided_soc_m[i]];
  const CS = [o.cs_y10[i] / 1e6, o.pv_cs_b[i] * 1e3];
  const biz = (a, c, n) => (a * ld.biz_share_air[i] + (c + n) * ld.biz_share_car[i]) / (a + c + n);
  const B = [biz(o.riders_air_y10[i], o.riders_car_y10[i], o.riders_ind_y10[i]),
    biz(o.pv_riders_air_soc_m[i], o.pv_riders_car_soc_m[i], o.pv_riders_ind_soc_m[i])];
  const eb = ld.energy_share_biz[i];
  const hireY = ld.hires_per_year[i] * ld.gain_per_hire[i] / 1e6;
  const discOpen = Math.pow(1 + r, -(o.opening_year[i] - 2026.0));
  // The model simulates `horizon` calendar years, so its social window ends there.
  const Heff = Math.min(H, LEDGER_SPEC.horizon - (o.opening_year[i] - 2026.0));
  const hirePv = hireY * annuity(r, Heff) * discOpen;
  const gasMmbtuPerGwh = 1e3 * ld.gas_share_marginal[i] * ld.gas_heat_rate[i];
  const co2t = (k) => (G[k] * 1e6 * p.gasoline_kg_co2_gal[i] + J[k] * 1e6 * p.jet_kg_co2_gal[i]
    - E[k] * 1e3 * p.grid_kg_co2_mwh[i]) / 1e3;
  const rest = Math.max(fund.gap_b[i] - fund.nontax_b[i], 0); // NaN stays NaN, as np.clip does

  const set = (key, f) => { rows[key].y10_m[i] = f(0); rows[key].pv_m[i] = f(1); };
  set("loss_gas_refining", (k) => G[k] * ld.gas_refining_margin[i]);
  set("loss_gas_marketing", (k) => G[k] * ld.gas_marketing_margin[i]);
  set("loss_jet_refining", (k) => J[k] * ld.jet_refining_margin[i]);
  set("loss_crude", (k) => (G[k] + J[k]) * ld.crude_cost_per_gal[i] * ld.crude_loss_share[i]);
  set("gain_biz_travel", (k) => CS[k] * B[k] * eb);
  set("gain_web", (k) => CS[k] * ld.web_share[i] * ld.energy_share_web[i]);
  set("gain_gas_power", (k) => E[k] * gasMmbtuPerGwh * ld.henry_hub[i] / 1e6);
  set("info_hiring", (k) => (k === 0 ? hireY : hirePv));
  set("info_fuel_spend", (k) => G[k] * ld.tx_retail_gasoline[i]);
  set("info_running_cost", (k) => V[k] * ld.nonfuel_cost_per_mile[i]);
  set("info_full_cost", (k) => V[k] * ld.full_cost_per_mile[i]);
  set("info_fares_drivers", (k) => (k === 0 ? o.riders_car_y10[i] : o.pv_riders_car_soc_m[i]) * o.avg_fare_y10[i]);
  set("info_tx_fuel_tax", (k) => G[k] * ld.tx_fuel_tax[i]);
  set("info_fed_fuel_tax", (k) => G[k] * ld.fed_gas_tax[i] + J[k] * ld.fed_jet_tax[i]);
  set("info_power_sales", (k) => E[k] * 1e3 * p.power_price_mwh[i] / 1e6);
  set("info_carbon_value", (k) => co2t(k) * B[k] * eb * ld.carbon_price[i] / 1e6);
  set("info_gas_revenue", (k) => G[k] * (ld.tx_retail_gasoline[i] - ld.tx_fuel_tax[i] - ld.fed_gas_tax[i]));
  set("info_jet_revenue", (k) => J[k] * ld.jet_spot_price[i]);
  set("info_crude_value", (k) => (G[k] + J[k]) * ld.crude_cost_per_gal[i]);
  set("info_tax_payroll_og", (k) => (k === 0 ? rest / fund.pv1[i] * 1e3 : rest * 1e3) * ld.og_share_payroll[i]);
  set("info_tax_franchise_og", (k) => (k === 0 ? rest / fund.pv1[i] * 1e3 : rest * 1e3) * ld.og_share_franchise[i]);
}

/** The ledger from plain arrays (also used by the parity check). */
export function ledgerRows(o, p, ld, fund) {
  const n = o.cs_y10.length;
  const rows = {}, totals = {};
  const mk = () => ({ y10_m: new Float64Array(n), pv_m: new Float64Array(n) });
  for (const r of LEDGER_SPEC.rows) rows[r.key] = mk();
  for (const t of LEDGER_SPEC.totals) totals[t.key] = mk();
  const losses = LEDGER_SPEC.rows.filter((r) => r.side === "loss").map((r) => r.key);
  const gains = LEDGER_SPEC.rows.filter((r) => r.side === "gain").map((r) => r.key);
  for (let i = 0; i < n; i++) {
    one(i, o, p, ld, fund, rows);
    for (const c of ["y10_m", "pv_m"]) {
      let loss = 0, gain = 0;
      for (const k of losses) loss += rows[k][c][i];
      for (const k of gains) gain += rows[k][c][i];
      const core = 0 + rows.gain_biz_travel[c][i];
      totals.loss[c][i] = loss;
      totals.gain_core[c][i] = core;
      totals.gain_wide[c][i] = gain;
      totals.net_core[c][i] = core - loss;
      totals.net_wide[c][i] = gain - loss;
    }
  }
  return { rows, totals };
}

export function ledger(o, ld, funding) {
  const n = o.cs_y10.length;
  const nontax = new Float64Array(n);
  for (const k of ["grant", "rrif", "pab"]) {
    const v = funding.mech && funding.mech[k];
    if (v) for (let i = 0; i < n; i++) nontax[i] += v[i];
  }
  return ledgerRows(o, o._params, ld, { gap_b: funding.gap, nontax_b: nontax, pv1: funding.pv1 });
}
