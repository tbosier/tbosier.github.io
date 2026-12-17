"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../../writing/math/spectrum.js");
const results = require("../../writing/which-lane-correlations-are-real/results.json");

const GROUPS = [{ size: 30, rho: 0.25 }, { size: 25, rho: 0.2 }, { size: 20, rho: 0.2 }, { size: 10, rho: 0.12 }];
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, (msg || "") + " " + a + " vs " + b);
const past = (v, edge) => v.filter((x) => x > edge).length;

test("a matrix with known eigenvalues comes back right", () => {
  // Ones off the diagonal at rho: one value 1 + (n-1) rho, the rest 1 - rho.
  const n = 12, rho = 0.3, C = new Float64Array(n * n).fill(rho);
  for (let i = 0; i < n; i++) C[i * n + i] = 1;
  const { values } = S.eigen(C, n);
  near(values[0], 1 + (n - 1) * rho, 1e-10);
  for (const v of values.slice(1)) near(v, 1 - rho, 1e-10);
});

test("eigenvalues and eigenvectors rebuild the matrix", () => {
  const n = 200, C = S.correlation(S.fakeWeeks(3, n, 104, GROUPS));
  const { values, vectors } = S.eigen(C, n, true);
  near(values.reduce((a, b) => a + b, 0), n, 1e-8, "trace");
  let worst = 0;
  for (let i = 0; i < n; i += 7) for (let j = 0; j < n; j += 5) {
    let s = 0;
    for (let k = 0; k < n; k++) s += values[k] * vectors[k * n + i] * vectors[k * n + j];
    worst = Math.max(worst, Math.abs(s - C[i * n + j]));
  }
  assert.ok(worst < 1e-10, "worst " + worst);
  const only = S.eigen(C, n).values;
  values.forEach((v, i) => near(v, only[i], 1e-9));
});

test("more lanes than weeks leaves 97 baskets at exactly zero", () => {
  const v = S.eigen(S.correlation(S.fakeWeeks(1, 200, 104)), 200).values;
  assert.equal(v.filter((x) => x < 1e-9).length, 97);
  assert.equal(results.unrelated.zero_eigenvalues, 97);
});

test("the noise curve holds weeks / lanes of the eigenvalues, or all of them", () => {
  for (const [n, w] of [[200, 104], [200, 520]]) {
    let sum = 0; const step = 1e-4;
    for (let x = step / 2; x < S.noiseEdge(n, w); x += step) sum += S.noiseDensity(x, n, w) * step;
    near(sum, Math.min(1, w / n), 2e-3);
  }
  near(S.noiseEdge(200, 104), results.edge, 1e-3);
});

test("the browser's lanes behave like the script's lanes", () => {
  let pairs = 0, top = 0, found = 0, runs = 40;
  const edge = S.noiseEdge(200, 104);
  for (let s = 0; s < runs; s++) {
    const C = S.correlation(S.fakeWeeks(s, 200, 104));
    for (let i = 0; i < 200; i++) for (let j = 0; j < i; j++) if (Math.abs(C[i * 200 + j]) > 0.3) pairs++;
    top += S.eigen(C, 200).values[0];
    found += past(S.eigen(S.correlation(S.fakeWeeks(s, 200, 104, GROUPS)), 200).values, edge);
  }
  near(pairs / runs, results.unrelated["pairs_over_0.3"], 4, "pairs");
  near(top / runs, results.unrelated.top_eigenvalue, 0.1, "top");
  near(found / runs, 3, 0.15, "groups");
});

test("rates with memory cross the line and their changes do not", () => {
  let levels = 0, diffs = 0, runs = 20;
  for (let s = 0; s < runs; s++) {
    const D = S.fakeWeeks(s, 200, 104, [], 0.8), d = S.changes(D);
    levels += past(S.eigen(S.correlation(D), 200).values, S.noiseEdge(200, 104));
    diffs += past(S.eigen(S.correlation(d), 200).values, S.noiseEdge(200, 103));
  }
  near(levels / runs, results.memory.unrelated.rates.past_textbook_edge, 0.8);
  near(diffs / runs, results.memory.unrelated["weekly changes"].past_textbook_edge, 0.4);
});

test("cleaning keeps the groups and drops the rest", () => {
  const C = S.correlation(S.fakeWeeks(5, 200, 104, GROUPS));
  const { matrix: K, kept } = S.clean(C, 200, S.noiseEdge(200, 104));
  assert.equal(kept, 3);
  const mean = (M, a, b) => {
    let s = 0, n = 0;
    for (let i = a; i < b; i++) for (let j = a; j < i; j++) { s += Math.abs(M[i * 200 + j]); n++; }
    return s / n;
  };
  for (let i = 0; i < 200; i++) near(K[i * 200 + i], 1, 1e-12);
  assert.ok(mean(K, 0, 30) > 0.18, "California survives " + mean(K, 0, 30));
  assert.ok(mean(K, 85, 200) < 0.03, "strangers go quiet " + mean(K, 85, 200));
  assert.ok(mean(C, 85, 200) > 0.07);
});

test("nothing past the line cleans to no relationships at all", () => {
  const C = S.correlation(S.fakeWeeks(2, 200, 104));
  const { matrix: K, kept } = S.clean(C, 200, 99);
  assert.equal(kept, 0);
  near(K[1], 0, 1e-12); near(K[0], 1, 1e-12);
});
