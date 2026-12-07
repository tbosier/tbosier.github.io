/*
 * Runs the model off the main thread. The page posts {type: "run", id, cfg}; the
 * worker answers {id, result} or {id, error}. Only summaries travel back, never
 * the per-draw arrays.
 *
 * cfg = {
 *   n, seed, structure: "S1" | "S2", fare: number | null, overrun: boolean,
 *   params:  {name: {dist, args}}          model inputs that differ from spec.json
 *   fund:    {params: {name: {dist, args}}, grant, rrif, pab: booleans,
 *             taxes: {grocery_pct, gasoline_pct, corridor_only, franchise_pct, payroll_pct}}
 *   ledgerParams: {name: {dist, args}}
 * }
 */
import { simulate, summarize, Rng, checkDist, sampleDist, percentile } from "./engine.js";
import { drawFunding, fundingRun, summary } from "./funding.js";
import { LEDGER_SPEC, ledger } from "./ledger.js";

const ready = Promise.all([
  fetch(new URL("./spec.json", import.meta.url)).then((r) => { if (!r.ok) throw new Error("spec.json: HTTP " + r.status); return r.json(); }),
  fetch(new URL("./g10spec.json", import.meta.url)).then((r) => { if (!r.ok) throw new Error("g10spec.json: HTTP " + r.status); return r.json(); }),
]);

function histogram(x, bins = 40) {
  const fin = Float64Array.from(x).filter(Number.isFinite);
  if (!fin.length) return null;
  const min = fin.reduce((a, b) => Math.min(a, b), Infinity);
  const lo = Math.min(0, min);
  // Show up to the 99.5th percentile, and always past 1.0 so the break-even line is on the axis.
  const hi = Math.max(1.1, percentile(fin, 99.5));
  const w = (hi - lo) / bins, counts = new Array(bins).fill(0);
  let above = 0;
  for (const v of fin) {
    if (v > hi) { above++; continue; }
    counts[Math.min(bins - 1, Math.floor((v - lo) / w))]++;
  }
  return { lo, hi, width: w, counts, above, n: x.length, n_finite: fin.length };
}

function pse(p, n) { return Math.sqrt(p * (1 - p) / n); }

async function run(cfg) {
  const [spec, g10] = await ready;
  const t0 = performance.now();
  const n = cfg.n, seed = cfg.seed;
  const series = Array.isArray(LEDGER_SPEC.series) ? LEDGER_SPEC.series : [];
  const o = simulate(spec, {
    n, seed, structure: cfg.structure, fare: cfg.fare, params: cfg.params,
    levers: { overrun: cfg.overrun }, series: series.length ? series : undefined,
  });
  const s = summarize(o);
  const res = {
    n, structure: cfg.structure,
    headline: {
      P_V1: s.P_V1, P_V2: s.P_V2, P_V3: s.P_V3,
      se_V1: pse(s.P_V1, n), se_V2: pse(s.P_V2, n), se_V3: pse(s.P_V3, n),
      bcr: summary(o.bcr), n_nonfinite_bcr: s.n_nonfinite_bcr,
    },
    bcr_hist: histogram(o.bcr),
    riders_y10: summary(o.riders_y10),
    opening_year: summary(o.opening_year),
    capex_b: summary(o.capex_b),
    fare_ref: summary(o.fare_ref),
  };

  // Funding
  const f = drawFunding(g10, { n, seed, params: cfg.fund.params, zq: spec.lognormal_q_z });
  const fr = fundingRun(g10, o.npv_fin_b, o._params, f, f.tax_base_growth, cfg.fund);
  const mech = {};
  for (const k of fr.used) mech[k] = { pv: summary(fr.mech[k]), share: summary(fr.share[k]) };
  const pc = fr.covered.reduce((a, b) => a + b, 0) / n;
  res.funding = {
    used: fr.used, gap: summary(fr.gap), mech, total: { pv: summary(fr.total), share: summary(fr.share.total) },
    P_cover: pc, P_cover_se: pse(pc, n), rest: summary(fr.rest), pv1: summary(fr.pv1),
    payroll_rate: summary(fr.payroll_rate_for_rest_pct), grocery_rate: summary(fr.grocery_rate_for_rest_pct),
    yields_b: fr.yields_b, grocery_scope: fr.grocery_scope,
    P_gap_positive: fr.gap.reduce((a, b) => a + (b > 0 ? 1 : 0), 0) / n,
  };

  // Ledger: a failure here is reported in the ledger panel and does not sink the run.
  try {
    const ld = {};
    for (const p of LEDGER_SPEC.params) {
      const ov = cfg.ledgerParams && Object.prototype.hasOwnProperty.call(cfg.ledgerParams, p.name) ? cfg.ledgerParams[p.name] : null;
      const dist = ov ? ov.dist : p.dist, args = ov ? ov.args : p.args;
      checkDist(p.name, dist, args);
      ld[p.name] = sampleDist(new Rng(seed, "ledger:" + p.name), dist, args, n, spec.lognormal_q_z);
    }
    const L = ledger(o, ld, fr);
    const pack = (m) => Object.fromEntries(Object.entries(m || {}).map(([k, v]) => [k, { y10: summary(v.y10_m), pv: summary(v.pv_m) }]));
    res.ledger = { rows: pack(L.rows), totals: pack(L.totals) };
  } catch (e) {
    res.ledger = { error: String(e && e.message || e) };
  }
  res.ms = Math.round(performance.now() - t0);
  return res;
}

self.onmessage = async (ev) => {
  const { type, id, cfg } = ev.data || {};
  if (type !== "run") return;
  try {
    self.postMessage({ id, result: await run(cfg) });
  } catch (e) {
    self.postMessage({ id, error: String(e && e.message || e) });
  }
};
