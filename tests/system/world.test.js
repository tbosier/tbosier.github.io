"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const World = require("../../assets/js/system/world.js");

test("same seed gives identical world", () => {
  assert.deepEqual(World.make(7).loads, World.make(7).loads);
  assert.deepEqual(World.make(7).rates, World.make(7).rates);
});

test("different seeds give different loads", () => {
  assert.notDeepEqual(World.make(7).loads, World.make(8).loads);
});

test("nine lanes with finite road miles", () => {
  const w = World.make(1);
  assert.equal(w.lanes.length, 9);
  for (const ln of w.lanes) {
    assert.ok(Number.isFinite(ln.miles) && ln.miles > 80 && ln.miles < 1200, ln.label + " " + ln.miles);
    assert.ok(ln.c > 0 && ln.p > 0);
  }
});

test("young lanes have far fewer rate observations than old ones", () => {
  const w = World.make(1);
  const obs = w.lanes.map((ln) => w.rates.filter((r) => r.lane === ln.i).length);
  for (const ln of w.lanes) {
    if (w.truth.thin[ln.i]) assert.ok(obs[ln.i] < 100, ln.label + " " + obs[ln.i]);
    else assert.ok(obs[ln.i] > 200, ln.label + " " + obs[ln.i]);
  }
});

test("TUS to FLG moves only in the last 13 weeks", () => {
  const w = World.make(1);
  const i = w.lanes.find((ln) => ln.label === "TUS to FLG").i;
  for (let t = 0; t < w.weeks - 13; t++) assert.equal(w.loads[i][t], 0);
  assert.ok(w.loads[i].slice(-13).reduce((a, b) => a + b, 0) > 0);
});

test("monthly has 60 entries summing to all loads", () => {
  const w = World.make(1);
  assert.equal(w.monthly.length, 60);
  const all = w.loads.flat().reduce((a, b) => a + b, 0);
  const sum = w.monthly.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(all - sum) < 1e-6, all + " vs " + sum);
});

test("emptyLane leaves that lane with no loads and no rates", () => {
  const w = World.make(1, { emptyLane: 3 });
  assert.equal(w.loads[3].reduce((a, b) => a + b, 0), 0);
  assert.equal(w.rates.filter((r) => r.lane === 3).length, 0);
});
