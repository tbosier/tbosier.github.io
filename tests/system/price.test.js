"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const World = require("../../assets/js/system/world.js");
const Forecast = require("../../assets/js/system/forecast.js");
const Price = require("../../assets/js/system/price.js");

const w = World.make(20261201);
const f = Forecast.run(w, { K: 400 });
const p = Price.run(w, f);

function corr(a, b) {
  const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n;
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
  return sab / Math.sqrt(saa * sbb);
}

test("thin lanes lean on their region more than dense lanes do", () => {
  const thin = w.lanes.filter((l) => w.truth.thin[l.i]).map((l) => p.lanes[l.i].weight);
  const dense = w.lanes.filter((l) => !w.truth.thin[l.i]).map((l) => p.lanes[l.i].weight);
  assert.ok(Math.max(...thin) < Math.min(...dense), JSON.stringify(p.lanes.map((l) => l.weight.toFixed(2))));
  assert.ok(Math.min(...dense) > 0.9);
});

test("every quote sits inside its interval, per load and per mile", () => {
  for (const ln of p.lanes) {
    assert.ok(ln.perLoadLo95 < ln.perLoad && ln.perLoad < ln.perLoadHi95);
    assert.ok(ln.perMileSd > 0 && Number.isFinite(ln.perMile));
  }
});

test("thin lanes' own estimates are less certain than dense lanes'", () => {
  // The market's drift is shared by every lane; the lane's own error is what
  // thin history should widen.
  for (const key of ["ownSd", "perMileSd"]) {
    const thin = w.lanes.filter((l) => w.truth.thin[l.i]).map((l) => p.lanes[l.i][key]);
    const dense = w.lanes.filter((l) => !w.truth.thin[l.i]).map((l) => p.lanes[l.i][key]);
    assert.ok(Math.min(...thin) > Math.max(...dense), key);
  }
});

test("rho is a correlation and positive on the default history", () => {
  assert.ok(p.model.rho >= -1 && p.model.rho <= 1);
  assert.ok(p.model.rho > 0, String(p.model.rho));
});

test("on a dense lane, scenario rates move with the demand draw at about rho", () => {
  const r = corr(p.scenarios.s[0], f.scenarios.z);
  const expect = p.model.rho * p.lanes[0].marketSd / p.lanes[0].perMileSd;
  assert.ok(Math.abs(r - expect) < 0.12, r + " vs " + expect);
});

test("a lane with no rate history takes its region's level, with a wide interval", () => {
  const we = World.make(20261201, { emptyLane: 4 });
  const pe = Price.run(we, Forecast.run(we, { K: 50 }));
  const ln = pe.lanes[4];
  assert.equal(ln.n, 0);
  assert.equal(ln.weight, 0);
  assert.ok(Math.abs(ln.perMile - (pe.model.mur[we.lanes[4].region] + pe.model.trend * Price.HORIZON)) < 1e-9);
  assert.ok(ln.ownSd > pe.lanes[0].ownSd * 3);
  assert.ok(ln.perMileSd > pe.lanes[0].perMileSd);
});

test("lanes leaning on the same region share its error in the scenarios", () => {
  // Two thin lanes in one region: their rate draws, net of the market's shared
  // move, should still correlate through the region's level.
  const west = w.lanes.filter((l) => l.region === 0 && w.truth.thin[l.i]).map((l) => l.i);
  assert.ok(west.length >= 2);
  const [a, b] = west;
  const net = (i) => p.scenarios.s[i].map((v, k) => v / w.lanes[i].miles);
  const A = net(a), B = net(b);
  const expected = p.lanes[a].regionSd * p.lanes[b].regionSd;
  assert.ok(expected > 0);
  const ma = A.reduce((x, y) => x + y, 0) / A.length, mb = B.reduce((x, y) => x + y, 0) / B.length;
  let cov = 0;
  for (let k = 0; k < A.length; k++) cov += (A[k] - ma) * (B[k] - mb);
  cov /= A.length - 1;
  const market = p.lanes[a].marketSd ** 2;
  assert.ok(Math.abs(cov - (expected + market)) < 0.5 * (expected + market), cov + " vs " + (expected + market));
});

test("rho reports how many months it rests on", () => {
  assert.ok(p.model.rhoN > 30);
});

test("deterministic", () => {
  assert.deepEqual(Price.run(w, f).scenarios.s, p.scenarios.s);
});
