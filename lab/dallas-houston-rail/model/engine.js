/*
 * Browser engine for the Dallas-Houston high-speed rail model.
 *
 * A plain-JavaScript port of hsr.model.simulate (src/hsr/model.py) for the base
 * model: demand structures S1 (diversion) and S2 (reference class), one fare for
 * every rider, input overrides, and the robustness levers of simulate. It reads
 * every input, distribution and constant from spec.json, which
 * scripts/export_model_spec.py writes from the Python source. No dependencies,
 * no build step; it runs in node and in a Web Worker.
 *
 * Out of scope: the tiered-fare branch of simulate (tiers=..., tier_overrides)
 * and other revenue (extras=...). riders_first_y10, riders_low_y10 and
 * extra_rev_y10_m are returned as zeros, as the Python base model does.
 *
 * Random numbers. The PRNG is xoshiro128** (Blackman and Vigna), seeded through
 * splitmix32. Each input has its own stream, keyed by the seed and the input's
 * name, and so does each internal draw (the S1 air-share predictive, the S2
 * sponsor fare and the S2 reference-class ratio). Changing one input's
 * distribution therefore leaves every other input's draws unchanged. The streams
 * are not numpy's, so a run matches the Python model in distribution, not draw
 * by draw. With every input fixed and the internal draws injected (`draws`), it
 * matches the Python model to rounding (scripts/parity.mjs).
 *
 * Samplers: uniform (53-bit doubles), normal (Marsaglia polar), truncated normal
 * (inverse CDF on the truncated range, mirrored when the range lies above the
 * mean; rejection sampling when the whole range is more than 5 sd out), lognormal
 * from 5th/95th percentiles, gamma (Marsaglia and Tsang), beta (ratio of gammas,
 * computed from their logs so tiny shapes do not underflow), triangular (inverse
 * CDF), Student t (normal over the square root of a scaled chi-square). Seeds are
 * integers in [0, 2^53).
 *
 * Behavior kept from the Python model on purpose, so the two agree:
 *  - start_lag and build_years are rounded half to even (numpy.round).
 *  - trainset_life is read from the first draw only (int(d["trainset_life"][0])).
 *  - The inputs ramp, air_fare and gasoline_price are not read by simulate; the
 *    ramp is the constant RAMP, and the airline-margin lever uses AIR_FARE.
 *  - Sums over years use numpy's pairwise order.
 * Differences that remain:
 *  - Market growth and the financial discount factor, (1 + x)^t with 1 + x > 0,
 *    are computed as exp(t log(1 + x)) for speed. In the parity cases the largest
 *    relative difference on any output is about 2e-13, and most values agree to
 *    the last bit.
 *  - v1, v2 and v3 compare a sum with zero (or the BCR with one). When that sum is
 *    within rounding of the threshold (|npv| ~ 1e-6 dollars), the two models can
 *    classify the draw differently.
 */

// ------------------------------------------------------------------ PRNG

function splitmix32(a) {
  return function () {
    a = (a + 0x9e3779b9) | 0;
    let t = a ^ (a >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return (t ^ (t >>> 15)) >>> 0;
  };
}

function hash32(str) {
  let h = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const TWO53 = 9007199254740992;

export class Rng {
  /** xoshiro128**, one stream per (seed, key). seed is an integer in [0, 2^53). */
  constructor(seed, key = "") {
    const sd = Number(seed);
    if (!Number.isSafeInteger(sd) || sd < 0) throw new Error("seed must be an integer in [0, 2^53)");
    const lo = sd >>> 0, hi = Math.floor(sd / 4294967296) >>> 0, h = hash32(key);
    // Two words come from the low half of the seed and two from the high half, each
    // mixed with the key, so two different seeds never give the same state for a key.
    const a = splitmix32(lo ^ h), b = splitmix32(hi ^ Math.imul(h, 0x85ebca6b) ^ 0x5bd1e995);
    this.s0 = a(); this.s1 = b(); this.s2 = a(); this.s3 = b();
    if ((this.s0 | this.s1 | this.s2 | this.s3) === 0) this.s0 = 1;
    this.spare = null;
  }

  nextU32() {
    const s0 = this.s0, s1 = this.s1, s2 = this.s2, s3 = this.s3;
    const m = Math.imul(s1, 5);
    const r = Math.imul((m << 7) | (m >>> 25), 9) >>> 0;
    const t = s1 << 9;
    let n2 = s2 ^ s0, n3 = s3 ^ s1;
    const n1 = s1 ^ n2, n0 = s0 ^ n3;
    n2 ^= t;
    n3 = (n3 << 11) | (n3 >>> 21);
    this.s0 = n0; this.s1 = n1; this.s2 = n2; this.s3 = n3;
    return r;
  }

  /** Uniform on [0, 1), 53 random bits. */
  random() {
    const a = this.nextU32() >>> 5, b = this.nextU32() >>> 6;
    return (a * 67108864 + b) / TWO53;
  }

  /** Standard normal, Marsaglia polar method. */
  normal() {
    if (this.spare !== null) { const z = this.spare; this.spare = null; return z; }
    let u, v, s;
    do {
      u = 2 * this.random() - 1;
      v = 2 * this.random() - 1;
      s = u * u + v * v;
    } while (s >= 1 || s === 0);
    const f = Math.sqrt(-2 * Math.log(s) / s);
    this.spare = v * f;
    return u * f;
  }

  /** Gamma(shape, 1), Marsaglia and Tsang (2000). */
  gamma(shape) {
    if (shape < 1) {
      const u = 1 - this.random(); // (0, 1]
      return this.gamma(shape + 1) * Math.pow(u, 1 / shape);
    }
    const d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x, v;
      do { x = this.normal(); v = 1 + c * x; } while (v <= 0);
      v = v * v * v;
      const u = 1 - this.random();
      if (u < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }

  /** log of a Gamma(shape, 1) draw; stays finite for tiny shapes, where the draw itself underflows. */
  logGamma(shape) {
    if (shape < 1) {
      const u = 1 - this.random(); // (0, 1]
      return Math.log(this.gamma(shape + 1)) + Math.log(u) / shape;
    }
    return Math.log(this.gamma(shape));
  }

  /** Beta(a, b) as X / (X + Y) with X, Y gamma, computed from their logs. */
  beta(a, b) {
    const lx = this.logGamma(a), ly = this.logGamma(b);
    return 1 / (1 + Math.exp(ly - lx));
  }

  studentT(df) {
    return this.normal() / Math.sqrt((2 * this.gamma(df / 2)) / df);
  }
}

// ------------------------------------------------- normal CDF and quantile

const SQRT2 = Math.SQRT2, SQRT_PI = Math.sqrt(Math.PI), SQRT_2PI = Math.sqrt(2 * Math.PI);

/** erfc(x) for x >= 0: power series below 2.5, continued fraction above. */
function erfcPos(x) {
  if (x < 2.5) {
    // erf(x) = 2/sqrt(pi) e^{-x^2} sum_n 2^n x^{2n+1} / (2n+1)!!
    let term = x, sum = x;
    const x2 = x * x;
    for (let n = 1; n < 200; n++) {
      term *= (2 * x2) / (2 * n + 1);
      sum += term;
      if (term < sum * 1e-17) break;
    }
    return 1 - (2 / SQRT_PI) * Math.exp(-x2) * sum;
  }
  // erfc(x) = e^{-x^2}/sqrt(pi) * 1/(x + (1/2)/(x + 1/(x + (3/2)/(x + ...)))) (modified Lentz)
  const tiny = 1e-300;
  let f = x, C = x, D = 0;
  for (let j = 1; j < 500; j++) {
    const a = j / 2;
    D = x + a * D; if (D === 0) D = tiny; D = 1 / D;
    C = x + a / C; if (C === 0) C = tiny;
    const delta = C * D;
    f *= delta;
    if (Math.abs(delta - 1) < 1e-16) break;
  }
  return Math.exp(-x * x) / SQRT_PI / f;
}

/** Standard normal CDF. */
export function normCdf(z) {
  const x = z / SQRT2;
  return x >= 0 ? 1 - 0.5 * erfcPos(x) : 0.5 * erfcPos(-x);
}

/** Standard normal quantile: Abramowitz-Stegun 26.2.23 start, then Halley steps. */
export function normPpf(p) {
  if (!(p > 0 && p < 1)) {
    if (p === 0) return -Infinity;
    if (p === 1) return Infinity;
    return NaN;
  }
  if (p > 0.5) return -normPpf(1 - p);
  const t = Math.sqrt(-2 * Math.log(p));
  let x = -(t - (2.515517 + 0.802853 * t + 0.010328 * t * t) /
                (1 + 1.432788 * t + 0.189269 * t * t + 0.001308 * t * t * t));
  for (let i = 0; i < 20; i++) {
    const e = normCdf(x) - p;
    const u = e * SQRT_2PI * Math.exp(0.5 * x * x);
    const dx = u / (1 + 0.5 * x * u);
    x -= dx;
    if (Math.abs(dx) <= 1e-15 * Math.max(1, Math.abs(x))) break;
  }
  return x;
}

// ------------------------------------------------------------ samplers

/** Throws a readable error if (dist, args) cannot be sampled. */
export function checkDist(name, dist, args) {
  const bad = (msg) => { throw new Error(`${name}: ${dist} ${msg}`); };
  const a = args;
  const need = { fixed: 1, uniform: 2, normal: 2, truncnormal: 4, lognormal_q: 2, beta: 2, triangular: 3 };
  if (dist === "array") {
    if (!a || typeof a.length !== "number") bad("needs an array of per-draw values");
    return;
  }
  if (!(dist in need)) bad(`is not a known distribution (use ${Object.keys(need).join(", ")})`);
  if (!Array.isArray(a) && !(a && typeof a.length === "number")) bad("args must be an array");
  if (a.length < need[dist]) bad(`needs ${need[dist]} arguments`);
  for (let i = 0; i < need[dist]; i++) if (!Number.isFinite(Number(a[i]))) bad(`argument ${i + 1} is not a finite number`);
  if (dist === "normal" && !(a[1] >= 0)) bad("sd must be >= 0");
  if (dist === "truncnormal" && !(a[1] > 0)) bad("sd must be > 0");
  if (dist === "truncnormal" && !(a[2] < a[3])) bad("lower bound must be below upper bound");
  if (dist === "lognormal_q" && !(a[0] > 0 && a[1] > a[0])) bad("needs 0 < 5th percentile < 95th percentile");
  if (dist === "beta" && !(a[0] > 0 && a[1] > 0)) bad("shape parameters must be > 0");
  if (dist === "triangular" && !(a[0] <= a[1] && a[1] <= a[2] && a[0] < a[2])) bad("needs lo <= mode <= hi and lo < hi");
}

/** Standard normal on [A, B] with A >= 5: uniform proposal for short ranges, else Robert (1995). */
function normalTail(rng, A, B) {
  if ((B - A) * A < 1) {
    for (;;) {
      const w = A + (B - A) * rng.random();
      if (rng.random() <= Math.exp(-0.5 * (w - A) * (w + A))) return w;
    }
  }
  const alpha = (A + Math.sqrt(A * A + 4)) / 2;
  for (;;) {
    const w = A - Math.log(1 - rng.random()) / alpha;
    if (w > B) continue;
    if (rng.random() <= Math.exp(-0.5 * (w - alpha) * (w - alpha))) return w;
  }
}

function sampleTruncNormal(rng, mu, sd, lo, hi, out) {
  let a = (lo - mu) / sd, b = (hi - mu) / sd, flip = false;
  if (a > 0) { const t = a; a = -b; b = -t; flip = true; } // keep the range where the CDF is accurate
  if (b < -5) { // the whole range is far in the tail: rejection sampling, not the CDF
    for (let i = 0; i < out.length; i++) {
      const z = -normalTail(rng, -b, -a);
      out[i] = mu + sd * (flip ? -z : z);
    }
    return;
  }
  const pa = normCdf(a), pb = normCdf(b);
  for (let i = 0; i < out.length; i++) {
    let z = normPpf(pa + rng.random() * (pb - pa));
    if (z < a) z = a; else if (z > b) z = b;
    out[i] = mu + sd * (flip ? -z : z);
  }
}

/** n draws of one input. `zq` is the z-score of the lognormal_q percentiles. */
export function sampleDist(rng, dist, args, n, zq) {
  const out = new Float64Array(n);
  const a = Array.from(args, Number);
  switch (dist) {
    case "fixed": out.fill(a[0]); break;
    case "array":
      if (args.length !== n) throw new Error(`array input has ${args.length} values for ${n} draws`);
      for (let i = 0; i < n; i++) out[i] = a[i];
      break;
    case "uniform": for (let i = 0; i < n; i++) out[i] = a[0] + (a[1] - a[0]) * rng.random(); break;
    case "normal": for (let i = 0; i < n; i++) out[i] = a[0] + a[1] * rng.normal(); break;
    case "truncnormal": sampleTruncNormal(rng, a[0], a[1], a[2], a[3], out); break;
    case "lognormal_q": {
      const lo = Math.log(a[0]), hi = Math.log(a[1]);
      const mu = (lo + hi) / 2, sd = (hi - lo) / (2 * zq);
      for (let i = 0; i < n; i++) out[i] = Math.exp(mu + sd * rng.normal());
      break;
    }
    case "beta": for (let i = 0; i < n; i++) out[i] = rng.beta(a[0], a[1]); break;
    case "triangular": {
      const [l, m, r] = a, fc = (m - l) / (r - l);
      for (let i = 0; i < n; i++) {
        const u = rng.random();
        out[i] = u <= fc ? l + Math.sqrt(u * (r - l) * (m - l)) : r - Math.sqrt((1 - u) * (r - l) * (r - m));
      }
      break;
    }
    default: throw new Error(`unknown distribution ${dist}`);
  }
  return out;
}

/** Draw every input. `params` maps name -> {dist, args} and replaces the spec's. */
export function drawInputs(spec, { n, seed = 20261202, params = {} } = {}) {
  const names = new Set(spec.params.map((p) => p.name));
  for (const k of Object.keys(params || {})) if (!names.has(k)) throw new Error(`unknown input ${k}`);
  const d = {};
  for (const p of spec.params) {
    const o = params && params[p.name];
    const dist = o ? o.dist : p.dist, args = o ? o.args : p.args;
    checkDist(p.name, dist, args);
    d[p.name] = sampleDist(new Rng(seed, "param:" + p.name), dist, args, n, spec.lognormal_q_z);
  }
  return d;
}

// --------------------------------------------------------------- helpers

function roundHalfEven(x) {
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : r;
}

function logit(p, clip) {
  const q = p < clip ? clip : p > 1 - clip ? 1 - clip : p;
  return Math.log(q / (1 - q));
}

function expit(x, clip) {
  const y = x < -clip ? -clip : x > clip ? clip : x;
  return 1 / (1 + Math.exp(-y));
}

function softplus(x) { // numpy.logaddexp(0, x)
  if (x === 0) return Math.LN2;
  return x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x));
}

/** numpy's pairwise summation (the order np.sum uses on a contiguous row). */
function pwsum(a, off, n) {
  if (n < 8) {
    let s = 0;
    for (let i = 0; i < n; i++) s += a[off + i];
    return s;
  }
  if (n <= 128) {
    let r0 = a[off], r1 = a[off + 1], r2 = a[off + 2], r3 = a[off + 3];
    let r4 = a[off + 4], r5 = a[off + 5], r6 = a[off + 6], r7 = a[off + 7];
    let i = 8;
    const m = n - (n % 8);
    for (; i < m; i += 8) {
      r0 += a[off + i]; r1 += a[off + i + 1]; r2 += a[off + i + 2]; r3 += a[off + i + 3];
      r4 += a[off + i + 4]; r5 += a[off + i + 5]; r6 += a[off + i + 6]; r7 += a[off + i + 7];
    }
    let res = ((r0 + r1) + (r2 + r3)) + ((r4 + r5) + (r6 + r7));
    for (; i < n; i++) res += a[off + i];
    return res;
  }
  let n2 = Math.floor(n / 2);
  n2 -= n2 % 8;
  return pwsum(a, off, n2) + pwsum(a, off + n2, n - n2);
}

const LEVERS = ["overrun", "social_rate", "capex_b", "demand_mult", "ops_years_soc", "ref_ratio", "ref_class",
  "lek_fare_scale", "social_capex_share", "om_mult", "ref_catchup", "capture_mult", "airline_margin"];

const SERIES = ["riders", "riders_air", "riders_car", "riders_ind", "fare_rev", "revenue", "om", "rs_capex", "capex",
  "cash", "cs", "vmt_avoided", "gasoline_gal", "jet_gal", "gwh", "dsoc", "dfin"];

export const OUTPUT_KEYS = [
  "riders_y10", "riders_first_y10", "riders_low_y10", "fare_rev_y10_b", "extra_rev_y10_m", "avg_fare_y10", "fare_ref",
  "cs_y10", "fare_rev_y10", "riders_air_y10", "riders_car_y10", "riders_ind_y10", "s_air", "s_car", "revenue_y10",
  "om_y10", "om_per_route_mile_y10_m", "op_ratio_y10", "cs_per_rider_y10", "capex_b", "opening_year", "pv_nocf_b",
  "pv_rev_fin_b", "pv_om_fin_b", "pv_rs_fin_b", "pv_rs_soc_b", "pv_capex_fin_b", "pv_vc_b", "npv_fin_b",
  "grant_needed_share", "pv_cs_b", "pv_fare_b", "pv_crash_b", "pv_wider_b", "pv_resid_b", "pv_om_soc_b",
  "pv_capex_soc_b", "bcr", "npv_soc_b", "pv_airline_b", "pv_netcash_soc_b", "pv_vc_soc_b", "cash_y1_m", "cash_y5_m",
  "worst_cum_cash_b", "years_neg_first10", "v1", "v2", "v3", "gwh_y10", "gen_rev_y10_m", "gasoline_mgal_y10",
  "jet_mgal_y10", "vmt_avoided_y10_m", "train_miles_y10_m", "co2_kt_y10_net", "co2_kt_y10_rail",
  "pv_riders_soc_m", "pv_riders_air_soc_m", "pv_riders_car_soc_m", "pv_riders_ind_soc_m", "pv_vmt_avoided_soc_m",
  "pv_gasoline_mgal_soc", "pv_jet_mgal_soc", "pv_gwh_soc",
];

// -------------------------------------------------------------- simulate

/**
 * Run the model. Mirrors hsr.model.simulate(n, seed, structure, fare, overrides, **levers).
 *
 * opts.n          number of draws (default 20000)
 * opts.seed       integer seed (default 20261202)
 * opts.structure  "S1" or "S2"
 * opts.fare       one fare in $ for every rider, or null for the reference fare
 *                 (S1: the ref_fare input; S2: the sponsor's fare draw)
 * opts.params     {name: {dist, args}} replacing an input's distribution; dist is
 *                 one of spec.dist_families, or "array" with one value per draw
 * opts.levers     simulate's keyword levers (overrun, social_rate, capex_b, ...),
 *                 defaults from spec.simulate_defaults
 * opts.draws      for parity tests: {air_t, lek_u, q_z}, arrays of n injected variates
 * opts.series     true, or a list of names from SERIES, to also return per-draw
 *                 annual series (Float64Array n*horizon, row-major, year t = 1..horizon)
 *
 * Returns an object of per-draw typed arrays (keys in OUTPUT_KEYS; v1, v2, v3 are
 * Uint8Array 0/1), plus _params (the input draws) and, if asked, _series.
 */
export function simulate(spec, opts = {}) {
  const n = opts.n ?? 20000;
  const seed = opts.seed ?? 20261202;
  const structure = opts.structure ?? "S1";
  if (structure !== "S1" && structure !== "S2") throw new Error(`unknown structure ${structure}`);
  const fare = opts.fare ?? null;
  if (fare !== null && !Number.isFinite(Number(fare))) throw new Error("fare must be a number or null");
  const lv = { ...spec.simulate_defaults };
  for (const [k, v] of Object.entries(opts.levers || {})) {
    if (!LEVERS.includes(k)) throw new Error(`unknown lever ${k}`);
    lv[k] = v;
  }
  if (opts.tiers || opts.extras) throw new Error("tiered fares and extras are not in the browser engine");
  const draws = opts.draws || {};
  let seriesNames = [];
  if (opts.series === true) seriesNames = SERIES.slice();
  else if (Array.isArray(opts.series)) {
    for (const s of opts.series) if (!SERIES.includes(s)) throw new Error(`unknown series ${s}`);
    seriesNames = opts.series.slice();
  }

  const C = spec.constants, S = spec.structural, AC = spec.air_curve;
  const H = C.HORIZON, DAYS = C.DAYS, RAMP = C.RAMP, LCLIP = C.logit_clip, ECLIP = C.expit_clip;
  const base = S.base_year;
  const lekYears = Object.keys(C.LEK).map(Number).sort((a, b) => a - b);
  const lekY0 = lekYears[0], lekY1 = lekYears[lekYears.length - 1];
  const lek0 = C.LEK[String(lekY0)], lek1 = C.LEK[String(lekY1)];
  const lekG = Math.pow(lek1 / lek0, 1 / (lekY1 - lekY0)) - 1;
  const FLEET0 = S.opening_fleet_trainsets, PER_SET = S.trains_per_trainset;
  const floor = S.share_floor, cap97 = S.share_cap;

  const d = drawInputs(spec, { n, seed, params: opts.params || {} });
  const life = Math.trunc(d.trainset_life[0]);
  if (!(life >= 1)) throw new Error("trainset_life must be at least 1 year");

  // ---------------------------------------------- internal random draws
  let F0arr = new Float64Array(n), share0 = null, qArr = null;
  if (structure === "S1") {
    share0 = new Float64Array(n);
    const rng = new Rng(seed, "internal:air_t");
    const [m0, m1] = AC.m, V = AC.V, df = 2 * AC.a;
    for (let i = 0; i < n; i++) {
      const T = d.rail_time_h[i] + d.access_penalty_h[i];
      const x1 = T - AC.T0;
      const loc = m0 + x1 * m1;
      const quad = V[0][0] + x1 * V[1][0] + (V[0][1] + x1 * V[1][1]) * x1;
      const sc = Math.sqrt(AC.b / AC.a * (1 + quad));
      const t = draws.air_t ? draws.air_t[i] : rng.studentT(df);
      share0[i] = expit(loc + sc * t, ECLIP);
      F0arr[i] = d.ref_fare[i];
    }
  } else {
    const rf = new Rng(seed, "internal:lek_fare"), rq = new Rng(seed, "internal:ref_q");
    const [lo, hi] = C.LEK_FARE;
    const [qm, qs] = lv.ref_class;
    const s2 = Math.log(1 + (qs / qm) ** 2), qmu = Math.log(qm) - s2 / 2, qsd = Math.sqrt(s2);
    qArr = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const u = draws.lek_u ? draws.lek_u[i] : rf.random();
      F0arr[i] = (lo + (hi - lo) * u) * lv.lek_fare_scale;
      const z = draws.q_z ? draws.q_z[i] : rq.normal();
      qArr[i] = lv.ref_ratio !== null && lv.ref_ratio !== undefined ? Number(lv.ref_ratio) : Math.exp(qmu + qsd * z);
    }
  }

  // ------------------------------------------------------------ outputs
  const out = {};
  for (const k of OUTPUT_KEYS) out[k] = new Float64Array(n);
  out.v1 = new Uint8Array(n); out.v2 = new Uint8Array(n); out.v3 = new Uint8Array(n);
  out.years_neg_first10 = new Int32Array(n);
  const refRatio = structure === "S2" ? new Float64Array(n) : null;
  const ser = {};
  for (const s of seriesNames) ser[s] = new Float64Array(n * H);

  // per-year scratch
  const NT = 23;
  const sc = Array.from({ length: NT }, () => new Float64Array(H));
  const [tNocf, tRevF, tOmF, tCapF, tRsF, tRsS, tCs, tFare, tCrash, tWider, tOmS, tCapS, tAir, tNet,
    tRid, tRidA, tRidC, tRidI, tVma, tGas, tJet, tGwh] = sc;
  const bought = new Float64Array(H), replArr = new Float64Array(H), kArr = new Int32Array(H);

  const csShare = lv.social_capex_share, omMult = lv.om_mult, dm = lv.demand_mult;
  const capMult = lv.capture_mult, catchup = lv.ref_catchup, am = lv.airline_margin;
  const isS1 = structure === "S1";
  const lekAir = S.lek_air_share, lekAirCar = S.lek_air_plus_car_share, airCap = S.air_cap_share;
  const kmPerMile = S.km_per_mile, AIR_FARE = C.AIR_FARE, ramp1 = RAMP[0], ramp2 = RAMP[1], ramp3 = RAMP[2];
  const wantSeries = seriesNames.length > 0;
  // Social discount factors, recomputed only when the rate changes between draws.
  const dsocTab = new Float64Array(H);
  let dsocRate = NaN;
  // The sponsor's path before its post-2050 growth is the same for every draw.
  const lekBase = new Float64Array(H);
  for (let j = 0; j < H; j++) lekBase[j] = lek0 * Math.pow(1 + lekG, Math.min(base + j + 1, lekY1) - lekY0);

  for (let i = 0; i < n; i++) {
    const ts = roundHalfEven(d.start_lag[i]), D = roundHalfEven(d.build_years[i]);
    const to = ts + D;
    const g = d.market_growth[i];
    const F0 = F0arr[i];
    const F = fare === null ? F0 : Number(fare);
    const rho = structure === "S2" ? S.lek_induced_share : d.induced_share[i];
    const elas = d.fare_elasticity[i];
    const L = d.route_miles[i], seats = d.seats_per_train[i];
    const minTrains = d.min_trains_day_dir[i], mlf = d.max_load_factor[i];
    const omInfra = d.om_infra_per_mile_m[i], omTm = d.om_train_mile[i], omPax = d.om_per_pax[i];
    const tsCost = d.trainset_cost_m[i], anc = d.ancillary_share[i];
    let K = lv.capex_b === null || lv.capex_b === undefined ? d.capex_estimate_b[i] * 1e9 : lv.capex_b * 1e9;
    if (lv.overrun && (lv.capex_b === null || lv.capex_b === undefined)) K = K * (1 + d.capex_overrun[i]);
    const wacc = d.wacc_real[i];
    const opsFin = d.ops_years_fin[i];
    const r = lv.social_rate === null || lv.social_rate === undefined ? d.social_rate[i] : lv.social_rate;
    const Hs = lv.ops_years_soc === null || lv.ops_years_soc === undefined ? d.ops_years_soc[i] : Number(lv.ops_years_soc);
    const roadMi = d.road_miles[i], occ = d.car_occupancy[i], crashC = d.crash_cost_per_vmt[i];
    const wbs = d.wider_benefit_share[i];
    const kwh = d.kwh_per_seat_km[i], pmwh = d.power_price_mwh[i], mpg = d.car_mpg[i], jgpp = d.jet_gal_per_pax[i];
    const airOd = d.air_od_2025[i], carTr = d.car_trips_2025[i], carDiv = structure === "S1" ? d.car_div_share[i] : 0;
    const q = structure === "S2" ? qArr[i] : 0;
    if (!(r === dsocRate)) {
      for (let j = 0; j < H; j++) dsocTab[j] = Math.pow(1 + r, -(j + 1));
      dsocRate = r;
    }
    // In S1 the shares at the reference fare do not change by year (unless capture_mult rescales them).
    const fixedShares = isS1 && capMult === 1.0;
    // (1 + x)^t as exp(t log(1 + x)): within about 1e-15 of Math.pow and several times faster.
    // Only for a positive base; otherwise Math.pow, which numpy matches for negative bases.
    const growExp = 1 + g > 0, waccExp = 1 + wacc > 0;
    const lnGrow = Math.log(1 + g), lnWacc = Math.log(1 + wacc);
    const lgAir = fixedShares ? logit(share0[i], LCLIP) : 0, lgCar = fixedShares ? logit(carDiv, LCLIP) : 0;

    let held = 0, cum = 0, cumMin = Infinity, negFirst10 = 0;
    const idx10 = Math.min(Math.max(to + S.snapshot_operating_year - 1, 0), H - 1);
    const idxY1 = Math.min(Math.max(to, 0), H - 1), idxY5 = Math.min(Math.max(to + 4, 0), H - 1);
    let y10 = null, cashY1 = 0, cashY5 = 0;

    for (let j = 0; j < H; j++) {
      const t = j + 1;
      const k = t - to;
      kArr[j] = k;
      const building = t > ts && t <= to;
      const ramp = k <= 0 ? 0.0 : k === 1 ? ramp1 : k === 2 ? ramp2 : k === 3 ? ramp3 : 1.0;
      const grow = growExp ? Math.exp(t * lnGrow) : Math.pow(1 + g, t);
      const Nair = airOd * 1e6 * grow * dm;
      const Ncar = carTr * 1e6 * grow * dm;

      let sAir0, sCar0;
      if (isS1) {
        sAir0 = share0[i];
        sCar0 = carDiv;
      } else {
        const y = base + t;
        const path = lekBase[j] * (y > lekY1 ? (growExp ? Math.exp((y - lekY1) * lnGrow) : Math.pow(1 + g, y - lekY1)) : 1.0);
        let qt = q;
        if (catchup) qt = q + (1 - q) * catchup * Math.min(Math.max(k / 10.0, 0.0), 1.0);
        if (j === idx10) refRatio[i] = qt;
        const R = path * 1e6 * qt * dm;
        const Ra = Math.min(lekAir * R, airCap * Nair);
        sAir0 = Math.min(Math.max(Ra / Nair, floor), cap97);
        sCar0 = Math.min(Math.max((lekAirCar * R - Ra) / Ncar, floor), cap97);
      }
      if (capMult !== 1.0) {
        const tot = capMult * (Nair * sAir0 + Ncar * sCar0);
        sAir0 = Math.min(cap97, capMult * sAir0);
        sCar0 = Math.min(Math.max((tot - Nair * sAir0) / Ncar, floor), cap97);
      }
      const Rair0 = Nair * sAir0, Rcar0 = Ncar * sCar0;
      const w = (Rair0 * (1 - sAir0) + Rcar0 * (1 - sCar0)) / (Rair0 + Rcar0);
      const lam = -elas / (F0 * w);
      const aAir = (fixedShares ? lgAir : logit(sAir0, LCLIP)) + lam * F0;
      const aCar = (fixedShares ? lgCar : logit(sCar0, LCLIP)) + lam * F0;
      const sAir = expit(aAir - lam * F, ECLIP), sCar = expit(aCar - lam * F, ECLIP);
      const Rair = Nair * sAir, Rcar = Ncar * sCar;
      const CSdiv = (Nair * softplus(aAir - lam * F) + Ncar * softplus(aCar - lam * F)) / lam;
      const Rdiv = Rair + Rcar;
      const Rind = Rdiv * rho / (1 - rho);
      const R = (Rdiv + Rind) * ramp;
      const CS = CSdiv / (1 - rho) * ramp;

      // service
      const op = k >= 1;
      const trains = op ? Math.max(minTrains, R / DAYS / 2 / (seats * mlf)) : 0.0;
      const trainMiles = 2 * trains * DAYS * L;
      const om = omMult * (op ? omInfra * 1e6 * L + omTm * trainMiles + omPax * R + 0.0 : 0.0);
      const fleet = op ? FLEET0 * Math.max(1.0, trains / PER_SET) : 0.0;
      const prevHeld = held;
      held = j === 0 ? fleet : Math.max(held, fleet);
      let b = held - (j === 0 ? 0.0 : prevHeld);
      if (k === 1) b = b - FLEET0;
      bought[j] = b;
      // every purchase is replaced at the end of its life, and so is every replacement
      const repl = j >= life ? bought[j - life] + (kArr[j - life] === 1 ? FLEET0 : 0.0) + replArr[j - life] : 0.0;
      replArr[j] = repl;
      const rs = (b + repl) * tsCost * 1e6;
      const fareRev = R * F;
      const revenue = fareRev * (1 + anc);
      const capex = building ? K / D : 0.0;

      // financial
      const dfin = waccExp ? Math.exp(-t * lnWacc) : Math.pow(1 + wacc, -t);
      const fw = op && k <= opsFin ? 1.0 : 0.0;
      tNocf[j] = (revenue - om - rs) * dfin * fw;
      tRevF[j] = revenue * dfin * fw;
      tOmF[j] = (om + rs) * dfin * fw;
      tCapF[j] = capex * dfin;
      tRsF[j] = rs * dfin * fw;

      // social
      const dsoc = dsocTab[j];
      const sw = op && k <= Hs ? 1.0 : 0.0;
      const RcarE = Rcar * ramp, RairE = Rair * ramp, RindE = Rind * ramp;
      const vma = RcarE * roadMi / occ;
      tRsS[j] = rs * dsoc * sw;
      tCs[j] = CS * dsoc * sw;
      tFare[j] = fareRev * dsoc * sw;
      tCrash[j] = vma * crashC * dsoc * sw;
      tWider[j] = CS * wbs * dsoc * sw;
      tOmS[j] = (om + rs) * dsoc * sw;
      tCapS[j] = capex * dsoc;
      tAir[j] = am * Rair * ramp * AIR_FARE * dsoc * sw;
      tNet[j] = (revenue - om - rs) * dsoc * sw;
      tRid[j] = R * dsoc * sw;
      tRidA[j] = RairE * dsoc * sw;
      tRidC[j] = RcarE * dsoc * sw;
      tRidI[j] = RindE * dsoc * sw;
      tVma[j] = vma * dsoc * sw;
      const gasGal = vma / mpg, jetGal = RairE * jgpp;
      const gwh = trainMiles * kmPerMile * seats * kwh / 1e6;
      tGas[j] = gasGal * dsoc * sw;
      tJet[j] = jetGal * dsoc * sw;
      tGwh[j] = gwh * dsoc * sw;

      // operating cash, undiscounted
      const cash = op ? revenue - om - rs : 0.0;
      cum += cash;
      cumMin = Math.min(cumMin, cum);
      if (cash < 0 && k >= 1 && k <= 10) negFirst10++;
      if (j === idxY1) cashY1 = cash;
      if (j === idxY5) cashY5 = cash;

      if (j === idx10) {
        y10 = { R, fareRev, CS, RairE, RcarE, RindE, sAir, sCar, revenue, om, gwh,
          genRev: gwh * 1e3 * pmwh, gasGal, jetGal, vma, trainMiles };
      }
      if (wantSeries) {
        const o = i * H + j;
        const vals = { riders: R, riders_air: RairE, riders_car: RcarE, riders_ind: RindE, fare_rev: fareRev,
          revenue, om, rs_capex: rs, capex, cash, cs: CS, vma, vmt_avoided: vma, gasoline_gal: gasGal,
          jet_gal: jetGal, gwh, dsoc, dfin };
        for (const s of seriesNames) ser[s][o] = vals[s];
      }
    }

    const pv_nocf = pwsum(tNocf, 0, H), pv_rev_fin = pwsum(tRevF, 0, H), pv_om_fin = pwsum(tOmF, 0, H);
    const pv_capex_fin = pwsum(tCapF, 0, H);
    const pv_vc = d.value_capture_pv_b[i] * 1e9 * Math.pow(1 + wacc, -to);
    const npv_fin = pv_nocf + pv_vc - pv_capex_fin;
    const pv_cs = pwsum(tCs, 0, H), pv_fare = pwsum(tFare, 0, H), pv_crash = pwsum(tCrash, 0, H);
    const pv_wider = pwsum(tWider, 0, H), pv_om_soc = pwsum(tOmS, 0, H);
    const pv_capex_soc = pwsum(tCapS, 0, H) * csShare;
    const civil = S.civil_share_of_construction * d.construction_share[i] * K;
    const residFrac = Math.min(Math.max(1 - Hs / d.civil_life[i], 0), 1);
    const pv_resid = civil * residFrac * Math.pow(1 + r, -(to + Hs));
    const pv_airline = pwsum(tAir, 0, H);
    const benefits = pv_cs + pv_fare + pv_crash + pv_wider + pv_resid - pv_airline;
    const costs = pv_capex_soc + pv_om_soc;
    const bcr = (benefits - pv_om_soc) / pv_capex_soc;
    const s = y10;

    out.riders_y10[i] = s.R / 1e6;
    out.fare_rev_y10_b[i] = s.fareRev / 1e9;
    out.avg_fare_y10[i] = s.fareRev / s.R;
    out.fare_ref[i] = F0;
    out.cs_y10[i] = s.CS;
    out.fare_rev_y10[i] = s.fareRev;
    out.riders_air_y10[i] = s.RairE / 1e6;
    out.riders_car_y10[i] = s.RcarE / 1e6;
    out.riders_ind_y10[i] = s.RindE / 1e6;
    out.s_air[i] = s.sAir; out.s_car[i] = s.sCar;
    out.revenue_y10[i] = s.revenue / 1e9;
    out.om_y10[i] = s.om / 1e9;
    out.om_per_route_mile_y10_m[i] = s.om / L / 1e6;
    out.op_ratio_y10[i] = s.revenue / s.om;
    out.cs_per_rider_y10[i] = s.CS / s.R;
    out.capex_b[i] = K / 1e9;
    out.opening_year[i] = base + to + 1;
    out.pv_nocf_b[i] = pv_nocf / 1e9;
    out.pv_rev_fin_b[i] = pv_rev_fin / 1e9;
    out.pv_om_fin_b[i] = pv_om_fin / 1e9;
    out.pv_rs_fin_b[i] = pwsum(tRsF, 0, H) / 1e9;
    out.pv_rs_soc_b[i] = pwsum(tRsS, 0, H) / 1e9;
    out.pv_capex_fin_b[i] = pv_capex_fin / 1e9;
    out.pv_vc_b[i] = pv_vc / 1e9;
    out.npv_fin_b[i] = npv_fin / 1e9;
    const gns = -npv_fin / pv_capex_fin;
    out.grant_needed_share[i] = Number.isNaN(gns) ? NaN : Math.max(gns, 0);
    out.pv_cs_b[i] = pv_cs / 1e9; out.pv_fare_b[i] = pv_fare / 1e9; out.pv_crash_b[i] = pv_crash / 1e9;
    out.pv_wider_b[i] = pv_wider / 1e9; out.pv_resid_b[i] = pv_resid / 1e9;
    out.pv_om_soc_b[i] = pv_om_soc / 1e9; out.pv_capex_soc_b[i] = pv_capex_soc / 1e9;
    out.bcr[i] = bcr;
    out.npv_soc_b[i] = (benefits - costs) / 1e9;
    out.pv_airline_b[i] = pv_airline / 1e9;
    out.pv_netcash_soc_b[i] = pwsum(tNet, 0, H) / 1e9;
    out.pv_vc_soc_b[i] = d.value_capture_pv_b[i] * Math.pow(1 + r, -to);
    out.cash_y1_m[i] = cashY1 / 1e6;
    out.cash_y5_m[i] = cashY5 / 1e6;
    out.worst_cum_cash_b[i] = Math.min(cumMin, 0.0) / 1e9;
    out.years_neg_first10[i] = negFirst10;
    out.v1[i] = pv_nocf > 0 ? 1 : 0;
    out.v2[i] = npv_fin > 0 ? 1 : 0;
    out.v3[i] = bcr > 1 ? 1 : 0;
    out.gwh_y10[i] = s.gwh;
    out.gen_rev_y10_m[i] = s.genRev / 1e6;
    out.gasoline_mgal_y10[i] = s.gasGal / 1e6;
    out.jet_mgal_y10[i] = s.jetGal / 1e6;
    out.vmt_avoided_y10_m[i] = s.vma / 1e6;
    out.train_miles_y10_m[i] = s.trainMiles / 1e6;
    out.co2_kt_y10_net[i] = (s.gasGal * d.gasoline_kg_co2_gal[i] + s.jetGal * d.jet_kg_co2_gal[i]
      - s.gwh * 1e3 * d.grid_kg_co2_mwh[i]) / 1e6;
    out.co2_kt_y10_rail[i] = s.gwh * 1e3 * d.grid_kg_co2_mwh[i] / 1e6;
    out.pv_riders_soc_m[i] = pwsum(tRid, 0, H) / 1e6;
    out.pv_riders_air_soc_m[i] = pwsum(tRidA, 0, H) / 1e6;
    out.pv_riders_car_soc_m[i] = pwsum(tRidC, 0, H) / 1e6;
    out.pv_riders_ind_soc_m[i] = pwsum(tRidI, 0, H) / 1e6;
    out.pv_vmt_avoided_soc_m[i] = pwsum(tVma, 0, H) / 1e6;
    out.pv_gasoline_mgal_soc[i] = pwsum(tGas, 0, H) / 1e6;
    out.pv_jet_mgal_soc[i] = pwsum(tJet, 0, H) / 1e6;
    out.pv_gwh_soc[i] = pwsum(tGwh, 0, H);
  }

  if (refRatio) d._ref_ratio = refRatio;
  out._params = d;
  if (seriesNames.length) out._series = { horizon: H, first_year: base + 1, ...ser };
  return out;
}

// --------------------------------------------------------- summaries

/** numpy.percentile with the default linear interpolation; p in [0, 100]. Like numpy, any NaN gives NaN. */
export function percentile(arr, p) {
  const x = Float64Array.from(arr);
  if (!x.length || x.some((v) => Number.isNaN(v))) return NaN;
  x.sort();
  const h = (x.length - 1) * p / 100, lo = Math.floor(h), hi = Math.min(lo + 1, x.length - 1);
  return x[lo] + (h - lo) * (x[hi] - x[lo]);
}

export function mean(arr) {
  let s = 0;
  for (let i = 0; i < arr.length; i++) s += arr[i];
  return s / arr.length;
}

/** Shortest interval holding ceil(mass * n) of the finite draws (same rule as src/hsr/hdi.py). */
export function hdi(arr, mass = 0.95) {
  const x = Float64Array.from(arr).filter((v) => Number.isFinite(v)).sort();
  const n = x.length;
  if (!n) return [NaN, NaN];
  const k = Math.ceil(mass * n);
  if (k >= n) return [x[0], x[n - 1]];
  let best = 0, w = Infinity;
  for (let i = 0; i + k - 1 < n; i++) {
    const width = x[i + k - 1] - x[i];
    if (width < w) { w = width; best = i; }
  }
  return [x[best], x[best + k - 1]];
}

/**
 * The headline numbers: P(V1), P(V2), P(V3), and the benefit-cost ratio's median,
 * mean and 95% HDI. As in numpy, the median and mean are NaN if any draw is NaN;
 * the HDI skips non-finite draws, as src/hsr/hdi.py does; n_nonfinite_bcr counts them.
 */
export function summarize(o, mass = 0.95) {
  return {
    n: o.bcr.length,
    n_nonfinite_bcr: o.bcr.reduce((c, v) => c + (Number.isFinite(v) ? 0 : 1), 0),
    P_V1: mean(o.v1),
    P_V2: mean(o.v2),
    P_V3: mean(o.v3),
    bcr_median: percentile(o.bcr, 50),
    bcr_mean: mean(o.bcr),
    bcr_hdi: hdi(o.bcr, mass),
  };
}
