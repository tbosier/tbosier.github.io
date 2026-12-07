// Runs site/model/funding.js on per-draw arrays given in a JSON file and writes the
// results, for tests/test_browser_funding.py. Usage: node browser_funding.mjs in.json out.json
// JSON has no NaN, so NaN travels as null both ways.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { stack, fundingRun, pvAnnuity, summary, drawFunding } from "../site/model/funding.js";
import { percentile } from "../site/model/engine.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const g10 = JSON.parse(readFileSync(join(ROOT, "site/model/g10spec.json"), "utf8"));
const spec = JSON.parse(readFileSync(join(ROOT, "site/model/spec.json"), "utf8"));
const inp = JSON.parse(readFileSync(process.argv[2], "utf8"));
const F = (v) => Float64Array.from(v, (x) => (x === null ? NaN : x));
const arr = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, F(v)]));
const L = (a) => Array.from(a, (x) => (Number.isFinite(x) ? x : null));
const q = (a) => [5, 50, 95].map((p) => percentile(a, p));
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

const out = { cases: {} };
if (inp.params) {
  const p = arr(inp.params), f = arr(inp.funding), npv = F(inp.npv_fin_b), g = F(inp.g_tax);
  out.stack = Object.fromEntries(Object.entries(stack(p, f)).map(([k, v]) => [k, L(v)]));
  out.pv1 = L(Float64Array.from(p.wacc_real, (w, i) => pvAnnuity(w, g[i], g10.tax_stream.start_t, g10.tax_stream.years)));
  for (const [name, choice] of Object.entries(inp.cases)) {
    const r = fundingRun(g10, npv, p, f, g, choice);
    const S = (a) => summary(a);
    out.cases[name] = {
      gap: L(r.gap), pv1: L(r.pv1), total: L(r.total), rest: L(r.rest), covered: L(r.covered),
      mech: Object.fromEntries(Object.entries(r.mech).map(([k, v]) => [k, L(v)])),
      share: Object.fromEntries(Object.entries(r.share).map(([k, v]) => [k, L(v)])),
      payroll_rate_for_rest_pct: L(r.payroll_rate_for_rest_pct), grocery_rate_for_rest_pct: L(r.grocery_rate_for_rest_pct),
      yields_b: r.yields_b,
      // what the page shows: summaries (worker.js) and, for the g9 comparison, 5/50/95 percentiles
      summ: {
        gap: S(r.gap), rest: S(r.rest), total: S(r.total), share_total: S(r.share.total),
        payroll: S(r.payroll_rate_for_rest_pct), grocery: S(r.grocery_rate_for_rest_pct),
        mech: Object.fromEntries(r.used.map((k) => [k, { pv: S(r.mech[k]), share: S(r.share[k]) }])),
        P_cover: mean(r.covered),
      },
      q: { gap: q(r.gap), pv1: q(r.pv1), share_total: q(r.share.total), grocery: q(r.grocery_rate_for_rest_pct),
        payroll: q(r.payroll_rate_for_rest_pct) },
    };
  }
}
if (inp.draw) {
  const d = drawFunding(g10, { n: inp.draw.n, seed: inp.draw.seed, zq: spec.lognormal_q_z });
  out.draw = Object.fromEntries(Object.entries(d).map(([k, v]) => {
    const m = mean(v);
    return [k, { mean: m, sd: Math.sqrt(mean(v.map((x) => (x - m) ** 2))), p_pos: mean(v.map((x) => (x > 0 ? 1 : 0))) }];
  }));
}
writeFileSync(process.argv[3], JSON.stringify(out));
