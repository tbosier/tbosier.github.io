/* ==========================================================================
   The pipeline: one history in, four stages, and the figures each stage
   hands the next. Forecast estimates demand. Price estimates the market,
   and reads the forecast's monthly surprises to tie the market's move to
   demand's. Commit needs both. Dispatch runs the first week of what Commit
   decided.

   Every handoff figure is read from what the receiving stage actually
   consumed (the 400 scenarios, the plan, the week), never recomputed beside
   it, so a number on the page cannot drift from the number that was used.
   ========================================================================== */
(function (root) {
  "use strict";

  var node = typeof module !== "undefined" && module.exports;
  var World = node ? require("./world.js") : root.World;
  var Forecast = node ? require("./forecast.js") : root.Forecast;
  var Price = node ? require("./price.js") : root.Price;
  var Commit = node ? require("./commit.js") : root.Commit;
  var Dispatch = node ? require("./dispatch.js") : root.Dispatch;

  var DEFAULT_SEED = 20261201;
  var K = 400;

  function quantile(sorted, q) {
    var h = (sorted.length - 1) * q, lo = Math.floor(h);
    if (lo >= sorted.length - 1) return sorted[sorted.length - 1];
    return sorted[lo] + (h - lo) * (sorted[lo + 1] - sorted[lo]);
  }
  function summary(vals) {
    var s = vals.slice().sort(function (a, b) { return a - b; });
    var m = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    return { mean: m, lo95: quantile(s, 0.025), hi95: quantile(s, 0.975) };
  }

  function handoff(world, f, p, c, dsp) {
    var d = f.scenarios.d, s = p.scenarios.s, L = world.lanes.length, k, i;

    /* Forecast to Commit: the quarter's loads, as Commit saw them. */
    var totals = [];
    for (k = 0; k < K; k++) {
      var t = 0;
      for (i = 0; i < L; i++) t += d[i][k];
      totals.push(t);
    }
    var fl = summary(totals);

    /* Price to Commit, summarized: the network's average market rate a mile,
       weighting each lane by the loads it is expected to move, in the same
       scenarios. Commit itself uses every lane's rate in every scenario; this
       is a description of those rates, not a number Commit consumes. */
    var rates = [], wsum = 0;
    for (i = 0; i < L; i++) wsum += c.dbar[i] * world.lanes[i].miles;
    for (k = 0; k < K; k++) {
      var num = 0;
      for (i = 0; i < L; i++) num += c.dbar[i] * s[i][k];
      rates.push(num / wsum);
    }
    var mr = summary(rates);

    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    var weekLoads = sum(dsp.week.lanes.map(function (l) { return l.demand; }));
    return {
      forecastLoads: fl,
      marketRate: { perMile: mr.mean, lo95: mr.lo95, hi95: mr.hi95, rho: p.model.rho, rhoMonths: p.model.rhoN, rhoLo: p.model.rhoLo, rhoHi: p.model.rhoHi },
      backtest: { model: f.backtest.model, runRate: f.backtest.runRate, naive: f.backtest.naive },
      promised: c.committed, fleet: world.fleet, shadowPrice: c.lam, method: c.method,
      brokered: sum(c.brokered), unused: sum(c.unused), vss: c.vss,
      weekLoads: weekLoads, weekOwn: sum(dsp.week.lanes.map(function (l) { return l.own; })),
      weekHauled: dsp.hauled, weekBrokered: dsp.brokered,
      tractors: dsp.tractors.length, tractorsUsed: dsp.tractorsUsed,
      loadedMiles: dsp.loadedMiles, emptyMiles: dsp.emptyMiles,
      emptyShare: dsp.emptyMiles / (dsp.emptyMiles + dsp.loadedMiles),
      randomEmptyShare: dsp.randomEmptyShare, randomHauled: dsp.randomHauled,
      ownQuarterPlanned: dsp.weekly.quarter, ownQuarterWeekly: dsp.weekly.weekly
    };
  }

  /* opts.network picks the lane network (see world.js); the default is the desert one. */
  function run(seed, opts) {
    var world = World.make(seed, opts && opts.network ? { network: opts.network } : undefined);
    var forecast = Forecast.run(world, { K: K });
    var price = Price.run(world, forecast);
    var commit = Commit.run(world, forecast, price);
    var dispatch = Dispatch.run(world, forecast, commit);
    return {
      seed: seed, world: world, forecast: forecast, price: price, commit: commit, dispatch: dispatch,
      handoff: handoff(world, forecast, price, commit, dispatch)
    };
  }

  /* Raw inputs and outputs, for checks that recompute outside the browser. */
  function dump(r) {
    return {
      seed: r.seed, fleet: r.world.fleet, cities: r.world.cities,
      lanes: r.world.lanes.map(function (l) {
        return { label: l.label, o: l.o, d: l.d, miles: l.miles, c: l.c, p: l.p };
      }),
      d: r.forecast.scenarios.d, s: r.price.scenarios.s,
      x: r.commit.x, lam: r.commit.lam, brokered: r.commit.brokered, unused: r.commit.unused,
      expPlan: r.commit.expPlan, expMean: r.commit.expMean, expPerfect: r.commit.expPerfect,
      xMean: r.commit.xMean,
      week: r.dispatch.week, loads: r.dispatch.loads, tractors: r.dispatch.tractors,
      dbar: r.commit.dbar, spreadBar: r.commit.spreadBar, weeks: r.world.weeks, months: r.world.months,
      innov: r.forecast.fit.run.v, innovVar: r.forecast.fit.run.F, rateIndex: r.price.index,
      rho: r.price.model.rho, rhoN: r.price.model.rhoN,
      dispatch: { hauled: r.dispatch.hauled, brokered: r.dispatch.brokered,
                  loadedMiles: r.dispatch.loadedMiles, emptyMiles: r.dispatch.emptyMiles,
                  tractorsUsed: r.dispatch.tractorsUsed,
                  windowH: Dispatch.WINDOW_H, mph: Dispatch.MPH, driveH: Dispatch.DRIVE_H,
                  restH: Dispatch.REST_H, dockH: Dispatch.DOCK_H },
      handoff: r.handoff
    };
  }

  var api = { run: run, dump: dump, DEFAULT_SEED: DEFAULT_SEED, K: K };
  if (node) module.exports = api;
  else root.System = api;
})(this);
