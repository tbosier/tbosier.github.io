/* Dump what an independent check needs, as JSON on stdout.
     node tools/verify/dump.js forecast [seed] [network]
     node tools/verify/dump.js handoff  [seed] [network]
   The Python checks read this and recompute from the raw inputs. */
"use strict";
const path = require("path");
const sys = path.join(__dirname, "..", "..", "assets", "js", "system");
const World = require(path.join(sys, "world.js"));
const Forecast = require(path.join(sys, "forecast.js"));

const mode = process.argv[2];
const seed = process.argv[3] ? Number(process.argv[3]) : 20261201;
const network = process.argv[4] || "southwest";

if (mode === "forecast") {
  const w = World.make(seed, { network: network });
  const f = Forecast.run(w, { K: 400 });
  process.stdout.write(JSON.stringify({
    seed: seed, y: w.monthly,
    s2e: f.fit.s2e, s2l: f.fit.s2l, s2s: f.fit.s2s, qL: f.fit.qL, qS: f.fit.qS, llc: f.fit.llc,
    mean: f.months.mean, sd: f.months.sd, total: f.months.total, totalSd: f.months.totalSd,
    posterior: { comps: f.posterior.comps.map((c) => ({ qL: c.qL, qS: c.qS, s2e: c.s2e, llc: c.llc,
                   w: c.w, nu: c.nu, loc: c.loc, scale: c.scale })),
                 mean: f.posterior.mean, sd: f.posterior.sd, hdi: f.posterior.hdi },
    loads: w.loads, covered: f.backtest.covered,
    issued: f.backtest.issued.map((r) => ({ origin: r.origin, mean: r.mean, hdi95: r.hdi95, actual: r.actual,
                                           inside: r.inside, launch: r.launch })),
    backtest: { model: f.backtest.model, runRate: f.backtest.runRate, naive: f.backtest.naive,
                origins: f.backtest.origins }
  }));
} else if (mode === "handoff") {
  const System = require(path.join(sys, "pipeline.js"));
  const r = System.run(seed, { network: network });
  process.stdout.write(JSON.stringify(System.dump(r)));
} else {
  process.stderr.write("usage: node tools/verify/dump.js forecast|handoff [seed] [network]\n");
  process.exit(2);
}
