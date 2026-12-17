/* The arithmetic behind the live figures in the math pieces: invented lanes,
   their correlation matrix, its eigenvalues, and the Marchenko-Pastur line.
   It does in the browser what lanes.py does in NumPy, and
   tests/writing/spectrum.test.js holds the two to the same answers.

   Matrices are Float64Arrays, row by row. Data is lanes by weeks. */
(function (root) {
  "use strict";

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function normals(seed) {
    var u = rng(seed), spare = null;
    return function () {
      if (spare !== null) { var s = spare; spare = null; return s; }
      var r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u();
      spare = r * Math.sin(a);
      return r * Math.cos(a);
    };
  }

  /* Lanes in a group share one common number each week; rho is how much.
     carry is how much of this week is left over from last week. */
  function fakeWeeks(seed, lanes, weeks, groups, carry) {
    var z = normals(seed), X = new Float64Array(lanes * weeks);
    var keep = carry || 0, fresh = Math.sqrt(1 - keep * keep);
    var group = [], rho = [], i, t, g;
    for (i = 0; i < lanes; i++) group.push(-1);
    var at = 0;
    (groups || []).forEach(function (G, k) {
      rho.push(G.rho);
      for (var j = 0; j < G.size; j++) group[at++] = k;
    });
    /* Every draw is made whether or not it is used, so switching the groups
       on or off changes the links and leaves the noise alone. */
    var shared = new Float64Array(8);
    for (t = 0; t < weeks; t++) {
      for (g = 0; g < 8; g++) shared[g] = z();
      for (i = 0; i < lanes; i++) {
        var e = z(), k = group[i];
        if (k >= 0) e = Math.sqrt(rho[k]) * shared[k] + Math.sqrt(1 - rho[k]) * e;
        X[i * weeks + t] = t && keep ? keep * X[i * weeks + t - 1] + fresh * e : e;
      }
    }
    return { X: X, lanes: lanes, weeks: weeks };
  }

  /* The first `weeks` weeks only. */
  function first(D, weeks) {
    var X = new Float64Array(D.lanes * weeks);
    for (var i = 0; i < D.lanes; i++) {
      X.set(D.X.subarray(i * D.weeks, i * D.weeks + weeks), i * weeks);
    }
    return { X: X, lanes: D.lanes, weeks: weeks };
  }

  function changes(D) {
    var w = D.weeks - 1, X = new Float64Array(D.lanes * w);
    for (var i = 0; i < D.lanes; i++)
      for (var t = 0; t < w; t++)
        X[i * w + t] = D.X[i * D.weeks + t + 1] - D.X[i * D.weeks + t];
    return { X: X, lanes: D.lanes, weeks: w };
  }

  function standardize(D) {
    var Z = new Float64Array(D.X), w = D.weeks;
    for (var i = 0; i < D.lanes; i++) {
      var m = 0, s = 0, t, o = i * w;
      for (t = 0; t < w; t++) m += Z[o + t];
      m /= w;
      for (t = 0; t < w; t++) { Z[o + t] -= m; s += Z[o + t] * Z[o + t]; }
      s = Math.sqrt(s / w);
      for (t = 0; t < w; t++) Z[o + t] /= s;
    }
    return Z;
  }

  function correlation(D) {
    var Z = standardize(D), n = D.lanes, w = D.weeks, C = new Float64Array(n * n);
    for (var i = 0; i < n; i++) {
      C[i * n + i] = 1;
      for (var j = 0; j < i; j++) {
        var s = 0, a = i * w, b = j * w;
        for (var t = 0; t < w; t++) s += Z[a + t] * Z[b + t];
        C[i * n + j] = C[j * n + i] = s / w;
      }
    }
    return C;
  }

  /* Eigenvalues of a symmetric matrix, largest first: Householder to
     tridiagonal, then QL. With `vectors`, row k of V goes with value k. */
  function eigen(M, n, vectors) {
    var A = new Float64Array(M), d = new Float64Array(n), e = new Float64Array(n);
    var Q = null, i, j, k;
    if (vectors) {
      Q = new Float64Array(n * n);
      for (i = 0; i < n; i++) Q[i * n + i] = 1;
    }
    var v = new Float64Array(n), p = new Float64Array(n);
    for (k = 0; k < n - 2; k++) {
      var norm = 0;
      for (i = k + 1; i < n; i++) { v[i] = A[i * n + k]; norm += v[i] * v[i]; }
      norm = Math.sqrt(norm);
      d[k] = A[k * n + k];
      if (norm < 1e-300) { e[k] = 0; continue; }
      var alpha = v[k + 1] > 0 ? -norm : norm;
      e[k] = alpha;
      v[k + 1] -= alpha;
      var len = 0;
      for (i = k + 1; i < n; i++) len += v[i] * v[i];
      len = Math.sqrt(len);
      for (i = k + 1; i < n; i++) v[i] /= len;
      var vp = 0, s;
      for (i = k + 1; i < n; i++) {
        s = 0;
        for (j = k + 1; j < n; j++) s += A[i * n + j] * v[j];
        p[i] = 2 * s;
        vp += v[i] * p[i];
      }
      for (i = k + 1; i < n; i++) p[i] -= vp * v[i];
      for (i = k + 1; i < n; i++)
        for (j = k + 1; j < n; j++) A[i * n + j] -= v[i] * p[j] + p[i] * v[j];
      if (Q) {
        p.fill(0);
        for (i = k + 1; i < n; i++)
          for (j = 0; j < n; j++) p[j] += v[i] * Q[i * n + j];
        for (i = k + 1; i < n; i++)
          for (j = 0; j < n; j++) Q[i * n + j] -= 2 * v[i] * p[j];
      }
    }
    if (n > 1) {
      d[n - 2] = A[(n - 2) * n + n - 2];
      e[n - 2] = A[(n - 1) * n + n - 2];
    }
    d[n - 1] = A[(n - 1) * n + n - 1];

    var scale = 0;
    for (i = 0; i < n; i++) scale = Math.max(scale, Math.abs(d[i]) + Math.abs(e[i]));
    var tiny = 1e-15 * scale;
    for (var l = 0; l < n; l++) {
      for (var tries = 0; tries < 60; tries++) {
        var m = l;
        while (m < n - 1 && Math.abs(e[m]) > tiny) m++;
        if (m === l) break;
        var g = (d[l + 1] - d[l]) / (2 * e[l]);
        var r = Math.sqrt(g * g + 1);
        g = d[m] - d[l] + e[l] / (g + (g >= 0 ? r : -r));
        var sn = 1, cs = 1, shift = 0;
        for (i = m - 1; i >= l; i--) {
          var f = sn * e[i], b = cs * e[i];
          r = Math.sqrt(f * f + g * g);
          e[i + 1] = r;
          if (r === 0) { d[i + 1] -= shift; e[m] = 0; break; }
          sn = f / r; cs = g / r;
          g = d[i + 1] - shift;
          r = (d[i] - g) * sn + 2 * cs * b;
          shift = sn * r;
          d[i + 1] = g + shift;
          g = cs * r - b;
          if (Q) {
            for (j = 0; j < n; j++) {
              var hi = Q[(i + 1) * n + j], lo = Q[i * n + j];
              Q[(i + 1) * n + j] = sn * lo + cs * hi;
              Q[i * n + j] = cs * lo - sn * hi;
            }
          }
        }
        if (r === 0 && i >= l) continue;
        d[l] -= shift; e[l] = g; e[m] = 0;
      }
    }
    var order = Array.prototype.map.call(d, function (_, x) { return x; })
      .sort(function (x, y) { return d[y] - d[x]; });
    var values = order.map(function (x) { return d[x]; });
    if (!Q) return { values: values };
    var V = new Float64Array(n * n);
    order.forEach(function (x, y) { V.set(Q.subarray(x * n, x * n + n), y * n); });
    return { values: values, vectors: V };
  }

  function noiseEdge(lanes, weeks) { return Math.pow(1 + Math.sqrt(lanes / weeks), 2); }

  /* The Marchenko-Pastur curve: how thickly eigenvalues of pure noise sit at
     x, as a share of all the lanes. When there are more lanes than weeks the
     rest sit at exactly zero and the curve holds only weeks / lanes of them. */
  function noiseDensity(x, lanes, weeks) {
    var q = lanes / weeks, lo = Math.pow(1 - Math.sqrt(q), 2), hi = noiseEdge(lanes, weeks);
    if (x <= lo || x >= hi) return 0;
    return Math.sqrt((hi - x) * (x - lo)) / (2 * Math.PI * q * x);
  }

  function clean(C, n, edge) {
    var E = eigen(C, n, true), kept = 0, rest = 0, i, j, k;
    while (kept < n && E.values[kept] > edge) kept++;
    for (i = kept; i < n; i++) rest += E.values[i];
    var flat = kept < n ? rest / (n - kept) : 0;
    var K = new Float64Array(n * n);
    for (i = 0; i < n; i++) K[i * n + i] = flat;
    for (k = 0; k < kept; k++)
      for (i = 0; i < n; i++)
        for (j = 0; j < n; j++)
          K[i * n + j] += (E.values[k] - flat) * E.vectors[k * n + i] * E.vectors[k * n + j];
    var s = new Float64Array(n);
    for (i = 0; i < n; i++) s[i] = Math.sqrt(K[i * n + i]);
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) K[i * n + j] /= s[i] * s[j];
    return { matrix: K, kept: kept };
  }

  var api = {
    rng: rng, fakeWeeks: fakeWeeks, first: first, changes: changes,
    standardize: standardize, correlation: correlation, eigen: eigen,
    noiseEdge: noiseEdge, noiseDensity: noiseDensity, clean: clean
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Spectrum = api;
})(typeof self !== "undefined" ? self : this);
