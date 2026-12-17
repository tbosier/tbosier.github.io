/* The four figures. Three make their lanes in the browser
   (writing/math/spectrum.js); the last draws results.json, which lanes.py
   wrote. */
(function () {
  "use strict";
  var S = window.Spectrum;
  var LANES = 200, MAX_WEEKS = 520;
  var GROUPS = [{ size: 30, rho: 0.25 }, { size: 25, rho: 0.2 }, { size: 20, rho: 0.2 }, { size: 10, rho: 0.12 }];
  var NS = "http://www.w3.org/2000/svg";
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  function $(s, c) { return (c || document).querySelector(s); }
  function el(tag, at, text) {
    var n = document.createElementNS(NS, tag);
    for (var k in at) n.setAttribute(k, at[k]);
    if (text != null) n.textContent = text;
    return n;
  }
  function stage(host, w, h, label) {
    var s = el("svg", { viewBox: "0 0 " + w + " " + h, height: h, role: "img", "aria-label": label });
    host.replaceChildren(s);
    return s;
  }
  function put(s, tag, at, text) { var n = el(tag, at, text); s.appendChild(n); return n; }
  function comma(n) { return Math.round(n).toLocaleString("en-US"); }
  function line(points) {
    return points.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
  }
  function ticks(s, side, list, at, text) {
    list.forEach(function (v) {
      if (side === "x") put(s, "text", { x: at(v), y: text.at, "text-anchor": "middle" }, text.f(v));
      else put(s, "text", { x: text.at, y: at(v) + 4, "text-anchor": "end" }, text.f(v));
    });
  }
  /* Moves from 0 to 1 once; a new call replaces the one running. */
  function mover(draw) {
    var run = 0;
    return function (now) {
      var id = ++run, t0 = performance.now();
      if (now || still.matches) return draw(1);
      (function step(t) {
        if (id !== run) return;
        var k = Math.min(1, Math.max(0, (t - t0) / 420));
        draw(1 - Math.pow(1 - k, 3));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
  }
  /* Draw when first near the screen, and again when the width changes. */
  function mount(host, start) {
    var redraw = null, width = 0;
    function size() {
      var w = host.clientWidth;
      if (w && Math.abs(w - width) > 1) {
        width = w;
        if (redraw) redraw(); else redraw = start();
      }
    }
    var ro = new ResizeObserver(size);
    var io = new IntersectionObserver(function (seen) {
      if (seen.some(function (e) { return e.isIntersecting; })) { io.disconnect(); ro.observe(host); }
    }, { rootMargin: "600px" });
    io.observe(host);
  }

  /* ---- The best-matched pair out of 19,900 ------------------------------ */
  (function () {
    var fig = $("[data-fig=pair]"); if (!fig) return;
    var dots = $("[data-dots]", fig), hist = $("[data-hist]", fig), read = $("[data-read]", fig);
    var slider = $("input", fig), shown = $("output", fig);
    var seed = 27, all, now, old = null;
    var BINS = 80, LO = -0.8, STEP = 0.02;   /* 0.3 falls on a bin edge */

    function compute() {
      var D = S.first(all, +slider.value), C = S.correlation(D), bins = new Float64Array(BINS);
      var best = [0, 1], top = 0, over = 0;
      for (var i = 1; i < LANES; i++) for (var j = 0; j < i; j++) {
        var r = C[i * LANES + j], a = Math.abs(r);
        if (a > 0.3) over++;
        if (a > top) { top = a; best = [j, i]; }
        bins[Math.max(0, Math.min(BINS - 1, Math.floor((r - LO) / STEP + 1e-9)))]++;
      }
      now = { D: D, Z: S.standardize(D), bins: bins, best: best, r: C[best[1] * LANES + best[0]], over: over };
    }
    function drawDots() {
      var w = Math.min(dots.clientWidth, 360), h = w, m = 26, R = 3.4;
      now.best.forEach(function (lane) {
        for (var k = 0; k < now.D.weeks; k++) R = Math.max(R, Math.abs(now.Z[lane * now.D.weeks + k]) + 0.1);
      });
      var s = stage(dots, w, h, "Scatter of weekly rate changes, lane " + (now.best[0] + 1) + " against lane " + (now.best[1] + 1) + ". Correlation " + now.r.toFixed(2) + ".");
      s.style.maxWidth = w + "px";
      var x = function (v) { return m + (v + R) / (2 * R) * (w - m - 6); }, y = function (v) { return h - m - (v + R) / (2 * R) * (h - m - 6); };
      put(s, "line", { "class": "g-grid", x1: x(0), x2: x(0), y1: y(-R), y2: y(R) });
      put(s, "line", { "class": "g-grid", x1: x(-R), x2: x(R), y1: y(0), y2: y(0) });
      for (var t = 0; t < now.D.weeks; t++) {
        var a = now.Z[now.best[0] * now.D.weeks + t], b = now.Z[now.best[1] * now.D.weeks + t];
        put(s, "circle", { "class": "g-real", cx: x(a), cy: y(b), r: now.D.weeks > 200 ? 2 : 2.8, opacity: 0.75 });
      }
      var e = 2.6;
      put(s, "line", { "class": "g-edge", x1: x(-e), x2: x(e), y1: y(-e * now.r), y2: y(e * now.r) });
      put(s, "text", { x: x(R), y: h - 8, "text-anchor": "end" }, "lane " + (now.best[0] + 1));
      put(s, "text", { x: 12, y: y(R), "text-anchor": "end", transform: "rotate(-90 12 " + y(R) + ")" }, "lane " + (now.best[1] + 1));
    }
    var move = mover(function (k) {
      var w = hist.clientWidth, h = 300, B = 34, T = 20;
      var s = stage(hist, w, h, "Histogram of all 19,900 correlations. " + comma(now.over) + " are past 0.3, up or down.");
      var x = function (r) { return (r + 0.8) / 1.6 * w; };
      var bins = Array.prototype.map.call(now.bins, function (v, i) { return old ? old[i] + (v - old[i]) * k : v; });
      var top = Math.max.apply(null, bins), y = function (v) { return h - B - Math.sqrt(v / top) * (h - B - T); };
      bins.forEach(function (v, i) {
        if (v < 0.05) return;
        var a = LO + i * STEP, far = a > 0.299 || a + STEP < -0.299;
        put(s, "rect", { "class": far ? "g-real" : "g-noise", opacity: far ? 1 : 0.55, x: x(a) + 0.5, width: Math.max(1, x(a + STEP) - x(a) - 1), y: y(v), height: h - B - y(v) });
      });
      put(s, "line", { "class": "g-axis", x1: 0, x2: w, y1: h - B, y2: h - B });
      [-0.3, 0.3].forEach(function (r) { put(s, "line", { "class": "g-edge", "stroke-dasharray": "3 3", x1: x(r), x2: x(r), y1: T, y2: h - B }); });
      ticks(s, "x", [-0.6, -0.3, 0, 0.3, 0.6], x, { at: h - 14, f: function (v) { return v < 0 ? "−" + -v : "" + v; } });
      if (k === 1) old = now.bins;
    });
    function say() {
      shown.textContent = slider.value;
      read.innerHTML = "<b>" + comma(now.over) + "</b> of 19,900 pairs are past 0.3, up or down. The strongest is lane " + (now.best[0] + 1) +
        " with lane " + (now.best[1] + 1) + ", at <b>" + now.r.toFixed(2).replace("-", "−") + "</b>. Every one of them is a coincidence.";
    }
    function update() { compute(); drawDots(); move(); say(); }
    function fresh() { all = S.fakeWeeks(seed, LANES, MAX_WEEKS); update(); }
    mount(hist, function () {
      fresh();
      slider.addEventListener("input", update);
      $("button", fig).addEventListener("click", function () { seed = (seed * 31 + 17) % 1000003; fresh(); });
      return function () { drawDots(); move(true); };
    });
  })();

  /* ---- Eigenvalues as dots, and the line luck rarely crosses ---------- */
  function spectrumFigure(fig, opt) {
    var plot = $("[data-plot]", fig), read = $("[data-read]", fig);
    var weeks = $("[data-weeks]", fig);
    var seed = opt.seed, now, old = null;

    function grouped() { return $("input[data-groups]:checked", fig).value === "groups"; }
    function compute() {
      var D = S.first(S.fakeWeeks(seed, LANES, MAX_WEEKS, grouped() ? GROUPS : []), +weeks.value);
      var v = S.eigen(S.correlation(D), LANES).values, edge = S.noiseEdge(LANES, D.weeks);
      now = { values: v, weeks: D.weeks, edge: edge, past: v.filter(function (x) { return x > edge; }).length,
              zero: v.filter(function (x) { return x < 1e-9; }).length };
    }
    /* Where each eigenvalue's dot sits: its value across, and how many
       dots already share its bin, up. */
    function places(w) {
      var span = Math.max(opt.span, Math.ceil(now.values[0] / 2) * 2), bin = span * 11 / w, stack = {};
      return { span: span, bin: bin, at: now.values.slice(0, LANES - now.zero).map(function (v) {
        var b = Math.floor(v / bin); stack[b] = (stack[b] || 0) + 1;
        return { v: v, up: stack[b] };
      }) };
    }
    var move = mover(function (k) {
      var w = plot.clientWidth, h = opt.height, B = 46, T = 30, P = places(w);
      var most = Math.max.apply(null, P.at.map(function (p) { return p.up; }));
      for (var c = P.bin; c < now.edge; c += P.bin) most = Math.max(most, LANES * P.bin * S.noiseDensity(c, LANES, now.weeks));
      var unit = Math.min(11, (h - B - T) / most), span = old ? old.span + (P.span - old.span) * k : P.span;
      var x = function (v) { return v / span * (w - 8) + 4; }, y = function (n) { return h - B - n * unit; };
      var s = stage(plot, w, h, "Each dot is one basket's score. The luck line is at " + now.edge.toFixed(2) + " and " + now.past + " are past it.");
      put(s, "line", { "class": "g-axis", x1: 0, x2: w, y1: h - B, y2: h - B });
      P.at.forEach(function (p, i) {
        var from = old && old.at[i], v = from ? from.v + (p.v - from.v) * k : p.v, up = from ? from.up + (p.up - from.up) * k : p.up;
        var far = p.v > now.edge;
        put(s, "circle", { "class": far ? "g-real" : "g-noise", opacity: far ? 1 : 0.7, cx: x(v), cy: far ? y(0) - 7 - (up - 1) * 12 : y(up - 0.5), r: far ? 6 : Math.max(1.4, unit / 2 - 0.5) });
      });
      var curve = [];
      for (var q = 0; q <= 160; q++) {
        var v = now.edge * q / 160;
        /* With about as many weeks as lanes the curve shoots up near zero;
           it is cut off at the top of the plot. */
        curve.push([x(v), Math.max(T, y(LANES * P.bin * S.noiseDensity(v, LANES, now.weeks)))]);
      }
      put(s, "path", { "class": "g-curve", d: line(curve) });
      var ex = x(now.edge);
      put(s, "line", { "class": "g-edge", x1: ex, x2: ex, y1: T - 8, y2: h - B });
      put(s, "text", { "class": "say halo", x: ex + 7, y: T + 4 }, "the luck line, " + now.edge.toFixed(2));
      var by = span > 20 ? 5 : 2, marks = [];
      for (var m = 0; m <= span; m += by) marks.push(m);
      ticks(s, "x", marks, x, { at: h - B + 18, f: String });
      put(s, "text", { x: w, y: h - 6, "text-anchor": "end" }, "basket score (eigenvalue)");
      if (k === 1) old = P;
    });
    function say() {
      $("[data-weeks-out]", fig).textContent = weeks.value;
      read.innerHTML = opt.say(now, grouped());
    }
    function update() { compute(); move(); say(); }
    mount(plot, function () {
      update();
      fig.addEventListener("input", update);
      var again = $("button", fig);
      again.addEventListener("click", function () { seed = (seed * 31 + 17) % 1000003; update(); });
      return function () { old = null; move(true); };
    });
  }
  function count(n, one, many) { return n === 0 ? "no " + many : n === 1 ? "one " + one : (["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine"][n] || n) + " " + many; }

  if ($("[data-fig=spectrum]")) spectrumFigure($("[data-fig=spectrum]"), {
    seed: 4, span: 14, height: 310,
    say: function (n, real) {
      var found = count(n.past, "basket", "baskets");
      return "<b>" + found.charAt(0).toUpperCase() + found.slice(1) + "</b> past the line, with " +
        (real ? "four real groups in the table." : "only random numbers in the table.");
    }
  });
  /* ---- The matrix before and after -------------------------------------- */
  (function () {
    var fig = $("[data-fig=clean]"); if (!fig) return;
    var raw = $("[data-raw]", fig), done = $("[data-clean]", fig), button = $("button", fig), read = $("[data-read]", fig);
    var mixed = false, C, K, order, seenSorted = done.getAttribute("aria-label"), rawSorted = raw.getAttribute("aria-label");
    function paint(canvas, M, plain) {
      canvas.width = canvas.height = LANES;
      var g = canvas.getContext("2d"), im = g.createImageData(LANES, LANES);
      for (var i = 0; i < LANES; i++) for (var j = 0; j < LANES; j++) {
        var a = plain ? i : order[i], b = plain ? j : order[j], o = 4 * (i * LANES + j);
        var t = Math.min(1, Math.abs(M[a * LANES + b]) / 0.4);
        im.data[o] = 246 - 246 * t; im.data[o + 1] = 245 - 198 * t; im.data[o + 2] = 242 - 75 * t; im.data[o + 3] = 255;
      }
      g.putImageData(im, 0, 0);
    }
    function draw() { paint(raw, C, !mixed); paint(done, K, !mixed); }
    mount(raw, function () {
      C = S.correlation(S.fakeWeeks(21, LANES, 104, GROUPS));
      var out = S.clean(C, LANES, S.noiseEdge(LANES, 104)), u = S.rng(5);
      K = out.matrix;
      order = Array.from({ length: LANES }, function (_, i) { return i; });
      for (var i = LANES - 1; i > 0; i--) { var j = Math.floor(u() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      read.textContent = "Lanes are lined up by group, so real groups show as squares along the diagonal.";
      draw();
      button.addEventListener("click", function () {
        mixed = !mixed;
        button.textContent = mixed ? "Put the groups back together" : "Shuffle the lanes, the way a spreadsheet has them";
        read.textContent = mixed
          ? "Same two tables, lanes in random order. Your eye can no longer find the groups, but the math still can."
          : "Lanes are lined up by group, so real groups show as squares along the diagonal.";
        raw.setAttribute("aria-label", mixed ? "Heat map of the raw correlations with lanes in random order. Speckle everywhere, no squares." : rawSorted);
        done.setAttribute("aria-label", mixed ? "Heat map of the cleaned correlations with lanes in random order. No squares, only scattered marks." : seenSorted);
        draw();
      });
      return function () {};
    });
  })();

  /* ---- The one drawn from results.json ------------------------------------ */
  function listFigure(host, R) {
    var p = R.pairs_test, pct = function (v) { return Math.round(v * 100) + "%"; };
    return function () {
      var w = host.clientWidth, small = w < 560, h = small ? 320 : 380, L = 46, B = 46, T = 16;
      var s = stage(host, w, h, "Share of listed pairs that are real, by length of list. At 500 pairs: raw 77%, cleaned 99%.");
      var x = function (n) { return L + n / 2000 * (w - L - 8); }, y = function (v) { return h - B - v * (h - B - T); };
      [0, 0.25, 0.5, 0.75, 1].forEach(function (v) { put(s, "line", { "class": v ? "g-grid" : "g-axis", x1: L, x2: w - 8, y1: y(v), y2: y(v) }); });
      ticks(s, "y", [0, 0.25, 0.5, 0.75, 1], y, { at: L - 8, f: pct });
      ticks(s, "x", small ? [0, 1000, 2000] : [0, 500, 1000, 1500, 2000], x, { at: h - B + 18, f: function (v) { return v ? comma(v) : "0"; } });
      put(s, "text", { x: w - 8, y: h - 6, "text-anchor": "end" }, "pairs on your list");
      var of = function (a) { return line(p.list_lengths.map(function (n, i) { return [x(n), y(a[i])]; })); };
      put(s, "path", { "class": "g-gray", d: of(p.raw_share_real) });
      put(s, "path", { "class": "g-blue", d: of(p.clean_share_real) });
      put(s, "text", { "class": "say say--blue halo", x: x(1010), y: y(0.86) }, small ? "cleaned" : "sorted by the cleaned table");
      put(s, "text", { "class": "say halo", x: x(small ? 700 : 640), y: y(small ? 0.64 : 0.655) }, small ? "plain" : "sorted by plain correlation");
      [["Bonferroni", "strict cutoff", 0.12], ["r over 0.3", "0.3 rule", 0.27]].forEach(function (d) {
        var z = p.rules[d[0]], v = z.real / z.listed;
        put(s, "line", { "class": "g-axis", x1: x(z.listed), x2: x(z.listed), y1: y(v), y2: y(d[2]) });
        put(s, "circle", { cx: x(z.listed), cy: y(v), r: 4.5, fill: "#141414" });
        put(s, "text", { "class": "say halo", x: x(z.listed) + 5, y: y(d[2]) + 4 }, d[1]);
      });
    };
  }
  var list = $("[data-fig=list] [data-plot]");
  if (list) fetch("results.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (R) {
    var draw = listFigure(list, R);
    mount(list, function () { draw(); return draw; });
  }).catch(function () {
    list.textContent = "This chart did not load. The numbers behind it are in results.json, next to this page.";
    list.className += " fig__off";
  });

  /* An equation too wide for the screen scrolls, so let the keyboard in. */
  document.querySelectorAll("x-tex[display]").forEach(function (n) {
    new ResizeObserver(function () {
      if (n.scrollWidth > n.clientWidth + 1) n.tabIndex = 0; else n.removeAttribute("tabindex");
    }).observe(n);
  });

  /* ---- The whole script, when asked for ---------------------------------- */
  var whole = $("[data-script]");
  if (whole) whole.addEventListener("toggle", function () {
    var pre = $("pre", whole);
    if (!whole.open || pre.textContent) return;
    fetch("lanes.py").then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { pre.textContent = t; })
      .catch(function () { pre.textContent = "The script did not load. The link above goes straight to it."; });
  });
})();
