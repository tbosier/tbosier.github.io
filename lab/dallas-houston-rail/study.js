/* The Dallas-Houston rail study: figures and the sandbox.

   Every number the figures draw comes from window.LAB_HSR, which is generated
   from the model's results.json, so a re-run of the model regenerates every
   figure. The sandbox is the exception: its defaults are the original
   back-of-envelope, and its running-cost formula is stated where it is used.
   No innerHTML touches any text. */
(function () {
  "use strict";
  var D = window.LAB_HSR;

  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, parent) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function el(tag, cls, text, parent) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }
  function txt(parent, x, y, s, cls, anchor) {
    var t = svg("text", { x: x, y: y, "class": cls || "fg__tick" }, parent);
    if (anchor) t.setAttribute("text-anchor", anchor);
    t.textContent = s;
    return t;
  }
  var $ = function (s) { return document.querySelector(s); };

  /* Figures are drawn at the width they are shown, so their text stays at its
     set size on a phone instead of shrinking with the viewBox. Below 520px
     the row labels move above their lines. */
  function widthOf(host) { return Math.round(Math.min(640, Math.max(300, host.clientWidth || 640))); }

  function f(x, d) { return Number(x).toFixed(d == null ? 1 : d); }
  function pct(p) {
    if (p < 0.001) return "under 0.1%";
    if (p > 0.999) return "over 99.9%";
    if (p < 0.01) return f(p * 100, 1) + "%";
    return Math.round(p * 100) + "%";
  }

  /* A tooltip that belongs to one figure. Escape dismisses any that is open. */
  var TIPS = [];
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") TIPS.forEach(function (t) { t.close(); });
  });
  function tipFor(host) {
    var tip = el("div", "fg__tip", null, host);
    tip.setAttribute("aria-hidden", "true");
    /* The readout can be hovered: leaving a mark hides it after a short pause,
       and moving onto the readout keeps it open (WCAG 1.4.13). */
    var hideTimer = 0, onTip = false;
    tip.addEventListener("mouseenter", function () { onTip = true; clearTimeout(hideTimer); });
    tip.addEventListener("mouseleave", function () { onTip = false; tip.classList.remove("is-on"); });
    var api = {
      show: function (lines, x, y) {
        clearTimeout(hideTimer);
        while (tip.firstChild) tip.removeChild(tip.firstChild);
        lines.forEach(function (l, i) { el(i ? "span" : "b", null, l, tip); });
        var r = host.getBoundingClientRect();
        var left = Math.min(Math.max(x - r.left + 12, 0), r.width - 220);
        tip.style.left = left + "px";
        tip.style.top = (y - r.top + 12) + "px";
        tip.classList.add("is-on");
      },
      hide: function () {
        clearTimeout(hideTimer);
        hideTimer = setTimeout(function () { if (!onTip) tip.classList.remove("is-on"); }, 250);
      },
      close: function () { clearTimeout(hideTimer); onTip = false; tip.classList.remove("is-on"); }
    };
    TIPS.push(api);
    return api;
  }

  /* A table under a figure, for anyone who would rather read numbers. */
  function table(host, head, rows, caption) {
    var det = el("details", "fg__table", null, host);
    el("summary", null, caption || "Read the numbers instead", det);
    var t = el("table", null, null, det);
    var tr = el("tr", null, null, el("thead", null, null, t));
    head.forEach(function (h) { el("th", null, h, tr); });
    var tb = el("tbody", null, null, t);
    rows.forEach(function (r) {
      var row = el("tr", null, null, tb);
      r.forEach(function (c) { el("td", null, c, row); });
    });
  }

  /* ---------------------------------------------------------------- dot + interval */
  /* rows: {label, lo, mid, hi, sub} - a point estimate is a dot, its 90%
     interval a line. `ref` draws one labelled vertical rule. */
  function dotInterval(host, rows, o) {
    var W = widthOf(host), narrow = W < 520;
    var rowH = narrow ? 50 : 34, T = 14, B = 34, L = narrow ? 10 : (o.left || 210), R = narrow ? 14 : 24;
    var H = T + B + rows.length * rowH;
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "group", "aria-label": o.aria }, host);
    var x0 = o.min, x1 = o.max;
    var X = function (v) { return L + (Math.min(Math.max(v, x0), x1) - x0) / (x1 - x0) * (W - L - R); };
    o.ticks.forEach(function (v) {
      svg("line", { x1: X(v), x2: X(v), y1: T - 4, y2: H - B + 4, "class": "fg__grid" }, s);
      txt(s, X(v), H - B + 18, o.tickFmt ? o.tickFmt(v) : String(v), "fg__tick", "middle");
    });
    txt(s, (L + W - R) / 2, H - 4, o.xlabel, "fg__axislabel", "middle");
    if (o.ref != null) {
      svg("line", { x1: X(o.ref), x2: X(o.ref), y1: T - 8, y2: H - B + 4, "class": "fg__ref" }, s);
      txt(s, X(o.ref) + 5, T - 1, o.refLabel, "fg__reflabel");
    }
    var tip = tipFor(host);
    rows.forEach(function (r, i) {
      var y = narrow ? T + i * rowH + 38 : T + i * rowH + rowH / 2;
      var g = svg("g", { "class": "fg__row", tabindex: "0", role: "img" }, s);
      if (narrow) {
        txt(g, L, y - 24, r.label, "fg__rowlabel");
        if (r.sub) txt(g, L, y - 11, r.sub, "fg__rowsub");
      } else {
        txt(g, L - 12, y + 3, r.label, "fg__rowlabel", "end");
        if (r.sub) txt(g, L - 12, y + 15, r.sub, "fg__rowsub", "end");
      }
      if (r.lo != null && r.hi != null) {
        svg("line", { x1: X(r.lo), x2: X(r.hi), y1: y, y2: y, "class": "fg__iv" }, g);
        if (r.lo < x0) txt(g, X(x0) + 2, y - 6, "< " + o.fmt(r.lo), "fg__clip");
        if (r.hi > x1) txt(g, X(x1) - 2, y - 6, o.fmt(r.hi) + " >", "fg__clip", "end");
      }
      svg("circle", { cx: X(r.mid), cy: y, r: 4.5, "class": r.observed ? "fg__obs" : "fg__dot" }, g);
      svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, "class": "fg__hit" }, g);
      var lines = [r.label + (r.sub ? ", " + r.sub : ""),
        r.lo != null ? "median " + o.fmt(r.mid) + ", 90% interval " + o.fmt(r.lo) + " to " + o.fmt(r.hi)
                     : (r.observed ? "observed " : "") + o.fmt(r.mid)];
      if (r.note) lines.push(r.note);
      g.setAttribute("aria-label", lines.join(". "));
      var on = function (ev) {
        var bb = ev.type === "focus" ? g.getBoundingClientRect() : null;
        tip.show(lines, bb ? bb.left + bb.width / 2 : ev.clientX, bb ? bb.top + 10 : ev.clientY);
      };
      g.addEventListener("mousemove", on);
      g.addEventListener("focus", on);
      g.addEventListener("mouseleave", tip.hide);
      g.addEventListener("blur", tip.hide);
    });
    table(host, ["", "5th pct", "median", "95th pct"], rows.map(function (r) {
      return [r.label + (r.sub ? " (" + r.sub + ")" : ""),
        r.lo != null ? o.fmt(r.lo) : "", o.fmt(r.mid), r.hi != null ? o.fmt(r.hi) : ""];
    }));
  }

  /* ---------------------------------------------------------------- fig: market */
  function figMarket() {
    var host = $("[data-fig=market]");
    if (!host) return;
    var b = D.baselines, m = D.main;
    var car = D.parameters.filter(function (p) { return p.name === "car_trips_2025"; })[0];
    var rows = [
      { label: "Driving, Dallas–Houston", sub: "person trips, 2025", lo: D.inputs.car_trips_m_q05, mid: D.inputs.car_trips_m_median, hi: D.inputs.car_trips_m_q95,
        note: "Estimated: FHWA NextGen NHTS 9.8M (2022) and L.E.K. 15.0M (2017). " + (car ? car.distribution : "") },
      { label: "Flying, Dallas–Houston", sub: "local passengers, 2025", mid: D.inputs.air_od_m_2025, observed: true,
        note: "Observed: DOT Consumer Airfare Report, " + Math.round(D.inputs.air_per_day_2025).toLocaleString("en-US") + " a day both ways" },
      { label: "Rail riders, diversion model", sub: "year 10 of service", lo: m.S1_rate_7.riders_y10[0], mid: m.S1_rate_7.riders_y10[1], hi: m.S1_rate_7.riders_y10[2] },
      { label: "Rail riders, reference class", sub: "sponsor forecast × rail track record", lo: m.S2_rate_7.riders_y10[0], mid: m.S2_rate_7.riders_y10[1], hi: m.S2_rate_7.riders_y10[2] },
      { label: "Rail riders, sponsor forecast", sub: "L.E.K., taken at face value", mid: b.sponsor_face_value_30b.riders_y10[1],
        note: "6.5M in 2029 rising to 13.6M in 2050 (FEIS App. J); shown in the same year of service" }
    ];
    dotInterval(host, rows, {
      min: 0, max: 18, ticks: [0, 3, 6, 9, 12, 15, 18], xlabel: "million one-way trips a year", left: 250,
      fmt: function (v) { return f(v, 1) + "M"; },
      aria: "Dot and interval chart. Driving trips between Dallas and Houston are about 9 to 16.5 million a year; " +
            "flying is 0.66 million; modelled rail ridership is a few million."
    });
  }

  /* ---------------------------------------------------------------- fig: air share */
  function figAir() {
    var host = $("[data-fig=air]");
    if (!host) return;
    var C = D.air_curve, c = C.curve;
    var W = widthOf(host), H = W < 520 ? 300 : 320, L = 44, R = 12, T = 16, B = 44;
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "group",
      "aria-label": "Rail's share of the air-plus-rail market falls as rail journey time rises, from about 90% at 2 hours to about 60% at 3 to 3.5 hours. Dallas-Houston at 1.4 hours lies below every observed pair." }, host);
    var X = function (t) { return L + (t - 1.2) / (3.8 - 1.2) * (W - L - R); };
    var Y = function (p) { return T + (1 - p) * (H - T - B); };
    [0, 0.25, 0.5, 0.75, 1].forEach(function (p) {
      svg("line", { x1: L, x2: W - R, y1: Y(p), y2: Y(p), "class": "fg__grid" }, s);
      txt(s, L - 8, Y(p) + 3, Math.round(p * 100) + "%", "fg__tick", "end");
    });
    (W < 520 ? [1.5, 2.5, 3.5] : [1.5, 2, 2.5, 3, 3.5]).forEach(function (t) {
      txt(s, X(t), H - B + 18, f(t, 1) + " h", "fg__tick", "middle");
    });
    txt(s, (L + W - R) / 2, H - 6, "rail journey time, terminal to terminal", "fg__axislabel", "middle");
    /* extrapolation zone: below the shortest observed pair */
    var tmin = Math.min.apply(null, C.points.map(function (p) { return p.rail_time_h; }));
    svg("rect", { x: X(1.2), y: T, width: X(tmin) - X(1.2), height: H - T - B, "class": "fg__zone" }, s);
    txt(s, X(1.2) + 6, Y(0.42), "no observed pair", "fg__zonelabel");
    txt(s, X(1.2) + 6, Y(0.42) + 12, "this fast", "fg__zonelabel");
    var band = "M" + c.T.map(function (t, i) { return X(t) + "," + Y(c.hi[i]); }).join("L") +
               "L" + c.T.slice().reverse().map(function (t, i) { var j = c.T.length - 1 - i; return X(t) + "," + Y(c.lo[j]); }).join("L") + "Z";
    svg("path", { d: band, "class": "fg__band" }, s);
    svg("path", { d: "M" + c.T.map(function (t, i) { return X(t) + "," + Y(c.mid[i]); }).join("L"), "class": "fg__line" }, s);
    var tip = tipFor(host);
    C.points.forEach(function (p) {
      var g = svg("g", { tabindex: "0", "class": "fg__row", role: "img" }, s);
      svg("circle", { cx: X(p.rail_time_h), cy: Y(p.rail_share_air_rail), r: 4.5, "class": "fg__obs" }, g);
      svg("circle", { cx: X(p.rail_time_h), cy: Y(p.rail_share_air_rail), r: 12, "class": "fg__hit" }, g);
      var lines = [p.city_pair + ", " + p.year, f(p.rail_time_h, 2) + " h, rail " + Math.round(p.rail_share_air_rail * 100) + "% of air + rail"];
      g.setAttribute("aria-label", lines.join(". "));
      var on = function (ev) { var bb = g.getBoundingClientRect(); tip.show(lines, ev.clientX || bb.left, ev.clientY || bb.top); };
      g.addEventListener("mousemove", on); g.addEventListener("focus", on);
      g.addEventListener("mouseleave", tip.hide); g.addEventListener("blur", tip.hide);
    });
    /* Dallas-Houston: 1.4 h in the timetable, up to 2.15 h with the access penalty */
    var dh = C.at_dallas_houston;
    svg("line", { x1: X(1.4), x2: X(2.15), y1: Y(0.08), y2: Y(0.08), "class": "fg__iv" }, s);
    svg("circle", { cx: X(1.4), cy: Y(0.08), r: 4.5, "class": "fg__dot" }, s);
    if (W < 520) {
      txt(s, X(1.4), Y(0.08) - 22, "Dallas–Houston: 1.4 h, up to 2.15 h", "fg__annot");
      txt(s, X(1.4), Y(0.08) - 10, "with the trip to the Houston station", "fg__annot");
    } else {
      txt(s, X(1.4), Y(0.08) - 10, "Dallas–Houston: 1.4 h, up to 2.15 h with the trip to the Houston station", "fg__annot");
    }
    table(host, ["city pair", "year", "rail time (h)", "rail share of air + rail"], C.points.map(function (p) {
      return [p.city_pair, String(p.year), f(p.rail_time_h, 2), Math.round(p.rail_share_air_rail * 100) + "%"];
    }).concat(Object.keys(dh).map(function (k) {
      return ["Dallas–Houston, model", "", k.slice(1).replace("_", "."), Math.round(dh[k][1] * 100) + "% (90% interval " + Math.round(dh[k][0] * 100) + "–" + Math.round(dh[k][2] * 100) + "%)"];
    })));
  }

  /* ---------------------------------------------------------------- fig: three tests */
  function figTests() {
    var host = $("[data-fig=bcr]");
    if (host) {
      var m = D.main, b = D.baselines;
      var row = function (k, label, sub) { var v = m[k].bcr; return { label: label, sub: sub, lo: v[0], mid: v[1], hi: v[2], note: "chance the ratio exceeds 1: " + pct(m[k].P_V3_social) }; };
      dotInterval(host, [
        row("S1_rate_7", "Diversion model", "7% discount rate (USDOT, 2025)"),
        row("S2_rate_7", "Reference class", "7%"),
        row("S1_rate_3_1", "Diversion model", "3.1% (USDOT, 2023–24)"),
        row("S2_rate_3_1", "Reference class", "3.1%"),
        row("S2_rate_3_1_wider20", "Reference class", "3.1% and +20% wider benefits"),
        { label: "Sponsor forecast and fares, $30B", sub: "no overrun, 7%", lo: b.sponsor_face_value_30b.bcr[0], mid: b.sponsor_face_value_30b.bcr[1], hi: b.sponsor_face_value_30b.bcr[2],
          note: "chance the ratio exceeds 1: " + pct(b.sponsor_face_value_30b.P_V3_social) },
        { label: "The same, fares as 2017 dollars", sub: "no overrun, 7%", lo: b.sponsor_face_value_30b_fare_2017_dollars.bcr[0], mid: b.sponsor_face_value_30b_fare_2017_dollars.bcr[1], hi: b.sponsor_face_value_30b_fare_2017_dollars.bcr[2],
          note: "chance the ratio exceeds 1: " + pct(b.sponsor_face_value_30b_fare_2017_dollars.P_V3_social) }
      ], { min: 0, max: 2.4, ticks: [0, 0.5, 1, 1.5, 2], ref: 1, refLabel: "benefits = costs", left: 250,
        xlabel: "benefit-cost ratio (benefits less running costs, over capital)", fmt: function (v) { return f(v, 2); },
        aria: "Benefit-cost ratios. Every scenario's median is below 1; only the most generous combinations reach 1 inside their 90% interval." });
    }
    var host2 = $("[data-fig=opratio]");
    if (host2) {
      var m2 = D.main;
      var r2 = function (k, label) { var v = m2[k].op_ratio_y10; return { label: label, sub: "year 10 of service", lo: v[0], mid: v[1], hi: v[2], note: "chance fares cover operations over the life: " + pct(m2[k].P_V1_operating) }; };
      dotInterval(host2, [r2("S1_rate_7", "Diversion model"), r2("S2_rate_7", "Reference class"),
        { label: "Sponsor forecast", sub: "face value", lo: D.baselines.sponsor_face_value_30b.op_ratio_y10[0], mid: D.baselines.sponsor_face_value_30b.op_ratio_y10[1], hi: D.baselines.sponsor_face_value_30b.op_ratio_y10[2] }
      ], { min: 0, max: 4, ticks: [0, 1, 2, 3, 4], ref: 1, refLabel: "revenue covers running costs", left: 250,
        xlabel: "revenue ÷ operating and maintenance cost", fmt: function (v) { return f(v, 2); },
        aria: "Operating ratio. The medians sit near 1: fares roughly cover running the trains, with wide uncertainty." });
    }
  }

  /* ---------------------------------------------------------------- fig: frontier */
  var STEPS = [0.04, 0.14, 0.28, 0.46, 0.66, 0.88];   /* alpha of the data hue over paper */
  var BINS = [0.05, 0.25, 0.5, 0.75, 0.95];
  function bin(p) { for (var i = 0; i < BINS.length; i++) if (p < BINS[i]) return i; return BINS.length; }

  var FRONTIER_STATE = { S: "S1", test: "P_V3_7pct" };   /* survives a redraw */
  function figFrontier() {
    var host = $("[data-fig=frontier]");
    if (!host) return;
    var state = FRONTIER_STATE;
    var LABEL = { P_V2: "pays for itself, no public money", P_V3_7pct: "benefits exceed costs at 7%", P_V3_3_1pct: "benefits exceed costs at 3.1%", P_V1: "revenue covers running costs" };
    var ctl = el("div", "fg__ctl", null, host);
    var g1 = el("div", "fg__seg", null, ctl); g1.setAttribute("role", "group"); g1.setAttribute("aria-label", "Test");
    var g2 = el("div", "fg__seg", null, ctl); g2.setAttribute("role", "group"); g2.setAttribute("aria-label", "Demand structure");
    var plot = el("div", "fg__plot", null, host);
    var tip = tipFor(host);
    var tableHost = el("div", null, null, host);
    function btn(group, label, key, val) {
      var b = el("button", "fg__btn", label, group);
      b.type = "button";
      b.addEventListener("click", function () { state[key] = val; draw(); });
      b._k = key; b._v = val;
      return b;
    }
    var buttons = [
      btn(g1, "Benefits > costs, 7%", "test", "P_V3_7pct"), btn(g1, "Benefits > costs, 3.1%", "test", "P_V3_3_1pct"),
      btn(g1, "No public money", "test", "P_V2"), btn(g1, "Revenue covers running", "test", "P_V1"),
      btn(g2, "Diversion model", "S", "S1"), btn(g2, "Reference class", "S", "S2")
    ];
    function draw() {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(state[b._k] === b._v)); });
      while (plot.firstChild) plot.removeChild(plot.firstChild);
      while (tableHost.firstChild) tableHost.removeChild(tableHost.firstChild);
      var F = D.frontier[state.S], cap = F.capex_b, mul = F.demand_mult;
      var W = widthOf(host), H = W < 520 ? 320 : 360, L = W < 520 ? 58 : 70, R = 8, T = 12, B = 46;
      var cw = (W - L - R) / cap.length, ch = (H - T - B) / mul.length;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img",
        "aria-label": "Heat map of the probability that the line " + LABEL[state.test] + ", by capital cost (across) and ridership (up). Darker is more likely." }, plot);
      var byKey = {};
      F.cells.forEach(function (c) { byKey[c.capex_b + "|" + c.demand_mult] = c; });
      mul.forEach(function (m, j) {
        var c0 = byKey[cap[0] + "|" + m];
        txt(s, L - 8, H - B - (j + 0.5) * ch + 3, f(c0.riders_y10_median, 1) + "M", "fg__tick", "end");
        cap.forEach(function (k, i) {
          var c = byKey[k + "|" + m], p = c[state.test];
          var r = svg("rect", { x: L + i * cw + 1, y: H - B - (j + 1) * ch + 1, width: cw - 2, height: ch - 2,
            "class": "fg__cell", "fill-opacity": STEPS[bin(p)] }, s);
          r.addEventListener("mousemove", function (ev) {
            tip.show(["$" + k + "B, " + f(c.riders_y10_median, 1) + "M riders a year",
              "chance it " + LABEL[state.test] + ": " + pct(p)], ev.clientX, ev.clientY);
          });
          r.addEventListener("mouseleave", tip.hide);
        });
      });
      var every = W < 520 ? 20 : 10;
      cap.forEach(function (k, i) { if (k % every === 0) txt(s, L + (i + 0.5) * cw, H - B + 16, "$" + k + "B", "fg__tick", "middle"); });
      txt(s, (L + W - R) / 2, H - 8, "capital cost as built, 2024 dollars", "fg__axislabel", "middle");
      var yl = txt(s, 14, (T + H - B) / 2, "riders a year (median), year 10", "fg__axislabel", "middle");
      yl.setAttribute("transform", "rotate(-90 14 " + (T + H - B) / 2 + ")");
      /* where the central estimate sits */
      var mm = D.main[state.S + "_rate_7"];
      var cx = L + (mm.capex_b[1] - cap[0] + 1.25) / (cap[cap.length - 1] - cap[0] + 2.5) * (W - L - R);
      var ri = mul.map(function (m) { return byKey[cap[0] + "|" + m].riders_y10_median; });
      var jy = 0; for (var q = 0; q < ri.length - 1; q++) if (mm.riders_y10[1] >= ri[q]) jy = q + (mm.riders_y10[1] - ri[q]) / (ri[q + 1] - ri[q]);
      var cy = H - B - (Math.min(jy, mul.length - 1) + 0.5) * ch;
      svg("circle", { cx: cx, cy: cy, r: 7, "class": "fg__here" }, s);
      txt(s, cx - 11, cy + 4, "central estimate", "fg__herelabel", "end");
      /* key */
      var key = el("div", "fg__key", null, plot);
      var labels = ["under 5%", "5–25%", "25–50%", "50–75%", "75–95%", "over 95%"];
      STEPS.forEach(function (a, i) {
        var it = el("span", "fg__keyitem", null, key);
        var sw = el("span", "fg__sw", null, it); sw.style.opacity = String(a + 0.0);
        el("span", null, labels[i], it);
      });
      table(tableHost, ["capital cost"].concat(mul.map(function (m) { return f(byKey[cap[0] + "|" + m].riders_y10_median, 1) + "M riders"; })),
        cap.map(function (k) { return ["$" + k + "B"].concat(mul.map(function (m) { return pct(byKey[k + "|" + m][state.test]); })); }),
        "Read the probabilities instead");
    }
    draw();
  }

  /* ---------------------------------------------------------------- fig: tornado */
  function figTornado() {
    var host = $("[data-fig=tornado]");
    if (!host) return;
    var T0 = D.tornado_bcr, rows = T0.rows.slice(0, 9);
    var NAMES = {
      car_div_share: "share of drivers who switch", fare_elasticity: "fare sensitivity", capex_overrun: "cost overrun",
      car_trips_2025: "size of the driving market", market_growth: "travel growth", capex_estimate_b: "cost estimate",
      induced_share: "new trips the line creates", build_years: "years to build", start_lag: "years before construction",
      access_penalty_h: "time to reach the Houston station", om_train_mile: "cost per train-mile",
      om_infra_per_mile_m: "track upkeep per mile", car_occupancy: "people per car", crash_cost_per_vmt: "crash cost per mile",
      min_trains_day_dir: "minimum trains a day", air_od_2025: "air market", wacc_real: "cost of capital",
      om_per_pax: "cost per passenger", ancillary_share: "ancillary revenue", value_capture_pv_b: "station development",
      trainset_cost_m: "train price", kwh_per_seat_km: "energy use", power_price_mwh: "power price"
    };
    var W = widthOf(host), narrow = W < 520;
    var rowH = narrow ? 40 : 30, T = 18, B = 34, L = narrow ? 12 : 230, R = narrow ? 14 : 30;
    var H = T + B + rows.length * rowH;
    var lo = Math.min.apply(null, rows.map(function (r) { return Math.min(r.outcome_at_lo, r.outcome_at_hi); }));
    var hi = Math.max.apply(null, rows.map(function (r) { return Math.max(r.outcome_at_lo, r.outcome_at_hi); }));
    lo = Math.min(lo, T0.median) - 0.02; hi = Math.max(hi, T0.median) + 0.02;
    var X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - R); };
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "What moves the benefit-cost ratio most: the share of drivers who switch, fare sensitivity and cost overrun lead. No single input, moved across its range, lifts the median ratio near 1." }, host);
    [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4].forEach(function (v) {
      if (v < lo || v > hi) return;
      svg("line", { x1: X(v), x2: X(v), y1: T - 4, y2: H - B + 4, "class": "fg__grid" }, s);
      txt(s, X(v), H - B + 18, f(v, 2), "fg__tick", "middle");
    });
    svg("line", { x1: X(T0.median), x2: X(T0.median), y1: T - 10, y2: H - B + 4, "class": "fg__ref" }, s);
    txt(s, X(T0.median) + 4, T - 6, "median " + f(T0.median, 2), "fg__reflabel");
    txt(s, (L + W - R) / 2, H - 4, "median benefit-cost ratio at 7%, diversion model", "fg__axislabel", "middle");
    rows.forEach(function (r, i) {
      var y = narrow ? T + i * rowH + 28 : T + i * rowH + rowH / 2;
      if (narrow) txt(s, L, y - 12, NAMES[r.param] || r.param, "fg__rowlabel");
      else txt(s, L - 10, y + 4, NAMES[r.param] || r.param, "fg__rowlabel", "end");
      svg("line", { x1: X(r.outcome_at_lo), x2: X(r.outcome_at_hi), y1: y, y2: y, "class": "fg__iv" }, s);
      svg("circle", { cx: X(r.outcome_at_lo), cy: y, r: 3.5, "class": "fg__obs" }, s);
      svg("circle", { cx: X(r.outcome_at_hi), cy: y, r: 3.5, "class": "fg__dot" }, s);
    });
    table(host, ["input", "low value (5th pct)", "ratio at low", "high value (95th pct)", "ratio at high"], rows.map(function (r) {
      return [NAMES[r.param] || r.param, f(r.lo_value, 3), f(r.outcome_at_lo, 3), f(r.hi_value, 3), f(r.outcome_at_hi, 3)];
    }));
  }

  /* ---------------------------------------------------------------- fig: triangle */
  function figTriangle() {
    var host = $("[data-fig=triangle]");
    if (!host) return;
    var T = D.triangle;
    var rows = Object.keys(T).map(function (k) {
      var v = T[k];
      return { label: k.replace("-", "–"), sub: Math.round(v.route_miles) + " mi", lo: v.bcr[0], mid: v.bcr[1], hi: v.bcr[2],
        note: "riders, year 10: " + f(v.riders_y10[1], 1) + "M; chance benefits exceed costs: " + pct(v.P_V3) };
    });
    dotInterval(host, rows, { min: 0, max: 1.6, ticks: [0, 0.4, 0.8, 1.2, 1.6], ref: 1, refLabel: "benefits = costs", left: 200,
      xlabel: "benefit-cost ratio at 7%, each pair as a stand-alone line", fmt: function (v) { return f(v, 2); },
      aria: "Benefit-cost ratios for each Texas Triangle pair, USDOT convention. All medians are below 1; Austin-San Antonio is highest but rests on an assumption the model cannot support for short trips." });
  }

  /* ---------------------------------------------------------------- the sandbox */
  function sandbox() {
    var host = $("[data-sandbox]");
    if (!host) return;
    var inp = {};
    ["cpm", "riders", "fare", "rate", "years"].forEach(function (k) { inp[k] = host.querySelector("[name=" + k + "]"); });
    var out = {};
    ["capex", "rev", "debt", "om", "net", "fare_needed"].forEach(function (k) { out[k] = host.querySelector("[data-out=" + k + "]"); });
    var MILES = 240;
    function money(v) { var a = Math.abs(v), sgn = v < 0 ? "−" : ""; return sgn + "$" + (a >= 1e9 ? f(a / 1e9, 2) + "B" : f(a / 1e6, 0) + "M"); }
    function af(r, n) { return r < 1e-9 ? 1 / n : r / (1 - Math.pow(1 + r, -n)); }
    /* Running cost at the middle of each range the model samples
       (hsr_texas/src/hsr/params.py): track and structures $0.325M a route-mile,
       $45 a train-mile, $8 a passenger, at least 30 trains a day each way, and
       the trainsets ($75M each, 15 or more) replaced every 30 years, spread
       evenly here as an annual amount. Point values only. */
    function om(riders) {
      var trains = Math.max(30, riders / 365 / 2 / (376 * 0.7));
      return 0.325e6 * MILES + 45 * trains * 2 * 365 * MILES + 8 * riders + 15 * Math.max(1, trains / 36) * 75e6 / 30;
    }
    function run() {
      /* An empty field is not zero, and nothing past these limits means anything here. */
      var LIMIT = { cpm: 5000, riders: 200, fare: 5000, rate: 50, years: 200 };
      var bad = Object.keys(inp).some(function (k) {
        var raw = inp[k].value.trim(), v = Number(raw);
        return raw === "" || !isFinite(v) || v < 0 || v > LIMIT[k];
      });
      var cpm = +inp.cpm.value * 1e6, R = +inp.riders.value * 1e6, F = +inp.fare.value, r = +inp.rate.value / 100, n = +inp.years.value;
      bad = bad || n < 1;
      var capex = cpm * MILES, rev = R * F, debt = capex * af(r, n), o = om(R);
      var need = R > 0 ? (debt + o) / R : NaN;
      bad = bad || [capex, rev, debt, o].some(function (v) { return !isFinite(v); }) || (R > 0 && !isFinite(need));
      host.classList.toggle("is-bad", bad);
      if (bad) { Object.keys(out).forEach(function (k) { out[k].textContent = "n/a"; }); return; }
      out.capex.textContent = money(capex);
      out.rev.textContent = money(rev);
      out.debt.textContent = money(debt);
      out.om.textContent = money(o);
      out.net.textContent = money(rev - debt - o);
      out.fare_needed.textContent = R > 0 ? "$" + f(need, 0) : "n/a";
    }
    Object.keys(inp).forEach(function (k) { inp[k].addEventListener("input", run); });
    run();
  }

  /* Draw every figure into its host, keeping only the caption. On a resize
     that changes the width meaningfully, draw them again at the new width. */
  var FIGS = [figMarket, figAir, figTests, figFrontier, figTornado, figTriangle];
  function clearHosts() {
    TIPS = [];
    Array.prototype.forEach.call(document.querySelectorAll("[data-fig]"), function (h) {
      Array.prototype.slice.call(h.children).forEach(function (c) {
        if (!c.classList.contains("fg__cap")) h.removeChild(c);
      });
    });
  }
  function drawAll() {
    clearHosts();
    FIGS.forEach(function (fn) {
      try { fn(); } catch (err) { if (window.console) console.error("figure failed", err); }
    });
  }

  sandbox();
  if (!D) {
    Array.prototype.forEach.call(document.querySelectorAll("[data-fig]"), function (h) {
      el("p", "fg__missing", "The data for this figure did not load. The paper and results.json below carry the same numbers.", h);
    });
    return;
  }
  drawAll();
  var lastW = window.innerWidth, timer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (Math.abs(window.innerWidth - lastW) < 60) return;
      lastW = window.innerWidth;
      drawAll();
    }, 150);
  });
})();
