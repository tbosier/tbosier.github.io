/* ==========================================================================
   Price: each lane's average market rate for a brokered load next quarter,
   with an interval. The interval is for that average, which is what a
   brokered load costs in expectation. Any single load's price scatters
   around it by about a quarter dollar a mile, much wider.

   The estimator is the pricing study's empirical Bayes model, now run on the
   world's rate history (dollars a mile on every load the carrier brokered
   out, which on the small lanes was rarely):
     1. one shared weekly trend, estimated within lanes;
     2. each lane's rates carried to the last week and averaged;
     3. tau2, the spread of lane levels inside a region, from the weighted
        moment equation, so thin lanes' sampling noise is not counted as
        real lane to lane spread;
     4. region levels, themselves shrunk toward the network;
     5. the market's weekly drift, from how the squared change of the weekly
        rate index grows with the lag;
     6. each lane's level as a precision weighted mix of its own average and
        its region's, with the region's own uncertainty carried through.
   The quote is for the middle of the quarter, HORIZON weeks out.

   The interval has three parts, kept apart because they move differently in
   scenarios: the lane's own estimation error; the error in its region's
   level, which every lane that leans on that region shares in proportion to
   how far it leans; and the market's drift, which moves every lane at once.
   The drift is tied to the demand draw by rho, the correlation between the
   monthly volume surprises (the forecast model's innovations) and the
   monthly change in the rate index. Using that monthly correlation for the
   quarter is an assumption, not an estimate.

   Known simplification: rates in the same week share that week's market
   move, and the lane averages treat them as independent. That makes the big
   lanes' levels look more certain than they are; the drift term, added for
   next quarter, is several times larger on those lanes.

   Commit minimizes expected cost, so only the part of the rate that moves
   with demand changes its plan. The rest widens the range of outcomes.
   ========================================================================== */
(function (root) {
  "use strict";

  var World = (typeof module !== "undefined" && module.exports)
    ? require("./world.js") : root.World;

  var HORIZON = 6.5;            // weeks to the middle of next quarter
  var Z95 = 1.959964;
  var BURN = 13;                // months the forecast filter is still diffuse

  function fit(world) {
    var W = world.weeks, W_REF = W - 1, R = world.regions.length, i, k;
    var lanes = world.lanes.map(function (L) {
      return { i: L.i, region: L.region, miles: L.miles, obs: [] };
    });
    world.rates.forEach(function (r) { lanes[r.lane].obs.push({ w: r.week, y: r.perMile }); });
    lanes.forEach(function (ln) { ln.n = ln.obs.length; });
    var have = lanes.filter(function (ln) { return ln.n > 0; });

    /* 1. Shared trend, within lanes. */
    var sxy = 0, sxx = 0;
    have.forEach(function (ln) {
      if (ln.n < 2) return;
      var wb = 0, yb = 0;
      ln.obs.forEach(function (o) { wb += o.w; yb += o.y; });
      wb /= ln.n; yb /= ln.n;
      ln.obs.forEach(function (o) { sxy += (o.w - wb) * (o.y - yb); sxx += (o.w - wb) * (o.w - wb); });
    });
    var trend = sxx > 0 ? sxy / sxx : 0;

    /* 2. Carried to the last week. */
    var ssw = 0, dfw = 0;
    have.forEach(function (ln) {
      var s = 0;
      ln.obs.forEach(function (o) { o.z = o.y - trend * (o.w - W_REF); s += o.z; });
      ln.ybar = s / ln.n;
      ln.obs.forEach(function (o) { ssw += (o.z - ln.ybar) * (o.z - ln.ybar); });
      dfw += ln.n - 1;
    });
    /* With almost no spread, or almost no data, fall back to a floor rather
       than divide by zero. */
    var sigma2 = dfw > 1 ? Math.max(ssw / (dfw - 1), 1e-6) : 0.05;

    /* 3. tau2 by the weighted moment equation, solved by bisection. */
    function regionFit(t2) {
      var pr = [], wm = [], mu = [], a;
      for (a = 0; a < R; a++) { pr.push(0); wm.push(0); }
      have.forEach(function (ln) {
        var p = 1 / (t2 + sigma2 / ln.n);
        pr[ln.region] += p; wm[ln.region] += p * ln.ybar;
      });
      for (a = 0; a < R; a++) mu.push(pr[a] > 0 ? wm[a] / pr[a] : NaN);
      return { mu: mu, pr: pr };
    }
    function moment(t2) {
      var rf = regionFit(t2), s = 0;
      have.forEach(function (ln) {
        var dv = ln.ybar - rf.mu[ln.region];
        s += dv * dv / (t2 + sigma2 / ln.n);
      });
      return s - (have.length - R);
    }
    var lo = 0.00002, hi = 0.25;
    for (i = 0; i < 70; i++) {
      var mid = (lo + hi) / 2;
      if (moment(mid) > 0) lo = mid; else hi = mid;
    }
    var tau2 = (lo + hi) / 2;
    var rf = regionFit(tau2);

    /* 4. Regions toward the network. */
    var mu0 = 0, a2, nr = 0;
    for (a2 = 0; a2 < R; a2++) if (rf.pr[a2] > 0) { mu0 += rf.mu[a2]; nr++; }
    mu0 /= nr;
    var sr = 0, invp = 0;
    for (a2 = 0; a2 < R; a2++) if (rf.pr[a2] > 0) {
      sr += (rf.mu[a2] - mu0) * (rf.mu[a2] - mu0); invp += 1 / rf.pr[a2];
    }
    var tau02 = nr > 1 ? Math.max(0.0004, sr / (nr - 1) - invp / nr) : 0.0004;
    var mur = [], regw = [], regVar = [];
    for (a2 = 0; a2 < R; a2++) {
      var pp = 1 / tau02, prA = rf.pr[a2] || 0;
      mur.push(prA > 0 ? (prA * rf.mu[a2] + pp * mu0) / (prA + pp) : mu0);
      regw.push(prA / (prA + pp));
      regVar.push(1 / (prA + pp));
    }

    /* 5. Weekly drift of the market, from the index's variogram. */
    var idxS = [], idxC = [], w2;
    for (w2 = 0; w2 < W; w2++) { idxS.push(0); idxC.push(0); }
    have.forEach(function (ln) {
      ln.obs.forEach(function (o) { idxS[o.w] += o.z - ln.ybar; idxC[o.w]++; });
    });
    var idx = [];
    for (w2 = 0; w2 < W; w2++) idx.push(idxC[w2] ? idxS[w2] / idxC[w2] : null);
    var gx = [], gy = [], lag;
    for (lag = 1; lag <= 8; lag++) {
      var acc = 0, cc = 0;
      for (w2 = 0; w2 + lag < W; w2++) {
        if (idx[w2] === null || idx[w2 + lag] === null) continue;
        var dv2 = idx[w2 + lag] - idx[w2];
        acc += dv2 * dv2; cc++;
      }
      if (cc) { gx.push(lag); gy.push(acc / cc); }
    }
    var mx = 0, my = 0;
    for (i = 0; i < gx.length; i++) { mx += gx[i]; my += gy[i]; }
    mx /= gx.length; my /= gy.length;
    var nu = 0, de = 0;
    for (i = 0; i < gx.length; i++) { nu += (gx[i] - mx) * (gy[i] - my); de += (gx[i] - mx) * (gx[i] - mx); }
    var drift2 = de > 0 ? Math.max(0.0002, nu / de) : 0.0002;

    /* 6. Each lane. */
    lanes.forEach(function (ln) {
      ln.mur = mur[ln.region];
      if (ln.n === 0) {
        ln.weight = 0;
        ln.post = ln.mur;
        ln.indepVar = tau2;
      } else {
        var pd = ln.n / sigma2, pp2 = 1 / tau2;
        ln.weight = pd / (pd + pp2);
        ln.post = (pd * ln.ybar + pp2 * ln.mur) / (pd + pp2);
        ln.indepVar = 1 / (pd + pp2);
      }
      /* The region's error reaches the lane in proportion to its lean. */
      ln.regionSd = (1 - ln.weight) * Math.sqrt(regVar[ln.region]);
      ln.postVar = ln.indepVar + ln.regionSd * ln.regionSd;
    });

    return {
      lanes: lanes, idx: idx,
      model: { trend: trend, sigma2: sigma2, tau2: tau2, tau02: tau02, drift2: drift2,
               mu0: mu0, mur: mur, regw: regw }
    };
  }

  /* Correlation between the monthly volume surprises and the monthly change
     in the rate index, over the months the filter is no longer diffuse. */
  function marketLink(world, forecast, idx) {
    var M = world.months, per = world.weeks / M, sum = [], cnt = [], m, w;
    for (m = 0; m < M; m++) { sum.push(0); cnt.push(0); }
    for (w = 0; w < world.weeks; w++) {
      if (idx[w] === null) continue;
      m = Math.min(M - 1, Math.floor((w + 0.5) / per));
      sum[m] += idx[w]; cnt[m]++;
    }
    var run = forecast.fit.run, a = [], b = [];
    for (m = BURN + 1; m < M; m++) {
      if (!cnt[m] || !cnt[m - 1]) continue;
      a.push(run.v[m] / Math.sqrt(run.F[m]));
      b.push(sum[m] / cnt[m] - sum[m - 1] / cnt[m - 1]);
    }
    if (a.length < 5) return { rho: 0, n: a.length, lo: -1, hi: 1 };
    var n = a.length, ma = 0, mb = 0, i;
    for (i = 0; i < n; i++) { ma += a[i]; mb += b[i]; }
    ma /= n; mb /= n;
    var sab = 0, saa = 0, sbb = 0;
    for (i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) * (a[i] - ma); sbb += (b[i] - mb) * (b[i] - mb); }
    var r = saa > 0 && sbb > 0 ? sab / Math.sqrt(saa * sbb) : 0;
    /* 95% interval by Fisher's transform. The surprises are close to white
       noise, so the rate changes' own serial correlation does not widen it. */
    var zr = 0.5 * Math.log((1 + Math.min(r, 0.999999)) / (1 - Math.max(r, -0.999999))), se = 1 / Math.sqrt(n - 3);
    return { rho: Math.max(-0.95, Math.min(0.95, r)), n: n, lo: Math.tanh(zr - 1.96 * se), hi: Math.tanh(zr + 1.96 * se) };
  }

  function run(world, forecast, opts) {
    opts = opts || {};
    var rand = World.rng(((opts.seed != null ? opts.seed : world.seed) ^ 0x2545f491) >>> 0);
    var F = fit(world), M = F.model;
    var link = marketLink(world, forecast, F.idx);
    M.rho = link.rho;
    M.rhoN = link.n;
    M.rhoLo = link.lo;
    M.rhoHi = link.hi;
    var marketSd = Math.sqrt(M.drift2 * HORIZON);

    var lanes = F.lanes.map(function (ln) {
      var perMile = ln.post + M.trend * HORIZON;
      var sd = Math.sqrt(ln.postVar + M.drift2 * HORIZON);
      return {
        perMile: perMile, perMileSd: sd, ownSd: Math.sqrt(ln.postVar), marketSd: marketSd,
        indepSd: Math.sqrt(ln.indepVar), regionSd: ln.regionSd, region: ln.region,
        perLoad: perMile * ln.miles,
        perLoadLo95: (perMile - Z95 * sd) * ln.miles,
        perLoadHi95: (perMile + Z95 * sd) * ln.miles,
        weight: ln.weight, n: ln.n, ybar: ln.ybar, mur: ln.mur
      };
    });

    var z = forecast.scenarios.z, K = z.length, s = [], k, i;
    var q = Math.sqrt(1 - M.rho * M.rho);
    for (i = 0; i < lanes.length; i++) s.push([]);
    for (k = 0; k < K; k++) {
      var shared = marketSd * (M.rho * z[k] + q * World.gauss(rand));
      var reg = world.regions.map(function () { return World.gauss(rand); });
      for (i = 0; i < lanes.length; i++) {
        var L = lanes[i];
        s[i].push(world.lanes[i].miles *
          (L.perMile + shared + L.regionSd * reg[L.region] + L.indepSd * World.gauss(rand)));
      }
    }

    return { lanes: lanes, model: M, index: F.idx, scenarios: { s: s } };
  }

  var api = { run: run, HORIZON: HORIZON };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Price = api;
})(this);
