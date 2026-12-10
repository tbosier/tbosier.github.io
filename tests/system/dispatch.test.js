"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const World = require("../../assets/js/system/world.js");
const Forecast = require("../../assets/js/system/forecast.js");
const Price = require("../../assets/js/system/price.js");
const Commit = require("../../assets/js/system/commit.js");
const Dispatch = require("../../assets/js/system/dispatch.js");

const w = World.make(20261201);
const f = Forecast.run(w, { K: 400 });
const c = Commit.run(w, f, Price.run(w, f));
const dsp = Dispatch.run(w, f, c);
const sum = (a) => a.reduce((s, x) => s + x, 0);

test("every load of the week is hauled or brokered, lane by lane", () => {
  dsp.week.lanes.forEach((ln) => {
    assert.equal(ln.hauled + ln.brokered, ln.demand);
    assert.ok(ln.hauled <= ln.own && ln.own <= ln.demand);
  });
  const hauled = dsp.tractors.reduce((s, t) => s + t.legs.filter((l) => l.kind === "loaded").length, 0);
  assert.equal(hauled, dsp.hauled);
});

test("no tractor is in two places at once", () => {
  for (const t of dsp.tractors) {
    for (let i = 1; i < t.legs.length; i++) {
      assert.ok(t.legs[i].startH >= t.legs[i - 1].endH - 1e-9, "tractor " + t.id);
      assert.equal(t.legs[i].from, t.legs[i - 1].to);
    }
    if (t.legs.length) assert.equal(t.legs[0].from, t.home);
  }
});

test("every loaded leg is a real load on its lane, picked up within its window", () => {
  const byId = new Map(dsp.loads.map((l) => [l.id, l]));
  for (const t of dsp.tractors) for (const leg of t.legs) {
    if (leg.kind !== "loaded") continue;
    const load = byId.get(leg.load);
    const ln = w.lanes[load.lane];
    assert.equal(leg.from, ln.o); assert.equal(leg.to, ln.d);
    assert.ok(Math.abs(leg.miles - ln.miles) < 1e-9);
    assert.ok(leg.startH >= load.readyH - 1e-9 && leg.startH <= load.readyH + Dispatch.WINDOW_H + 1e-9);
  }
});

test("miles add up and are finite", () => {
  let loaded = 0, empty = 0;
  for (const t of dsp.tractors) for (const leg of t.legs) {
    if (leg.kind === "loaded") loaded += leg.miles; else empty += leg.miles;
  }
  assert.ok(Math.abs(loaded - dsp.loadedMiles) < 1e-6 && Math.abs(empty - dsp.emptyMiles) < 1e-6);
  assert.ok(dsp.emptyMiles >= 0 && Number.isFinite(dsp.emptyMiles));
});

test("the fleet matches 700 loads a quarter", () => {
  assert.equal(dsp.tractors.length, Math.round(w.fleet / 13 / Dispatch.LOADS_PER_TRACTOR_WEEK));
});

test("a lane promised nothing has every load brokered", () => {
  const none = Object.assign({}, c, { x: c.x.map((x, i) => (i === 0 ? 0 : x)) });
  const d0 = Dispatch.run(w, f, none);
  assert.ok(d0.week.lanes[0].demand > 0, "the lane has loads this week");
  assert.equal(d0.week.lanes[0].brokered, d0.week.lanes[0].demand);
  assert.equal(d0.week.lanes[0].hauled, 0);
});

test("restarts never do worse than the first pass", () => {
  const one = Dispatch.run(w, f, c, { restarts: 1 });
  assert.ok(dsp.hauled > one.hauled || (dsp.hauled === one.hauled && dsp.emptyMiles <= one.emptyMiles + 1e-9));
});

test("greedy runs fewer empty miles than random assignment under the same rules", () => {
  const share = dsp.emptyMiles / (dsp.emptyMiles + dsp.loadedMiles);
  assert.ok(share < dsp.randomEmptyShare, share + " vs " + dsp.randomEmptyShare);
});

test("no tractor drives more than eleven hours without ten off, across legs", () => {
  // Rebuilt from the legs alone: driving is miles / 50; a gap of ten hours
  // or more between legs resets the clock; any time in a leg beyond its
  // driving and docks must be whole ten-hour rests, at least as many as the
  // clock requires.
  for (const t of dsp.tractors) {
    let clock = 0, lastEnd = 0;
    for (const leg of t.legs) {
      if (leg.startH - lastEnd >= 10 - 1e-9) clock = 0;
      const h = leg.miles / Dispatch.MPH, dock = leg.kind === "loaded" ? 2 : 0;
      const rest = leg.endH - leg.startH - dock - h;
      const k = Math.round(rest / 10);
      assert.ok(Math.abs(rest - 10 * k) < 1e-6, "tractor " + t.id + " rest " + rest);
      const need = clock + h > 11 + 1e-9 ? Math.ceil((clock + h - 11) / 11 - 1e-9) : 0;
      assert.ok(k >= need, "tractor " + t.id + " needs " + need + " rests, took " + k);
      clock = clock + h - 11 * k;   // the first rest comes at 11 - clock, then every 11
      lastEnd = leg.endH;
    }
  }
});

test("the week never holds more loads than its quarter, nor more own loads than a week's share of the promise", () => {
  const q = dsp.week.scenario;
  dsp.week.lanes.forEach((ln, i) => {
    assert.ok(ln.demand <= f.scenarios.d[i][q]);
    assert.ok(ln.own <= Dispatch.weekCap(c.x[i], 0));
  });
});

test("a week's share of the promise adds up to the promise over the quarter", () => {
  for (const x of [0, 1, 7, 13, 191, 700]) {
    let s = 0;
    for (let wk = 0; wk < 13; wk++) s += Dispatch.weekCap(x, wk);
    assert.equal(s, x);
  }
});

test("the weekly rule hauls no more over the quarter than Commit assumed", () => {
  assert.ok(dsp.weekly.weekly <= dsp.weekly.quarter + 1e-9);
  assert.ok(Math.abs(dsp.weekly.quarter - (sum(c.x) - sum(c.unused))) < 1e-6);
});

test("deterministic", () => {
  assert.deepEqual(Dispatch.run(w, f, c).tractors, dsp.tractors);
});
