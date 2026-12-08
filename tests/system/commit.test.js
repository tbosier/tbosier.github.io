"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const World = require("../../assets/js/system/world.js");
const Forecast = require("../../assets/js/system/forecast.js");
const Price = require("../../assets/js/system/price.js");
const Commit = require("../../assets/js/system/commit.js");

const w = World.make(20261201);
const f = Forecast.run(w, { K: 400 });
const p = Price.run(w, f);
const c = Commit.run(w, f, p);
const sum = (a) => a.reduce((s, x) => s + x, 0);

test("the fleet is filled exactly when the lanes want more than it", () => {
  assert.ok(c.free > w.fleet, "free " + c.free);
  assert.equal(c.committed, w.fleet);
  assert.equal(sum(c.x), w.fleet);
  assert.ok(c.lam > 0);
  for (const x of c.x) assert.ok(Number.isInteger(x) && x >= 0);
});

test("capacity is free when the lanes want less than the fleet", () => {
  const big = Object.assign({}, w, { fleet: 5000 });
  const cb = Commit.run(big, f, p);
  assert.equal(cb.lam, 0);
  assert.deepEqual(cb.x, cb.xFree);
});

test("planning on the distribution is worth something, and perfect information more", () => {
  assert.ok(c.vss >= 0, "vss " + c.vss);
  assert.ok(c.evpi >= 0, "evpi " + c.evpi);
  assert.ok(c.expPerfect <= c.expPlan && c.expPlan <= c.expMean);
});

test("the plan is optimal: no single swap of one truck between lanes lowers exposure", () => {
  const base = Commit.exposure(c.x, f.scenarios.d, p.scenarios.s, w.lanes);
  for (let a = 0; a < 9; a++) for (let b = 0; b < 9; b++) {
    if (a === b || c.x[a] === 0) continue;
    const y = c.x.slice(); y[a]--; y[b]++;
    assert.ok(Commit.exposure(y, f.scenarios.d, p.scenarios.s, w.lanes) >= base - 1e-6, a + "->" + b);
  }
});

test("with one fixed rate per lane it matches the old fractile rule at the same price", () => {
  const sFixed = p.scenarios.s.map((row) => row.map(() => sum(row) / row.length));
  const cf = Commit.run(w, f, { scenarios: { s: sFixed } });
  w.lanes.forEach((ln, i) => {
    const spread = sFixed[i][0] - ln.c;
    const q = (spread - cf.lam) / (spread + ln.p);
    const sorted = f.scenarios.d[i].slice().sort((a, b) => a - b);
    // smallest x with P(d < x+1) >= q, i.e. the q-quantile of d
    let x = 0;
    while (x < sorted.length * 10 && sorted.filter((d) => d <= x).length / sorted.length < q) x++;
    assert.ok(Math.abs(cf.x[i] - (q <= 0 ? 0 : x)) <= 1, ln.label + " " + cf.x[i] + " vs " + x);
  });
});

test("when a lane's marginal values rise, the exact program still finds the best plan", () => {
  // One lane, own cost 10, idle cost 1, fleet 2. Half the quarters want one load
  // at a market rate of 1, half want two at 18. Promising 0, 1, 2 trucks costs
  // 3.5, 4 and 0.5 on average, so the answer is 2, though truck 1 alone loses.
  const d = [[]], s = [[]];
  for (let k = 0; k < 200; k++) { d[0].push(1); s[0].push(1); }
  for (let k = 0; k < 200; k++) { d[0].push(2); s[0].push(18); }
  const world = { fleet: 2, lanes: [{ c: 10, p: 1 }] };
  const out = Commit.run(world, { scenarios: { d } }, { scenarios: { s } });
  assert.deepEqual(out.x, [2]);
  assert.equal(out.method, "dynamic program");
  assert.ok(Math.abs(out.expPlan - 0.5) < 1e-9);
  // A third truck on a lane that never needs more than two only idles: worth nothing.
  assert.equal(out.lam, 0);
});

test("the exact program prices the truck after the fleet, not the last one in it", () => {
  // Marginals 10, 6, 1 on one lane: with a fleet of 2 the next truck is worth 1, not 6.
  const dp = Commit.program([[0, 10, 6, 1]], 2);
  assert.deepEqual(dp.x, [2]);
  assert.equal(dp.next, 1);
});

test("the dynamic program agrees with the Lagrangian when every lane is concave", () => {
  const m = f.scenarios.d.map((row, i) => Commit.marginals(row, p.scenarios.s[i], w.lanes[i].c, w.lanes[i].p));
  const dp = Commit.program(m, w.fleet);
  assert.ok(Math.abs(Commit.exposure(dp.x, f.scenarios.d, p.scenarios.s, w.lanes) - c.expPlan) < 1e-6);
  assert.equal(c.method, "Lagrangian");
});

test("the plan for average demand is the best plan for average demand", () => {
  // Exact by program at the fractional means; the cost it reports is on the scenarios.
  const mm = w.lanes.map((ln, i) => Commit.meanMarginals(c.dbar[i], c.spreadBar[i], ln.p));
  const dp = Commit.program(mm, w.fleet);
  const val = (x) => x.reduce((acc, xi, i) => {
    let v = 0; for (let u = 1; u <= xi; u++) v += mm[i][u]; return acc + v;
  }, 0);
  assert.ok(Math.abs(val(dp.x) - val(c.xMean)) < 1e-6);
});

test("demand splits exactly into promised, brokered and unused", () => {
  let meanTotal = 0;
  for (const row of f.scenarios.d) meanTotal += sum(row) / row.length;
  assert.ok(Math.abs(meanTotal - (sum(c.x) + sum(c.brokered) - sum(c.unused))) < 1e-9);
});

test("a lane with no history is not promised trucks it cannot fill", () => {
  const we = World.make(20261201, { emptyLane: 3 });
  const fe = Forecast.run(we, { K: 400 });
  const ce = Commit.run(we, fe, Price.run(we, fe));
  assert.ok(Number.isFinite(ce.lam) && ce.x.every(Number.isFinite));
  assert.ok(ce.x[3] <= Math.max(...fe.scenarios.d[3]));
});
