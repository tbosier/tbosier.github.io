/* Shared helpers for the home page: SVG strings, and the numbers the page
   draws, read from one run of the system. */
(function (root) {
  "use strict";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function attrs(a) {
    var out = "";
    for (var k in a) if (a[k] !== undefined && a[k] !== null) out += " " + k + '="' + esc(a[k]) + '"';
    return out;
  }
  function tag(name, a, inner) { return "<" + name + attrs(a || {}) + (inner == null ? "/>" : ">" + inner + "</" + name + ">"); }
  function line(x1, y1, x2, y2, a) { return tag("line", Object.assign({ x1: f(x1), y1: f(y1), x2: f(x2), y2: f(y2) }, a)); }
  function text(x, y, s, a) { return tag("text", Object.assign({ x: f(x), y: f(y) }, a), esc(s)); }
  function poly(pts, a) {
    return tag("polyline", Object.assign({ points: pts.map(function (p) { return f(p[0]) + "," + f(p[1]); }).join(" "), fill: "none" }, a));
  }
  function area(top, bottom, a) {
    var pts = top.concat(bottom.slice().reverse());
    return tag("polygon", Object.assign({ points: pts.map(function (p) { return f(p[0]) + "," + f(p[1]); }).join(" ") }, a));
  }
  function path(d, a) { return tag("path", Object.assign({ d: d }, a)); }
  function svg(w, h, label, inner, extra) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + f(w) + '" height="' + f(h) + '" viewBox="0 0 ' + f(w) + " " + f(h) +
      '" role="img" aria-label="' + esc(label) + '"' + (extra || "") + ">" + inner + "</svg>";
  }
  function f(v) { return Math.round(v * 10) / 10; }
  function scale(d0, d1, r0, r1) { return function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); }; }
  function int(v) { return Math.round(v).toLocaleString("en-US"); }
  function money(v) { return "$" + Math.round(v).toLocaleString("en-US"); }
  function pct(v) { return Math.round(v * 100) + "%"; }
  function quantile(sorted, q) {
    var i = (sorted.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
  }

  var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  /* Hours from Monday 00:00 to "Tue 14:05". */
  function clock(h) {
    var d = Math.floor(h / 24), m = Math.round((h - d * 24) * 60), hh = Math.floor(m / 60), mm = m % 60;
    if (hh === 24) { hh = 0; d++; }
    return (DAYS[d] || "+" + (d - 6) + "d") + " " + (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
  }

  /* What the designs draw. Field notes:
     post        the quarter's total: mean, sd, hdi {50, 80, 95: [lo, hi]}, and
                 months[0..2] with the same per month ahead
     issued      the backtest, one row per quarter as issued: origin (month
                 index), mean, hdi95, hdi50, actual, inside; covered = count inside;
                 launch = [{label, loads}] for a lane whose first loads fell in
                 that quarter, with actualWithoutLaunch and insideWithoutLaunch
     wape        monthly error of the SINGLE best-fit model (not the posterior)
                 in the same backtest; naive is a seasonal naive moved up by the
                 change between the last two twelve-month averages
     totals      the 400 scenario totals the later stages plan on
     week        the dispatch week: tractors (each with id, home and legs of
                 {kind "loaded"|"empty", from, to, startH, endH, miles}), and
                 the run's counts in handoff */
  function data(r) {
    var w = r.world, L = w.lanes.length, M = w.months, i, k;
    var K = r.forecast.scenarios.d[0].length, totals = [];
    for (k = 0; k < K; k++) {
      var s = 0;
      for (i = 0; i < L; i++) s += r.forecast.scenarios.d[i][k];
      totals.push(s);
    }
    var order = Object.keys(w.cities).sort(function (a, b) { return w.cities[a].lon - w.cities[b].lon; });
    var used = r.dispatch.tractors.filter(function (tr) { return tr.legs.length > 0; });
    var post = r.forecast.posterior;
    return {
      seed: r.seed, lanes: w.lanes, L: L, M: M, regions: w.regions, cities: w.cities, cityOrder: order,
      monthly: r.forecast.monthly,
      post: { mean: post.mean, sd: post.sd, hdi: post.hdi, months: post.months,
              topWeight: Math.max.apply(null, post.comps.map(function (c) { return c.w; })) },
      issued: r.forecast.backtest.issued, covered: r.forecast.backtest.covered,
      wape: { model: r.forecast.backtest.model, runRate: r.forecast.backtest.runRate, naive: r.forecast.backtest.naive },
      totals: totals, laneF: r.forecast.lanes, d: r.forecast.scenarios.d,
      price: r.price.lanes, rho: r.price.model.rho, rhoLo: r.price.model.rhoLo, rhoHi: r.price.model.rhoHi,
      x: r.commit.x, committed: r.commit.committed, fleet: w.fleet, lam: r.commit.lam, vss: r.commit.vss,
      commitMethod: r.commit.method,
      tractors: used, allTractors: r.dispatch.tractors, handoff: r.handoff
    };
  }

  root.Kit = { esc: esc, tag: tag, line: line, text: text, poly: poly, area: area, path: path, svg: svg, f: f,
               scale: scale, int: int, money: money, pct: pct, quantile: quantile, clock: clock, DAYS: DAYS,
               data: data };
  root.Mocks = root.Mocks || {};
})(this);
