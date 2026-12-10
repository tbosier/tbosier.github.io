/* ==========================================================================
   Dispatch: the first week of the plan, hauled.

   The week is one of Forecast's scenarios, the one whose network total is
   the median. Each lane's loads for the week are a binomial thirteenth of
   that quarter's, so a week can never hold more than its quarter. The own
   fleet's weekly capacity on a lane is its share of the quarterly promise,
   floor((w+1) x / 13) - floor(w x / 13) in week w, which adds up to the
   promise exactly over the quarter. The rest of the week's loads go to
   other carriers. Own loads get a pickup day (Monday to Friday) and hour.

   Tractors start the week at domiciles placed where the promises are. Each
   load goes to a tractor that can reach its pickup within WINDOW_H hours of
   it being ready; a tractor that delivers in one city and picks up in
   another drives there empty. Each tractor keeps a driving clock: after
   DRIVE_H hours at the wheel it must rest REST_H, and only REST_H hours off
   resets the clock, across legs as well as within them.

   The assignment is greedy: loads in order of pickup, each to the tractor
   with the fewest empty miles to it. RESTARTS passes with small random
   perturbations of that cost keep the pass that hauls the most loads, then
   has the fewest empty miles. The comparison is the same week, the same
   rules and the same end of week with each load given to any tractor that
   can make it in time, at random, kept by the same rule over the same
   number of passes. A heuristic with no bound on how far it
   is from the best assignment, and it says so in its output.

   Commit plans the quarter as a whole: a promised truck idle one week is
   assumed to make up for it another. A week is tighter than that. weekly
   reports what Commit expected the own fleet to haul over the quarter and
   what the weekly rule would, over the same 400 scenarios.
   ========================================================================== */
(function (root) {
  "use strict";

  var World = (typeof module !== "undefined" && module.exports)
    ? require("./world.js") : root.World;

  var MPH = 50;
  var DRIVE_H = 11, REST_H = 10;   // hours of service: drive, then rest
  var DOCK_H = 1;                  // to load or unload
  var WINDOW_H = 24;               // how late a pickup may be
  var LOADS_PER_TRACTOR_WEEK = 2.4;
  var RESTARTS = 40;
  var NOISE = 0.12;
  var WEEKS = 13;

  /* Drive `miles` from time t with `driven` hours already on the clock.
     Returns when it ends, the clock after it, and the stretches of time the
     wheels were turning ([start, end] pairs; the gaps between are rests). */
  function drive(t, driven, miles) {
    var h = miles / MPH, moving = [];
    while (h > DRIVE_H - driven + 1e-12) {
      var part = DRIVE_H - driven;
      if (part > 1e-12) moving.push([t, t + part]);
      t += part; h -= part;
      t += REST_H; driven = 0;
    }
    if (h > 1e-12) moving.push([t, t + h]);
    return { t: t + h, driven: driven + h, moving: moving };
  }
  /* The clock at time t, given when the tractor last stopped. */
  function clockAt(tr, t) { return t - tr.freeH >= REST_H ? 0 : tr.driven; }

  function binomial(rand, n, q) {
    if (n <= 0) return 0;
    var v = n * q * (1 - q);
    if (v > 9) return Math.max(0, Math.min(n, Math.round(n * q + Math.sqrt(v) * World.gauss(rand))));
    var k = 0;
    for (var i = 0; i < n; i++) if (rand() < q) k++;
    return k;
  }
  function weekCap(x, w) { return Math.floor((w + 1) * x / WEEKS) - Math.floor(w * x / WEEKS); }

  /* Largest remainder, so the parts add to the whole exactly. */
  function apportion(weights, total) {
    var s = weights.reduce(function (a, b) { return a + b; }, 0), out = [], rem = [], i, got = 0;
    for (i = 0; i < weights.length; i++) {
      var v = s > 0 ? weights[i] / s * total : 0, fl = Math.floor(v);
      out.push(fl); rem.push({ i: i, r: v - fl }); got += fl;
    }
    rem.sort(function (a, b) { return b.r - a.r || a.i - b.i; });
    for (i = 0; i < total - got; i++) out[rem[i % rem.length].i]++;
    return out;
  }

  function buildWeek(world, forecast, commit, rand) {
    var d = forecast.scenarios.d, K = d[0].length, L = world.lanes.length, i, k;
    var totals = [];
    for (k = 0; k < K; k++) {
      var t = 0;
      for (i = 0; i < L; i++) t += d[i][k];
      totals.push({ k: k, t: t });
    }
    totals.sort(function (a, b) { return a.t - b.t || a.k - b.k; });
    var kStar = totals[Math.floor(K / 2)].k;

    var lanes = [], loads = [];
    for (i = 0; i < L; i++) {
      var demand = binomial(rand, d[i][kStar], 1 / WEEKS);
      var own = Math.min(demand, weekCap(commit.x[i], 0));
      lanes.push({ demand: demand, own: own });
      for (var q = 0; q < own; q++) {
        var day = Math.floor(rand() * 5), hour = 6 + Math.floor(rand() * 12);
        loads.push({ lane: i, day: day, readyH: day * 24 + hour });
      }
    }
    loads.sort(function (a, b) { return a.readyH - b.readyH || a.lane - b.lane; });
    loads.forEach(function (l, j) { l.id = j; });
    return { k: kStar, lanes: lanes, loads: loads };
  }

  /* Over the quarter: Commit's expectation of own hauls, sum min(d, x), and
     the weekly rule's, each quarter split into thirteen weeks at random. */
  function weeklyRule(forecast, commit, rand) {
    var d = forecast.scenarios.d, K = d[0].length, L = d.length, quarter = 0, weekly = 0, i, k, w;
    for (k = 0; k < K; k++) {
      for (i = 0; i < L; i++) {
        var left = d[i][k], x = commit.x[i];
        quarter += Math.min(left, x);
        for (w = 0; w < WEEKS; w++) {
          var n = w === WEEKS - 1 ? left : binomial(rand, left, 1 / (WEEKS - w));
          left -= n;
          weekly += Math.min(n, weekCap(x, w));
        }
      }
    }
    return { quarter: quarter / K, weekly: weekly / K };
  }

  function homes(world, commit, n) {
    var byCity = {}, cities = [], i;
    world.lanes.forEach(function (ln, j) {
      if (!(ln.o in byCity)) { byCity[ln.o] = 0; cities.push(ln.o); }
      byCity[ln.o] += commit.x[j];
    });
    var counts = apportion(cities.map(function (c) { return byCity[c]; }), n), out = [];
    for (i = 0; i < cities.length; i++) for (var q = 0; q < counts[i]; q++) out.push(cities[i]);
    return out;
  }

  /* mode "greedy": fewest empty miles, with noise; "random": any feasible. */
  function onePass(world, week, home, rand, noise, mode) {
    var tractors = home.map(function (h, j) {
      return { id: j, home: h, at: h, freeH: 0, driven: 0, legs: [] };
    });
    var hauled = 0, loaded = 0, empty = 0, laneHauled = week.lanes.map(function () { return 0; });

    week.loads.forEach(function (load) {
      var ln = world.lanes[load.lane], best = null, bestCost = Infinity;
      tractors.forEach(function (tr) {
        var em = tr.at === ln.o ? 0 : World.roadMiles(tr.at, ln.o, world.cities);
        var c0 = clockAt(tr, tr.freeH), go = em > 0 ? drive(tr.freeH, c0, em) : { t: tr.freeH, driven: c0 };
        if (go.t > load.readyH + WINDOW_H) return;
        var cost = mode === "random" ? rand()
          : em * (1 + noise * (rand() - 0.5)) + 0.01 * Math.max(0, go.t - load.readyH);
        if (cost < bestCost) { bestCost = cost; best = { tr: tr, em: em, go: go }; }
      });
      if (!best) return;
      var tr = best.tr;
      if (best.em > 0) {
        tr.legs.push({ kind: "empty", from: tr.at, to: ln.o, startH: tr.freeH, endH: best.go.t, miles: best.em, moving: best.go.moving });
        empty += best.em;
        tr.freeH = best.go.t; tr.driven = best.go.driven;
      }
      var start = Math.max(tr.freeH, load.readyH);
      var run = drive(start + DOCK_H, clockAt(tr, start), ln.miles);
      var end = run.t + DOCK_H;
      tr.legs.push({ kind: "loaded", from: ln.o, to: ln.d, startH: start, endH: end, miles: ln.miles, load: load.id, moving: run.moving });
      tr.at = ln.d; tr.freeH = end; tr.driven = run.driven;
      loaded += ln.miles; hauled++; laneHauled[load.lane]++;
    });

    return { tractors: tractors, hauled: hauled, loadedMiles: loaded, emptyMiles: empty, laneHauled: laneHauled };
  }

  function run(world, forecast, commit, opts) {
    opts = opts || {};
    var restarts = opts.restarts || RESTARTS;
    var rand = World.rng(((opts.seed != null ? opts.seed : world.seed) ^ 0x1b873593) >>> 0);
    var week = buildWeek(world, forecast, commit, rand);
    var n = Math.round(world.fleet / WEEKS / LOADS_PER_TRACTOR_WEEK);
    var home = homes(world, commit, n);

    function better(p, b) {
      return !b || p.hauled > b.hauled || (p.hauled === b.hauled && p.emptyMiles < b.emptyMiles - 1e-9);
    }
    var best = null, rbest = null, r;
    for (r = 0; r < restarts; r++) {
      var p = onePass(world, week, home, rand, r === 0 ? 0 : NOISE, "greedy");
      if (better(p, best)) best = p;
    }
    for (r = 0; r < restarts; r++) {
      var q = onePass(world, week, home, rand, 0, "random");
      if (better(q, rbest)) rbest = q;
    }

    var lanes = week.lanes.map(function (l, i) {
      var h = best.laneHauled[i];
      return { demand: l.demand, own: l.own, hauled: h, brokered: l.demand - h };
    });
    var brokered = lanes.reduce(function (a, l) { return a + l.brokered; }, 0);
    var tractors = best.tractors.map(function (t) { return { id: t.id, home: t.home, legs: t.legs }; });

    return {
      week: { scenario: week.k, lanes: lanes },
      loads: week.loads.map(function (l) {
        return { id: l.id, lane: l.lane, day: l.day, readyH: l.readyH };
      }),
      tractors: tractors,
      tractorsUsed: tractors.filter(function (t) { return t.legs.length > 0; }).length,
      hauled: best.hauled, brokered: brokered,
      loadedMiles: best.loadedMiles, emptyMiles: best.emptyMiles,
      randomEmptyShare: rbest.emptyMiles / ((rbest.emptyMiles + rbest.loadedMiles) || 1),
      randomHauled: rbest.hauled,
      weekly: weeklyRule(forecast, commit, rand),
      method: "greedy by fewest empty miles, " + restarts + " randomized passes, no bound on the gap to the best assignment"
    };
  }

  var api = { run: run, WINDOW_H: WINDOW_H, LOADS_PER_TRACTOR_WEEK: LOADS_PER_TRACTOR_WEEK,
              MPH: MPH, DRIVE_H: DRIVE_H, REST_H: REST_H, DOCK_H: DOCK_H, drive: drive, weekCap: weekCap };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Dispatch = api;
})(this);
