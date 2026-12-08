/* ==========================================================================
   The world: one invented truckload carrier on nine lanes, five years of
   weekly history. Everything here is made up. The stages downstream read
   only what a real carrier would have on file (loads tendered per lane per
   week, and the market rate on each load it brokered out). The true
   parameters below are used to make the sample and are never read again.

   What a stage may read:  lanes (label, miles, c, p), cities, weeks,
                           loads, rates, monthly, fleet.
   What it may not:        anything in TRUTH.
   ========================================================================== */
(function (root) {
  "use strict";

  var WEEKS = 260;                 // five years
  var MONTHS = 60;
  var FLEET = 700;                 // loads the own fleet can haul a quarter
  var ROAD = 1.17;                 // road miles per great-circle mile

  /* The carrier's lane networks, by name. There is one, the default: a
     desert carrier in Arizona, New Mexico and the border. Lane i plays a
     fixed part in the truth below (lanes 0 to 2 dense, lane 3 opened in the
     last 13 weeks, the rest thin), so a second network must keep that order.

     Contract and operating terms are typed in because they are negotiated,
     not estimated: own is the own fleet's cost per mile, fee is the cost of
     a promised truck the lane leaves unused, as a share of a load's cost.
     The lane that opened this quarter carries a steep fee, as it would on a
     lane nobody knows yet. */
  var NETWORKS = {
    southwest: {
      cities: {
        PHX: { lon: -112.01, lat: 33.43 }, LAS: { lon: -115.14, lat: 36.17 },
        ABQ: { lon: -106.61, lat: 35.04 }, ELP: { lon: -106.38, lat: 31.81 },
        TUS: { lon: -110.94, lat: 32.12 }, FLG: { lon: -111.67, lat: 35.14 },
        TAO: { lon: -105.57, lat: 36.41 }, YUM: { lon: -114.61, lat: 32.66 },
        NOG: { lon: -110.94, lat: 31.34 }, GUP: { lon: -108.74, lat: 35.53 },
        SAF: { lon: -106.09, lat: 35.62 }
      },
      regions: ["Arizona", "New Mexico", "Borderland"],
      regionRate: [2.44, 2.05, 2.24],                  // dollars a mile
      lanes: [
        { o: "PHX", d: "LAS", region: 0, own: 2.02, fee: 0.12 },
        { o: "ABQ", d: "PHX", region: 1, own: 1.62, fee: 0.10 },
        { o: "ELP", d: "ABQ", region: 2, own: 1.86, fee: 0.08 },
        { o: "TUS", d: "FLG", region: 0, own: 1.58, fee: 0.95 },
        { o: "TAO", d: "ABQ", region: 1, own: 1.58, fee: 0.18 },
        { o: "YUM", d: "PHX", region: 0, own: 1.86, fee: 0.38 },
        { o: "NOG", d: "PHX", region: 2, own: 1.66, fee: 0.45 },
        { o: "ELP", d: "TUS", region: 2, own: 1.72, fee: 0.48 },
        { o: "GUP", d: "SAF", region: 1, own: 1.52, fee: 0.55 }
      ]
    }
  };
  var CITIES = NETWORKS.southwest.cities, REGIONS = NETWORKS.southwest.regions, LANES = NETWORKS.southwest.lanes;

  /* Truth, for making the sample only. */
  var TRUTH = {
    perWeek:  [15, 14, 12, 5, 5, 4, 3.4, 2.5, 1.6],   // loads a week at the end, on trend
    opened:   [0, 0, 0, WEEKS - 13, 0, 0, 0, 0, 0],    // first week a lane runs
    brokered: [0.25, 0.25, 0.25, 0.25, 0.03, 0.03, 0.03, 0.03, 0.03],
    laneOff:  [0.07, -0.06, 0.04, 0.10, 0.08, -0.03, -0.07, 0.03, -0.02],
    growth: 0.04,                                      // a year
    season: [0.86, 0.85, 0.99, 0.96, 1.00, 1.07, 0.97, 0.98, 1.07, 1.02, 1.06, 1.17],
    mkPhi: 0.9, mkSd: 0.02,                            // shared market, weekly
    driftSd: 0.008,                                    // the book's level, weekly
    betaVol: 1.0, betaRate: 1.5,
    rateTrend: 0.0015,                                 // dollars a mile a week
    rateSd: 0.23
  };

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(rand) {
    var u = 1 - rand(), v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  /* Knuth below 30, a rounded normal above, which is plenty at that size. */
  function poisson(rand, lam) {
    if (lam !== lam || lam === Infinity) throw new Error("poisson: invalid mean " + lam);
    if (!(lam > 0)) return 0;
    if (lam > 30) return Math.max(0, Math.round(lam + Math.sqrt(lam) * gauss(rand)));
    var L = Math.exp(-lam), k = 0, p = 1;
    do { k++; p *= rand(); } while (p > L);
    return k - 1;
  }
  function binomial(rand, n, q) {
    var k = 0;
    for (var i = 0; i < n; i++) if (rand() < q) k++;
    return k;
  }

  function haversineMiles(a, b) {
    var R = 3958.8, r = Math.PI / 180;
    var dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  /* Road miles between two cities of a network (the desert one by default). */
  function roadMiles(a, b, cities) {
    cities = cities || CITIES;
    return ROAD * haversineMiles(cities[a], cities[b]);
  }

  /* Week t covers [t, t+1) in weeks; month m covers [m, m+1) * 52/12.
     A week straddling two months is split by the share of it in each. */
  function toMonths(weekly) {
    var per = WEEKS / MONTHS, out = [], m, t;
    for (m = 0; m < MONTHS; m++) out.push(0);
    for (t = 0; t < WEEKS; t++) {
      var a = t, b = t + 1, m0 = Math.floor(a / per);
      while (a < b - 1e-12 && m0 < MONTHS) {
        var end = Math.min(b, (m0 + 1) * per);
        out[m0] += weekly[t] * (end - a);
        a = end; m0++;
      }
    }
    return out;
  }

  function make(seed, opts) {
    opts = opts || {};
    var rand = rng(seed >>> 0), T = TRUTH, i, t;
    var name = opts.network || "southwest";
    if (!Object.prototype.hasOwnProperty.call(NETWORKS, name)) throw new Error("world: no network " + name);
    var net = NETWORKS[name];

    var lanes = net.lanes.map(function (L, j) {
      var miles = roadMiles(L.o, L.d, net.cities);
      var c = Math.round(L.own * miles);
      return {
        i: j, o: L.o, d: L.d, label: L.o + " to " + L.d,
        region: L.region, miles: miles, c: c, p: Math.round(L.fee * c)
      };
    });

    /* The market cycle comes and goes; the book's level wanders for good as
       customers are won and lost. It starts at zero and only moves forward:
       nothing in week t depends on a shock after it. */
    var market = [], book = [], m = 0, b = 0;
    for (t = 0; t < WEEKS; t++) {
      m = T.mkPhi * m + T.mkSd * gauss(rand); market.push(m);
      b += T.driftSd * gauss(rand); book.push(b);
    }

    var loads = [], rates = [], weeklyTotal = [];
    for (t = 0; t < WEEKS; t++) weeklyTotal.push(0);

    for (i = 0; i < lanes.length; i++) {
      var row = [];
      for (t = 0; t < WEEKS; t++) {
        var n = 0;
        if (t >= T.opened[i] && opts.emptyLane !== i) {
          var moy = Math.floor((t % 52) * 12 / 52);
          var lam = T.perWeek[i] * Math.pow(1 + T.growth, (t - (WEEKS - 1)) / 52) *
                    T.season[moy] * Math.exp(T.betaVol * market[t] + book[t]);
          n = poisson(rand, lam);
        }
        row.push(n);
        weeklyTotal[t] += n;

        var seen = binomial(rand, n, T.brokered[i]);
        var level = net.regionRate[lanes[i].region] + T.laneOff[i] +
                    T.rateTrend * (t - (WEEKS - 1)) + T.betaRate * market[t];
        for (var k = 0; k < seen; k++) {
          rates.push({ lane: i, week: t, perMile: level + T.rateSd * gauss(rand) });
        }
      }
      loads.push(row);
    }

    return {
      /* For tests only: which lanes the generator made thin. No stage reads it. */
      truth: { thin: lanes.map(function (ln, j) { return T.brokered[j] < 0.1 || T.opened[j] > 0; }) },
      seed: seed, weeks: WEEKS, months: MONTHS, fleet: FLEET,
      network: name, regions: net.regions.slice(), lanes: lanes, cities: net.cities,
      loads: loads, rates: rates, monthly: toMonths(weeklyTotal)
    };
  }

  var api = {
    make: make, LANES: LANES, CITIES: CITIES, REGIONS: REGIONS, NETWORKS: NETWORKS, ROAD: ROAD,
    rng: rng, gauss: gauss, poisson: poisson,
    haversineMiles: haversineMiles, roadMiles: roadMiles, toMonths: toMonths
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.World = api;
})(this);
