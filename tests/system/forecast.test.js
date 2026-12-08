"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const World = require("../../assets/js/system/world.js");
const Forecast = require("../../assets/js/system/forecast.js");

const w = World.make(20261201);
const f = Forecast.run(w, { K: 400 });

test("scenario totals average within 1% of the forecast total", () => {
  let s = 0;
  for (let k = 0; k < 400; k++) for (let i = 0; i < 9; i++) s += f.scenarios.d[i][k];
  const avg = s / 400;
  assert.ok(Math.abs(avg / f.total.mean - 1) < 0.01, avg + " vs " + f.total.mean);
});

test("the total's interval brackets its mean", () => {
  assert.ok(f.total.lo95 < f.total.mean && f.total.mean < f.total.hi95);
  assert.ok(f.total.sd > 0);
});

test("thin lanes have wider relative intervals than dense lanes", () => {
  const rel = f.lanes.map((ln) => (ln.hi95 - ln.lo95) / ln.mean);
  const thin = w.lanes.filter((l) => w.truth.thin[l.i]).map((l) => rel[l.i]);
  const dense = w.lanes.filter((l) => !w.truth.thin[l.i]).map((l) => rel[l.i]);
  assert.ok(Math.min(...thin) > Math.max(...dense), JSON.stringify(rel.map((r) => r.toFixed(2))));
});

test("every scenario demand is a non-negative integer", () => {
  for (const row of f.scenarios.d) for (const d of row) assert.ok(Number.isInteger(d) && d >= 0);
});

test("z is the standardized total draw", () => {
  const z = f.scenarios.z;
  assert.equal(z.length, 400);
  const m = z.reduce((a, b) => a + b, 0) / 400;
  const sd = Math.sqrt(z.reduce((a, b) => a + (b - m) ** 2, 0) / 399);
  assert.ok(Math.abs(m) < 0.15 && sd > 0.88 && sd < 1.12, m + " " + sd);
});

test("the scenario totals spread as the model says, with nothing added on top", () => {
  const big = Forecast.run(w, { K: 4000 });
  const tot = [];
  for (let k = 0; k < 4000; k++) { let s = 0; for (const row of big.scenarios.d) s += row[k]; tot.push(s); }
  const m = tot.reduce((a, b) => a + b, 0) / 4000;
  const sd = Math.sqrt(tot.reduce((a, b) => a + (b - m) ** 2, 0) / 3999);
  assert.ok(Math.abs(sd / big.total.sd - 1) < 0.05, sd + " vs " + big.total.sd);
});

test("each lane's reported share spread is positive and smaller than its share", () => {
  for (const ln of f.lanes) assert.ok(ln.shareSd > 0 && ln.shareSd < ln.share);
});

test("the backtest scores all three methods", () => {
  for (const key of ["model", "runRate", "naive"]) {
    assert.ok(f.backtest[key] > 0 && f.backtest[key] < 0.5, key + " " + f.backtest[key]);
  }
});

test("deterministic for a seed", () => {
  assert.deepEqual(Forecast.run(w, { K: 400 }).scenarios.d, f.scenarios.d);
});

test("a lane with no history still gets finite shares", () => {
  const we = World.make(20261201, { emptyLane: 3 });
  const fe = Forecast.run(we, { K: 100 });
  for (const ln of fe.lanes) {
    assert.ok(Number.isFinite(ln.share) && Number.isFinite(ln.mean) && Number.isFinite(ln.hi95));
  }
});

test("a lane that has not opened gets no forecast, and the others still add up to the total", () => {
  for (const lane of [3, 8]) {
    const we = World.make(42, { emptyLane: lane });
    const fe = Forecast.run(we, { K: 400, seed: 42 });
    assert.equal(fe.lanes[lane].mean, 0);
    assert.ok(fe.scenarios.d[lane].every((x) => x === 0));
    for (let k = 0; k < 400; k++) {
      const tot = fe.scenarios.d.reduce((a, row) => a + row[k], 0);
      assert.equal(tot, Math.max(0, Math.round(fe.total.mean + fe.total.sd * fe.scenarios.z[k])));
    }
  }
});

test("posterior weights are a distribution over the 63 grid pairs", () => {
  const c = f.posterior.comps;
  assert.equal(c.length, 63);
  const s = c.reduce((a, x) => a + x.w, 0);
  assert.ok(Math.abs(s - 1) < 1e-9, String(s));
  for (const x of c) assert.ok(x.w >= 0 && x.nu > 2 && x.scale > 0);
});

test("the 50, 80 and 95% HDIs nest around the mean", () => {
  const h = f.total.hdi;
  assert.ok(h[95][0] < h[80][0] && h[80][0] < h[50][0] && h[50][0] < f.total.mean);
  assert.ok(f.total.mean < h[50][1] && h[50][1] < h[80][1] && h[80][1] < h[95][1]);
  assert.equal(f.total.lo95, h[95][0]);
  assert.equal(f.total.hi95, h[95][1]);
});

test("scenario totals fall inside the 95% HDI about 95% of the time", () => {
  const big = Forecast.run(w, { K: 20000 });
  let inside = 0;
  for (let k = 0; k < 20000; k++) {
    const T = big.total.mean + big.total.sd * big.scenarios.z[k];
    if (T >= big.total.lo95 && T <= big.total.hi95) inside++;
  }
  const share = inside / 20000;
  assert.ok(share > 0.94 && share < 0.96, String(share));
});

test("each backtest quarter carries the HDI as issued and the coverage count", () => {
  const b = f.backtest;
  assert.equal(b.issued.length, b.origins.length);
  for (const r of b.issued) assert.ok(r.hdi95[0] < r.mean && r.mean < r.hdi95[1] && r.actual > 0);
  assert.equal(b.covered, b.issued.filter((r) => r.inside).length);
});

const FM = require("../../assets/js/system/forecast-model.js");

test("hdi is exact for a single t: the 95% interval of t3 is plus or minus 3.18245", () => {
  const h = FM.hdi([{ w: 1, nu: 3, loc: 0, scale: 1 }], [0.5, 0.95]);
  assert.ok(Math.abs(h[95][1] - 3.182446305) < 1e-6, String(h[95][1]));
  assert.ok(Math.abs(h[95][0] + 3.182446305) < 1e-6, String(h[95][0]));
  assert.ok(Math.abs(h[50][1] - 0.764892328) < 1e-6, String(h[50][1]));
  assert.equal(h.modes, 1);
});

test("hdi counts two modes in a mixture with two humps (its intervals are then outer bounds)", () => {
  const h = FM.hdi([{ w: 0.5, nu: 47, loc: -10, scale: 1 }, { w: 0.5, nu: 47, loc: 10, scale: 1 }], [0.5]);
  assert.equal(h.modes, 2);
});

test("the posterior has one hump and its HDI ends have equal density, across histories", () => {
  for (const s of [1, 7, 42, 48, 270, 20261201]) {
    const p = Forecast.run(World.make(s), { K: 20 }).posterior;
    assert.equal(p.hdi.modes, 1, "seed " + s);
    const dens = (x) => p.comps.reduce((a, c) => a + c.w * FM.tDensity(x, c.nu, c.loc, c.scale), 0);
    const [a, b] = p.hdi[95];
    assert.ok(Math.abs(dens(a) / dens(b) - 1) < 1e-6, "seed " + s);
  }
});

test("a lane's first quarter is flagged in the backtest from the loads alone", () => {
  const rows = f.backtest.issued;
  const last = rows[rows.length - 1];
  assert.equal(last.launch.length, 1);
  assert.equal(last.launch[0].label, "TUS to FLG");
  assert.ok(Math.abs(last.actualWithoutLaunch - (last.actual - last.launch[0].loads)) < 1e-9);
  for (const r of rows.slice(0, -1)) assert.equal(r.launch.length, 0);
});

test("a flat history is refused, not given a made-up interval", () => {
  assert.throws(() => FM.posterior(new Array(60).fill(0), 3), /no variation/);
});
