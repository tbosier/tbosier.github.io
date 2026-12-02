/* ==========================================================================
   Forecast study: the model, kept apart from the drawing so it can be
   checked on its own (node, and against statsmodels).

   A random walk with drift plus a stochastic seasonal, on monthly data:
     y_t      = mu_t + gamma_t + eps_t           eps   ~ N(0, s2e)
     mu_t     = mu_{t-1} + beta + eta_t          eta   ~ N(0, s2e * qL)
     beta     constant drift, estimated by the filter
     gamma_t  = -(gamma_{t-1} + ... + gamma_{t-11}) + omega_t
                                                 omega ~ N(0, s2e * qS)
   State x_t = [mu_t, beta, gamma_t, gamma_{t-1}, ..., gamma_{t-10}],
   thirteen long. In statsmodels this is UnobservedComponents(y,
   irregular=True, level=True, stochastic_level=True, trend=True,
   stochastic_trend=False, seasonal=12, stochastic_seasonal=True), with
   initialize_approximate_diffuse(1e7 * s2e). (The "rwdrift" preset is a
   different model: it has no irregular term.)

   The Kalman filter gives the likelihood. s2e is concentrated out in
   closed form and the two ratios (qL, qS) are picked by maximum likelihood
   over a grid. The start is approximately diffuse, so the first thirteen
   innovations are left out of the likelihood.

   Everything here is plain arithmetic on arrays, with no dependencies.
   ========================================================================== */
(function (root) {
  "use strict";

  var N = 13;              // state dimension
  var KAPPA = 1e7;         // approximately diffuse start, in units of s2e
  var GRID_L = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10];
  var GRID_S = [0, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1];

  /* ---- the transition, applied by structure ---------------------------- */
  /* T has four kinds of row: the level adds the drift, the drift carries
     over, the new seasonal is minus the sum of the last eleven, and the
     rest shift down by one. So T v is O(N) and T M T' is O(N^2). */

  function tVec(v) {
    var out = new Array(N), s = 0, i;
    out[0] = v[0] + v[1];
    out[1] = v[1];
    for (i = 2; i < N; i++) s += v[i];
    out[2] = -s;
    for (i = 3; i < N; i++) out[i] = v[i - 1];
    return out;
  }

  /* Row vector times T: r T. Column 0 takes r0; column 1 takes r0 + r1;
     column 2 takes -r2 + r3; columns 3..11 take -r2 + r(j+1); column 12
     takes -r2. */
  function rowTimesT(r) {
    var out = new Array(N), j;
    out[0] = r[0];
    out[1] = r[0] + r[1];
    for (j = 2; j < N; j++) out[j] = -r[2] + (j + 1 < N ? r[j + 1] : 0);
    return out;
  }

  /* T M T' for symmetric M: rows of M times T' are tVec of the rows, then
     T applied down each column. */
  function tMt(M) {
    var A = new Array(N), B = new Array(N), i, j;
    for (i = 0; i < N; i++) A[i] = tVec(M[i]);
    for (i = 0; i < N; i++) B[i] = new Array(N);
    for (j = 0; j < N; j++) {
      var col = new Array(N);
      for (i = 0; i < N; i++) col[i] = A[i][j];
      var tc = tVec(col);
      for (i = 0; i < N; i++) B[i][j] = tc[i];
    }
    return B;
  }

  function diffuse(scale) {
    var P = new Array(N), i, j;
    for (i = 0; i < N; i++) {
      P[i] = new Array(N);
      for (j = 0; j < N; j++) P[i][j] = i === j ? KAPPA * scale : 0;
    }
    return P;
  }

  /* ---- the filter ------------------------------------------------------- */
  /* Variances in absolute terms: s2e, s2l, s2s. The diffuse start scales
     with s2e, so a run at s2e = 1 and a run at the fitted s2e differ only
     by that scale, which is what makes concentrating s2e out exact.
     Z = [1, 0, 1, 0, ...]. Returns innovations and their variances, the
     filtered level and its variance for every month, and the predicted
     state and covariance for the month after the last one. */
  function filter(y, s2e, s2l, s2s) {
    var a = new Array(N), P = diffuse(s2e), i, j, t;
    for (i = 0; i < N; i++) a[i] = 0;
    var v = [], F = [], level = [], levelVar = [];

    for (t = 0; t < y.length; t++) {
      var zp = new Array(N);
      for (j = 0; j < N; j++) zp[j] = P[0][j] + P[2][j];
      var f = zp[0] + zp[2] + s2e;
      var vt = y[t] - (a[0] + a[2]);
      v.push(vt); F.push(f);

      var au = new Array(N);
      for (i = 0; i < N; i++) au[i] = a[i] + zp[i] * vt / f;
      var Pu = new Array(N);
      for (i = 0; i < N; i++) {
        Pu[i] = new Array(N);
        for (j = 0; j < N; j++) Pu[i][j] = P[i][j] - zp[i] * zp[j] / f;
      }
      level.push(au[0]);
      levelVar.push(Math.max(0, Pu[0][0]));

      a = tVec(au);
      P = tMt(Pu);
      P[0][0] += s2l;
      P[2][2] += s2s;
    }
    return { v: v, F: F, level: level, levelVar: levelVar, a: a, P: P };
  }

  /* ---- fitting ---------------------------------------------------------- */
  /* At s2e = 1 every variance is relative, the innovation variances scale
     by s2e, and s2e has a closed form. The grid point with the highest
     concentrated likelihood wins. */
  function fit(y) {
    var d = N, best = null;
    for (var a = 0; a < GRID_L.length; a++) {
      for (var b = 0; b < GRID_S.length; b++) {
        var run = filter(y, 1, GRID_L[a], GRID_S[b]);
        var n = 0, ss = 0, logF = 0;
        for (var t = d; t < y.length; t++) {
          ss += run.v[t] * run.v[t] / run.F[t];
          logF += Math.log(run.F[t]);
          n++;
        }
        var s2e = ss / n;
        var llc = -0.5 * (n * Math.log(2 * Math.PI * s2e) + logF + n);
        if (!best || llc > best.llc) best = { qL: GRID_L[a], qS: GRID_S[b], s2e: s2e, llc: llc };
      }
    }
    best.s2l = best.s2e * best.qL;
    best.s2s = best.s2e * best.qS;
    best.run = filter(y, best.s2e, best.s2l, best.s2s);
    return best;
  }

  /* ---- forecasting ------------------------------------------------------ */
  /* Means and standard deviations for months 1..H after the data, and the
     standard deviation of their sum, which needs the cross-covariances.
     With u_m = Z T^(m-1), the sum loads on the starting state through
     g_1 = u_1 + ... + u_H, and on the state shock entering after month j
     through g_(j+1) = u_1 + ... + u_(H-j). So
       Var(sum) = g_1 P g_1' + sum_(k=2..H) g_k Q g_k' + H s2e. */
  function forecast(m, H) {
    var P = m.run.P, ak = m.run.a.slice(), Pk = P;
    var mean = [], sd = [], h, i, j;
    for (h = 0; h < H; h++) {
      mean.push(ak[0] + ak[2]);
      sd.push(Math.sqrt(Pk[0][0] + 2 * Pk[0][2] + Pk[2][2] + m.s2e));
      ak = tVec(ak);
      Pk = tMt(Pk);
      Pk[0][0] += m.s2l;
      Pk[2][2] += m.s2s;
    }

    var u = [], cur = new Array(N);
    for (i = 0; i < N; i++) cur[i] = (i === 0 || i === 2) ? 1 : 0;
    for (h = 0; h < H; h++) { u.push(cur); cur = rowTimesT(cur); }
    function gk(k) {
      var g = new Array(N), q;
      for (i = 0; i < N; i++) g[i] = 0;
      for (q = 0; q < H + 1 - k; q++) for (i = 0; i < N; i++) g[i] += u[q][i];
      return g;
    }
    var g1 = gk(1), varS = 0;
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) varS += g1[i] * P[i][j] * g1[j];
    for (var k = 2; k <= H; k++) {
      var g = gk(k);
      varS += g[0] * g[0] * m.s2l + g[2] * g[2] * m.s2s;
    }
    varS += H * m.s2e;

    var total = 0;
    for (h = 0; h < H; h++) total += mean[h];
    return { mean: mean, sd: sd, total: total, totalSd: Math.sqrt(varS) };
  }

  /* ---- the backtest ----------------------------------------------------- */
  /* At each cutoff, fit on the months before it only and forecast the next
     H. Two benchmarks take the same test with the same information:
       run rate        the mean of the last three months, carried flat
       seasonal naive  the same month a year earlier, moved up by the change
                       between the last two twelve-month averages
     Error is WAPE: total absolute error over total actual cash. */
  function backtest(y, origins, H) {
    return origins.map(function (o) {
      var m = fit(y.slice(0, o));
      var fc = forecast(m, H);
      var rr = (y[o - 1] + y[o - 2] + y[o - 3]) / 3;
      var mean12 = 0, prev12 = 0, i;
      for (i = o - 12; i < o; i++) mean12 += y[i] / 12;
      for (i = o - 24; i < o - 12; i++) prev12 += y[i] / 12;
      var naive = [];
      for (i = 0; i < H; i++) naive.push(y[o - 12 + (i % 12)] + (mean12 - prev12));
      return { origin: o, model: fc.mean, total: fc.total, totalSd: fc.totalSd,
               runRate: rr, naive: naive, actual: y.slice(o, o + H) };
    });
  }

  function wape(rows, upTo) {
    var em = 0, er = 0, en = 0, act = 0;
    rows.forEach(function (r) {
      for (var h = 0; h < upTo; h++) {
        em += Math.abs(r.actual[h] - r.model[h]);
        er += Math.abs(r.actual[h] - r.runRate);
        en += Math.abs(r.actual[h] - r.naive[h]);
        act += Math.abs(r.actual[h]);
      }
    });
    return { model: em / act, runRate: er / act, naive: en / act };
  }

  /* ---- the invented series ---------------------------------------------- */
  /* Five years of monthly rebate cash for one invented business unit, in
     thousands of dollars. Rebates settle at quarter end, and December
     carries the annual true-ups. The seasonal shape drifts a little each
     year and the level wanders upward. */
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function gauss(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function series(seed, months) {
    var rand = mulberry32(seed);
    var shape = [-40, -25, 90, -45, -20, 95, -50, -30, 85, -35, -15, 140];
    var mean = shape.reduce(function (s, x) { return s + x; }, 0) / 12;
    shape = shape.map(function (x) { return x - mean; });
    var level = 400, y = [];
    for (var t = 0; t < months; t++) {
      if (t > 0 && t % 12 === 0) {
        shape = shape.map(function (x) { return x + 4 * gauss(rand); });
      }
      level += 4 + 6 * gauss(rand);
      y.push(level + shape[t % 12] + 18 * gauss(rand));
    }
    return y;
  }

  var api = {
    filter: filter, fit: fit, forecast: forecast,
    backtest: backtest, wape: wape, series: series, N: N
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ForecastModel = api;
})(this);
