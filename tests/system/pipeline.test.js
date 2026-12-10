"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const System = require("../../assets/js/system/pipeline.js");

const sum = (a) => a.reduce((s, x) => s + x, 0);
const r = System.run(System.DEFAULT_SEED);

test("handoff figures are the ones the next stage used", () => {
  const h = r.handoff;
  assert.equal(h.promised, sum(r.commit.x));
  assert.equal(h.shadowPrice, r.commit.lam);
  assert.ok(Math.abs(h.brokered - sum(r.commit.brokered)) < 1e-9);
  assert.equal(h.weekHauled, r.dispatch.hauled);
  assert.equal(h.weekHauled + h.weekBrokered, h.weekLoads);
  assert.ok(h.forecastLoads.lo95 < h.forecastLoads.mean && h.forecastLoads.mean < h.forecastLoads.hi95);
  assert.ok(h.marketRate.lo95 < h.marketRate.perMile && h.marketRate.perMile < h.marketRate.hi95);
});

test("the forecast handoff is the scenarios' total, which is what Commit plans on", () => {
  const K = r.forecast.scenarios.K;
  let m = 0;
  for (let k = 0; k < K; k++) for (const row of r.forecast.scenarios.d) m += row[k];
  assert.ok(Math.abs(m / K - r.handoff.forecastLoads.mean) < 1e-9);
});

test("25 histories run with nothing missing in the handoff", () => {
  for (let s = 1; s <= 25; s++) {
    const h = System.run(s).handoff;
    const flat = JSON.stringify(h);
    assert.ok(!/null|NaN|Infinity/.test(flat), "seed " + s + " " + flat);
  }
});

test("a warm run of the whole system takes under 300 ms in node", () => {
  System.run(System.DEFAULT_SEED);           // warm
  const t0 = performance.now();
  System.run(System.DEFAULT_SEED + 1);
  const ms = performance.now() - t0;
  assert.ok(ms < 300, ms + " ms");
});

test("dump carries the raw inputs a check needs", () => {
  const d = System.dump(r);
  for (const key of ["lanes", "fleet", "d", "s", "x", "lam", "brokered", "unused", "expPlan", "expMean",
                     "expPerfect", "week", "tractors", "cities", "handoff", "dispatch"]) {
    assert.ok(key in d, key);
  }
});
