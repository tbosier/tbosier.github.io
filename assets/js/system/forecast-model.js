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
        if (!(n > 0)) throw new Error("forecast model: too few months to fit");
        var s2e = Math.max(ss / n, 1e-12);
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

  /* ---- the posterior ---------------------------------------------------- */
  /* The fit above keeps the single best grid point. The posterior keeps them
     all. Prior: flat over the grid's 63 (qL, qS) pairs, and p(s2e) ~ 1/s2e.
     Given a pair, the filter at s2e = 1 leaves n scaled innovations with sum
     of squares S and log determinant logF, and s2e integrates out in closed
     form: s2e | y ~ InvGamma(n/2, S/2), and the pair's marginal likelihood is
     proportional to exp(-logF/2) S^(-n/2), which is exp(llc) up to a constant
     the pairs share (llc is the concentrated log likelihood fit uses). The
     forecast at s2e = 1 has mean mu and sd sd1; P and every innovation
     variance scale with s2e, so the quarter's total given the pair is
     Student-t with n degrees of freedom, location mu and scale
     sd1 sqrt(S/n). The predictive is the mixture of those 63 t's, weighted
     by the posterior. HDIs are read off the mixture's density. */
  function lgamma(x) {
    var c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
      1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1;
    var a = c[0], t = x + 7.5;
    for (var i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  function tDensity(x, nu, loc, scale) {
    var z = (x - loc) / scale;
    return Math.exp(lgamma((nu + 1) / 2) - lgamma(nu / 2) - 0.5 * Math.log(nu * Math.PI) -
                    Math.log(scale) - (nu + 1) / 2 * Math.log(1 + z * z / nu));
  }

  /* Student-t CDF through the regularized incomplete beta function
     (continued fraction, as in Numerical Recipes' betacf). */
  function betacf(a, b, x) {
    var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap, m, m2, aa, del, h;
    if (Math.abs(d) < 1e-300) d = 1e-300;
    d = 1 / d; h = d;
    for (m = 1; m <= 300; m++) {
      m2 = 2 * m;
      aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-15) break;
    }
    return h;
  }
  function ibeta(a, b, x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function tCdf(x, nu, loc, scale) {
    var z = (x - loc) / scale, tail = 0.5 * ibeta(nu / 2, 0.5, nu / (nu + z * z));
    return z > 0 ? 1 - tail : tail;
  }

  /* Highest density intervals of a mixture of Student-t's, exact to the
     arithmetic: every component is kept, the mass comes from the mixture's
     CDF, and the interval's ends have equal density. For each mass, search
     the density level k: {x : p(x) >= k} is [a, b] around the mode when the
     mixture has one hump, and its mass falls as k rises. The modes are
     counted on a fine grid first; a mixture with more than one would make
     the level set a union of pieces, and then the outer ends are returned
     with modes > 1 so a caller can see it. Returns {50: [a, b], ..., modes}. */
  function hdi(comps, masses) {
    var cs = comps.filter(function (c) { return c.w > 0; }).map(function (c) {
      return { w: c.w, nu: c.nu, loc: c.loc, scale: c.scale,
               k: lgamma((c.nu + 1) / 2) - lgamma(c.nu / 2) - 0.5 * Math.log(c.nu * Math.PI) - Math.log(c.scale) };
    });
    var W = cs.reduce(function (s, c) { return s + c.w; }, 0);
    function pdf(x) {
      var p = 0;
      for (var j = 0; j < cs.length; j++) {
        var c = cs[j], z = (x - c.loc) / c.scale;
        p += c.w * Math.exp(c.k - (c.nu + 1) / 2 * Math.log(1 + z * z / c.nu));
      }
      return p / W;
    }
    function cdf(x) {
      var s = 0;
      for (var j = 0; j < cs.length; j++) s += cs[j].w * tCdf(x, cs[j].nu, cs[j].loc, cs[j].scale);
      return s / W;
    }
    var lo = Infinity, hi = -Infinity, wide = 0;
    cs.forEach(function (c) {
      lo = Math.min(lo, c.loc - 6 * c.scale); hi = Math.max(hi, c.loc + 6 * c.scale);
      wide = Math.max(wide, c.scale);
    });
    /* The modes, on a grid, then the top one refined by golden section. */
    var G = 2000, dx = (hi - lo) / G, prev = pdf(lo - dx), cur = pdf(lo), modes = 0, best = lo, bestP = cur, i;
    for (i = 1; i <= G + 1; i++) {
      var nx = pdf(lo + i * dx);
      if (cur > prev && cur >= nx) modes++;
      if (cur > bestP) { bestP = cur; best = lo + (i - 1) * dx; }
      prev = cur; cur = nx;
    }
    var ga = best - dx, gb = best + dx, gr = (Math.sqrt(5) - 1) / 2;
    for (i = 0; i < 80; i++) {
      var x1 = gb - gr * (gb - ga), x2 = ga + gr * (gb - ga);
      if (pdf(x1) < pdf(x2)) ga = x1; else gb = x2;
    }
    var mode = (ga + gb) / 2, top = pdf(mode);
    /* Where the density falls to k, left and right of the mode. */
    function side(k, dir) {
      var inner = mode, step = wide, outer = mode + dir * step, n;
      for (n = 0; n < 200 && pdf(outer) > k; n++) { inner = outer; step *= 2; outer = mode + dir * step; }
      for (n = 0; n < 200; n++) {
        var mid = (inner + outer) / 2;
        if (pdf(mid) > k) inner = mid; else outer = mid;
        if (Math.abs(outer - inner) < 1e-10 * (1 + Math.abs(mode))) break;
      }
      return (inner + outer) / 2;
    }
    var out = { modes: modes };
    masses.forEach(function (mass) {
      var kLo = 0, kHi = top, a = mode, b = mode;
      for (var n = 0; n < 200; n++) {
        var k = (kLo + kHi) / 2;
        a = side(k, -1); b = side(k, 1);
        if (cdf(b) - cdf(a) > mass) kLo = k; else kHi = k;
        if (kHi - kLo < 1e-14 * top) break;
      }
      out[Math.round(mass * 100)] = [a, b];
    });
    return out;
  }

  function posterior(y, H, opts) {
    var comps = [], top = -Infinity, a, b, t, h;
    for (a = 0; a < GRID_L.length; a++) {
      for (b = 0; b < GRID_S.length; b++) {
        var qL = GRID_L[a], qS = GRID_S[b], run = filter(y, 1, qL, qS);
        var n = 0, ss = 0, logF = 0;
        for (t = N; t < y.length; t++) { ss += run.v[t] * run.v[t] / run.F[t]; logF += Math.log(run.F[t]); n++; }
        if (!(n > 2)) throw new Error("forecast model: too few months for a posterior");
        /* With no scatter left at all, p(s2e | y) is improper: refuse. */
        if (!(ss > 0)) throw new Error("forecast model: the history has no variation to measure");
        var s2e = ss / n;
        var llc = -0.5 * (n * Math.log(2 * Math.PI * s2e) + logF + n);
        var f1 = forecast({ run: run, s2e: 1, s2l: qL, s2s: qS }, H), k = Math.sqrt(s2e);
        comps.push({ qL: qL, qS: qS, s2e: s2e, llc: llc, nu: n, loc: f1.total, scale: f1.totalSd * k,
                     month: f1.mean.map(function (m, j) { return { loc: m, scale: f1.sd[j] * k }; }) });
        top = Math.max(top, llc);
      }
    }
    var z = 0;
    comps.forEach(function (c) { c.w = Math.exp(c.llc - top); z += c.w; });
    comps.forEach(function (c) { c.w /= z; });

    function moments(get) {
      var m = 0, m2 = 0;
      comps.forEach(function (c) {
        var g = get(c), v = g.scale * g.scale * c.nu / (c.nu - 2);
        m += c.w * g.loc; m2 += c.w * (v + g.loc * g.loc);
      });
      return { mean: m, sd: Math.sqrt(Math.max(0, m2 - m * m)) };
    }
    function band(get) {
      var cs = comps.map(function (c) { var g = get(c); return { w: c.w, nu: c.nu, loc: g.loc, scale: g.scale }; });
      return hdi(cs, [0.5, 0.8, 0.95]);
    }
    var whole = function (c) { return c; };
    var tot = moments(whole), months = [];
    for (h = 0; h < (opts && opts.totalOnly ? 0 : H); h++) {
      var pick = (function (hh) { return function (c) { return c.month[hh]; }; })(h);
      var mm = moments(pick);
      months.push({ mean: mm.mean, sd: mm.sd, hdi: band(pick) });
    }
    return { comps: comps, mean: tot.mean, sd: tot.sd, hdi: band(whole), months: months };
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
    filter: filter, fit: fit, forecast: forecast, posterior: posterior, hdi: hdi,
    tDensity: tDensity, tCdf: tCdf, backtest: backtest, wape: wape, series: series, N: N
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ForecastModel = api;
})(this);
