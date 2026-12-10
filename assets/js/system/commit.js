/* ==========================================================================
   Commit: how many of its own trucks the carrier promises each lane for the
   quarter, given what Forecast says about demand and what Price says about
   the market.

   A two-stage program with recourse, solved on 400 scenarios (sample average
   approximation). Scenario k pairs Forecast's loads d_ik with Price's market
   rate s_ik. For a promise x_i, the quarter costs

       c*min(d,x) + p*(x-d)+ + s*(d-x)+  ==  c*d + (s-c)*(d-x)+ + p*(x-d)+

   The first term holds no x, so no plan can change it. What the plan
   controls is the exposure: the market premium paid on loads beyond the
   promise, plus the cost of promised trucks the lane did not fill.

   The fleet constraint, sum x_i <= fleet, is priced by a Lagrange multiplier
   lam, which splits the problem into one newsvendor per lane. The x-th truck
   on lane i is worth promising while
       mean_k[(s_ik - c_i) 1{d_ik >= x}] - p_i mean_k[1{d_ik < x}] > lam.
   lam is found by bisection, and ties at lam are broken by that marginal
   value. That is exact when each lane's marginal values never rise from one
   truck to the next, which holds whenever the market premium plus the idle
   cost is positive in every scenario: the step between trucks x and x+1 is
   mean[(s - c + p) 1{d = x}]. The code checks it, and if any lane fails it
   solves the sampled problem exactly by dynamic programming instead.

   The plan for average demand is solved the same way, at the mean demand
   (fractional, not rounded) and the mean premium.
   ========================================================================== */
(function (root) {
  "use strict";

  /* Marginal value of the x-th promised truck on one lane, x = 1..max d. */
  function marginals(d, s, c, p) {
    var K = d.length, top = 0, k, x;
    for (k = 0; k < K; k++) if (d[k] > top) top = d[k];
    var prem = [], cnt = [];
    for (x = 0; x <= top + 1; x++) { prem.push(0); cnt.push(0); }
    for (k = 0; k < K; k++) { prem[d[k]] += s[k] - c; cnt[d[k]]++; }
    /* Walk x up: drop the scenarios with d = x-1 from the premium tail and
       add them to the count of scenarios that leave the x-th truck idle. */
    var tail = 0, under = 0, out = [0];
    for (x = 0; x <= top; x++) tail += prem[x];
    for (x = 1; x <= top + 1; x++) {
      tail -= prem[x - 1]; under += cnt[x - 1];
      out.push(tail / K - p * under / K);
    }
    return out;   // out[x] for x >= 1; past top every truck goes unused
  }

  function take(m, lam) {
    var x = 0;
    while (x + 1 < m.length && m[x + 1] > lam) x++;
    return x;
  }

  function concave(m) {
    for (var x = 2; x < m.length; x++) if (m[x] > m[x - 1] + 1e-9) return false;
    return true;
  }

  /* Best promise per lane for a fleet, given each lane's marginal values.
     Returns the plan, the price on the fleet and which method was exact. */
  function solveFleet(m, CAP) {
    var L = m.length, i;
    function alloc(lam) {
      var x = [], t = 0;
      for (var j = 0; j < L; j++) { var v = take(m[j], lam); x.push(v); t += v; }
      return { x: x, tot: t };
    }
    var free = alloc(0);
    if (!m.every(concave)) {
      var dp = program(m, CAP);
      return { x: dp.x, lam: dp.next, free: free.tot, xFree: free.x, method: "dynamic program" };
    }
    var lam = 0, x = free.x;
    if (free.tot > CAP) {
      var hi = 0;
      for (i = 0; i < L; i++) if (m[i].length > 1) hi = Math.max(hi, m[i][1]);
      var lo = 0;
      for (i = 0; i < 80; i++) {
        var mid = (lo + hi) / 2;
        if (alloc(mid).tot > CAP) lo = mid; else hi = mid;
      }
      lam = (lo + hi) / 2;
      x = alloc(hi).x;
      var left = CAP - x.reduce(function (a, b) { return a + b; }, 0), cand = [];
      for (i = 0; i < L; i++) {
        for (var u = x[i] + 1; u < m[i].length && m[i][u] > lo; u++) cand.push({ i: i, v: m[i][u], u: u });
      }
      cand.sort(function (a, b) { return b.v - a.v || a.u - b.u; });
      for (var q = 0; q < cand.length && left > 0; q++) {
        if (cand[q].u === x[cand[q].i] + 1) { x[cand[q].i]++; left--; }
      }
    }
    return { x: x, lam: lam, free: free.tot, xFree: free.x, method: "Lagrangian" };
  }

  /* Exact for any shape: best total value of lanes 0..i using c trucks. */
  function program(m, CAP) {
    var L = m.length, i, c, u;
    var cum = m.map(function (mi) {
      var out = [0];
      for (var k = 1; k < mi.length; k++) out.push(out[k - 1] + mi[k]);
      return out;
    });
    var best = [], pick = [];
    var prev = [];
    var TOP = CAP + 1;   /* one past the fleet, to price the next truck */
    for (c = 0; c <= TOP; c++) prev.push(0);
    for (i = 0; i < L; i++) {
      var cur = [], ch = [];
      for (c = 0; c <= TOP; c++) {
        var bv = -Infinity, bu = 0;
        for (u = 0; u < cum[i].length && u <= c; u++) {
          var v = prev[c - u] + cum[i][u];
          if (v > bv + 1e-12) { bv = v; bu = u; }
        }
        cur.push(bv); ch.push(bu);
      }
      best.push(cur); pick.push(ch); prev = cur;
    }
    var x = [], cc = CAP;
    for (i = L - 1; i >= 0; i--) { x[i] = pick[i][cc]; cc -= x[i]; }
    /* what one more truck would add, for the caption */
    var next = 0;
    next = Math.max(0, best[L - 1][TOP] - best[L - 1][CAP]);
    return { x: x, next: next };
  }

  /* Marginal values with demand and premium known exactly. The x-th truck
     covers the loads between x-1 and x: a fraction f of it is used. */
  function meanMarginals(dbar, spread, p) {
    var out = [0], top = Math.ceil(dbar) + 1;
    for (var x = 1; x <= top; x++) {
      var f = Math.max(0, Math.min(1, dbar - (x - 1)));
      out.push(spread * f - p * (1 - f));
    }
    return out;
  }

  function exposure(x, d, s, lanes) {
    var K = d[0].length, tot = 0, i, k;
    for (k = 0; k < K; k++) {
      for (i = 0; i < lanes.length; i++) {
        var dk = d[i][k], xi = x[i];
        tot += (s[i][k] - lanes[i].c) * (dk > xi ? dk - xi : 0) + lanes[i].p * (xi > dk ? xi - dk : 0);
      }
    }
    return tot / K;
  }

  /* With demand and premium known, fill the fleet richest lane first. */
  function greedyFill(want, spread, cap) {
    var order = [], i;
    for (i = 0; i < want.length; i++) order.push(i);
    order.sort(function (a, b) { return spread[b] - spread[a]; });
    var x = [], left = cap;
    for (i = 0; i < want.length; i++) x.push(0);
    for (i = 0; i < order.length; i++) {
      var j = order[i];
      if (spread[j] <= 0) continue;
      var t = Math.min(want[j], left);
      x[j] = t; left -= t;
    }
    return x;
  }

  function run(world, forecast, price) {
    var lanes = world.lanes, L = lanes.length, CAP = world.fleet, i, k;
    var d = forecast.scenarios.d, s = price.scenarios.s, K = d[0].length;

    var m = [];
    for (i = 0; i < L; i++) m.push(marginals(d[i], s[i], lanes[i].c, lanes[i].p));
    var sol = solveFleet(m, CAP), x = sol.x, lam = sol.lam, free = { tot: sol.free, x: sol.xFree };
    var committed = x.reduce(function (a, b) { return a + b; }, 0);

    var brokered = [], unused = [], dbar = [], spreadBar = [];
    for (i = 0; i < L; i++) {
      var b = 0, un = 0, db = 0, sb = 0;
      for (k = 0; k < K; k++) {
        var dk = d[i][k];
        b += dk > x[i] ? dk - x[i] : 0;
        un += x[i] > dk ? x[i] - dk : 0;
        db += dk; sb += s[i][k] - lanes[i].c;
      }
      brokered.push(b / K); unused.push(un / K); dbar.push(db / K); spreadBar.push(sb / K);
    }

    var expPlan = exposure(x, d, s, lanes);

    /* One demand number and one premium per lane: the mean-value plan,
       solved at the fractional mean, not a rounded one. */
    var mm = [];
    for (i = 0; i < L; i++) mm.push(meanMarginals(dbar[i], spreadBar[i], lanes[i].p));
    var xMean = solveFleet(mm, CAP).x;
    var expMean = exposure(xMean, d, s, lanes);

    /* Each scenario solved knowing its own demand and rates. */
    var tot = 0;
    for (k = 0; k < K; k++) {
      var want = [], spr = [];
      for (i = 0; i < L; i++) { want.push(d[i][k]); spr.push(s[i][k] - lanes[i].c); }
      var xk = greedyFill(want, spr, CAP);
      for (i = 0; i < L; i++) {
        tot += spr[i] * (want[i] > xk[i] ? want[i] - xk[i] : 0) + lanes[i].p * (xk[i] > want[i] ? xk[i] - want[i] : 0);
      }
    }
    var expPerfect = tot / K;

    return {
      x: x, committed: committed, lam: lam, free: free.tot, xFree: free.x, method: sol.method,
      xMean: xMean, dbar: dbar, spreadBar: spreadBar,
      brokered: brokered, unused: unused,
      expPlan: expPlan, expMean: expMean, expPerfect: expPerfect,
      vss: expMean - expPlan, evpi: expPlan - expPerfect
    };
  }

  var api = { run: run, exposure: exposure, marginals: marginals, solveFleet: solveFleet,
              program: program, meanMarginals: meanMarginals };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Commit = api;
})(this);
