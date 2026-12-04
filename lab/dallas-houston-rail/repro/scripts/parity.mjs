// Parity of the browser engine (site/model/engine.js) with the Python model.
//
// 1. Fixed inputs. For every case in the reference file written by
//    scripts/parity_ref.py (every input fixed at a point value, every internal
//    draw injected), every output of simulate must match Python to a relative
//    1e-6, or an absolute 1e-9 near zero. v1, v2, v3 must match exactly (they can
//    legitimately differ only for a draw within rounding of its threshold; none of
//    the cases is). NaN and +-infinity must match in kind; the reference file
//    carries them as the strings "nan", "inf", "-inf".
// 2. Default distributions. The engine at n = 20000 must reproduce P(V1), P(V2),
//    P(V3) and the median benefit-cost ratio of results/results.json (S1 and S2
//    at the reference fare, 7% social rate) within Monte Carlo error. The two
//    runs use different random streams, so both carry sampling error:
//    - a probability passes if the two-sample z = (p_js - p_py) / SE is within
//      +-3, with SE = sqrt(p (1 - p) (1/n_js + 1/n_py)) and p the pooled share;
//    - the median passes if the Python median lies inside the interval
//      [x(m - c), x(m + c)] of the engine's sorted draws, m = n/2 and
//      c = (3/2) sqrt(n + n^2/n_py). Asymptotically (smooth density at the
//      median) that is the engine median +- 3 SE of the difference of two
//      independent sample medians of sizes n and n_py; with equal sizes,
//      c = 3 sqrt(2n)/2. The table also shows the same SE from a bootstrap of
//      the engine's median, scaled by sqrt(1 + n/n_py).
//
// Usage: node scripts/parity.mjs [ref.json] [--no-mc]
//   ref.json defaults to $TMPDIR/hsr_parity_ref.json. Exit code 1 on any failure.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { simulate, summarize, percentile, Rng } from "../site/model/engine.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const noMc = args.includes("--no-mc");
const refPath = args.find((a) => !a.startsWith("--")) || join(process.env.TMPDIR || "/tmp", "hsr_parity_ref.json");
const spec = JSON.parse(readFileSync(join(ROOT, "site/model/spec.json"), "utf8"));
const ref = JSON.parse(readFileSync(refPath, "utf8"));

const REL = 1e-6, ABS = 1e-9;
let failures = 0;

// ---------------------------------------------------------- fixed inputs
const byKey = new Map();
const caseRows = [];
for (const c of ref.cases) {
  const params = {};
  for (const [name, v] of Object.entries(c.values)) params[name] = { dist: "array", args: v };
  const o = simulate(spec, { n: c.n, seed: 1, structure: c.structure, fare: c.fare, params, levers: c.levers, draws: c.draws });
  let caseFail = 0, caseN = 0, caseWorst = 0;
  for (const [key, want] of Object.entries(c.outputs)) {
    const got = key === "_ref_ratio" ? o._params._ref_ratio : o[key];
    if (!got) { console.log(`MISSING ${key} in engine output (${c.name})`); failures++; caseFail++; continue; }
    const st = byKey.get(key) || { n: 0, exact: 0, maxRel: 0, maxAbs: 0, worst: "", fail: 0 };
    if (got.length !== want.length) {
      console.log(`LENGTH ${c.name} ${key}: python ${want.length} engine ${got.length}`);
      failures++; caseFail++;
    }
    for (let i = 0; i < want.length; i++) {
      const w = want[i], g = Number(got[i]);
      st.n++; caseN++;
      let ok, rel = 0, abs = 0;
      const special = typeof w === "string";
      if (special) {
        ok = (w === "nan" && Number.isNaN(g)) || (w === "inf" && g === Infinity) || (w === "-inf" && g === -Infinity);
      } else {
        abs = Math.abs(g - w);
        rel = w === 0 ? (abs === 0 ? 0 : Infinity) : abs / Math.abs(w);
        ok = Number.isFinite(g) && (abs <= ABS || rel <= REL);
        if (key === "v1" || key === "v2" || key === "v3" || key === "years_neg_first10") ok = g === w;
      }
      if ((special && ok) || (!special && g === w)) st.exact++;
      const relShown = special || w === 0 ? 0 : rel; // the table shows relative error wherever it is defined
      if (relShown > st.maxRel) { st.maxRel = relShown; st.worst = `${c.name}[${i}]`; }
      if (abs > st.maxAbs) st.maxAbs = abs;
      if (relShown > caseWorst) caseWorst = relShown;
      if (!ok) {
        st.fail++; caseFail++; failures++;
        if (st.fail <= 3) console.log(`FAIL ${c.name} ${key}[${i}]: python ${w} engine ${g}`);
      }
    }
    byKey.set(key, st);
  }
  caseRows.push({ name: c.name, n: c.n, compared: caseN, worst: caseWorst, fail: caseFail });
}

const pad = (s, w) => String(s).padEnd(w);
const lpad = (s, w) => String(s).padStart(w);
const fmt = (x) => (x === 0 ? "0" : x.toExponential(1));

console.log(`\nFixed-input parity: ${ref.cases.length} cases, tolerance rel ${REL} or abs ${ABS}`);
console.log(pad("case", 34) + lpad("draws", 6) + lpad("values", 8) + lpad("max rel", 10) + lpad("fails", 7));
for (const r of caseRows) console.log(pad(r.name, 34) + lpad(r.n, 6) + lpad(r.compared, 8) + lpad(fmt(r.worst), 10) + lpad(r.fail, 7));

console.log(`\n${pad("output", 24)}${lpad("values", 7)}${lpad("bit-exact", 10)}${lpad("max rel", 10)}${lpad("max abs", 10)}${lpad("fails", 6)}  worst case`);
for (const [key, st] of byKey) {
  console.log(`${pad(key, 24)}${lpad(st.n, 7)}${lpad(st.exact, 10)}${lpad(fmt(st.maxRel), 10)}${lpad(fmt(st.maxAbs), 10)}${lpad(st.fail, 6)}  ${st.maxRel ? st.worst : ""}`);
}
let tot = 0, exact = 0;
for (const st of byKey.values()) { tot += st.n; exact += st.exact; }
console.log(`total ${tot} values compared, ${exact} bit-exact, ${failures} outside tolerance`);

// ------------------------------------------------------- Monte Carlo check
if (!noMc) {
  const res = JSON.parse(readFileSync(join(ROOT, "results/results.json"), "utf8"));
  const nPy = res.meta.n_draws, n = 20000, Z = 3;
  console.log(`\nDefault distributions vs results/results.json (engine n = ${n}, Python n = ${nPy}, pass at |z| <= ${Z})`);
  console.log(pad("run", 10) + pad("quantity", 12) + lpad("python", 10) + lpad("engine", 10) + lpad("diff", 10) + lpad("SE", 10) + lpad("z", 7) + "  result");
  for (const S of ["S1", "S2"]) {
    const py = res.main[`${S}_rate_7`];
    const t0 = performance.now();
    const o = simulate(spec, { n, seed: 20261202, structure: S });
    const ms = performance.now() - t0;
    const sm = summarize(o);
    for (const [label, pjs, ppy] of [["P(V1)", sm.P_V1, py.P_V1_operating], ["P(V2)", sm.P_V2, py.P_V2_financial],
      ["P(V3)", sm.P_V3, py.P_V3_social]]) {
      const pool = (pjs * n + ppy * nPy) / (n + nPy);
      const se = Math.sqrt(pool * (1 - pool) * (1 / n + 1 / nPy));
      const diff = pjs - ppy;
      const z = se > 0 ? diff / se : (diff === 0 ? 0 : Infinity);
      const ok = Math.abs(z) <= Z;
      if (!ok) failures++;
      console.log(pad(S, 10) + pad(label, 12) + lpad(ppy.toFixed(5), 10) + lpad(pjs.toFixed(5), 10) + lpad(diff.toFixed(5), 10) +
        lpad(se.toFixed(5), 10) + lpad(z.toFixed(2), 7) + "  " + (ok ? "pass" : "FAIL"));
    }
    // median BCR: order-statistic interval and a bootstrap SE
    const x = Float64Array.from(o.bcr).sort();
    const m = n / 2, c = Math.ceil((Z / 2) * Math.sqrt(n + (n * n) / nPy));
    const lo = x[m - c - 1], hi = x[m + c - 1];
    const medPy = py.bcr[1], medJs = sm.bcr_median;
    const rng = new Rng(7, "bootstrap"), B = 400, meds = new Float64Array(B), buf = new Float64Array(n);
    for (let b = 0; b < B; b++) {
      for (let i = 0; i < n; i++) buf[i] = x[Math.floor(rng.random() * n)];
      meds[b] = percentile(buf, 50);
    }
    let mu = 0; for (const v of meds) mu += v; mu /= B;
    let vv = 0; for (const v of meds) vv += (v - mu) ** 2;
    const seMed = Math.sqrt(vv / (B - 1)), seDiff = seMed * Math.sqrt(1 + n / nPy);
    const ok = medPy >= lo && medPy <= hi;
    if (!ok) failures++;
    console.log(pad(S, 10) + pad("median BCR", 12) + lpad(medPy.toFixed(5), 10) + lpad(medJs.toFixed(5), 10) +
      lpad((medJs - medPy).toFixed(5), 10) + lpad(seDiff.toFixed(5), 10) + lpad(((medJs - medPy) / seDiff).toFixed(2), 7) +
      `  ${ok ? "pass" : "FAIL"} (Python median in engine order-statistic interval [${lo.toFixed(5)}, ${hi.toFixed(5)}])`);
    console.log(pad(S, 10) + pad("info", 12) + `  engine mean BCR ${sm.bcr_mean.toFixed(4)}, 95% HDI [${sm.bcr_hdi.map((v) => v.toFixed(4)).join(", ")}], ` +
      `BCR p5/p95 engine ${percentile(o.bcr, 5).toFixed(4)}/${percentile(o.bcr, 95).toFixed(4)} python ${py.bcr[0].toFixed(4)}/${py.bcr[2].toFixed(4)}; ` +
      `${ms.toFixed(0)} ms`);
  }
}

console.log(failures ? `\nPARITY FAILED: ${failures} failures` : "\nPARITY OK");
// --summary=<path> writes a small JSON record for results.json (run_all.py)
const sumArg = args.find((a) => a.startsWith("--summary="));
if (sumArg) {
  let worst = 0;
  for (const st of byKey.values()) worst = Math.max(worst, st.maxRel);
  const { writeFileSync } = await import("node:fs");
  writeFileSync(sumArg.slice(10), JSON.stringify({
    n_cases: ref.cases.length, n_values: tot, n_bit_exact: exact, worst_rel: worst.toExponential(0),
    failures, mc_checked: !noMc,
  }));
}
process.exit(failures ? 1 : 0);
