/* ==========================================================================
   Forecast: next quarter's loads on every lane, as 400 joint scenarios.

   1. The network total. Monthly loads over all lanes go through the
      structural time series model in forecast-model.js (level with drift,
      stochastic seasonal, noise; Kalman filter). The variances are not
      fixed at their best fit: the posterior weighs every pair on the grid
      and integrates the noise scale out, so the quarter's total is a
      mixture of Student-t's. Its mean and its 50, 80 and 95% highest
      density intervals are what the page reports.
   2. Each lane's share of it. A share is read off the lane's last 26 weeks,
      or the weeks since its first load if that is shorter, against the
      network's loads over the same weeks. Its uncertainty has two parts:
      how few loads that is (binomial), and how far shares wander from one
      quarter to the next. The second is estimated once, across every lane
      with two years behind it, and lent to the young ones, which have no
      quarters of their own to measure it on.
   3. Scenario k draws a total from the posterior predictive (which already
      carries the month to month noise), draws shares (each lane's from a
      gamma with its own mean and spread, then all normalized to sum to one),
      and splits the total among the lanes multinomially (each conditional
      binomial drawn exactly up to a variance of 25, by a rounded normal
      above it, clamped to what is left). The lanes always add
      to the drawn total, so no noise is counted twice. Lanes are correlated
      through the shared total and the shares adding to one. A lane's share
      spread is reported from the normalized draws, not the gamma's.

   The backtest is at the network level: refit at every quarter boundary in
   years four and five on the months before it only, forecast the next three,
   and score against the run rate and a seasonal naive forecast.
   ========================================================================== */
(function (root) {
  "use strict";

  var FM = (typeof module !== "undefined" && module.exports)
    ? require("./forecast-model.js") : root.ForecastModel;
  var World = (typeof module !== "undefined" && module.exports)
    ? require("./world.js") : root.World;

  var H = 3;                    // months in the quarter ahead
  var WINDOW = 26;              // weeks a share is read over
  var QUARTERS = 8;             // quarters used to measure share drift
  var Z95 = 1.959964;

  function gammaDraw(rand, shape) {
    if (shape < 1) {
      var u = rand();
      return gammaDraw(rand, shape + 1) * Math.pow(u, 1 / shape);
    }
    var d = shape - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      var x, v;
      do { x = World.gauss(rand); v = 1 + c * x; } while (v <= 0);
      v = v * v * v;
      var u2 = rand();
      if (u2 < 1 - 0.0331 * x * x * x * x) return d * v;
      if (Math.log(u2) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }

  /* Exact for small counts, a rounded normal clamped to [0, n] otherwise. */
  function binomial(rand, n, q) {
    if (n <= 0 || q <= 0) return 0;
    if (q >= 1) return n;
    var v = n * q * (1 - q);
    if (v > 25) return Math.max(0, Math.min(n, Math.round(n * q + Math.sqrt(v) * World.gauss(rand))));
    var k = 0;
    for (var i = 0; i < n; i++) if (rand() < q) k++;
    return k;
  }

  function quantile(sorted, q) {
    var h = (sorted.length - 1) * q, lo = Math.floor(h);
    if (lo >= sorted.length - 1) return sorted[sorted.length - 1];
    return sorted[lo] + (h - lo) * (sorted[lo + 1] - sorted[lo]);
  }

  function sdOf(a) {
    var m = 0, v = 0, i;
    for (i = 0; i < a.length; i++) m += a[i];
    m /= a.length;
    for (i = 0; i < a.length; i++) v += (a[i] - m) * (a[i] - m);
    return Math.sqrt(v / (a.length - 1));
  }

  function sum(a, from, to) {
    var s = 0;
    for (var t = from; t < to; t++) s += a[t];
    return s;
  }

  /* Share of each lane over its window, and how many network loads that
     window holds. */
  function readShares(world) {
    var W = world.weeks, L = world.lanes.length, i, t;
    var network = [];
    for (t = 0; t < W; t++) {
      var s = 0;
      for (i = 0; i < L; i++) s += world.loads[i][t];
      network.push(s);
    }
    var out = [];
    for (i = 0; i < L; i++) {
      var first = W - WINDOW;
      for (t = 0; t < W; t++) if (world.loads[i][t] > 0) { if (t > first) first = t; break; }
      var n = sum(world.loads[i], first, W), N = sum(network, first, W);
      /* Half a load either side, so a lane with none still has a share. */
      out.push({ n: n, N: N, weeks: W - first, m: (n + 0.5) / (N + 1), first: first });
    }
    return { lanes: out, network: network };
  }

  /* Variance of a share's change from one quarter to the next, beyond what
     binomial sampling explains, as kappa times the share. */
  function shareDrift(world, rs) {
    var W = world.weeks, num = 0, den = 0, i, q;
    for (i = 0; i < world.lanes.length; i++) {
      var first = 0;
      for (var t = 0; t < W; t++) if (world.loads[i][t] > 0) { first = t; break; }
      if (first > W - 13 * (QUARTERS + 1)) continue;
      for (q = 0; q < QUARTERS - 1; q++) {
        var a = W - 13 * (q + 1), b = W - 13 * (q + 2);
        var Na = sum(rs.network, a, a + 13), Nb = sum(rs.network, b, b + 13);
        var sa = sum(world.loads[i], a, a + 13) / Na, sb = sum(world.loads[i], b, b + 13) / Nb;
        var m = (sa + sb) / 2;
        num += (sa - sb) * (sa - sb) - m * (1 - m) * (1 / Na + 1 / Nb);
        den += m;
      }
    }
    return den > 0 ? Math.max(0, num / den) : 0;
  }

  function run(world, opts) {
    opts = opts || {};
    var K = opts.K || 400;
    var rand = World.rng(((opts.seed != null ? opts.seed : world.seed) ^ 0x5f3759df) >>> 0);
    var L = world.lanes.length, i, k;

    /* 1. The total, from the posterior over the model's variances (see
       forecast-model.js). fit and months are the single best grid point,
       kept because the statsmodels check compares against it. */
    var y = world.monthly;
    var fit = FM.fit(y);
    var fc = FM.forecast(fit, H);
    var post = FM.posterior(y, H);
    var total = { mean: post.mean, sd: post.sd, lo95: post.hdi[95][0], hi95: post.hdi[95][1],
                  hdi: post.hdi, method: "posterior" };

    var origins = [];
    for (var o = 36; o + H <= y.length; o += 3) origins.push(o);
    var rows = FM.backtest(y, origins, H);
    var score = FM.wape(rows, H);

    /* Each quarter of the backtest as issued: the posterior on the months
       before it, its 95% HDI for the quarter, and what then happened. */
    /* A lane with no loads in the months before a cutoff and loads in the
       quarter after it opened in that quarter: no history could have
       forecast it, and the row says so, with the loads it added. Read from
       the loads themselves, as a planner would know it, not from the
       generator. */
    var laneMonths = world.loads.map(function (row) { return World.toMonths(row); });
    var issued = origins.map(function (oo) {
      var p = FM.posterior(y.slice(0, oo), H, { totalOnly: true }), actual = 0, hh, j, m;
      for (hh = 0; hh < H; hh++) actual += y[oo + hh];
      var launch = [];
      for (j = 0; j < L; j++) {
        var before = 0, during = 0;
        for (m = 0; m < oo; m++) before += laneMonths[j][m];
        for (m = oo; m < oo + H; m++) during += laneMonths[j][m];
        if (before === 0 && during > 0) launch.push({ lane: j, label: world.lanes[j].label, loads: during });
      }
      var newLoads = launch.reduce(function (sum, x) { return sum + x.loads; }, 0), rest = actual - newLoads;
      return { origin: oo, mean: p.mean, hdi95: p.hdi[95], hdi50: p.hdi[50], actual: actual,
               inside: actual >= p.hdi[95][0] && actual <= p.hdi[95][1],
               launch: launch, actualWithoutLaunch: rest,
               insideWithoutLaunch: rest >= p.hdi[95][0] && rest <= p.hdi[95][1] };
    });

    /* 2. Shares. */
    var rs = readShares(world);
    var kappa = shareDrift(world, rs);
    /* A lane with no loads in its window has not opened: no share, no
       forecast. A launch needs a planner's word, not a model. */
    var open = rs.lanes.map(function (s) { return s.n > 0; });
    var lastOpen = open.lastIndexOf(true);
    if (lastOpen < 0) throw new Error("forecast: no lane has loads");
    var msum = 0;
    for (i = 0; i < L; i++) if (open[i]) msum += rs.lanes[i].m;
    var shares = rs.lanes.map(function (s, j) {
      if (!open[j]) return { m: 0, sd: 0, shape: 0, scale: 0 };
      var m = s.m / msum;
      var v = s.m * (1 - s.m) / (s.N + 1) / (msum * msum) + kappa * m;
      return { m: m, sd: Math.sqrt(v), shape: m * m / v, scale: v / m };
    });

    /* 3. Scenarios. */
    if (!(total.sd > 0) || total.mean !== total.mean) throw new Error("forecast: no usable total");
    var d = [], z = [], sh = [];
    for (i = 0; i < L; i++) { d.push([]); sh.push([]); }
    var cum = [], acc = 0;
    post.comps.forEach(function (c) { acc += c.w; cum.push(acc); });
    for (k = 0; k < K; k++) {
      /* A pair (qL, qS) by its weight, then the total from its Student-t:
         a normal over the root of a chi-square / nu, the chi-square as twice
         a gamma. z is that total standardized, which Price reads. */
      var u = rand() * acc, ci = 0;
      while (ci < cum.length - 1 && cum[ci] < u) ci++;
      var c = post.comps[ci];
      var chi = 2 * gammaDraw(rand, c.nu / 2);
      var Tc = c.loc + c.scale * World.gauss(rand) / Math.sqrt(chi / c.nu);
      var zk = (Tc - total.mean) / total.sd;
      z.push(zk);
      var T = Math.max(0, Math.round(total.mean + total.sd * zk));
      var g = [], gs = 0;
      for (i = 0; i < L; i++) { g.push(open[i] ? gammaDraw(rand, shares[i].shape) * shares[i].scale : 0); gs += g[i]; }
      var rem = T, prem = 1;
      for (i = 0; i < L; i++) {
        var q = g[i] / gs;
        sh[i].push(q);
        var nk = !open[i] ? 0 : i === lastOpen ? rem : binomial(rand, rem, prem > 0 ? Math.min(1, q / prem) : 0);
        d[i].push(nk);
        rem -= nk; prem -= q;
      }
    }

    var lanes = [];
    for (i = 0; i < L; i++) {
      var sorted = d[i].slice().sort(function (a, b) { return a - b; });
      var mean = d[i].reduce(function (a, b) { return a + b; }, 0) / K;
      lanes.push({
        mean: mean, lo95: quantile(sorted, 0.025), hi95: quantile(sorted, 0.975),
        share: shares[i].m, shareSd: sdOf(sh[i]),
        n: rs.lanes[i].n, weeks: rs.lanes[i].weeks
      });
    }

    return {
      total: total, lanes: lanes, kappa: kappa,
      scenarios: { d: d, z: z, K: K },
      backtest: { model: score.model, runRate: score.runRate, naive: score.naive,
                  origins: origins, rows: rows, issued: issued,
                  covered: issued.filter(function (r) { return r.inside; }).length },
      posterior: post, fit: fit, monthly: y, months: fc
    };
  }

  var api = { run: run, H: H, WINDOW: WINDOW };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Forecast = api;
})(this);
