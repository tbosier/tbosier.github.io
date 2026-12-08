"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const World = require("../../assets/js/system/world.js");
const System = require("../../assets/js/system/pipeline.js");

test("the desert network is the default and is unchanged by naming it", () => {
  const a = System.dump(System.run(20261201));
  const b = System.dump(System.run(20261201, { network: "southwest" }));
  assert.deepEqual(a, b);
});

/* Hashes of System.dump from the engine before networks were named (commit
   6636bfd). The fields added since (moving, network) are stripped; every
   other byte must match. */
test("the desert run matches the engine before networks were named", () => {
  const crypto = require("node:crypto");
  const before = { 0: "bcd2f2c915d6328a", 7: "50ff0b658182d8a5", 99: "d908b19ccd28d048", 20261201: "af0d4577d2c7f488" };
  const strip = (k, v) => (k === "moving" || k === "network" ? undefined : v);
  for (const seed of Object.keys(before)) {
    const json = JSON.stringify(System.dump(System.run(Number(seed))), strip);
    assert.equal(crypto.createHash("sha256").update(json).digest("hex").slice(0, 16), before[seed], "seed " + seed);
  }
});

test("an unknown network is refused", () => {
  assert.throws(() => World.make(1, { network: "atlantis" }), /no network/);
  assert.throws(() => World.make(1, { network: "__proto__" }), /no network/);
});

test("empty legs are measured on the run's own cities, and loaded legs carry their lane's miles", () => {
  const Forecast = require("../../assets/js/system/forecast.js");
  const Price = require("../../assets/js/system/price.js");
  const Commit = require("../../assets/js/system/commit.js");
  const Dispatch = require("../../assets/js/system/dispatch.js");
  const w = World.make(7);
  const f = Forecast.run(w, { K: 400 });
  const c = Commit.run(w, f, Price.run(w, f));
  /* Stretch the map to twice its size around its middle: every distance
     changes, so an empty leg measured on the default table would disagree. */
  const moved = {};
  for (const k of Object.keys(w.cities)) moved[k] = { lon: -110 + 2 * (w.cities[k].lon + 110), lat: 34 + 2 * (w.cities[k].lat - 34) };
  const d = Dispatch.run(Object.assign({}, w, { cities: moved }), f, c);
  let empties = 0, loaded = 0;
  for (const tr of d.tractors) {
    for (const leg of tr.legs) {
      if (leg.kind === "empty") {
        empties++;
        assert.ok(Math.abs(leg.miles - World.roadMiles(leg.from, leg.to, moved)) < 1e-6, leg.from + "-" + leg.to);
        assert.ok(Math.abs(leg.miles - World.roadMiles(leg.from, leg.to)) > 1e-3, "differs from the default table");
      } else {
        loaded++;
        const lane = w.lanes.find((l) => l.o === leg.from && l.d === leg.to);
        assert.ok(lane, "a loaded leg runs on a lane: " + leg.from + "-" + leg.to);
        assert.equal(leg.miles, lane.miles);
      }
    }
  }
  assert.ok(empties > 0 && loaded > 0, "both kinds of leg were driven");
});

test("each leg says when its wheels turn: miles at 50 mph, no stretch over 11 hours, rests of 10", () => {
  for (const seed of [0, 7, 19, 20261201]) {
    const r = System.run(seed);
    for (const tr of r.dispatch.tractors) {
      for (const leg of tr.legs) {
        const m = leg.moving;
        assert.ok(Array.isArray(m) && m.length > 0);
        const hours = m.reduce((a, s) => a + (s[1] - s[0]), 0);
        assert.ok(Math.abs(hours * 50 - leg.miles) < 1e-6, seed + " " + leg.from + "-" + leg.to);
        for (let i = 0; i < m.length; i++) {
          assert.ok(m[i][1] - m[i][0] <= 11 + 1e-9);
          assert.ok(m[i][0] >= leg.startH - 1e-9 && m[i][1] <= leg.endH + 1e-9);
          if (i > 0) assert.ok(Math.abs(m[i][0] - m[i - 1][1] - 10) < 1e-9, "a rest is 10 hours");
        }
      }
    }
  }
});
