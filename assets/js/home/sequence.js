/* Sequence, shown: the Exact sequence design with the talking cut and the
   showing kept. The page is one long diagram of maps, read downward: each
   object is a stage (History, Forecast, Price, Commit, Dispatch), each arrow
   the computation that produces the next. Commit has two arrows in, so the
   diagram forks there. Each stage keeps its plan of inputs, method and
   outputs, its figures and its numeric readouts; Dispatch drives the week's
   trucks across a map of the desert network.

   Every number comes from the run passed to draw(). Each stage animates its
   own computation once, when it first comes into view; under
   prefers-reduced-motion everything is drawn in its final state. Observers
   and animation frames live on host.__sh and are torn down at the start of
   every draw. */
(function () {
  "use strict";
  var K = Kit;

  var NAME = { PHX: "Phoenix", LAS: "Las Vegas", ABQ: "Albuquerque", ELP: "El Paso", TUS: "Tucson",
               FLG: "Flagstaff", TAO: "Taos", YUM: "Yuma", NOG: "Nogales", GUP: "Gallup", SAF: "Santa Fe" };
  function nm(c) { return NAME[c] || c; }
  function laneName(l) { return nm(l.o) + " to " + nm(l.d); }

  /* Checked with check-contrast.mjs against the paper #f6f6f2. */
  var C = { paper: "#f6f6f2", ink: "#141414", muted: "#45453f", faint: "#5a5a54", blue: "#1d3c8f",
            blue2: "#6d7fb8", gray: "#77776f", hair: "#c8c8c0" };

  function dollars2(v) { return "$" + v.toFixed(2); }
  function signed(v) { var t = v.toFixed(2); return t.charAt(0) === "-" ? "−" + t.slice(1) : t; }
  function sum(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function niceStep(span, target) {
    var raw = span / Math.max(1, target), p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), m = raw / p;
    return (m < 1.5 ? 1 : m < 2.25 ? 2 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10) * p;
  }
  function ticksFor(lo, hi, step) {
    var out = [], v = Math.ceil(lo / step - 1e-9) * step;
    for (; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1000) / 1000 + 0);
    return out;
  }
  function T(x, y, s, cls, extra) { return K.text(x, y, s, Object.assign({ "class": cls }, extra || {})); }
  /* A tick label that stays inside [x0, x1]: approximate width at 13px. */
  function tickT(x, y, label, x0, x1) {
    var half = String(label).length * 3.4;
    if (x + half > x1) return T(x1, y, label, "t-s", { "text-anchor": "end" });
    if (x - half < x0) return T(x0, y, label, "t-s", { "text-anchor": "start" });
    return T(x, y, label, "t-s", { "text-anchor": "middle" });
  }
  function circ(x, y, r, a) { return K.tag("circle", Object.assign({ cx: K.f(x), cy: K.f(y), r: r }, a || {})); }

  /* A math arrowhead, the curved barbs of a typeset "to" arrow, tip at (x, y)
     pointing along angle a. */
  function head(x, y, a, s) {
    var c = Math.cos(a), n = Math.sin(a);
    function P(u, v) { return K.f(x + u * c - v * n) + "," + K.f(y + u * n + v * c); }
    return "M" + P(-s, -s * 0.66) + " Q" + P(-s * 0.3, -s * 0.1) + " " + P(0, 0) +
           " Q" + P(-s * 0.3, s * 0.1) + " " + P(-s, s * 0.66);
  }
  /* A straight labeled arrow from (x1, y1) to (x2, y2). */
  function arrow(x1, y1, x2, y2, extra) {
    var a = Math.atan2(y2 - y1, x2 - x1);
    return K.path("M" + K.f(x1) + "," + K.f(y1) + " L" + K.f(x2) + "," + K.f(y2),
                  Object.assign({ fill: "none", stroke: C.ink, "stroke-width": 1.1, "data-flow": "1" }, extra || {})) +
           K.path(head(x2, y2, a, 7), { fill: "none", stroke: C.ink, "stroke-width": 1.1, "stroke-linecap": "round" });
  }
  function lines(x, y, arr, cls, anchor, lh) {
    return arr.map(function (s, j) { return T(x, y + j * (lh || 16), s, cls, { "text-anchor": anchor || "start" }); }).join("");
  }

  /* ---------- animation: one registry per draw, torn down at the next ---------- */
  function teardown(A) {
    if (!A) return;
    A.dead = true;
    A.obs.forEach(function (o) { o.disconnect(); });
    A.rafs.forEach(function (h) { cancelAnimationFrame(h.id); });
    A.timers.forEach(function (t) { clearTimeout(t); });
    (A.offs || []).forEach(function (f) { f(); });
    A.obs = []; A.rafs = []; A.timers = []; A.offs = [];
  }
  function drop(A, h) { var i = A.rafs.indexOf(h); if (i >= 0) A.rafs.splice(i, 1); }
  /* Run apply(t) for t from 0 to 1 over dur ms. The handle can be paused and
     resumed; onEnd runs once t reaches 1. */
  function tween(A, dur, apply, onEnd) {
    var h = { id: 0, paused: false, done: false }, acc = 0, last = null;
    A.rafs.push(h);
    function step(ts) {
      if (A.dead) return;
      if (last !== null) acc += ts - last;
      last = ts;
      var t = Math.min(1, acc / dur);
      apply(t);
      if (t < 1) h.id = requestAnimationFrame(step);
      else { h.done = true; drop(A, h); if (onEnd) onEnd(); }
    }
    h.pause = function () { if (h.done || h.paused) return; h.paused = true; cancelAnimationFrame(h.id); };
    h.resume = function () { if (h.done || !h.paused || A.dead) return; h.paused = false; last = null; h.id = requestAnimationFrame(step); };
    h.id = requestAnimationFrame(step);
    return h;
  }
  /* Run apply(t) from 0 to 1 once, when el first comes into view. A stage that
     has already played for this history, or a reader who asked for reduced
     motion, gets the final state at once. Returns a replay function. */
  function stage(A, el, key, dur, apply) {
    var running = null;
    function notify() { if (play.onchange) play.onchange(); }
    function play() {
      if (running) { cancelAnimationFrame(running.id); drop(A, running); }
      apply(0);
      running = tween(A, dur, apply, notify);
      notify();
    }
    /* For a stage long enough to need a pause (WCAG 2.2.2). */
    play.playing = function () { return !!running && !running.done; };
    play.paused = function () { return !!running && running.paused; };
    play.toggle = function () {
      if (!play.playing()) return;
      if (running.paused) running.resume(); else running.pause();
      notify();
    };
    if (A.finals) A.finals.push(function () { if (running) { cancelAnimationFrame(running.id); drop(A, running); running.done = true; } apply(1); notify(); });
    if (!el || A.reduced || A.played[key] || typeof IntersectionObserver === "undefined") { apply(1); return play; }
    apply(0);
    var io = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect();
      A.played[key] = true;
      play();
    }, { threshold: 0, rootMargin: "0px 0px -22% 0px" });
    io.observe(el);
    A.obs.push(io);
    return play;
  }

  /* ---------- the whole diagram, small ---------- */
  function drawDiagram(w, D) {
    var wide = w >= 720, s = "";
    var ow = function (t) { return t.length * 11.6; };   /* object word width at 23px */
    var N, h;
    if (wide) {
      var xa = 70, xb = Math.round(w * 0.5), xc = w - 70, ya = 46, yb = 250;
      N = { H: [xa, ya, "History"], F: [xb, ya, "Forecast"], P: [xa, yb, "Price"], C: [xb, yb, "Commit"], D: [xc, yb, "Dispatch"] };
      h = yb + 54;
    } else {
      var xl = 46, xr = w - 96, y1 = 40, y2 = 260, y3 = 420;
      N = { H: [xl, y1, "History"], F: [xr, y1, "Forecast"], P: [xl, y2, "Price"], C: [xr, y2, "Commit"], D: [xr, y3, "Dispatch"] };
      h = y3 + 26;
    }
    Object.keys(N).forEach(function (k) { s += T(N[k][0], N[k][1] + 8, N[k][2], "t-o", { "text-anchor": "middle" }); });
    function right(k) { return N[k][0] + ow(N[k][2]) / 2 + 12; }
    function left(k) { return N[k][0] - ow(N[k][2]) / 2 - 12; }
    var H = N.H, F = N.F, P = N.P, Cm = N.C, Dp = N.D;
    /* History to Forecast: across. */
    s += arrow(right("H"), H[1], left("F"), F[1]);
    var mx = (right("H") + left("F")) / 2;
    if (wide) {
      s += T(mx, H[1] - 12, "Kalman filter, posterior over variances", "t-m", { "text-anchor": "middle" });
      s += T(mx, H[1] + 22, "60 months of loads", "t-d", { "text-anchor": "middle" });
    } else {
      s += lines(mx, H[1] - 30, ["Kalman filter,", "posterior over"], "t-m", "middle", 16);
      s += T(mx, H[1] + 22, "variances", "t-m", { "text-anchor": "middle" });
    }
    /* History down to Price: the brokered rates. */
    s += arrow(H[0], H[1] + 18, P[0], P[1] - 22);
    if (wide) s += lines(H[0] - 8, (H[1] + P[1]) / 2, ["brokered", "rates"], "t-d", "end", 16);
    else s += lines(H[0] + 8, H[1] + 70, ["brokered", "rates"], "t-d", "start", 16);
    /* Forecast to Price, the diagonal: the monthly surprises. */
    var fx = F[0] - (wide ? 34 : 16), fy = F[1] + 18, px = P[0] + (wide ? 40 : 30), py = P[1] - 22;
    s += arrow(fx, fy, px, py);
    var dx = (fx + px) / 2, dy = (fy + py) / 2;
    if (wide) {
      s += T(dx - 14, dy - 8, "empirical Bayes", "t-m", { "text-anchor": "end" });
      s += T(dx + 16, dy + 22, "monthly surprises,", "t-d", { "text-anchor": "start" });
      s += T(dx + 16, dy + 38, "400 demand draws", "t-d", { "text-anchor": "start" });
    } else {
      s += T(dx - 4, dy - 16, "empirical", "t-m", { "text-anchor": "end" });
      s += T(dx - 4, dy, "Bayes", "t-m", { "text-anchor": "end" });
      s += lines(dx + 12, dy + 14, ["monthly", "surprises,", "400 demand", "draws"], "t-d", "start", 16);
    }
    /* Forecast down to Commit: the 400 demand scenarios. */
    s += arrow(F[0], F[1] + 18, Cm[0], Cm[1] - 22);
    s += lines(F[0] + 10, (F[1] + Cm[1]) / 2 - (wide ? 8 : 34), wide ? ["400 demand", "scenarios"] : ["400", "demand", "scenarios"], "t-d", "start", 16);
    /* Price to Commit: the 400 rate scenarios, paired with them. */
    s += arrow(right("P"), P[1], left("C"), Cm[1]);
    var mx2 = (right("P") + left("C")) / 2;
    if (wide) {
      s += T(mx2, P[1] - 12, "two-stage stochastic program", "t-m", { "text-anchor": "middle" });
      s += T(mx2, P[1] + 22, "400 rate scenarios, paired", "t-d", { "text-anchor": "middle" });
    } else {
      s += lines(mx2, P[1] - 28, ["two-stage", "stochastic program"], "t-m", "middle", 16);
      s += lines(mx2, P[1] + 22, ["400 rate", "scenarios, paired"], "t-d", "middle", 16);
    }
    /* Commit to Dispatch. */
    if (wide) {
      s += arrow(right("C"), Cm[1], left("D"), Dp[1]);
      var mx3 = (right("C") + left("D")) / 2;
      s += T(mx3, Cm[1] - 12, "greedy dispatch", "t-m", { "text-anchor": "middle" });
      s += T(mx3, Cm[1] + 22, "promises per lane", "t-d", { "text-anchor": "middle" });
    } else {
      s += arrow(Cm[0], Cm[1] + 18, Dp[0], Dp[1] - 22);
      s += T(Cm[0] - 10, (Cm[1] + Dp[1]) / 2 - 2, "greedy dispatch", "t-m", { "text-anchor": "end" });
      s += T(Cm[0] - 10, (Cm[1] + Dp[1]) / 2 + 16, "promises per lane", "t-d", { "text-anchor": "end" });
    }
    /* Forecast to Dispatch: the scenario in the middle of the 400 totals,
       from which Dispatch builds its week. */
    if (wide) {
      var ax = right("F"), ay = F[1] + 10, bx = Dp[0] - 10, by = Dp[1] - 22;
      s += arrow(ax, ay, bx, by);
      s += T((ax + bx) / 2 + 14, (ay + by) / 2 - 6, "the middle scenario", "t-d", { "text-anchor": "start" });
    } else {
      var rx0 = right("F") - 6, rxe = w - 6, dy0 = F[1] - 4, dy1 = Dp[1] - 4, dxe = right("D") - 4;
      s += K.path("M" + K.f(rx0) + "," + K.f(dy0) + " L" + K.f(rxe - 8) + "," + K.f(dy0) + " Q" + K.f(rxe) + "," + K.f(dy0) + " " + K.f(rxe) + "," + K.f(dy0 + 8) +
        " L" + K.f(rxe) + "," + K.f(dy1 - 8) + " Q" + K.f(rxe) + "," + K.f(dy1) + " " + K.f(rxe - 8) + "," + K.f(dy1) + " L" + K.f(dxe) + "," + K.f(dy1),
        { fill: "none", stroke: C.ink, "stroke-width": 1.1, "data-flow": "1", "data-flow-in": 12 });
      s += K.path(head(dxe, dy1, Math.PI, 7), { fill: "none", stroke: C.ink, "stroke-width": 1.1, "stroke-linecap": "round" });
      s += lines(rxe - 8, Dp[1] - 58, ["the middle", "scenario"], "t-d", "end", 16);
    }
    var lbl = "Diagram of the page. History goes to Forecast by a Kalman filter with a posterior over variances, carrying 60 months of loads. " +
      "History also sends " + K.int(D.nRates) + " brokered rates to Price. Forecast sends its monthly surprises and its 400 demand draws to Price, by empirical Bayes, " +
      "and 400 demand scenarios to Commit. Price sends 400 rate scenarios to Commit, paired with the demand scenarios, by a two-stage stochastic program. " +
      "Commit sends its promises per lane to Dispatch, by greedy dispatch, and Dispatch builds its week from the scenario in the middle of Forecast's 400 totals.";
    return K.svg(w, h, lbl, s);
  }

  /* ---------- the plan of one stage: what goes in, the method, what comes out ---------- */
  function drawPlan(w, ins, method, outs, label) {
    var s = "", lh = 16, topY = 14;
    function row(items, y) {
      return items.map(function (lab, j) {
        var x = w * (j + 0.5) / items.length;
        return { x: x, y: y, lines: lab, h: lab.length * lh };
      });
    }
    var I = row(ins, topY), inH = Math.max.apply(null, I.map(function (n) { return n.h; }));
    var my = topY + inH + 40, mh = method.length * lh;
    var O = row(outs, my + mh + 34);
    var outH = Math.max.apply(null, O.map(function (n) { return n.h; }));
    I.forEach(function (n) {
      s += lines(n.x, n.y, n.lines, "t-d", "middle", lh);
      s += arrow(n.x + (w / 2 - n.x) * 0.12, n.y + n.h - 6, w / 2 + (n.x - w / 2) * 0.22, my - 14);
    });
    s += lines(w / 2, my, method, "t-m", "middle", lh);
    O.forEach(function (n) {
      s += arrow(w / 2 + (n.x - w / 2) * 0.22, my + mh - 6, n.x + (w / 2 - n.x) * 0.12, n.y - 14);
      s += lines(n.x, n.y, n.lines, "t-d", "middle", lh);
    });
    return K.svg(w, O[0].y + outH, label, s);
  }

  /* ---------- History: the 60 months ---------- */
  function drawHistory(w, D) {
    var m = D.monthly, M = m.length, narrow = w < 560;
    var h = narrow ? 190 : 230, L = narrow ? 36 : 44, R = 8, Tp = 26, B = 32;
    var lo = Math.min.apply(null, m), hi = Math.max.apply(null, m), step = niceStep(hi - lo, narrow ? 4 : 5);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    var sx = K.scale(0, M - 1, L, w - R), sy = K.scale(lo, hi, h - B, Tp), s = "";
    ticksFor(lo, hi, step).forEach(function (v) {
      s += K.line(L, sy(v), w - R, sy(v), { stroke: C.hair, "stroke-width": 0.6 });
      s += T(L - 6, sy(v) + 4, K.int(v), "t-s", { "text-anchor": "end" });
    });
    for (var y = 0; y < 5; y++) {
      s += K.line(sx(y * 12), h - B, sx(y * 12), h - B + 5, { stroke: C.ink, "stroke-width": 0.8 });
      s += T(sx(y * 12) + 3, h - B + 18, (narrow ? "Y" : "Year ") + (y + 1), "t-s", {});
    }
    s += K.line(L, h - B, w - R, h - B, { stroke: C.ink, "stroke-width": 0.8 });
    s += K.poly(m.map(function (v, t) { return [sx(t), sy(v)]; }), { stroke: C.ink, "stroke-width": 1.3, "stroke-linejoin": "round", "data-a": "hist" });
    s += T(L, 12, "Loads a month. Axis starts at " + K.int(lo) + ", not zero.", "t-s", {});
    var lbl = "Monthly loads across the network for 60 months, from " + K.int(m[0]) + " in the first month to " + K.int(m[M - 1]) + " in the last.";
    return { svg: K.svg(w, h, lbl, s), pts: m.map(function (v, t) { return [sx(t), sy(v)]; }) };
  }

  /* ---------- Forecast: the last two years and the three months ahead ---------- */
  function drawMonths(w, D) {
    var m = D.monthly, M = m.length, months = D.post.months, narrow = w < 560, back = 24;
    var h = narrow ? 234 : 250, L = narrow ? 36 : 44, R = 34, Tp = narrow ? 44 : 30, B = 34;
    var span = back + 3, vals = m.slice(M - back);
    months.forEach(function (q) { vals.push(q.hdi[95][0], q.hdi[95][1]); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), step = niceStep(hi - lo, narrow ? 4 : 5);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    var sx = K.scale(M - back, M - back + span - 1, L, w - R), sy = K.scale(lo, hi, h - B, Tp), s = "";
    ticksFor(lo, hi, step).forEach(function (v) {
      s += K.line(L, sy(v), w - R, sy(v), { stroke: C.hair, "stroke-width": 0.6 });
      s += T(L - 6, sy(v) + 4, K.int(v), "t-s", { "text-anchor": "end" });
    });
    var xNow = (sx(M - 1) + sx(M)) / 2;
    s += K.line(xNow, Tp - 12, xNow, h - B, { stroke: C.ink, "stroke-width": 0.8, "stroke-dasharray": "2 3" });
    s += T(xNow - 6, Tp - 14, "history", "t-s", { "text-anchor": "end" });
    s += T(xNow + 6, Tp - 14, "ahead", "t-s", {});
    s += K.poly(m.slice(M - back).map(function (v, j) { return [sx(M - back + j), sy(v)]; }), { stroke: C.ink, "stroke-width": 1.3, "stroke-linejoin": "round" });
    months.forEach(function (q, j) {
      var x = sx(M + j);
      s += K.line(x, sy(q.hdi[95][0]), x, sy(q.hdi[95][1]), { stroke: C.blue, "stroke-width": 1.4 });
      s += K.line(x, sy(q.hdi[80][0]), x, sy(q.hdi[80][1]), { stroke: C.blue, "stroke-width": 3.6 });
      s += K.line(x, sy(q.hdi[50][0]), x, sy(q.hdi[50][1]), { stroke: C.blue, "stroke-width": 7.5 });
      s += circ(x, sy(q.mean), 4.2, { fill: C.ink, stroke: C.paper, "stroke-width": 1.4 });
    });
    s += K.line(L, h - B, w - R, h - B, { stroke: C.ink, "stroke-width": 0.8 });
    for (var t = M - back; t < M + 3; t += 6) {
      s += K.line(sx(t), h - B, sx(t), h - B + 5, { stroke: C.ink, "stroke-width": 0.8 });
      s += T(sx(t), h - B + 18, (narrow ? "" : "month ") + (t + 1), "t-s", { "text-anchor": "middle" });
    }
    s += T(L, 12, (narrow ? "Loads a month. " : "Loads a month, the last two years and three ahead. ") + "Axis starts at " + K.int(lo) + ", not zero.", "t-s", {});
    var lbl = "Monthly loads for the last 24 months, then the next three months with means " + months.map(function (q) { return q.mean.toFixed(1); }).join(", ") +
      " and 95% HDIs " + months.map(function (q) { return K.int(q.hdi[95][0]) + " to " + K.int(q.hdi[95][1]); }).join(", ") + ".";
    return K.svg(w, h, lbl, s);
  }

  /* ---------- a dot plot of 400 scenarios, one dot each, stacked in bins ---------- */
  /* Whole numbers (loads) are binned a whole number of loads wide, so bins do
     not alternate between holding five values and six. */
  function stackDots(vals, sc, dd, whole) {
    var cnt = {}, out = [], top = 0, px = Math.abs(sc(1) - sc(0)), bw = whole ? Math.max(1, Math.round(dd / px)) : 0;
    vals.forEach(function (v) {
      var b = whole ? Math.floor(v / bw) : Math.round(sc(v) / dd);
      cnt[b] = (cnt[b] || 0) + 1;
      out.push({ x: whole ? sc((b + 0.5) * bw) : b * dd, n: cnt[b] });
      if (cnt[b] > top) top = cnt[b];
    });
    return { dots: out, top: top, gap: whole ? bw * px : dd };
  }

  /* ---------- Forecast: the quarter's total, posterior and scenarios ---------- */
  function drawQuarter(w, D) {
    var post = D.post, H = post.hdi, narrow = w < 560, vals = D.totals.concat([H[95][0], H[95][1]]);
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), pad = (hi - lo) * 0.04;
    var step = niceStep(hi - lo, narrow ? 4 : 7);
    lo = Math.floor((lo - pad) / step) * step; hi = Math.ceil((hi + pad) / step) * step;
    var x0 = 8, x1 = w - 8, sc = K.scale(lo, hi, x0, x1), dd = narrow ? 4.4 : 5.4;
    var st = stackDots(D.totals, sc, dd, true), r = Math.min(dd, st.gap) / 2 - 0.35, iy = 40, base = iy + 34 + st.top * dd, s = "";
    /* The nest of intervals, one hue, thicker for the narrower interval. */
    s += K.line(sc(post.mean), iy, sc(post.mean), iy, { stroke: C.blue, "stroke-width": 1.4, "data-a": "i95" });
    s += K.line(sc(post.mean), iy, sc(post.mean), iy, { stroke: C.blue, "stroke-width": 3.6, "data-a": "i80" });
    s += K.line(sc(post.mean), iy, sc(post.mean), iy, { stroke: C.blue, "stroke-width": 7.5, "data-a": "i50" });
    s += circ(sc(post.mean), iy, 5, { fill: C.ink, stroke: C.paper, "stroke-width": 1.5, "data-a": "mean" });
    s += T(sc(post.mean), iy - 13, "mean " + K.int(post.mean), "t-n halo", { "text-anchor": "middle", "data-a": "meanT" });
    s += T(sc(H[95][0]) - 7, iy + 5, K.int(H[95][0]), "t-n", { "text-anchor": "end", "data-a": "loT" });
    s += T(sc(H[95][1]) + 7, iy + 5, K.int(H[95][1]), "t-n", { "text-anchor": "start", "data-a": "hiT" });
    var g = "";
    st.dots.forEach(function (d, k) {
      g += circ(d.x, base - (d.n - 0.5) * dd, K.f(r), { fill: C.blue, "data-k": k });
    });
    s += "<g data-a=\"dots\">" + g + "</g>";
    s += K.line(x0, base + 3, x1, base + 3, { stroke: C.ink, "stroke-width": 0.8 });
    ticksFor(lo, hi, step).forEach(function (t) {
      s += K.line(sc(t), base + 3, sc(t), base + 8, { stroke: C.ink, "stroke-width": 0.8 });
      s += tickT(sc(t), base + 22, K.int(t), 0, w);
    });
    if (narrow) {
      s += T(x0, base + 44, "Loads in the quarter. Axis does not start at zero.", "t-s", {});
      s += T(x0, base + 60, "One dot per scenario.", "t-s", {});
    } else s += T(x0, base + 44, "Loads in the quarter. Axis does not start at zero. One dot per scenario.", "t-s", {});
    var h = base + (narrow ? 66 : 50);
    var lbl = "Next quarter's total loads: posterior mean " + K.int(post.mean) + "; 50% HDI " + K.int(H[50][0]) + " to " + K.int(H[50][1]) +
      "; 80% HDI " + K.int(H[80][0]) + " to " + K.int(H[80][1]) + "; 95% HDI " + K.int(H[95][0]) + " to " + K.int(H[95][1]) +
      ". Below, the 400 scenario totals as dots, from " + K.int(Math.min.apply(null, D.totals)) + " to " + K.int(Math.max.apply(null, D.totals)) + ".";
    return { svg: K.svg(w, h, lbl, s), sc: sc, iy: iy, base: base, topY: base - st.top * dd };
  }

  /* ---------- Forecast: the backtest, as issued and as it arrived ---------- */
  function rowsLayout(w) {
    return w >= 620
      ? { wide: true, rowH: 30, x0: 196, x1: w - 190 }
      : { wide: false, rowH: 50, x0: 6, x1: w - 6 };
  }
  function rowSpots(L, y, w) {
    return L.wide
      ? { labelX: 0, labelY: y + 4, valueX: L.x1 + 22, valueY: y + 4, lineY: y, anchor: "start" }
      : { labelX: 0, labelY: y - 22, valueX: w, valueY: y - 22, lineY: y, anchor: "end" };
  }
  function xAxis(sc, ticks, y, fmt, x0, x1) {
    var s = K.line(x0, y, x1, y, { stroke: C.ink, "stroke-width": 0.8 });
    ticks.forEach(function (t) {
      s += K.line(sc(t), y, sc(t), y + 4, { stroke: C.ink, "stroke-width": 0.8 });
      s += tickT(sc(t), y + 17, fmt(t), x0 - 20, x1 + 20);
    });
    return s;
  }
  function gridX(sc, ticks, y0, y1) {
    return ticks.map(function (t) { return K.line(sc(t), y0, sc(t), y1, { stroke: C.hair, "stroke-width": 0.6 }); }).join("");
  }
  /* An interval end within a load of the actual is printed with as many
     decimals (up to three) as it takes to land on its true side of it. */
  function endTxt(v, actual) {
    if (Math.abs(actual - v) >= 1) return K.int(v);
    for (var d = 1; d <= 3; d++) {
      var t = v.toFixed(d), n = +t;
      if (v < actual ? n < actual : v > actual ? n > actual : true) return t;
    }
    return v.toFixed(3);
  }
  function launchOf(r, D) {
    if (!r.launch || !r.launch.length) return null;
    return r.launch.map(function (a) {
      var l = D.lanes[a.lane];
      return (l ? laneName(l) : a.label) + "'s first " + K.int(a.loads) + " loads";
    }).join(" and ");
  }
  function drawBacktest(w, D) {
    var rows = D.issued, L = rowsLayout(w), top = L.wide ? 18 : 40, vals = [];
    rows.forEach(function (r) { vals.push(r.hdi95[0], r.hdi95[1], r.actual); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), step = niceStep(hi - lo, L.wide ? 6 : 4);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    /* A row whose quarter held a lane's first loads gets its words under it,
       on one line if they fit and on two if not. */
    var notes = rows.map(function (r) {
      var lw = launchOf(r, D);
      if (!lw) return null;
      var tail = !r.inside && r.insideWithoutLaunch ? "; inside without them" : "";
      var one = "includes " + lw + "; the lane had none before that quarter" + tail;
      if (L.wide && one.length * 6.4 < w - L.x0) return [one];
      if (L.wide || !tail) return ["includes " + lw + ";", "the lane had none before that quarter" + tail];
      return ["includes " + lw + ";", "the lane had none before that quarter;", "inside without them"];
    });
    var ys = [], yy = top + (L.wide ? 4 : 0);
    rows.forEach(function (r, i) { ys.push(yy); yy += L.rowH + (notes[i] ? notes[i].length * 16 + 4 : 0); });
    var sc = K.scale(lo, hi, L.x0, L.x1), axY = yy - L.rowH + 20, h = axY + 46, s = "";
    s += gridX(sc, ticksFor(lo, hi, step), top - (L.wide ? 14 : 34), axY);
    rows.forEach(function (r, i) {
      var y = ys[i], sp = rowSpots(L, y, w);
      s += T(sp.labelX, sp.labelY, "Months " + (r.origin + 1) + " to " + (r.origin + 3), "t-s", {});
      s += T(sp.valueX, sp.valueY, "actual " + K.int(r.actual) + ", " + (r.inside ? "inside" : "outside"),
        r.inside ? "t-n" : "t-n t-bold", { "text-anchor": sp.anchor });
      if (notes[i]) s += lines(L.wide ? L.x0 : 0, y + (L.wide ? 24 : 22), notes[i], "t-d", "start", 16);
      s += K.line(sc(r.hdi95[0]), y, sc(r.hdi95[1]), y, { stroke: C.blue, "stroke-width": 1.4 });
      s += K.line(sc(r.hdi95[0]), y - 4, sc(r.hdi95[0]), y + 4, { stroke: C.blue, "stroke-width": 1.4 });
      s += K.line(sc(r.hdi95[1]), y - 4, sc(r.hdi95[1]), y + 4, { stroke: C.blue, "stroke-width": 1.4 });
      s += K.line(sc(r.hdi50[0]), y, sc(r.hdi50[1]), y, { stroke: C.blue, "stroke-width": 5.5 });
      s += circ(sc(r.mean), y, 3.4, { fill: C.paper, stroke: C.ink, "stroke-width": 1.3 });
      var ax = sc(r.actual), d = 5;
      s += K.line(ax - d, y - d, ax + d, y + d, { stroke: C.ink, "stroke-width": 2.4, "stroke-linecap": "round" });
      s += K.line(ax - d, y + d, ax + d, y - d, { stroke: C.ink, "stroke-width": 2.4, "stroke-linecap": "round" });
    });
    s += xAxis(sc, ticksFor(lo, hi, step), axY, K.int, L.x0, L.x1);
    s += T(L.x0, axY + 40, "Loads in the quarter. Axis does not start at zero.", "t-s", {});
    var lbl = D.covered + " of " + rows.length + " backtest quarters landed inside the 95% interval issued before them. " +
      rows.map(function (r) {
        var lw = launchOf(r, D);
        return "Months " + (r.origin + 1) + " to " + (r.origin + 3) + ": issued " + endTxt(r.hdi95[0], r.actual) + " to " + endTxt(r.hdi95[1], r.actual) +
          ", actual " + K.int(r.actual) + (r.inside ? ", inside" : ", outside") +
          (lw ? ", includes " + lw + (!r.inside && r.insideWithoutLaunch ? ", inside without them" : "") : "");
      }).join("; ") + ".";
    return K.svg(w, h, lbl, s);
  }

  /* ---------- Price: each lane's rate, pulled toward its region ---------- */
  function laneGroups(D) {
    return D.regions.map(function (name, r) {
      return { name: name, lanes: D.lanes.filter(function (l) { return l.region === r; }) };
    }).filter(function (g) { return g.lanes.length; });
  }
  function drawPrice(w, D, shift) {
    var L = rowsLayout(w), groups = laneGroups(D), rows = [];
    groups.forEach(function (g) { g.lanes.forEach(function (l) { rows.push(l.i); }); });
    function iv(i) { var p = D.price[i], mi = D.lanes[i].miles; return [p.perLoadLo95 / mi, p.perLoadHi95 / mi]; }
    function level(i) { return D.price[i].mur + (shift === null ? 0 : shift); }
    function raw(i) { var p = D.price[i]; return shift !== null && p.n > 0 && isFinite(p.ybar) ? p.ybar + shift : null; }
    var vals = [];
    rows.forEach(function (i) { vals.push(iv(i)[0], iv(i)[1], level(i)); if (raw(i) !== null) vals.push(raw(i)); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), step = niceStep(hi - lo, L.wide ? 5 : 3);
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    var sc = K.scale(lo, hi, L.x0, L.x1), y = L.wide ? 14 : 18, body = "";
    groups.forEach(function (g) {
      var mur = level(g.lanes[0].i);
      body += T(0, y + 4, g.name + (shift === null ? ", region level at the end of the history " : ", region level ") + dollars2(mur), "t-g", {});
      y += L.wide ? 26 : 44;
      var y0 = y - (L.wide ? 12 : 0);
      g.lanes.forEach(function (l) {
        var sp = rowSpots(L, y + (L.wide ? 0 : 10), w), p = D.price[l.i], b = iv(l.i), rw = raw(l.i);
        body += T(sp.labelX, sp.labelY, laneName(l), "t-s halo", { style: "fill:" + C.ink });
        body += T(sp.valueX, sp.valueY, dollars2(p.perMile) + ", " + b[0].toFixed(2) + " to " + b[1].toFixed(2), "t-n halo", { "text-anchor": sp.anchor });
        body += K.line(sc(b[0]), sp.lineY, sc(b[1]), sp.lineY, { stroke: C.blue, "stroke-width": 1.8, "data-a": "piv" });
        if (rw !== null) body += circ(sc(rw), sp.lineY, 3.6, { fill: "none", stroke: C.ink, "stroke-width": 1.1 });
        body += circ(sc(p.perMile), sp.lineY, 4, { fill: C.ink, stroke: C.paper, "stroke-width": 1.2, "data-a": "pdot",
          "data-from": K.f(sc(rw !== null ? rw : p.perMile)), "data-to": K.f(sc(p.perMile)) });
        y += L.rowH;
      });
      body = K.line(sc(mur), y0, sc(mur), y - (L.wide ? 16 : 4), { stroke: C.gray, "stroke-width": 1.2, "stroke-dasharray": "4 3" }) + body;
      y += 8;
    });
    var s = gridX(sc, ticksFor(lo, hi, step), 0, y - 14) + body;
    s += xAxis(sc, ticksFor(lo, hi, step), y - 6, function (v) { return "$" + v.toFixed(2); }, L.x0, L.x1);
    var h = y + 32;
    s += T(L.x0, h - 2, "Dollars a mile. Axis does not start at zero.", "t-s", {});
    var lbl = "Market rate a mile by lane for the middle of next quarter, estimate and 95% interval" +
      (shift === null ? "; dashed lines are region levels at the end of the history" : "; rings are each lane's own average, carried to the same date; dashed lines are region levels") + ": " +
      rows.map(function (i) {
        var b = iv(i), rw = raw(i);
        return laneName(D.lanes[i]) + " " + dollars2(D.price[i].perMile) + " (" + b[0].toFixed(2) + " to " + b[1].toFixed(2) + ")" +
          (rw !== null ? ", own average " + dollars2(rw) : "");
      }).join("; ") + ".";
    return K.svg(w, h + 4, lbl, s);
  }

  /* The network's average market rate a mile in each of the 400 scenarios,
     each lane weighted by the loaded miles it is expected to run. */
  function scenarioRates(run, D) {
    var s = run.price.scenarios.s, dbar = run.commit.dbar, L = D.L, K4 = D.totals.length, out = [], wsum = 0, i, k;
    for (i = 0; i < L; i++) wsum += dbar[i] * D.lanes[i].miles;
    for (k = 0; k < K4; k++) {
      var num = 0;
      for (i = 0; i < L; i++) num += dbar[i] * s[i][k];
      out.push(num / wsum);
    }
    return out;
  }
  function drawRates(w, rates) {
    var narrow = w < 560, lo = Math.min.apply(null, rates), hi = Math.max.apply(null, rates), pad = (hi - lo) * 0.05;
    var step = niceStep(hi - lo, narrow ? 4 : 6);
    lo = Math.floor((lo - pad) / step) * step; hi = Math.ceil((hi + pad) / step) * step;
    var x0 = 8, x1 = w - 8, sc = K.scale(lo, hi, x0, x1), dd = narrow ? 4.4 : 5.4, r = dd / 2 - 0.35;
    var st = stackDots(rates, sc, dd), base = 14 + st.top * dd, g = "", s = "";
    st.dots.forEach(function (d, k) {
      g += circ(d.x, base - (d.n - 0.5) * dd, K.f(r), { fill: C.blue, "data-k": k });
    });
    s += "<g data-a=\"dots\">" + g + "</g>";
    s += K.line(x0, base + 3, x1, base + 3, { stroke: C.ink, "stroke-width": 0.8 });
    ticksFor(lo, hi, step).forEach(function (t) {
      s += K.line(sc(t), base + 3, sc(t), base + 8, { stroke: C.ink, "stroke-width": 0.8 });
      s += tickT(sc(t), base + 22, "$" + t.toFixed(2), 0, w);
    });
    if (narrow) {
      s += T(x0, base + 44, "Network average, dollars a mile.", "t-s", {});
      s += T(x0, base + 60, "Axis does not start at zero. One dot per scenario.", "t-s", {});
    } else s += T(x0, base + 44, "Network average, dollars a mile. Axis does not start at zero. One dot per scenario.", "t-s", {});
    var sorted = rates.slice().sort(function (a, b) { return a - b; });
    var lbl = "The 400 rate scenarios Price hands to Commit, as the network's average rate a mile: from " + dollars2(sorted[0]) + " to " +
      dollars2(sorted[sorted.length - 1]) + ", middle 95% from " + dollars2(K.quantile(sorted, 0.025)) + " to " + dollars2(K.quantile(sorted, 0.975)) + ".";
    return K.svg(w, base + (narrow ? 66 : 50), lbl, s);
  }

  /* ---------- Commit: the 400 pairs ---------- */
  function drawPairs(w, D, rates, kStar) {
    var narrow = w < 560, Lm = narrow ? 50 : 58, R = narrow ? 8 : 16, Tp = 26, B = 50, h = narrow ? 300 : 360;
    var xl = Math.min.apply(null, D.totals), xh = Math.max.apply(null, D.totals), yl = Math.min.apply(null, rates), yh = Math.max.apply(null, rates);
    var xs = niceStep(xh - xl, narrow ? 4 : 7), ys = niceStep(yh - yl, 4);
    xl = Math.floor(xl / xs) * xs; xh = Math.ceil(xh / xs) * xs; yl = Math.floor(yl / ys) * ys; yh = Math.ceil(yh / ys) * ys;
    var sx = K.scale(xl, xh, Lm + 12, w - R), sy = K.scale(yl, yh, h - B - 12, Tp + 12), s = "";
    ticksFor(xl, xh, xs).forEach(function (t) {
      s += K.line(sx(t), Tp, sx(t), h - B, { stroke: C.hair, "stroke-width": 0.6 });
      s += T(sx(t), h - B + 17, K.int(t), "t-s", { "text-anchor": "middle" });
    });
    ticksFor(yl, yh, ys).forEach(function (t) {
      s += K.line(Lm, sy(t), w - R, sy(t), { stroke: C.hair, "stroke-width": 0.6 });
      s += T(Lm - 6, sy(t) + 4, "$" + t.toFixed(2), "t-s", { "text-anchor": "end" });
    });
    s += K.line(Lm, h - B, w - R, h - B, { stroke: C.ink, "stroke-width": 0.8 });
    s += K.line(Lm, Tp, Lm, h - B, { stroke: C.ink, "stroke-width": 0.8 });
    /* The rugs: Forecast's totals arrive along the top, Price's rates down the side. */
    var rx = "", ry = "", pts = "";
    D.totals.forEach(function (v, k) { rx += K.line(sx(v), Tp - 8, sx(v), Tp, { stroke: C.blue2, "stroke-width": 1, "data-k": k }); });
    rates.forEach(function (v, k) { ry += K.line(Lm - 0, sy(v), Lm + 8, sy(v), { stroke: C.blue2, "stroke-width": 1, "data-k": k }); });
    D.totals.forEach(function (v, k) { pts += circ(sx(v), sy(rates[k]), narrow ? 2.1 : 2.5, { fill: C.blue, "data-k": k }); });
    s += "<g data-a=\"rx\">" + rx + "</g><g data-a=\"ry\">" + ry + "</g><g data-a=\"pts\">" + pts + "</g>";
    if (kStar != null && kStar >= 0) {
      var kx = sx(D.totals[kStar]), ky = sy(rates[kStar]);
      s += "<g data-a=\"star\">" + circ(kx, ky, 7.5, { fill: "none", stroke: C.paper, "stroke-width": 4 }) +
        circ(kx, ky, 7.5, { fill: "none", stroke: C.ink, "stroke-width": 1.6 }) + "</g>";
    }
    s += T(Lm + 12, h - 12, narrow ? "Across, loads in the quarter; up, rate a mile." : "Across, Forecast's total loads in the quarter; up, Price's network rate a mile in the same scenario.", "t-s", {});
    s += T(Lm + 12, h + 4, "Neither axis starts at zero.", "t-s", {});
    var lbl = "The 400 paired scenarios, each summed to the network: Forecast's total loads, from " + K.int(Math.min.apply(null, D.totals)) + " to " +
      K.int(Math.max.apply(null, D.totals)) + ", against Price's lane rates averaged a mile, each lane weighted by the loaded miles it is expected to run, from " + dollars2(Math.min.apply(null, rates)) + " to " +
      dollars2(Math.max.apply(null, rates)) + ". Commit itself reads the nine lanes one by one. Dispatch builds its week from the scenario in the middle of the 400 totals, " + K.int(D.totals[kStar]) + " loads.";
    return K.svg(w, h + 10, lbl, s);
  }

  /* ---------- Commit: the solver, mirrored from commit.js for its trace ---------- */
  function marginals(d, s, c, p) {
    var Kn = d.length, top = 0, k, x;
    for (k = 0; k < Kn; k++) if (d[k] > top) top = d[k];
    var prem = [], cnt = [];
    for (x = 0; x <= top + 1; x++) { prem.push(0); cnt.push(0); }
    for (k = 0; k < Kn; k++) { prem[d[k]] += s[k] - c; cnt[d[k]]++; }
    var tail = 0, under = 0, out = [0];
    for (x = 0; x <= top; x++) tail += prem[x];
    for (x = 1; x <= top + 1; x++) { tail -= prem[x - 1]; under += cnt[x - 1]; out.push(tail / Kn - p * under / Kn); }
    return out;
  }
  function take(m, lam) { var x = 0; while (x + 1 < m.length && m[x + 1] > lam) x++; return x; }

  /* The solver's own steps, from the same marginal values: step 0 asks what
     the lanes want at a price of zero; if that is more than the fleet, each
     later step is one bisection on the price, recorded while the bracket is
     wider than half a cent (and for the first six). Null when the plan came
     from the dynamic program, which has no price to halve. */
  function solverSteps(run, D) {
    if (D.commitMethod !== "Lagrangian") return null;
    var s = run.price.scenarios.s, CAP = D.fleet, i;
    var m = D.lanes.map(function (l, j) { return marginals(D.d[j], s[j], l.c, l.p); });
    function alloc(lam) { return m.map(function (mi) { return take(mi, lam); }); }
    var free = alloc(0), steps = [{ price: 0, x: free, tot: sum(free) }];
    if (sum(free) <= CAP) return { steps: steps, bound: false, total: 0 };
    var hi = 0, lo = 0;
    for (i = 0; i < m.length; i++) if (m[i].length > 1) hi = Math.max(hi, m[i][1]);
    for (i = 0; i < 80; i++) {
      var mid = (lo + hi) / 2, x = alloc(mid), tt = sum(x);
      if (hi - lo > 0.005 || i < 6) steps.push({ price: mid, x: x, tot: tt });
      if (tt > CAP) lo = mid; else hi = mid;
    }
    return { steps: steps, bound: true, total: 80 };
  }

  function drawPromises(w, D) {
    var L = rowsLayout(w), groups = laneGroups(D), rows = [];
    groups.forEach(function (g) { g.lanes.forEach(function (l) { rows.push(l.i); }); });
    var hi = Math.max.apply(null, rows.map(function (i) { return Math.max(D.laneF[i].hi95, D.x[i]); }));
    var step = niceStep(hi, L.wide ? 6 : 4);
    hi = Math.ceil(hi / step) * step;
    var sc = K.scale(0, hi, L.x0, L.x1), y = L.wide ? 14 : 18, body = "";
    groups.forEach(function (g) {
      body += T(0, y + 4, g.name, "t-g", {});
      y += L.wide ? 26 : 44;
      g.lanes.forEach(function (l) {
        var i = l.i, f = D.laneF[i], sp = rowSpots(L, y + (L.wide ? 0 : 10), w);
        body += T(sp.labelX, sp.labelY, laneName(l), "t-s halo", { style: "fill:" + C.ink });
        body += T(sp.valueX, sp.valueY, K.int(D.x[i]) + " promised, forecast " + K.int(f.mean), "t-n halo", { "text-anchor": sp.anchor, "data-a": "pv", "data-i": i });
        body += K.line(sc(f.lo95), sp.lineY, sc(f.hi95), sp.lineY, { stroke: C.blue, "stroke-width": 1.8 });
        body += circ(sc(f.mean), sp.lineY, 4, { fill: C.blue, stroke: C.paper, "stroke-width": 1.2 });
        body += K.tag("rect", { x: K.f(sc(D.x[i]) - 1.5), y: K.f(sp.lineY - 9), width: 3, height: 18, fill: C.ink, "data-a": "px", "data-i": i });
        y += L.rowH;
      });
      y += 8;
    });
    var ticks = ticksFor(0, hi, step);
    var s = gridX(sc, ticks, 0, y - 14) + body;
    s += xAxis(sc, ticks, y - 6, K.int, L.x0, L.x1);
    var h = y + 32;
    s += T(L.x0, h - 2, "Loads in the quarter, from zero.", "t-s", {});
    var lbl = "The plan as solved: " + D.committed + " of " + D.fleet + " truckloads promised. By lane, promised, and the mean and 95% interval of the lane's 400 forecast draws: " +
      rows.map(function (i) {
        var f = D.laneF[i];
        return laneName(D.lanes[i]) + " " + D.x[i] + " promised, forecast " + K.int(f.mean) + " (" + K.int(f.lo95) + " to " + K.int(f.hi95) + ")";
      }).join("; ") + ".";
    return { svg: K.svg(w, h + 4, lbl, s), sc: sc };
  }

  /* ---------- Dispatch ---------- */
  function drawEmpty(w, D) {
    var h = 128, s = "", hd = D.handoff;
    function row(y, label, share) {
      var x0 = 0, x1 = w - 2, xm = x0 + (x1 - x0) * (1 - share), o = "";
      o += T(0, y - 12, label, "t-s", { style: "fill:" + C.ink });
      o += K.line(x0, y, xm, y, { stroke: C.blue, "stroke-width": 3 });
      o += K.line(xm + 3, y, x1, y, { stroke: C.ink, "stroke-width": 3, "stroke-dasharray": "0.1 5", "stroke-linecap": "round" });
      o += K.line(xm, y - 7, xm, y + 7, { stroke: C.ink, "stroke-width": 1 });
      o += T(x0, y + 20, "loaded " + K.pct(1 - share), "t-n", {});
      o += T(x1, y + 20, "empty " + K.pct(share), "t-n", { "text-anchor": "end" });
      return o;
    }
    s += row(30, "This dispatcher", hd.emptyShare);
    s += row(94, w >= 560 ? "Best of 40 random dispatchers, same rules (most loads hauled, then fewest empty miles)" : "Best of 40 random dispatchers, same rules", hd.randomEmptyShare);
    var lbl = "Share of the week's planned miles driven empty, over every leg: " + K.pct(hd.emptyShare) + " for this dispatcher, " +
      K.pct(hd.randomEmptyShare) + " for the best of 40 random dispatchers under the same rules, best meaning most loads hauled, then fewest empty miles.";
    return K.svg(w, h, lbl, s);
  }
  /* The desert the carrier drives, adapted from the survey design's map:
     an equirectangular projection with longitude scaled by cos 34°. Rivers
     and boundaries are drawn approximately from a few points each. */
  var BOUND = { lon0: -116, lon1: -104.5, lat0: 30.75, lat1: 37.0, k: Math.cos(34 * Math.PI / 180) };
  var RIVERS = [
    [[-111.59, 36.87], [-111.83, 36.2], [-112.1, 36.1], [-112.7, 36.25], [-113.2, 36.15], [-113.37, 35.8],
     [-113.8, 36.0], [-114.2, 36.1], [-114.74, 36.02], [-114.65, 35.5], [-114.57, 35.1], [-114.6, 34.85],
     [-114.35, 34.45], [-114.15, 34.25], [-114.5, 33.9], [-114.53, 33.4], [-114.72, 33.0], [-114.62, 32.73],
     [-114.8, 32.5], [-114.85, 31.9], [-114.9, 31.3]],
    [[-105.73, 37.0], [-105.7, 36.6], [-105.97, 36.1], [-106.33, 35.6], [-106.5, 35.33], [-106.68, 35.08],
     [-106.85, 34.5], [-106.88, 34.06], [-107.2, 33.2], [-107.0, 32.8], [-106.8, 32.3], [-106.53, 31.78],
     [-106.2, 31.5], [-105.6, 31.1], [-105.0, 30.6]]
  ];
  var STATE_LINES = [
    [[-109.045, 31.33], [-109.045, 37.0]],
    [[-114.05, 37.0], [-114.05, 36.2]],
    [[-114.63, 35.0], [-116.0, 36.02]],
    [[-106.62, 32.0], [-103.06, 32.0], [-103.06, 37.0]]
  ];
  var NATION = [[-114.72, 32.72], [-114.81, 32.49], [-111.07, 31.33], [-108.21, 31.33], [-108.21, 31.78], [-106.53, 31.78]];
  var STATES = [
    ["ARIZONA", -112.6, 34.55], ["NEW MEXICO", -107.75, 33.7], ["NEVADA", -115.35, 36.75],
    ["CALIF.", -115.45, 33.5], ["SONORA", -112.6, 31.05], ["CHIHUAHUA", -107.3, 31.1], ["TEXAS", -105.2, 31.45]
  ];
  /* Where each name sits from its point: [anchor, dx, dy]. On a phone the
     edge names turn inward and only the two states are named. */
  var CITY_LABEL = {
    LAS: ["middle", 0, -9], PHX: ["end", -7, 4], TUS: ["start", 6, -6], NOG: ["start", 7, 4], YUM: ["end", -7, 4],
    FLG: ["middle", 0, -9], ABQ: ["end", -7, -5], SAF: ["start", 7, 5], TAO: ["start", 7, 4], GUP: ["middle", 0, -9],
    ELP: ["start", 7, 13]
  };
  var CITY_LABEL_NARROW = { LAS: ["start", 6, -7], YUM: ["start", 5, -8], TAO: ["end", -7, 4], SAF: ["start", 6, -6] };
  var NARROW_STATES = ["ARIZONA", "NEW MEXICO"];
  var PARK_UP = { ELP: true, NOG: true };

  function drawDesert(w, D) {
    var narrow = w < 560, B = narrow ? Object.assign({}, BOUND, { lon1: -103.6 }) : BOUND;
    var padL = narrow ? 26 : 34, padR = narrow ? 4 : 10, padT = 20, padB = 8;
    var iw = w - padL - padR, sx = iw / ((B.lon1 - B.lon0) * B.k), ih = (B.lat1 - B.lat0) * sx;
    var collar = 44, h = padT + ih + padB + collar;
    function X(lon) { return padL + (lon - B.lon0) * B.k * sx; }
    function Y(lat) { return padT + (B.lat1 - lat) * sx; }
    function P(pts) { return pts.map(function (p) { return [X(p[0]), Y(p[1])]; }); }
    var s = "", id = "shclip" + Math.round(w), lon, lat;
    s += "<defs><clipPath id=\"" + id + "\"><rect x=\"" + K.f(padL) + "\" y=\"" + K.f(padT) + "\" width=\"" + K.f(iw) +
         "\" height=\"" + K.f(ih) + "\"/></clipPath></defs>";
    /* Graticule: crosses inside, degrees outside the neatline. */
    for (lon = -115; lon <= -105; lon++) {
      for (lat = 31; lat <= 36; lat++) {
        s += K.line(X(lon) - 3, Y(lat), X(lon) + 3, Y(lat), { stroke: C.hair, "stroke-width": 0.8 });
        s += K.line(X(lon), Y(lat) - 3, X(lon), Y(lat) + 3, { stroke: C.hair, "stroke-width": 0.8 });
      }
      s += K.line(X(lon), padT, X(lon), padT - 4, { stroke: C.ink, "stroke-width": 0.8 });
      if (!narrow || lon % 2 === 0) s += T(X(lon), padT - 7, -lon + "°", "t-s", { "text-anchor": "middle" });
    }
    for (lat = 31; lat <= 36; lat++) {
      s += K.line(padL - 4, Y(lat), padL, Y(lat), { stroke: C.ink, "stroke-width": 0.8 });
      s += T(padL - 6, Y(lat) + 4, lat + "°", "t-s", { "text-anchor": "end" });
    }
    var g = "";
    RIVERS.forEach(function (r) { g += K.poly(P(r), { stroke: C.blue2, "stroke-width": 1, "stroke-linejoin": "round" }); });
    STATE_LINES.forEach(function (b) { g += K.poly(P(b), { stroke: C.gray, "stroke-width": 0.7, "stroke-dasharray": "9 2.5 1.5 2.5" }); });
    g += K.poly(P(NATION), { stroke: C.ink, "stroke-width": 1, "stroke-dasharray": "12 3 2 3 2 3" });
    STATES.forEach(function (st) {
      if (narrow && NARROW_STATES.indexOf(st[0]) < 0) return;
      g += T(X(st[1]), Y(st[2]), st[0], "t-state", { "text-anchor": "middle" });
    });
    /* Every lane, and every other road a truck takes this week. */
    var pairs = {};
    function road(a, b) {
      var key = [a, b].sort().join("-");
      if (pairs[key] || !D.cities[a] || !D.cities[b]) return;
      pairs[key] = true;
      g += K.line(X(D.cities[a].lon), Y(D.cities[a].lat), X(D.cities[b].lon), Y(D.cities[b].lat), { stroke: C.gray, "stroke-width": 0.9 });
    }
    D.lanes.forEach(function (l) { road(l.o, l.d); });
    D.tractors.forEach(function (tr) { tr.legs.forEach(function (lg) { road(lg.from, lg.to); }); });
    (D.cityOrder || Object.keys(D.cities)).forEach(function (c) {
      var p = D.cities[c], lab = (narrow && CITY_LABEL_NARROW[c]) || CITY_LABEL[c] || ["start", 7, 4];
      g += circ(X(p.lon), Y(p.lat), 3.2, { fill: C.paper, stroke: C.ink, "stroke-width": 1.4 });
      g += T(X(p.lon) + lab[1], Y(p.lat) + lab[2], nm(c), "t-city halo", { "text-anchor": lab[0] });
    });
    s += "<g clip-path=\"url(#" + id + ")\">" + g + "</g>";
    s += K.tag("rect", { x: K.f(padL), y: K.f(padT), width: K.f(iw), height: K.f(ih), fill: "none", stroke: C.ink, "stroke-width": 1 });
    /* The trucks, placed by the week's clock. */
    D.tractors.forEach(function (tr) {
      s += "<g data-tk=\"" + tr.id + "\" class=\"sh-tk sh-tk--parked\">" + circ(0, 0, narrow ? 4 : 5) +
        K.tag("rect", { x: -2.5, y: -2.5, width: 5, height: 5 }) + "</g>";
    });
    /* Collar: scale bar in miles. */
    var cy0 = padT + ih + padB + 14, pxMile = sx / 69.05;
    var miles = [50, 100, 150, 200].filter(function (m) { return m * pxMile <= iw * 0.4; }).pop() || 50, q;
    for (q = 0; q < 4; q++) {
      s += K.tag("rect", { x: K.f(padL + q * miles / 4 * pxMile), y: K.f(cy0), width: K.f(miles / 4 * pxMile), height: 4,
                           fill: q % 2 ? C.paper : C.ink, stroke: C.ink, "stroke-width": 0.8 });
    }
    [0, 2, 4].forEach(function (k) { s += T(padL + k * miles / 4 * pxMile, cy0 + 19, String(k * miles / 4), "t-s", { "text-anchor": k ? "middle" : "start" }); });
    s += T(padL + miles * pxMile + 14, cy0 + 19, "miles", "t-s", {});
    s += T(padL + iw, cy0 + 19, "", "t-clock", { "text-anchor": "end", "data-a": "clock" });
    var lbl = "Map of the desert network's " + Object.keys(D.cities).length + " cities through week one, with the " + D.tractors.length +
      " trucks that left their terminals. Filled dot: hauling a load. Ring: driving empty. Square: stopped, at a dock or resting.";
    return { svg: K.svg(w, h, lbl, s), X: X, Y: Y, narrow: narrow };
  }

  /* When the wheels turn on a leg: the engine's moving stretches. Gaps are
     10-hour rests; before the first and after the last, the dock. */
  function stretches(lg) { return lg.moving && lg.moving.length ? lg.moving : [[lg.startH, lg.endH]]; }
  function rollStart(lg) { return stretches(lg)[0][0]; }
  function rollEnd(lg) { var m = stretches(lg); return m[m.length - 1][1]; }
  function progress(lg, hour) {
    var m = stretches(lg), tot = 0, done = 0, rolling = false;
    m.forEach(function (st) {
      tot += st[1] - st[0];
      done += Math.max(0, Math.min(hour, st[1]) - st[0]);
      if (hour > st[0] && hour < st[1]) rolling = true;
    });
    return { f: tot > 0 ? done / tot : (hour >= lg.endH ? 1 : 0), rolling: rolling };
  }
  function truckAt(tr, hour) {
    var legs = tr.legs, j;
    if (!legs.length) return { city: tr.home, state: "parked" };
    if (hour <= legs[0].startH) return { city: legs[0].from, state: "parked" };
    for (j = 0; j < legs.length; j++) {
      var lg = legs[j];
      if (hour >= lg.startH && hour <= lg.endH) {
        var pr = progress(lg, hour);
        return { leg: lg, f: pr.f, state: pr.rolling ? lg.kind : "parked" };
      }
      if (j + 1 < legs.length && hour > lg.endH && hour < legs[j + 1].startH) return { city: lg.to, state: "parked" };
    }
    return { city: legs[legs.length - 1].to, state: "parked" };
  }
  var WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  function word(n) { return WORDS[n] || K.int(n); }
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* ---------- page parts ---------- */
  function slot(name) { return "<div class=\"sh-fig\" data-sh=\"" + name + "\"></div>"; }
  function ctl(key, label, hold) {
    return "<div class=\"sh-ctl\"><p class=\"sh-readout\" data-readout=\"" + key + "\" aria-live=\"off\"></p>" +
      (hold ? "<button type=\"button\" class=\"sh-replay\" data-hold=\"" + key + "\" hidden>Pause the week</button>" : "") +
      "<button type=\"button\" class=\"sh-replay\" data-replay=\"" + key + "\" aria-label=\"Run again: " + K.esc(label) + "\">Run again</button></div>";
  }
  function obj(key, word, morphM, question, side, main, first) {
    return "<section class=\"sh-obj" + (first ? " sh-obj--first" : "") + "\" id=\"sh-" + key + "\" aria-labelledby=\"sh-h-" + key + "\" data-obj=\"" + key + "\">" +
      "<div class=\"sh-morph\" data-morph=\"" + key + "\">" +
        (morphM ? "<p class=\"sh-morph__m\">" + morphM + "</p>" : "") +
      "</div>" +
      "<div class=\"sh-head\"><h2 class=\"sh-word\" id=\"sh-h-" + key + "\" data-word=\"" + key + "\">" + K.esc(word) +
        "<span class=\"sh-bl\" aria-hidden=\"true\" style=\"display:inline-block;width:0;height:0;vertical-align:baseline\"></span></h2>" +
        "<p class=\"sh-q\">" + K.esc(question) + "</p></div>" +
      "<div class=\"sh-body\"><div class=\"sh-side\">" + side + "</div><div class=\"sh-main\">" + main + "</div></div>" +
    "</section>";
  }
  function plan(name) { return "<figure class=\"sh-plan\"><div data-plan=\"" + name + "\"></div></figure>"; }

  /* ---------- dots along the arrows of the overview and the plans ----------
     Small dots ride every arrow from its source word toward its target, at
     one speed and one spacing everywhere: a dot enters each arrow's tail
     every gap / speed seconds and leaves at its head, so they say "this
     way" and never "this much". A dot over any label is hidden. One frame
     loop serves every diagram; it runs only while a diagram is on screen
     and the tab is visible. Under reduced motion, or without an
     IntersectionObserver, there are no dots and no path is sampled. */
  var FLOW = { speed: 18, gap: 30, r: 2.2, lead: 4, tail: 10, fade: 6 };
  /* One reduced-motion query for the life of the page, so the object its
     listeners hang on stays reachable. */
  var REDUCE_MQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  /* Paused by the reader with the control under the top diagram; kept across redraws. */
  var PAUSED = false;
  function setupFlow(host, A) {
    var NS = "http://www.w3.org/2000/svg", figs = [];
    host.querySelectorAll("[data-sh=\"map\"] svg, [data-plan] svg").forEach(function (svg) {
      if (svg.querySelector("[data-flow]")) figs.push({ el: svg, g: null, tracks: null, texts: null, on: false });
    });
    var F = A.flow = { figs: figs, frames: 0, samples: 0, h: { id: 0 }, running: false };
    /* Stopping drops the samples and the figures they belong to. */
    A.offs.push(function () { figs.forEach(function (f) { f.tracks = f.texts = null; }); figs = F.figs = []; });
    if (!figs.length || typeof IntersectionObserver === "undefined") return;
    /* Read the query once here and then only in its change listener: Chrome
       drops the change event if .matches was read after the preference
       changed, which a frame loop reading it every frame would do. */
    var mq = REDUCE_MQ, rm = !!(mq && mq.matches);
    function still() { return rm || PAUSED; }
    var pauseB = host.querySelector("[data-pause]");
    function label() { if (pauseB) { pauseB.textContent = PAUSED ? "Start the dots" : "Pause the dots"; pauseB.hidden = rm; } }
    if (pauseB) {
      var onPause = function () { PAUSED = !PAUSED; label(); kick(); };
      pauseB.addEventListener("click", onPause);
      A.offs.push(function () { pauseB.removeEventListener("click", onPause); });
      label();
    }

    /* Sampled once a pixel along each shaft, from just past its start to
       short of its head, the first time its diagram comes on screen. */
    function build(f) {
      if (f.tracks) return;
      var g = document.createElementNS(NS, "g"), tracks = [];
      g.setAttribute("class", "sh-flow");
      g.setAttribute("aria-hidden", "true");
      f.el.querySelectorAll("[data-flow]").forEach(function (p) {
        var len = p.getTotalLength ? p.getTotalLength() : 0, a = +(p.getAttribute("data-flow-in") || FLOW.lead), span = len - FLOW.tail - a;
        if (!(span > 6)) return;
        var n = Math.ceil(span), pts = new Float32Array((n + 1) * 2), u, j, dots = [];
        for (u = 0; u <= n; u++) { var q = p.getPointAtLength(a + Math.min(u, span)); pts[u * 2] = q.x; pts[u * 2 + 1] = q.y; }
        F.samples += n + 1;
        for (j = 0; j < Math.ceil(span / FLOW.gap) + 1; j++) {
          var c = document.createElementNS(NS, "circle");
          c.setAttribute("r", FLOW.r);
          c.setAttribute("fill", C.blue);
          c.setAttribute("opacity", 0);
          g.appendChild(c);
          dots.push({ el: c, key: "0" });
        }
        tracks.push({ pts: pts, n: n, span: span, dots: dots });
      });
      measure(f);
      f.el.appendChild(g);
      f.g = g;
      f.tracks = tracks;
    }
    /* The labels the dots must not cross, each box grown by a dot. */
    function measure(f) {
      var pad = FLOW.r + 1.5;
      f.texts = Array.prototype.map.call(f.el.querySelectorAll("text"), function (t) {
        var b = t.getBBox();
        return [b.x - pad, b.y - pad, b.x + b.width + pad, b.y + b.height + pad];
      });
    }
    F.remeasure = function () { figs.forEach(function (f) { if (f.tracks) measure(f); }); };
    function onText(f, x, y) {
      for (var i = 0; i < f.texts.length; i++) {
        var b = f.texts[i];
        if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return true;
      }
      return false;
    }
    function place(f, sec) {
      var base = (sec * FLOW.speed) % FLOW.gap;
      f.tracks.forEach(function (tk) {
        tk.dots.forEach(function (d, k) {
          var s = base + k * FLOW.gap, key = "0", x = 0, y = 0, o = 0;
          if (s <= tk.span) {
            var i = Math.min(Math.floor(s), tk.n - 1), u = s - i, P = tk.pts;
            x = P[i * 2] + (P[i * 2 + 2] - P[i * 2]) * u;
            y = P[i * 2 + 1] + (P[i * 2 + 3] - P[i * 2 + 1]) * u;
            o = Math.max(0, Math.min(1, s / FLOW.fade, (tk.span - s) / FLOW.fade));
            if (onText(f, x, y)) o = 0;
            if (o > 0) key = K.f(x) + " " + K.f(y) + " " + o.toFixed(2);
          }
          if (key === d.key) return;
          d.key = key;
          if (key === "0") { d.el.setAttribute("opacity", 0); return; }
          d.el.setAttribute("cx", K.f(x));
          d.el.setAttribute("cy", K.f(y));
          d.el.setAttribute("opacity", o.toFixed(2));
        });
      });
    }
    function want() { return !A.dead && !still() && document.visibilityState !== "hidden" && figs.some(function (f) { return f.on; }); }
    function frame(ts) {
      F.running = false;
      if (!want()) return;
      F.frames++;
      figs.forEach(function (f) { if (f.on && f.tracks) place(f, ts / 1000); });
      F.running = true;
      F.h.id = requestAnimationFrame(frame);
    }
    function kick() {
      if (A.dead) return;
      if (still()) { figs.forEach(function (f) { if (f.g) f.g.style.display = "none"; }); return; }
      figs.forEach(function (f) { if (f.on) build(f); if (f.g) f.g.style.display = ""; });
      if (!F.running && want()) { F.running = true; F.h.id = requestAnimationFrame(frame); }
    }
    /* Reduced motion switched on mid-session: draw the design again in that
       mode, so the stages finish and their replay buttons go too. Switched
       off: the dots come back; stages already final stay final. */
    function pref() {
      if (A.dead) return;
      rm = !!(mq && mq.matches);
      label();
      /* The page's boot redraws on this event and keeps focus; without it,
         redraw here. */
      if (host.dispatchEvent(new CustomEvent("sh-motion", { cancelable: true }))) {
        if (rm && !A.reduced && A.run) { Mocks.shown.draw(host, A.run); return; }
        kick();
      }
    }
    A.rafs.push(F.h);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        figs.forEach(function (f) { if (f.el === e.target) f.on = e.isIntersecting && e.intersectionRatio > 0; });
      });
      kick();
    }, { threshold: [0, 0.01] });
    figs.forEach(function (f) { io.observe(f.el); });
    A.obs.push(io);
    document.addEventListener("visibilitychange", kick);
    A.offs.push(function () { document.removeEventListener("visibilitychange", kick); });
    if (mq) {
      if (mq.addEventListener) { mq.addEventListener("change", pref); A.offs.push(function () { mq.removeEventListener("change", pref); }); }
      else if (mq.addListener) { mq.addListener(pref); A.offs.push(function () { mq.removeListener(pref); }); }
    }
  }

  /* Commit pools the quarter's capacity; Dispatch holds each lane to a
     week's share of its promise. Say what that costs on the same scenarios. */
  function gapLine(hd) {
    var a = hd && hd.ownQuarterPlanned, b = hd && hd.ownQuarterWeekly;
    if (!isFinite(a) || !isFinite(b)) return "";
    var A = Math.round(a), B = Math.round(b);
    if (B >= A) return "<p>Held to a week's share of each promise, the fleet still hauls the " + K.int(A) + " loads a quarter that Commit planned on.</p>";
    return "<p>Commit planned on the fleet hauling " + K.int(A) + " loads a quarter, with its capacity pooled across the weeks. Held to a week's share of each promise, the same scenarios give it " + K.int(B) + ".</p>";
  }

  /* ---------- the rail: the long arrows between the objects ---------- */
  function drawRail(host, A) {
    var R = A.rail;
    if (R) { R.obs.forEach(function (o) { o.disconnect(); }); R.rafs.forEach(function (h) { cancelAnimationFrame(h.id); }); }
    R = A.rail = { obs: [], rafs: [], finals: [] };
    var dia = host.querySelector(".sh-dia"), holder = host.querySelector(".sh-rail");
    if (!dia || !holder) return;
    var cb = dia.getBoundingClientRect(), W = {};
    host.querySelectorAll("[data-word]").forEach(function (el) {
      var r = el.getBoundingClientRect(), bl = el.querySelector(".sh-bl"), fs = parseFloat(getComputedStyle(el).fontSize) || 80;
      var base = (bl ? bl.getBoundingClientRect().top : r.bottom - 0.2 * fs) - cb.top;
      W[el.getAttribute("data-word")] = { l: r.left - cb.left, cap: base - 0.66 * fs, base: base, mid: base - 0.33 * fs, low: base + 0.24 * fs, fs: fs };
    });
    if (!W.history || !W.dispatch) return;
    var railW = parseFloat(getComputedStyle(dia).paddingLeft) || 0, wl = W.history.l, fs = W.history.fs;
    /* Three side tracks, outer to inner: History to Price, Forecast to
       Dispatch, Forecast to Commit. */
    var X = wl + Math.min(0.24 * fs, 30), outer = Math.max(3, wl * 0.18), middle = Math.max(outer + 4, wl * 0.42),
        inner = Math.max(middle + 4, wl * 0.66);
    var endX = wl - 4, hs = fs > 70 ? 8 : 6;
    var Hh = Math.ceil(dia.getBoundingClientRect().height);

    function main(a, b) {
      return { d: "M" + K.f(X) + "," + K.f(W[a].low + 8) + " L" + K.f(X) + "," + K.f(W[b].cap - 7),
               head: head(X, W[b].cap - 7, Math.PI / 2, hs) };
    }
    function side(a, b, tx, dy) {
      var r = Math.min(12, Math.max(3, (endX - tx) * 0.45)), y1 = W[a].mid + (dy || 0), y2 = W[b].mid;
      return { d: "M" + K.f(endX) + "," + K.f(y1) + " L" + K.f(tx + r) + "," + K.f(y1) + " Q" + K.f(tx) + "," + K.f(y1) + " " + K.f(tx) + "," + K.f(y1 + r) +
                  " L" + K.f(tx) + "," + K.f(y2 - r) + " Q" + K.f(tx) + "," + K.f(y2) + " " + K.f(tx + r) + "," + K.f(y2) + " L" + K.f(endX) + "," + K.f(y2),
               head: head(endX, y2, 0, hs) };
    }
    var E = [
      { key: "e-hf", to: "forecast", g: main("history", "forecast") },
      { key: "e-hp", to: "price", g: side("history", "price", outer) },
      { key: "e-fp", to: "price", g: main("forecast", "price") },
      { key: "e-fc", to: "commit", g: side("forecast", "commit", inner, -0.06 * fs), over: true },
      { key: "e-pc", to: "commit", g: main("price", "commit") },
      { key: "e-fd", to: "dispatch", g: side("forecast", "dispatch", middle, 0.1 * fs), over: true },
      { key: "e-cd", to: "dispatch", g: main("commit", "dispatch") }
    ];
    var s = "";
    E.forEach(function (e) {
      s += "<g data-edge=\"" + e.key + "\">" +
        (e.over ? K.path(e.g.d, { fill: "none", stroke: C.paper, "stroke-width": 7, "data-p": "halo" }) : "") +
        K.path(e.g.d, { fill: "none", stroke: C.ink, "stroke-width": 1.1, "data-p": "shaft" }) +
        K.path(e.g.head, { fill: "none", stroke: C.ink, "stroke-width": 1.1, "stroke-linecap": "round", "data-p": "head" });
      for (var j = 0; j < 10; j++) s += circ(-20, -20, 2.4, { fill: C.blue, "data-p": "bead", opacity: 0 });
      s += "</g>";
    });
    holder.innerHTML = "<svg width=\"" + K.f(railW) + "\" height=\"" + Hh + "\" viewBox=\"0 0 " + K.f(railW) + " " + Hh + "\" aria-hidden=\"true\" focusable=\"false\">" + s + "</svg>";

    /* Each arrow draws itself from its source when its target comes into
       view; then beads, the data, run down its last stretch into the object. */
    E.forEach(function (e) {
      var g = holder.querySelector("[data-edge=\"" + e.key + "\"]"), shaft = g.querySelector("[data-p=\"shaft\"]"),
          halo = g.querySelector("[data-p=\"halo\"]"), hd = g.querySelector("[data-p=\"head\"]"), beads = g.querySelectorAll("[data-p=\"bead\"]");
      var len = shaft.getTotalLength ? shaft.getTotalLength() : 0;
      function apply(t) {
        var u = ease(seg(t, 0, 0.55)), off = len * (1 - u);
        [shaft, halo].forEach(function (p) {
          if (!p) return;
          if (u >= 1) { p.removeAttribute("stroke-dasharray"); p.removeAttribute("stroke-dashoffset"); }
          else { p.setAttribute("stroke-dasharray", K.f(len) + " " + K.f(len + 10)); p.setAttribute("stroke-dashoffset", K.f(off)); }
        });
        hd.setAttribute("opacity", u >= 0.98 ? 1 : 0);
        var v = seg(t, 0.5, 1), stretch = Math.min(len, 320);
        for (var j = 0; j < beads.length; j++) {
          var q = clamp(v * 1.5 - j * 0.05, 0, 1);
          if (v <= 0 || q <= 0 || q >= 1 || !len) { beads[j].setAttribute("opacity", 0); continue; }
          var pt = shaft.getPointAtLength(len - stretch + stretch * q);
          beads[j].setAttribute("cx", K.f(pt.x)); beads[j].setAttribute("cy", K.f(pt.y)); beads[j].setAttribute("opacity", 1);
        }
      }
      var target = host.querySelector("[data-morph=\"" + e.to + "\"]");
      var sub = { dead: false, obs: R.obs, rafs: R.rafs, timers: [], reduced: A.reduced, played: A.played, finals: R.finals };
      Object.defineProperty(sub, "dead", { get: function () { return A.dead || A.rail !== R; } });
      stage(sub, target, e.key, 1900, apply);
    });
  }

  /* Cancel every frame and observer this host has, rail included. With
     finish, put every figure and arrow in its final state first. */
  function stopAll(host, finish) {
    var A = host.__sh;
    if (!A) return;
    if (finish && !A.dead) {
      (A.finals || []).forEach(function (f) { f(); });
      if (A.rail) A.rail.finals.forEach(function (f) { f(); });
    }
    teardown(A);
    if (A.rail) {
      A.rail.obs.forEach(function (o) { o.disconnect(); });
      A.rail.rafs.forEach(function (h) { cancelAnimationFrame(h.id); });
      A.rail.obs = []; A.rail.rafs = [];
    }
  }

  Mocks.shown = {
    label: "Sequence, shown",
    stop: function (host) { stopAll(host, true); },
    draw: function (host, run) {
      stopAll(host, false);
      var D = Kit.data(run), hd = D.handoff, post = D.post, H = post.hdi;
      D.nRates = run.world.rates ? run.world.rates.length : 0;
      var played = host.__shPlayed && host.__shPlayed.seed === D.seed ? host.__shPlayed : { seed: D.seed, keys: {} };
      host.__shPlayed = played;
      var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      var A = host.__sh = { dead: false, obs: [], rafs: [], timers: [], reduced: reduced, played: played.keys, rail: null, finals: [], offs: [], run: run };

      var hz = typeof Price !== "undefined" && Price && Price.HORIZON, tr = run.price && run.price.model && run.price.model.trend;
      var shift = isFinite(hz) && isFinite(tr) ? tr * hz : null;
      var rates = scenarioRates(run, D), kStar = run.dispatch && run.dispatch.week ? run.dispatch.week.scenario : -1;
      var launches = D.issued.filter(function (r) { return r.launch && r.launch.length; }).length;
      var lamText = D.lam >= 10 ? K.money(D.lam) : dollars2(D.lam);
      var rs = rates.slice().sort(function (a, b) { return a - b; });
      var hdiName = H.modes > 1 ? "% HDI, outer bounds" : "% HDI";
      var steps = solverSteps(run, D), drawMean = D.totals.reduce(function (a, v) { return a + v; }, 0) / D.totals.length;

      var html = "<div class=\"sh" + (reduced ? " sh-reduced" : "") + "\">";

      /* Entry. */
      html += "<header><h1 class=\"sh-name\">Taylor Bosier</h1>" +
        "<div class=\"sh-entry\"><div class=\"sh-entry__text\">" +
          "<p class=\"sh-line\">I build decision systems under uncertainty.</p>" +
          "<p class=\"sh-lede\">The trucking carrier below is invented. Its numbers were computed in this browser just now, from a seeded history and a few fixed inputs.</p>" +
          "<ul class=\"sh-links\"><li><a href=\"assets/resume/tbosier_resume2.pdf\">Résumé (PDF)</a></li>" +
            "<li><a href=\"mailto:bosier83@gmail.com\">Email</a></li><li><a href=\"https://github.com/tbosier\">GitHub</a></li>" +
            "<li><a href=\"writing/\">Writing</a></li><li><a href=\"brain/\">Brain</a></li></ul>" +
          "<figure class=\"sh-map\">" + slot("map") + "</figure>" +
          "<p class=\"sh-pausep\"><button type=\"button\" class=\"sh-redraw\" data-pause hidden>Pause the dots</button></p>" +
        "</div>" +
        "<figure class=\"sh-photo\"><img src=\"assets/images/taylor-camera.jpg\" width=\"1179\" height=\"1619\" alt=\"Taylor Bosier holding a camera\"></figure>" +
        "</div></header>";

      html += "<div class=\"sh-dia\"><div class=\"sh-rail\"></div>";

      /* History. */
      html += obj("history", "History", "",
        "Five years of an invented carrier's loads and brokered rates.",
        plan("history"),
        ctl("history", "History") + slot("history"), true);

      /* Forecast. */
      html += obj("forecast", "Forecast", "Kalman filter, with a posterior over the variances",
        "How many loads will the carrier move next quarter?",
        plan("forecast"),
        ctl("forecast", "Forecast") + slot("quarter") +
        "<table class=\"sh-hdi\"><caption>Next quarter, all lanes</caption><tbody>" +
          "<tr><th scope=\"row\"><i class=\"sh-sw sh-sw--dot\" aria-hidden=\"true\"></i>Posterior mean</th><td>" + K.int(post.mean) + " loads</td></tr>" +
          "<tr><th scope=\"row\"><i class=\"sh-sw sh-sw--50\" aria-hidden=\"true\"></i>50" + hdiName + "</th><td>" + K.int(H[50][0]) + " to " + K.int(H[50][1]) + "</td></tr>" +
          "<tr><th scope=\"row\"><i class=\"sh-sw sh-sw--80\" aria-hidden=\"true\"></i>80" + hdiName + "</th><td>" + K.int(H[80][0]) + " to " + K.int(H[80][1]) + "</td></tr>" +
          "<tr><th scope=\"row\"><i class=\"sh-sw sh-sw--95\" aria-hidden=\"true\"></i>95" + hdiName + "</th><td>" + K.int(H[95][0]) + " to " + K.int(H[95][1]) + "</td></tr>" +
          "<tr><th scope=\"row\"><i class=\"sh-sw sh-sw--sc\" aria-hidden=\"true\"></i>Scenarios</th><td>400, one dot each, averaging " + K.int(drawMean) + "</td></tr>" +
        "</tbody></table>" +
        (H.modes > 1 ? "<p class=\"sh-key\">This posterior has " + H.modes + " humps, so the intervals above are outer bounds and may hold more than their stated share.</p>" : "") +
        "<h3 class=\"sh-h3\">The last two years and the three months ahead</h3>" + slot("months") +
        "<h3 class=\"sh-h3\">As issued, then what arrived</h3>" +
        "<p class=\"sh-key\">Line: 95% interval from a refit on the months before that quarter, its thick part 50%. Ring: issued mean. Cross: what arrived.</p>" +
        slot("backtest") +
        "<p class=\"sh-tally\">" + D.covered + " of " + D.issued.length + " quarters landed inside the interval issued before them.</p>" +
        "");

      /* Price. */
      html += obj("price", "Price", "empirical Bayes",
        "What does each lane pay a mile on the open market?",
        plan("price"),
        "<p class=\"sh-key\">" + (shift === null ? "" : "Ring: the lane's own average, carried to the same date. ") + "Dot: the estimate for the middle of next quarter. Line: its 95% interval. Dashed line: " +
          (shift === null ? "the region's level at the end of the history." : "the region's level, carried to the same date.") + "</p>" +
        ctl("price", "Price") + slot("price") +
        "<p>Volume surprises and rate moves, month by month: <i>ρ</i> = " + signed(D.rho) + ", 95% interval " + signed(D.rhoLo) + " to " + signed(D.rhoHi) + ".</p>" +
        "<h3 class=\"sh-h3\">The 400 rate scenarios, as they leave for Commit</h3>" +
        "<p>Network average a mile, middle 95%: " + dollars2(K.quantile(rs, 0.025)) + " to " + dollars2(K.quantile(rs, 0.975)) + ".</p>" +
        slot("rates"));

      /* Commit. */
      var shadow = D.committed < D.fleet
        ? "Only " + K.int(D.committed) + " of " + K.int(D.fleet) + " truckloads are promised: past that, a promised truck would sit idle in too many quarters to pay for itself."
        : D.lam > 0
          ? "All " + K.int(D.fleet) + " are promised, so the fleet is what binds: one more truckload of capacity would be worth about " + lamText + " this quarter."
          : "All " + K.int(D.fleet) + " are promised, and one more would add nothing.";
      var basis = " in expected cost, on the same 400 scenarios, with the quarter's capacity pooled.";
      var vss = D.vss >= 1
        ? "Against a plan made for average demand, this plan saves " + K.money(D.vss) + " a quarter" + basis
        : "This plan and a plan made for average demand come out about the same" + basis;
      html += obj("commit", "Commit", "two-stage stochastic program",
        "How many loads should the carrier promise each lane?",
        plan("commit"),
        "<p class=\"sh-key\">One dot per scenario: its total loads, and its lane rates averaged by expected loaded miles. Commit reads the nine lanes one by one. Ringed: the middle scenario, which Dispatch uses.</p>" +
        ctl("pairs", "the pairing") + slot("pairs") +
        "<h3 class=\"sh-h3\">The promises</h3>" +
        "<p>" + K.esc(shadow) + "</p>" +
        "<p class=\"sh-key\">Dot and line: the mean and 95% interval of the lane's 400 forecast draws. Upright bar: loads promised." +
          (steps && steps.bound ? " The bars replay the solver's bisection on <i>λ</i>, the price of a truckload of fleet." : "") + "</p>" +
        ctl("commit", "Commit") + slot("promises") +
        "<p>" + K.esc(vss) + "</p>");

      /* Dispatch. */
      html += obj("dispatch", "Dispatch", "greedy dispatch, best of 40 passes",
        "Which truck hauls which load in the first week?",
        plan("dispatch"),
        "<p class=\"sh-key\">Trucks drive 50 miles an hour, with an 11-hour driving limit and 10-hour rests (a simplification of the federal rules). " +
          "Filled dot: hauling a load. Ring: driving empty. Square: stopped, at a dock or resting.</p>" +
        ctl("dispatch", "Dispatch", true) + slot("week") +
        "<p>The week held " + K.int(hd.weekLoads) + " loads; " + K.int(hd.weekBrokered) + " were handed to other carriers.</p>" +
        gapLine(hd) +
        "<h3 class=\"sh-h3\">Empty share of the week's planned miles</h3>" +
        slot("empty"));

      html += "</div>";

      html += "<p class=\"sh-seed\">Every result above came from history " + K.esc(D.seed) + ", run in this browser; the fleet, the own and idle truck costs, the driving rules and the counts of scenarios and passes are fixed inputs. " +
        "<button type=\"button\" class=\"sh-redraw\" data-redraw>Draw another history</button></p>";
      html += "</div>";

      host.innerHTML = html;

      /* Draw each figure at the width it actually has. */
      function el(name) { return host.querySelector("[data-sh=\"" + name + "\"]"); }
      function width(e) { return Math.max(260, Math.floor(e.clientWidth)); }
      function fill(name, fn) { var e = el(name); if (e) e.innerHTML = fn(width(e)); return e; }
      function planFill(name, ins, method, outs, label) {
        var e = host.querySelector("[data-plan=\"" + name + "\"]");
        if (e) e.innerHTML = drawPlan(Math.min(width(e), 420), ins, method, outs, label);
      }
      fill("map", function (w) { return drawDiagram(w, D); });
      planFill("history", [["seed", String(D.seed)]], ["a seeded simulator"], [[K.int(D.M) + " months", "of loads"], [K.int(D.nRates) + " brokered", "rates"]],
        "History: from seed " + D.seed + ", a seeded simulator makes " + D.M + " months of loads and " + D.nRates + " brokered rates.");
      planFill("forecast", [["60 monthly", "totals"], ["each lane's", "recent weeks"]], ["Kalman filter,", "grid over variances"],
        [["posterior,", "HDIs"], ["400 draws, split", "by lane shares"], ["monthly", "surprises"]],
        "Forecast: the 60 monthly totals go into a Kalman filter with a grid over variances, and each lane's recent weeks give its share; out come the posterior with its HDIs, 400 draws of the quarter, split across the lanes afterward by each lane's share of the last 26 weeks (or of the weeks since its first load, if fewer), and the monthly surprises.");
      planFill("price", [[K.int(D.nRates) + " brokered", "rates"], ["monthly", "surprises"], ["400 demand", "draws"]], ["empirical Bayes on the rates;", "ρ from the surprises;", "scenarios from both and the draws"],
        [["a rate a mile", "per lane"], ["ρ"], ["400 rate", "scenarios"]],
        "Price: empirical Bayes fits each lane's rate a mile from the brokered rates; the monthly surprises give rho; the 400 rate scenarios come from the lane rates, rho and Forecast's 400 demand draws.");
      planFill("commit", [["400 demand", "scenarios"], ["400 rate", "scenarios"], ["fleet, " + D.fleet, "truckloads"], ["own and idle", "truck costs"]], ["two-stage", "stochastic program"],
        [["promise", "per lane"], ["λ, the next", "truckload's worth"]],
        "Commit: 400 demand scenarios, 400 rate scenarios, a fleet of " + D.fleet + " truckloads and each lane's cost of hauling a load with its own truck and cost of a promised truck left idle go into a two-stage stochastic program; out come a promise per lane and lambda, the worth of the next truckload.");
      planFill("dispatch", [["promises", "per lane"], ["the middle", "scenario"]], ["greedy dispatch,", "best of 40 passes"],
        [["the week's", "moves"], ["empty miles"]],
        "Dispatch: the promises and a week drawn from the middle scenario go into greedy dispatch, best of 40 passes; out come the week's moves and the empty miles.");

      var histEl = el("history"), hist = drawHistory(width(histEl), D);
      histEl.innerHTML = hist.svg;
      var qEl = el("quarter"), q = drawQuarter(width(qEl), D);
      qEl.innerHTML = q.svg;
      fill("months", function (w) { return drawMonths(w, D); });
      fill("backtest", function (w) { return drawBacktest(w, D); });
      fill("price", function (w) { return drawPrice(w, D, shift); });
      fill("rates", function (w) { return drawRates(w, rates); });
      fill("pairs", function (w) { return drawPairs(w, D, rates, kStar); });
      var pEl = el("promises"), pr = drawPromises(width(pEl), D);
      pEl.innerHTML = pr.svg;
      fill("empty", function (w) { return drawEmpty(w, D); });
      var wkEl = el("week"), wk = drawDesert(width(wkEl), D);
      wkEl.innerHTML = wk.svg;

      /* ---------- each stage runs its computation once ---------- */
      function readout(key, text) { var r = host.querySelector("[data-readout=\"" + key + "\"]"); if (r) r.textContent = text; }
      var plays = {};

      /* History: the months arrive one by one. */
      var hl = histEl.querySelector("[data-a=\"hist\"]");
      plays.history = stage(A, histEl, "history", 1500, function (t) {
        var n = Math.max(1, Math.round(ease(t) * hist.pts.length));
        hl.setAttribute("points", hist.pts.slice(0, n).map(function (p) { return K.f(p[0]) + "," + K.f(p[1]); }).join(" "));
        readout("history", t >= 1 ? "Month " + D.M + " of " + D.M + ": " + K.int(D.monthly[D.M - 1]) + " loads." : "Month " + n + ": " + K.int(D.monthly[n - 1]) + " loads.");
      });

      /* Forecast: the 400 scenarios fall into place in the order they were drawn,
         then the posterior's intervals appear, each at its computed ends. */
      (function () {
        var svg = qEl.querySelector("svg"), dots = svg.querySelectorAll("[data-a=\"dots\"] circle"), N = dots.length;
        var fy = [], fromY = q.topY - 26;
        for (var k = 0; k < N; k++) fy.push(parseFloat(dots[k].getAttribute("cy")));
        var iv = { i50: H[50], i80: H[80], i95: H[95] }, ends = {};
        Object.keys(iv).forEach(function (n) { ends[n] = svg.querySelector("[data-a=\"" + n + "\"]"); });
        var bits = ["mean", "meanT", "loT", "hiT"].map(function (n) { return svg.querySelector("[data-a=\"" + n + "\"]"); });
        plays.forecast = stage(A, qEl, "forecast", 3000, function (t) {
          var shown = 0;
          for (var k = 0; k < N; k++) {
            var st = 0.58 * k / N, u = seg(t, st, st + 0.06);
            if (u <= 0) { dots[k].setAttribute("opacity", 0); continue; }
            shown++;
            dots[k].setAttribute("opacity", 1);
            dots[k].setAttribute("cy", K.f(fromY + (fy[k] - fromY) * ease(u)));
          }
          var o = { i50: 0.7, i80: 0.8, i95: 0.9 };
          Object.keys(o).forEach(function (n) {
            var b = iv[n];
            ends[n].setAttribute("x1", K.f(q.sc(b[0])));
            ends[n].setAttribute("x2", K.f(q.sc(b[1])));
            ends[n].setAttribute("opacity", t >= o[n] ? 1 : 0);
          });
          bits[0].setAttribute("opacity", t >= 0.64 ? 1 : 0);
          bits[1].setAttribute("opacity", t >= 0.64 ? 1 : 0);
          bits[2].setAttribute("opacity", t >= 0.9 ? 1 : 0);
          bits[3].setAttribute("opacity", t >= 0.9 ? 1 : 0);
          readout("forecast", t >= 1 ? "400 scenarios drawn; 95% HDI " + K.int(H[95][0]) + " to " + K.int(H[95][1]) + "." :
            t < 0.62 ? shown + " of 400 scenarios drawn." : "400 scenarios drawn; the 50, 80 and 95% HDIs.");
        });
      })();

      /* Price: each lane's dot leaves its own average and settles on the
         estimate, pulled toward its region; then the rate scenarios are drawn. */
      (function () {
        var pe = el("price"), dots = pe.querySelectorAll("[data-a=\"pdot\"]"), ivs = pe.querySelectorAll("[data-a=\"piv\"]");
        var re = el("rates"), rdots = re.querySelectorAll("[data-a=\"dots\"] circle"), N = rdots.length, ry = [];
        for (var k = 0; k < N; k++) ry.push(parseFloat(rdots[k].getAttribute("cy")));
        var rTop = Math.min.apply(null, ry) - 24;
        plays.price = stage(A, pe, "price", 3000, function (t) {
          var u = ease(seg(t, 0.05, 0.4)), v = t >= 0.45 ? 1 : 0;
          for (var i = 0; i < dots.length; i++) {
            var a = parseFloat(dots[i].getAttribute("data-from")), b = parseFloat(dots[i].getAttribute("data-to"));
            dots[i].setAttribute("cx", K.f(a + (b - a) * u));
            ivs[i].setAttribute("opacity", v);
          }
          var shown = 0;
          for (var j = 0; j < N; j++) {
            var st = 0.58 + 0.36 * j / N, w2 = seg(t, st, st + 0.05);
            if (w2 <= 0) { rdots[j].setAttribute("opacity", 0); continue; }
            shown++;
            rdots[j].setAttribute("opacity", 1);
            rdots[j].setAttribute("cy", K.f(rTop + (ry[j] - rTop) * ease(w2)));
          }
          readout("price", t < 0.4 ? "Moving each lane from its own average to its estimate." : t < 0.58 ? "Estimates settled; intervals for the middle of next quarter." :
            t < 1 ? shown + " of 400 rate scenarios drawn." : "Nine lanes priced; 400 rate scenarios drawn for Commit.");
        });
      })();

      /* Commit, the pairing: the totals arrive along the top, the rates down
         the side, and each scenario becomes one point. */
      (function () {
        var pe = el("pairs"), rx = pe.querySelectorAll("[data-a=\"rx\"] line"), ryy = pe.querySelectorAll("[data-a=\"ry\"] line"),
            pts = pe.querySelectorAll("[data-a=\"pts\"] circle"), star = pe.querySelector("[data-a=\"star\"]"), N = pts.length;
        plays.pairs = stage(A, pe, "pairs", 2800, function (t) {
          var shown = 0;
          for (var k = 0; k < N; k++) {
            var a = 0.35 * k / N, on = t >= a ? 1 : 0;
            rx[k].setAttribute("opacity", on); ryy[k].setAttribute("opacity", on);
            var b = 0.4 + 0.5 * k / N, p = t >= b ? 1 : 0;
            pts[k].setAttribute("opacity", p);
            shown += p;
          }
          if (star) star.setAttribute("opacity", t >= 0.94 ? 1 : 0);
          readout("pairs", t < 0.4 ? "Scenarios arriving from Forecast and Price." : t < 1 ? shown + " of 400 pairs made." : "400 pairs, summed to the network.");
        });
      })();

      /* Commit, the solver: its own steps, replayed from the same inputs.
         If the lanes' wants at a price of zero fit the fleet, no price is
         needed and the promises only fill; otherwise each bar moves with the
         solver's bisection steps on lambda and stops at the plan. */
      (function () {
        var pe = pEl, bars = pe.querySelectorAll("[data-a=\"px\"]"), vals = pe.querySelectorAll("[data-a=\"pv\"]");
        var S = solverSteps(run, D);
        function money2(v) { return v >= 10 ? K.money(v) : dollars2(v); }
        function showX(x) {
          for (var j = 0; j < bars.length; j++) {
            var i = +bars[j].getAttribute("data-i");
            bars[j].setAttribute("x", K.f(pr.sc(x[i]) - 1.5));
          }
          for (var v = 0; v < vals.length; v++) {
            var iv2 = +vals[v].getAttribute("data-i");
            vals[v].textContent = K.int(x[iv2]) + " promised, forecast " + K.int(D.laneF[iv2].mean);
          }
        }
        var finalText = !S ? K.int(D.committed) + " of " + K.int(D.fleet) + " promised, by the exact dynamic program."
          : !S.bound ? "No price needed: at λ = $0 the lanes ask for " + K.int(S.steps[0].tot) + " of " + K.int(D.fleet) + "."
          : "Settled after " + S.total + " bisection steps: λ = " + money2(D.lam) + " a truckload, " + K.int(D.committed) + " of " + K.int(D.fleet) + " promised.";
        plays.commit = stage(A, pe, "commit", !S ? 1 : S.bound ? 3400 : 1600, function (t) {
          if (!S || t >= 1) { showX(D.x); readout("commit", finalText); return; }
          if (!S.bound) {
            var u = ease(t);
            showX(D.x.map(function (v) { return Math.round(v * u); }));
            readout("commit", "Filling the promises. " + finalText);
            return;
          }
          var n = S.steps.length, j = Math.min(n - 1, Math.floor(t * n)), st = S.steps[j];
          showX(st.x);
          readout("commit", "Step " + j + " of " + S.total + ": at λ = " + money2(st.price) + " a truckload the lanes ask for " + K.int(st.tot) + " of " + K.int(D.fleet) + ".");
        });
      })();

      /* Dispatch: the week's clock runs Monday 00:00 to the end of Sunday and
         the trucks drive it, still while they rest or load. A load picked up
         late in the week may unload after it; the readout says where it is. */
      (function () {
        var we = el("week"), svg = we.querySelector("svg"), clockT = svg.querySelector("[data-a=\"clock\"]"), tk = {};
        svg.querySelectorAll("[data-tk]").forEach(function (n) { tk[n.getAttribute("data-tk")] = n; });
        var loadedLegs = 0;
        D.tractors.forEach(function (tr) { tr.legs.forEach(function (lg) { if (lg.kind === "loaded") loadedLegs++; }); });
        /* Trucks parked in a city line up in a small grid under it (over it
           for the two border towns, whose names or the map's edge sit below).
           A truck keeps its slot for as long as it stays, so another truck's
           arrival or departure does not move it. */
        var gap = wk.narrow ? 6 : 7, slotOf = {}, lastT = -1;
        function cityXY(c) { var q = D.cities[c]; return [wk.X(q.lon), wk.Y(q.lat)]; }
        function clauses(n, what) { return n > 0 ? " " + cap(word(n)) + (n === 1 ? " load is " : " loads are ") + what + "." : ""; }
        plays.dispatch = stage(A, we, "dispatch", 10000, function (t) {
          var hour = t * 168, up = 0, done = 0, lm = 0, em = 0, road = 0, rest = 0, dock = 0;
          if (t < lastT) slotOf = {};
          lastT = t;
          var ats = D.tractors.map(function (tr) {
            var at = truckAt(tr, hour);
            /* At a dock is in the city, with the trucks parked there. */
            if (at.leg && at.state === "parked" && (at.f <= 0 || at.f >= 1)) at = { city: at.f <= 0 ? at.leg.from : at.leg.to, state: "parked" };
            return at;
          });
          D.tractors.forEach(function (tr, j) {
            var s0 = slotOf[tr.id];
            if (s0 && (ats[j].leg || s0.city !== ats[j].city)) delete slotOf[tr.id];
          });
          D.tractors.forEach(function (tr, j) {
            if (ats[j].leg || slotOf[tr.id]) return;
            var used = {}, k = 0;
            Object.keys(slotOf).forEach(function (id) { if (slotOf[id].city === ats[j].city) used[slotOf[id].k] = true; });
            while (used[k]) k++;
            slotOf[tr.id] = { city: ats[j].city, k: k };
          });
          D.tractors.forEach(function (tr, j) {
            var at = ats[j], g = tk[tr.id], x, y;
            if (at.leg) {
              var a = cityXY(at.leg.from), b = cityXY(at.leg.to);
              x = a[0] + (b[0] - a[0]) * at.f; y = a[1] + (b[1] - a[1]) * at.f;
            } else {
              var c = cityXY(at.city), k = slotOf[tr.id].k, dir = PARK_UP[at.city] ? -1 : 1;
              x = c[0] + ((k % 4) - 1.5) * gap; y = c[1] + dir * (9 + Math.floor(k / 4) * gap);
            }
            if (g) {
              g.setAttribute("transform", "translate(" + K.f(x) + " " + K.f(y) + ")");
              g.setAttribute("class", "sh-tk sh-tk--" + at.state);
            }
            tr.legs.forEach(function (lg) {
              var pr = progress(lg, hour);
              if (lg.kind === "loaded") {
                lm += lg.miles * pr.f;
                if (hour >= rollStart(lg)) up++;
                if (hour >= lg.endH) done++;
                else if (hour >= rollStart(lg)) {
                  if (pr.rolling) road++;
                  else if (hour >= rollEnd(lg)) dock++;
                  else rest++;
                }
              } else em += lg.miles * pr.f;
            });
          });
          var end = t >= 1;
          if (clockT) clockT.textContent = end ? "End of the week" : K.clock(hour);
          readout("dispatch", (end ? "End of the week" : K.clock(hour)) + ": " + K.int(up) + " of " + K.int(loadedLegs) + " loads picked up, " +
            K.int(done) + " unloaded; " + K.int(lm) + " miles loaded, " + K.int(em) + " empty" + (end ? " by the week's end." : ".") +
            (end ? clauses(road, "still on the road") + clauses(rest, "stopped for a rest on the way") + clauses(dock, "at the dock, unloading") : "") +
            (end && up < loadedLegs ? " " + cap(word(loadedLegs - up)) + (loadedLegs - up === 1 ? " more load is" : " more loads are") + " picked up after the week ends." : ""));
        });
      })();

      host.querySelectorAll("[data-replay]").forEach(function (b) {
        b.addEventListener("click", function () { if (A.dead) return; var p = plays[b.getAttribute("data-replay")]; if (p) p(); });
      });
      host.querySelectorAll("[data-hold]").forEach(function (b) {
        var key = b.getAttribute("data-hold"), p = plays[key];
        if (!p || !p.toggle) return;
        p.onchange = function () {
          if (A.dead) return;
          var show = p.playing();
          /* Hand focus to the stage's replay button rather than lose it. */
          if (!show && document.activeElement === b) {
            var r = host.querySelector("[data-replay=\"" + key + "\"]");
            if (r) r.focus({ preventScroll: true });
          }
          b.hidden = !show;
          b.textContent = p.paused() ? "Resume the week" : "Pause the week";
        };
        p.onchange();
        b.addEventListener("click", function () { if (!A.dead) p.toggle(); });
      });

      /* The long arrows, measured from where the objects actually sit; again
         once the typeface has loaded and moved them. */
      setupFlow(host, A);
      drawRail(host, A);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          if (A.dead) return;
          drawRail(host, A);
          if (A.flow && A.flow.remeasure) A.flow.remeasure();
        });
      }
      /* Readouts rewrap as their numbers change and move the objects below
         them; measure the arrows again once the diagram's size settles. */
      if (typeof ResizeObserver !== "undefined") {
        var diaEl = host.querySelector(".sh-dia"), lastSize = "", rtm = 0;
        var ro = new ResizeObserver(function () {
          clearTimeout(rtm);
          rtm = setTimeout(function () {
            if (A.dead || !diaEl) return;
            var r = diaEl.getBoundingClientRect(), key = Math.round(r.width) + "x" + Math.round(r.height);
            if (key !== lastSize) { lastSize = key; drawRail(host, A); }
          }, 160);
          A.timers.push(rtm);
        });
        if (diaEl) { ro.observe(diaEl); A.obs.push(ro); }
      }
    }
  };
})();
