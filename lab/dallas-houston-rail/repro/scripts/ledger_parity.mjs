// Parity of site/model/ledger.js with hsr.g10.ledger_rows at fixed inputs: every row
// and total, both columns, to a relative 1e-9 (absolute 1e-12 near zero).
// Usage: node scripts/ledger_parity.mjs [ref.json]   (from scripts/ledger_parity_ref.py)
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ledgerRows, LEDGER_SPEC } from "../site/model/ledger.js";

const refPath = process.argv[2] || join(process.env.TMPDIR || "/tmp", "hsr_ledger_ref.json");
const ref = JSON.parse(readFileSync(refPath, "utf8"));
const REL = 1e-9, ABS = 1e-12;
const F = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Float64Array.from(v)]));
let n = 0, fails = 0, worst = 0;
for (const c of ref.cases) {
  const got = ledgerRows(F(c.o), F(c.p), F(c.ld), F(c.fund));
  for (const [grp, want] of [["rows", c.rows], ["totals", c.totals]]) {
    const keys = Object.keys(want);
    const specKeys = (grp === "rows" ? LEDGER_SPEC.rows : LEDGER_SPEC.totals).map((r) => r.key);
    if (keys.join() !== specKeys.join()) { console.log(`KEYS ${grp}: python ${keys} spec ${specKeys}`); fails++; }
    for (const k of keys) {
      ["y10_m", "pv_m"].forEach((col, j) => {
        const w = want[k][j], g = got[grp][k][col];
        for (let i = 0; i < w.length; i++) {
          n++;
          const a = Math.abs(g[i] - w[i]), r = w[i] === 0 ? (a === 0 ? 0 : Infinity) : a / Math.abs(w[i]);
          if (!(a <= ABS || r <= REL)) { fails++; if (fails < 10) console.log(`FAIL ${c.name} ${k}.${col}[${i}] python ${w[i]} js ${g[i]}`); }
          else if (w[i] !== 0 && r > worst) worst = r;
        }
      });
    }
  }
}
console.log(`ledger parity: ${ref.cases.length} cases, ${n} values, worst relative ${worst.toExponential(1)}, ${fails} failures`);
console.log(fails ? "LEDGER PARITY FAILED" : "LEDGER PARITY OK");
process.exit(fails ? 1 : 0);
