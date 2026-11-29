/* The live exhibit for Opinion 001, lifted from brain/brain.js so the essay
   can stand on its own page. Keep it in step with the opinions room there. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var REDUCED = false;
  try { REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  var TAU = Math.PI * 2;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp  = function (a, b, t) { return a + (b - a) * t; };
  var ease  = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* A seeded RNG. Seeding it rather than calling Math.random directly is
     what makes a draw reproducible: print the seed and the picture can be
     asked for again. See FIG 001. */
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

  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) el.setAttribute(k, attrs[k]);
    return el;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }


  /* Outside the brain there is one room and no router: start it now. */
  function register(name, h) { if (h && h.init) h.init(); }

  register("opinions", (function () {
    var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

    /* The numbers are not typed in. They are GENERATED from the same four
       terms the derivation takes apart, which is the only way the waterfall
       can be guaranteed to reconstruct the bar exactly, and the only honest
       way to claim a chart can explain itself. */
    var COMP = {
      a: { year: "2025", base: 392, trend: 9,
           promo: [0, 0, 0, 40, 0, 0, 0, 0, 0, 0, 85, 0] },
      b: { year: "2026", base: 430, trend: 11,
           promo: [0, 60, 0, 0, 0, 0, 0, 0, 0, 70, 0, 0] }
    };
    var SEASON = MONTHS.map(function (_, m) {
      return Math.round(70 * Math.sin(TAU * (m - 2) / 12));
    });

    function parts(key, m) {
      var c = COMP[key];
      return [
        { k: "baseline",    v: c.base,
          why: "what the warehouse does with nothing else happening" },
        { k: "trend",       v: c.trend * m,
          why: c.trend + " a month, compounding over " + m + " month" + (m === 1 ? "" : "s") },
        { k: "seasonality", v: SEASON[m],
          why: "month " + (m + 1) + " of the annual profile" },
        { k: "promotion",   v: c.promo[m],
          why: c.promo[m] ? "a promotion ran this month" : "none ran this month" }
      ];
    }
    function total(key, m) {
      return parts(key, m).reduce(function (s, p) { return s + p.v; }, 0);
    }

    var DATA = {
      a: MONTHS.map(function (_, m) { return total("a", m); }),
      b: MONTHS.map(function (_, m) { return total("b", m); })
    };
    var LABEL = { a: "FY 2025", b: "FY 2026" };
    var DUR = 380;             /* the number the essay commits to */

    var charts = [], range = "a";

    /* ---- the two charts (act one: transitions) ------------------------ */

    function chart(host, animated) {
      var W = 440, H = 250, L = 38, R = 10, T = 16, B = 30;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
      s.setAttribute("aria-label",
        "Bar chart, orders per month. Hovering a month reads out its value, " +
        "and activating one shows how it was calculated. " +
        (animated
          ? "When the range changes, the bars move to their new values."
          : "When the range changes, the chart repaints with no transition."));
      host.appendChild(s);

      /* BOTH charts get the hover readout and the drill-down. Only the
         transition differs, or this stops being a test of animation. */
      var tip = el("div", "tip");
      var tipV = el("b"); var tipT = document.createTextNode("");
      tip.appendChild(tipV); tip.appendChild(tipT);
      host.appendChild(tip);

      var hot = -1;
      function writeTip(i) {
        tipV.textContent = MONTHS[i] + " " + LABEL[range].slice(-4);
        tipT.nodeValue = bars[i].to + " orders";
      }

      var maxY = 760;
      var iw = W - L - R, ih = H - T - B;
      var band = iw / 12;
      var bw = band - 2;                       /* the 2px surface gap */
      var y0 = T + ih;
      var py = function (v) { return y0 - (v / maxY) * ih; };

      [0, 200, 400, 600].forEach(function (v) {
        s.appendChild(svg("line", { "class": "plot__grid", x1: L, x2: W - R, y1: py(v), y2: py(v) }));
        var t = svg("text", { "class": "plot__tick", x: L - 6, y: py(v) + 3, "text-anchor": "end" });
        t.textContent = v;
        s.appendChild(t);
      });
      s.appendChild(svg("line", { "class": "plot__axis", x1: L, x2: W - R, y1: y0, y2: y0 }));

      var bars = [], vlabels = [];
      MONTHS.forEach(function (m, i) {
        var x = L + i * band + 1;
        var p = svg("path", { "class": "bar" });
        s.appendChild(p);
        bars.push({ el: p, x: x, w: bw, v: 0, from: 0, to: 0 });

        if (i % 2 === 0) {
          var lt = svg("text", { "class": "plot__tick", x: x + bw / 2, y: y0 + 14, "text-anchor": "middle" });
          lt.textContent = m;
          s.appendChild(lt);
        }

        var vl = svg("text", { "class": "plot__vlabel", x: x + bw / 2, y: 0, "text-anchor": "middle" });
        s.appendChild(vl);
        vlabels.push(vl);

        var hit = svg("rect", { "class": "plot__hit", x: L + i * band, y: T, width: band, height: ih });
        /* Focusable, because "click the bar" cannot be the only way in. */
        hit.setAttribute("tabindex", "0");
        hit.setAttribute("role", "button");
        s.appendChild(hit);

        (function (idx) {
          function enter() {
            bars[idx].el.classList.add("is-hot");
            hot = idx;
            writeTip(idx);
            tip.classList.add("is-on");
            hit.setAttribute("aria-label",
              MONTHS[idx] + " " + LABEL[range].slice(-4) + ", " + bars[idx].to +
              " orders. Activate to see how this figure is calculated.");
          }
          function leave() {
            bars[idx].el.classList.remove("is-hot");
            hot = -1;
            tip.classList.remove("is-on");
          }
          hit.addEventListener("mouseenter", enter);
          hit.addEventListener("mousemove", function (ev) {
            var r = host.getBoundingClientRect();
            tip.style.left = (ev.clientX - r.left) + "px";
            tip.style.top  = (ev.clientY - r.top) + "px";
          });
          hit.addEventListener("mouseleave", leave);
          hit.addEventListener("focus", enter);
          hit.addEventListener("blur", leave);
          hit.addEventListener("click", function () { derive(idx); });
          hit.addEventListener("keydown", function (ev) {
            if (ev.key !== "Enter" && ev.key !== " ") return;
            ev.preventDefault();
            derive(idx);
          });
        })(i);
      });

      function d(b, v) {
        var y = py(v), r = Math.min(4, b.w / 2, Math.max(0, y0 - y));
        if (y >= y0) return "";
        return "M" + b.x + "," + y0 +
               "L" + b.x + "," + (y + r) +
               "Q" + b.x + "," + y + " " + (b.x + r) + "," + y +
               "L" + (b.x + b.w - r) + "," + y +
               "Q" + (b.x + b.w) + "," + y + " " + (b.x + b.w) + "," + (y + r) +
               "L" + (b.x + b.w) + "," + y0 + "Z";
      }

      function paintLabels(vals) {
        /* Selective direct labels: the extremes only. A number on every bar
           is a table pretending to be a chart. */
        var hi = vals.indexOf(Math.max.apply(null, vals));
        var lo = vals.indexOf(Math.min.apply(null, vals));
        vlabels.forEach(function (t, i) {
          if (i === hi || i === lo) {
            t.textContent = vals[i];
            t.setAttribute("y", py(vals[i]) - 5);
          } else {
            t.textContent = "";
          }
        });
      }

      var raf = 0;
      function set(vals, tween) {
        cancelAnimationFrame(raf);
        bars.forEach(function (b, i) { b.from = b.v; b.to = vals[i]; });
        if (hot >= 0) writeTip(hot);

        if (!tween || REDUCED) {
          bars.forEach(function (b) { b.v = b.to; b.el.setAttribute("d", d(b, b.v)); });
          paintLabels(vals);
          return;
        }

        var t0 = 0;
        (function step(ts) {
          if (!t0) t0 = ts;
          var k = clamp((ts - t0) / DUR, 0, 1), e = ease(k);
          bars.forEach(function (b) {
            b.v = lerp(b.from, b.to, e);
            b.el.setAttribute("d", d(b, b.v));
          });
          paintLabels(bars.map(function (b) { return Math.round(b.v); }));
          if (k < 1) raf = requestAnimationFrame(step);
          else paintLabels(vals);
        })(0);
      }

      function mark(i) {
        bars.forEach(function (b, j) { b.el.classList.toggle("is-picked", j === i); });
      }

      return { set: set, animated: animated, mark: mark };
    }

    /* ---- act two: taking one bar apart -------------------------------- */

    /* This is the part a BI tool will not do, and the reason the essay is
       not about transitions. The bar is decomposed into the four terms that
       produced it, in order, one at a time, landing exactly on the value the
       chart is already showing. */

    var box, plot, stepsEl, titleEl, dRaf = 0, picked = -1;

    function derive(m) {
      picked = m;
      charts.forEach(function (c) { c.mark(m); });

      var ps = parts(range, m);
      var tot = DATA[range][m];
      titleEl.textContent = MONTHS[m] + " " + COMP[range].year + ": " + tot + " orders";
      box.hidden = false;

      /* the arithmetic, as text, present whether or not anything animates */
      stepsEl.textContent = "";
      var run = 0;
      ps.forEach(function (p) {
        run += p.v;
        var dt = el("dt", null, p.k);
        var dd = el("dd");
        var sign = p.v < 0 ? "−" : "+";
        dd.appendChild(el("span", "deriv__v", sign + " " + Math.abs(p.v)));
        dd.appendChild(el("span", "deriv__run", "running " + run));
        dd.appendChild(el("span", "deriv__why", p.why));
        stepsEl.appendChild(dt);
        stepsEl.appendChild(dd);
      });
      var dt = el("dt", "is-total", "total");
      var dd = el("dd", "is-total");
      dd.appendChild(el("span", "deriv__v", String(tot)));
      dd.appendChild(el("span", "deriv__why", "which is the height of the bar you clicked"));
      stepsEl.appendChild(dt);
      stepsEl.appendChild(dd);

      drawWaterfall(ps, tot);
      box.scrollIntoView({ block: "nearest", behavior: REDUCED ? "auto" : "smooth" });
    }

    function drawWaterfall(ps, tot) {
      cancelAnimationFrame(dRaf);
      plot.textContent = "";

      var W = 760, H = 230, L = 44, R = 14, T = 26, B = 42;
      var iw = W - L - R, ih = H - T - B;
      var cols = ps.length + 1;
      var band = iw / cols, bw = Math.min(74, band - 18);
      var y0 = T + ih;

      /* scale to the tallest thing the waterfall ever reaches */
      var run = 0, peak = tot;
      ps.forEach(function (p) { run += p.v; peak = Math.max(peak, run); });
      var maxY = Math.ceil(peak * 1.12 / 100) * 100;
      var py = function (v) { return y0 - (v / maxY) * ih; };

      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img" });
      s.setAttribute("aria-label",
        "Waterfall. Each term is added in turn and the final column equals the bar's value. " +
        "The same figures are listed beneath.");
      plot.appendChild(s);

      [0, maxY / 2, maxY].forEach(function (v) {
        s.appendChild(svg("line", { "class": "plot__grid", x1: L, x2: W - R, y1: py(v), y2: py(v) }));
        var t = svg("text", { "class": "plot__tick", x: L - 6, y: py(v) + 3, "text-anchor": "end" });
        t.textContent = Math.round(v);
        s.appendChild(t);
      });
      s.appendChild(svg("line", { "class": "plot__axis", x1: L, x2: W - R, y1: y0, y2: y0 }));

      var steps = [];
      run = 0;
      ps.forEach(function (p, i) {
        var from = run, to = run + p.v;
        run = to;
        var x = L + i * band + (band - bw) / 2;

        var rect = svg("rect", {
          "class": "wf" + (p.v < 0 ? " wf--down" : ""),
          x: x.toFixed(1), width: bw.toFixed(1), y: py(from).toFixed(1), height: 0
        });
        s.appendChild(rect);

        var val = svg("text", { "class": "wf__val", x: (x + bw / 2).toFixed(1),
                                y: (py(Math.max(from, to)) - 7).toFixed(1), "text-anchor": "middle" });
        val.textContent = (p.v < 0 ? "−" : "+") + Math.abs(p.v);
        val.style.opacity = 0;
        s.appendChild(val);

        var name = svg("text", { "class": "wf__name", x: (x + bw / 2).toFixed(1),
                                 y: (y0 + 15).toFixed(1), "text-anchor": "middle" });
        name.textContent = p.k;
        name.style.opacity = 0;
        s.appendChild(name);

        var link = svg("line", { "class": "wf__link",
          x1: (x + bw).toFixed(1), x2: (x + band).toFixed(1),
          y1: py(to).toFixed(1), y2: py(to).toFixed(1) });
        link.style.opacity = 0;
        s.appendChild(link);

        steps.push({ rect: rect, val: val, name: name, link: link,
                     from: from, to: to, x: x });
      });

      /* the total: a full bar, drawn from zero, landing on the same value */
      var tx = L + ps.length * band + (band - bw) / 2;
      var trect = svg("rect", { "class": "wf wf--total", x: tx.toFixed(1),
                                width: bw.toFixed(1), y: py(0).toFixed(1), height: 0 });
      s.appendChild(trect);
      var tval = svg("text", { "class": "wf__val wf__val--total", x: (tx + bw / 2).toFixed(1),
                               y: (py(tot) - 7).toFixed(1), "text-anchor": "middle" });
      tval.textContent = "0";
      tval.style.opacity = 0;
      s.appendChild(tval);
      var tname = svg("text", { "class": "wf__name", x: (tx + bw / 2).toFixed(1),
                                y: (y0 + 15).toFixed(1), "text-anchor": "middle" });
      tname.textContent = "total";
      tname.style.opacity = 0;
      s.appendChild(tname);

      function place(st, k) {
        var a = py(st.from), b = py(st.from + (st.to - st.from) * k);
        st.rect.setAttribute("y", Math.min(a, b).toFixed(1));
        st.rect.setAttribute("height", Math.abs(b - a).toFixed(1));
      }

      if (REDUCED) {
        steps.forEach(function (st) {
          place(st, 1);
          st.val.style.opacity = 1; st.name.style.opacity = 1; st.link.style.opacity = 1;
        });
        trect.setAttribute("y", py(tot).toFixed(1));
        trect.setAttribute("height", (y0 - py(tot)).toFixed(1));
        tval.textContent = String(tot);
        tval.style.opacity = 1; tname.style.opacity = 1;
        return;
      }

      var STEP = 620, GROW = 440, t0 = 0;
      (function frame(ts) {
        if (!t0) t0 = ts;
        var t = ts - t0, done = true;

        steps.forEach(function (st, i) {
          var k = clamp((t - i * STEP) / GROW, 0, 1);
          place(st, ease(k));
          st.val.style.opacity = k > 0.35 ? 1 : 0;
          st.name.style.opacity = k > 0.1 ? 1 : 0;
          st.link.style.opacity = k >= 1 ? 1 : 0;
          if (k < 1) done = false;
        });

        var tk = clamp((t - steps.length * STEP) / GROW, 0, 1);
        var te = ease(tk);
        trect.setAttribute("y", py(tot * te).toFixed(1));
        trect.setAttribute("height", (y0 - py(tot * te)).toFixed(1));
        tval.textContent = String(Math.round(tot * te));
        tval.style.opacity = tk > 0.05 ? 1 : 0;
        tname.style.opacity = tk > 0.05 ? 1 : 0;
        if (tk < 1) done = false;

        if (!done) dRaf = requestAnimationFrame(frame);
      })(0);
    }

    function closeDeriv() {
      cancelAnimationFrame(dRaf);
      dRaf = 0;
      box.hidden = true;
      picked = -1;
      charts.forEach(function (c) { c.mark(-1); });
    }

    /* ---- wiring -------------------------------------------------------- */

    function table() {
      var host = $("[data-exh-table]");
      host.textContent = "";
      var t = document.createElement("table");
      var thead = document.createElement("thead");
      var hr = document.createElement("tr");
      ["Month", "FY 2025", "FY 2026"].forEach(function (h) { hr.appendChild(el("th", null, h)); });
      thead.appendChild(hr); t.appendChild(thead);
      var tb = document.createElement("tbody");
      MONTHS.forEach(function (m, i) {
        var tr = document.createElement("tr");
        tr.appendChild(el("td", null, m));
        tr.appendChild(el("td", null, String(DATA.a[i])));
        tr.appendChild(el("td", null, String(DATA.b[i])));
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      host.appendChild(t);
    }

    function apply(key, tween) {
      range = key;
      charts.forEach(function (c) { c.set(DATA[key], tween && c.animated); });
      $$("[data-range]").forEach(function (b) {
        var on = b.getAttribute("data-range") === key;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      /* If a bar is open, it has to re-derive: the same month in a different
         year is a different number with a different explanation. */
      if (picked >= 0) derive(picked);
    }

    return {
      init: function () {
        box     = $("[data-deriv]");
        plot    = $("[data-deriv-plot]");
        stepsEl = $("[data-deriv-steps]");
        titleEl = $("[data-deriv-title]");

        charts.push(chart($('[data-chart="static"]'), false));
        charts.push(chart($('[data-chart="animated"]'), true));
        table();
        apply("a", false);

        $$("[data-range]").forEach(function (b) {
          b.addEventListener("click", function () { apply(b.getAttribute("data-range"), true); });
        });
        $("[data-deriv-replay]").addEventListener("click", function () {
          if (picked >= 0) derive(picked);
        });
        $("[data-deriv-close]").addEventListener("click", closeDeriv);

        if (REDUCED) {
          var n = $("[data-op-rm]");
          n.textContent = "You have reduced motion switched on, so the two " +
            "charts above are now identical: same marks, same hover, no " +
            "transition. The derivation below arrives complete instead of a " +
            "term at a time. Which costs you most of my argument. The offer " +
            "stands, and the arithmetic is all still there in writing.";
          n.hidden = false;
        }
      },
      /* #/opinions is the index; #/opinions/002 is one piece. An id with no
         piece behind it lands on the index. */
      page: function (id) {
        var hit = null;
        $$("[data-op-piece]").forEach(function (p) {
          var me = p.getAttribute("data-op-piece") === id;
          p.hidden = !me;
          if (me) hit = p;
        });
        $("[data-op-index]").hidden = !!hit;
        /* Leaving 001 closes any open derivation. Only stopping the drawing
           left a half-built waterfall waiting there on the way back. */
        if (!hit || id !== "001") { if (box) closeDeriv(); else { cancelAnimationFrame(dRaf); dRaf = 0; } }
        return hit ? id : "";
      },
      exit: function () { if (box) closeDeriv(); else { cancelAnimationFrame(dRaf); dRaf = 0; } }
    };
  })());
})();
