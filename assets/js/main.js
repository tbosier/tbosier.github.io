/* =============================================================================
   Taylor Bosier — site behaviour
   Vanilla JS, no dependencies. Every animation degrades to "instantly done"
   when the visitor asks for reduced motion.
   ========================================================================== */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var prefersReduced = function () { return reduceMotion.matches; };

  /* --- Theme ------------------------------------------------------------ */
  /* The initial theme is applied by an inline script in <head> so the page
     never flashes the wrong colours. This only wires up the toggle. */

  function initTheme() {
    var toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;

    var system = window.matchMedia("(prefers-color-scheme: dark)");

    function label() {
      var dark = document.documentElement.getAttribute("data-theme") === "dark";
      toggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      toggle.setAttribute("aria-pressed", String(dark));
    }

    toggle.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
      label();
    });

    /* Follow the OS unless the visitor has made an explicit choice. */
    system.addEventListener("change", function (e) {
      var stored = null;
      try { stored = localStorage.getItem("theme"); } catch (err) { /* ignore */ }
      if (stored) return;
      document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
      label();
    });

    label();
  }

  /* --- Header: stuck state, scroll progress, back-to-top ---------------- */

  function initScrollChrome() {
    var header = document.querySelector(".site-header");
    var progress = document.querySelector(".progress-bar");
    var toTop = document.querySelector(".to-top");
    var ticking = false;

    function update() {
      var y = window.scrollY || document.documentElement.scrollTop;

      if (header) header.classList.toggle("is-stuck", y > 8);
      if (toTop) toTop.classList.toggle("is-shown", y > window.innerHeight * 0.6);

      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);
      }
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: prefersReduced() ? "auto" : "smooth" });
      });
    }

    update();
  }

  /* --- Mobile navigation ------------------------------------------------ */

  /* The width at which the horizontal nav gives way to the toggle. It has
     to match the media query in styles.css, so both read this one number
     — an earlier version hardcoded 720 in three places.

     976, not 720: laid out horizontally the masthead needs about 965px
     (brand + six links + the résumé button + the era switch + the theme
     toggle + two gutters). Below 720 it collapsed correctly, but between
     721 and 964 the desktop nav was still showing and did not fit — at
     iPad portrait, 945px of header in a 753px window, pushing the era and
     theme controls off the right edge with a horizontal scrollbar on the
     whole document. */
  var NAV_BREAK = 976;

  function initNavToggle() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    function close() {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) close();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > NAV_BREAK) close();
    });
  }

  /* --- Scroll reveal ---------------------------------------------------- */

  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (prefersReduced() || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    /* Stagger siblings inside a shared [data-stagger] parent. */
    document.querySelectorAll("[data-stagger]").forEach(function (group) {
      var step = parseInt(group.getAttribute("data-stagger"), 10) || 70;
      group.querySelectorAll(":scope > .reveal").forEach(function (el, i) {
        el.style.setProperty("--reveal-delay", i * step + "ms");
      });
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.1 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* --- Timeline spine draws itself as it scrolls into view -------------- */

  function initTimeline() {
    var timeline = document.querySelector(".timeline");
    if (!timeline) return;

    if (prefersReduced() || !("IntersectionObserver" in window)) {
      timeline.style.setProperty("--draw", 1);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        timeline.style.setProperty("--draw", 1);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });

    observer.observe(timeline);
  }

  /* --- Count-up metrics ------------------------------------------------- */

  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    function render(el, value) {
      var decimals = parseInt(el.getAttribute("data-decimals"), 10) || 0;
      var text = value.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
      el.textContent = (el.getAttribute("data-prefix") || "") + text + (el.getAttribute("data-suffix") || "");
    }

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (isNaN(target)) return;

      if (prefersReduced()) { render(el, target); return; }

      var duration = 1500;
      var start = null;

      function frame(now) {
        if (start === null) start = now;
        var t = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3); /* easeOutCubic */
        render(el, target * eased);
        if (t < 1) window.requestAnimationFrame(frame);
      }
      window.requestAnimationFrame(frame);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(run);
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    /* Zero a counter only if it is genuinely off-screen right now. Eagerly
       zeroing every one of them means any failure to animate -- a missed
       intersection, a throttled rAF, a viewport shorter than the metrics band
       -- leaves the visitor reading "0+" where a real number belongs. The
       markup ships with the true value, so the safe default is to leave it. */
    counters.forEach(function (el) {
      var box = el.getBoundingClientRect();
      var offscreen = box.bottom <= 0 || box.top >= (window.innerHeight || 0);
      if (offscreen) render(el, 0);
      observer.observe(el);
    });
  }

  /* --- Cursor spotlight on cards ---------------------------------------- */

  function initSpotlight() {
    if (prefersReduced()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(2) + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(2) + "%");
      });
    });
  }

  /* --- Active section + sliding nav indicator --------------------------- */

  function initSectionTracking() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav__link[href^="#"]'));
    var indicator = document.querySelector(".nav__indicator");
    if (!links.length) return;

    var sections = links
      .map(function (link) { return document.querySelector(link.getAttribute("href")); })
      .filter(Boolean);
    if (!sections.length) return;

    function moveIndicator(link) {
      if (!indicator || window.innerWidth <= NAV_BREAK) return;
      if (!link) { indicator.style.setProperty("--o", 0); return; }
      indicator.style.setProperty("--x", link.offsetLeft + "px");
      indicator.style.setProperty("--w", link.offsetWidth + "px");
      indicator.style.setProperty("--o", 1);
    }

    function setActive(id) {
      var current = null;
      links.forEach(function (link) {
        var match = link.getAttribute("href") === "#" + id;
        if (match) { link.setAttribute("aria-current", "true"); current = link; }
        else { link.removeAttribute("aria-current"); }
      });
      moveIndicator(current);
    }

    if (!("IntersectionObserver" in window)) return;

    /* Whichever tracked section covers the middle of the viewport wins. */
    var visible = new Map();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
        else visible.delete(entry.target.id);
      });

      var best = null;
      var bestRatio = 0;
      visible.forEach(function (ratio, id) {
        if (ratio > bestRatio) { bestRatio = ratio; best = id; }
      });
      if (best) setActive(best);
      else if (window.scrollY < 80) setActive("");
    }, { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] });

    sections.forEach(function (section) { observer.observe(section); });

    window.addEventListener("resize", function () {
      moveIndicator(document.querySelector('.nav__link[aria-current="true"]'));
    });
  }

  /* --- Routing: a pickup-and-delivery dispatch, solved live -------------- */
  /* A real (small) solve, not a scripted animation:
       1. an instance is generated — a depot, paired pickup/delivery orders,
          and a fleet;
       2. candidate routes (columns) are built by randomised cheapest-insertion
          respecting precedence, capacity and the range limit;
       3. a greedy pass covers every order with a disjoint subset of them
          (a heuristic: no dual bound, no optimality gap);
       4. the trucks drive the routes that were chosen.
     Distances are Euclidean over a board scaled to miles, and every number in
     the readout is measured off the same solution that is drawn. */

  function initRouting() {
    var root = document.querySelector("[data-routing]");
    if (!root) return;

    var canvas = root.querySelector(".routing__canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var assignCanvas = root.querySelector(".routing__assign");
    var actx = assignCanvas && assignCanvas.getContext ? assignCanvas.getContext("2d") : null;
    var AW = 0, AH = 0, adpr = 1;

    var views = Array.prototype.slice.call(root.querySelectorAll("[data-view]"));
    var panes = {
      map: root.querySelector('[data-pane="map"]'),
      data: root.querySelector('[data-pane="data"]'),
      assign: root.querySelector('[data-pane="assign"]')
    };
    var view = "map";
    var tableBody = root.querySelector("[data-driver-rows]");
    var orderBody = root.querySelector("[data-order-rows]");

    var stepEls = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var out = {};
    root.querySelectorAll("[data-stat]").forEach(function (el) {
      out[el.getAttribute("data-stat")] = el;
    });
    var replay = root.querySelector("[data-routing-replay]");

    /* Board is 1,200 x 680 miles; every distance below is in miles. */
    var MILES_W = 1200, MILES_H = 680;
    var MAX_RANGE = 2500, MIN_RANGE = 20;
    var CAPACITY = 3;              // orders on board at once
    var N_ORDERS = 11, N_TRUCKS = 4;
    var COLS_PER_ORDER = 20;   // columns seeded on each order

    var W = 0, H = 0, dpr = 1, C = {};

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#2b7fd4");
      C.strong = v("--brand-strong", "#1a63ad");
      C.ink = v("--ink", "#0d2436");
      C.muted = v("--ink-muted", "#557189");
      C.faint = v("--ink-faint", "#8aa2b6");
      C.line = v("--line", "#d9e6f2");
      C.surface = v("--bg-elevated", "#ffffff");
    }
    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(43,127,212," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }

    /* Each canvas is measured on its own: a hidden pane reports zero width, and
       bailing on the first one used to leave the other sized 0 and everything
       drawn crushed into the corner. */
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var any = false;

      var rect = canvas.getBoundingClientRect();
      if (rect.width) {
        W = rect.width; H = rect.height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        any = true;
      }

      if (assignCanvas) {
        var ar = assignCanvas.getBoundingClientRect();
        if (ar.width) {
          adpr = dpr;
          AW = ar.width; AH = ar.height;
          assignCanvas.width = Math.round(AW * adpr);
          assignCanvas.height = Math.round(AH * adpr);
          any = true;
        }
      }
      return any || W > 0;
    }

    var PAD = 26;
    function sx(mx) { return PAD + (mx / MILES_W) * (W - PAD * 2); }
    function sy(my) { return PAD + (my / MILES_H) * (H - PAD * 2); }

    /* ---- instance ----------------------------------------------------- */

    function mulberry32(seed) {
      return function () {
        seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    var depot, orders, drivers, columns, chosen, rng, seed = 1;

    function dist(a, b) {
      var dx = a.x - b.x, dy = a.y - b.y;
      return Math.sqrt(dx * dx + dy * dy);
    }

    /* Hours of service are carried on the driver and used to rank who gets the
       longest chain, not as a hard constraint: this model enforces precedence,
       capacity and range only. Time windows and service times are deliberately
       out of scope here rather than shown and quietly ignored. */
    var AVG_MPH = 52;

    function buildInstance() {
      rng = mulberry32(seed);
      depot = { x: MILES_W * 0.5, y: MILES_H * 0.5, depot: true };
      orders = [];
      drivers = [];

      for (var d0 = 0; d0 < N_TRUCKS; d0++) {
        drivers.push({
          id: d0,
          name: "D-" + (1400 + Math.floor(rng() * 500)),
          hos: Math.round((7.5 + rng() * 3.5) * 10) / 10,   // hours of service left
          x: Math.round(depot.x + (rng() - 0.5) * 120),
          y: Math.round(depot.y + (rng() - 0.5) * 120),
          route: null
        });
      }

      for (var i = 0; i < N_ORDERS; i++) {
        // Pickups spread over the board; each delivery is a plausible haul away.
        var p = {
          x: 90 + rng() * (MILES_W - 180),
          y: 70 + rng() * (MILES_H - 140)
        };
        var ang = rng() * Math.PI * 2;
        var len = 140 + rng() * 420;
        var dd = {
          x: Math.min(MILES_W - 70, Math.max(70, p.x + Math.cos(ang) * len)),
          y: Math.min(MILES_H - 60, Math.max(60, p.y + Math.sin(ang) * len))
        };
        var live = rng() < 0.45;
        var miles = dist(p, dd);
        orders.push({
          id: i, p: p, d: dd, miles: miles,
          live: live,
          driver: null
        });
      }
    }

    /* ---- 2. columns: randomised cheapest insertion --------------------- */
    /* A column is a feasible route: a stop sequence starting and ending at
       the depot, where every pickup precedes its delivery, the truck never
       holds more than CAPACITY orders, and the tour is within range. */

    function routeMiles(stops) {
      var total = dist(depot, stops[0].pt);
      for (var i = 1; i < stops.length; i++) total += dist(stops[i - 1].pt, stops[i].pt);
      return total + dist(stops[stops.length - 1].pt, depot);
    }

    function feasible(stops) {
      var load = 0, seen = {};
      for (var i = 0; i < stops.length; i++) {
        var s = stops[i];
        if (s.kind === "p") { load++; seen[s.order] = true; if (load > CAPACITY) return false; }
        else { if (!seen[s.order]) return false; load--; }
      }
      var m = routeMiles(stops);
      return m <= MAX_RANGE && m >= MIN_RANGE;
    }

    /* Seeded on a given order so that every order is covered by plenty of
       columns — otherwise the columns all overlap and no disjoint cover
       exists. Sizes are varied for the same reason. */
    function buildColumn(seedId, maxOrders) {
      var pool = [];
      for (var pi = 0; pi < orders.length; pi++) if (orders[pi].id !== seedId) pool.push(orders[pi]);

      var first = orders[seedId];
      var stops = [
        { kind: "p", order: first.id, pt: first.p },
        { kind: "d", order: first.id, pt: first.d }
      ];
      var members = [first.id];

      for (var attempt = 0; attempt < maxOrders - 1; attempt++) {
        if (!pool.length) break;
        var bestCost = Infinity, bestStops = null, bestIdx = -1;

        for (var oi = 0; oi < pool.length; oi++) {
          var o = pool[oi];
          // Try every ordered pair of insertion points for (pickup, delivery).
          for (var i = 0; i <= stops.length; i++) {
            for (var j = i; j <= stops.length; j++) {
              var cand = stops.slice();
              cand.splice(i, 0, { kind: "p", order: o.id, pt: o.p });
              cand.splice(j + 1, 0, { kind: "d", order: o.id, pt: o.d });
              if (!feasible(cand)) continue;
              var cost = routeMiles(cand);
              // A little noise so repeated columns are not all identical.
              cost *= 1 + (rng() - 0.5) * 0.06;
              if (cost < bestCost) { bestCost = cost; bestStops = cand; bestIdx = oi; }
            }
          }
        }
        if (!bestStops) break;
        stops = bestStops;
        members.push(pool[bestIdx].id);
        pool.splice(bestIdx, 1);
      }

      members.sort(function (a, b) { return a - b; });
      return { stops: stops, orders: members, miles: routeMiles(stops) };
    }

    /* ---- 3. greedy cover ------------------------------------------------ */
    /* Cheapest cost-per-newly-covered-order, repeated until every order is
       served or the fleet runs out. Columns that overlap an already-served
       order are skipped, so the result is a true partition of the orders --
       but greedily, with no LP relaxation and so no bound on how far off the
       optimum it lands. Solving the restricted master properly is what a
       solver is for; this is the browser-sized stand-in. */

    function selectColumns() {
      var covered = {}, picked = [], count = 0;

      while (picked.length < N_TRUCKS && count < N_ORDERS) {
        var best = null, bestRatio = Infinity;

        for (var i = 0; i < columns.length; i++) {
          var col = columns[i];
          var fresh = 0, clash = false;
          for (var k = 0; k < col.orders.length; k++) {
            if (covered[col.orders[k]]) { clash = true; break; }
            fresh++;
          }
          if (clash || !fresh) continue;
          var ratio = col.miles / fresh;
          if (ratio < bestRatio) { bestRatio = ratio; best = col; }
        }

        /* On the last truck, take everything still unserved rather than the
           cheapest disjoint column, otherwise the fleet can leave orders on
           the dock while a truck sits idle. */
        if (picked.length === N_TRUCKS - 1 && count < N_ORDERS) best = null;

        if (!best) {
          var left = [];
          for (var oi = 0; oi < orders.length; oi++) if (!covered[orders[oi].id]) left.push(orders[oi]);
          if (!left.length) break;
          best = routeOver(left);
          if (!best) break;
        }

        for (var k2 = 0; k2 < best.orders.length; k2++) {
          if (!covered[best.orders[k2]]) { covered[best.orders[k2]] = true; count++; }
        }
        picked.push(best);
      }
      return picked;
    }

    /* Cheapest-insertion over a specific set of orders, dropping any that
       cannot be served within range. */
    function routeOver(list) {
      var stops = [
        { kind: "p", order: list[0].id, pt: list[0].p },
        { kind: "d", order: list[0].id, pt: list[0].d }
      ];
      if (!feasible(stops)) return null;
      var members = [list[0].id];

      for (var n = 1; n < list.length; n++) {
        var o = list[n], bestCost = Infinity, bestStops = null;
        for (var i = 0; i <= stops.length; i++) {
          for (var j = i; j <= stops.length; j++) {
            var cand = stops.slice();
            cand.splice(i, 0, { kind: "p", order: o.id, pt: o.p });
            cand.splice(j + 1, 0, { kind: "d", order: o.id, pt: o.d });
            if (!feasible(cand)) continue;
            var cost = routeMiles(cand);
            if (cost < bestCost) { bestCost = cost; bestStops = cand; }
          }
        }
        if (bestStops) { stops = bestStops; members.push(o.id); }
      }
      members.sort(function (a, b) { return a - b; });
      return { stops: stops, orders: members, miles: routeMiles(stops) };
    }

    function solve() {
      buildInstance();
      columns = [];
      for (var o = 0; o < N_ORDERS; o++) {
        for (var rep = 0; rep < COLS_PER_ORDER; rep++) {
          columns.push(buildColumn(o, 2 + ((rng() * 3) | 0)));
        }
      }
      chosen = selectColumns();

      // Hand the routes to drivers, longest first to the driver with most
      // hours left, and record it both ways for the table and the matcher.
      chosen.sort(function (a, b) { return b.miles - a.miles; });
      drivers.sort(function (a, b) { return b.hos - a.hos; });
      for (var q = 0; q < chosen.length && q < drivers.length; q++) {
        chosen[q].driver = drivers[q];
        drivers[q].route = chosen[q];
        for (var m2 = 0; m2 < chosen[q].orders.length; m2++) {
          orders[chosen[q].orders[m2]].driver = drivers[q];
        }
      }
      drivers.sort(function (a, b) { return a.id - b.id; });

      // Pre-compute each chosen route's polyline and cumulative miles, so the
      // dispatch phase can place a truck at any distance along it.
      for (var c = 0; c < chosen.length; c++) {
        var r = chosen[c];
        var pts = [depot].concat(r.stops.map(function (s) { return s.pt; })).concat([depot]);
        var cum = [0];
        for (var k = 1; k < pts.length; k++) cum.push(cum[k - 1] + dist(pts[k - 1], pts[k]));
        r.pts = pts;
        r.cum = cum;
      }
    }

    /* ---- drawing ------------------------------------------------------- */

    function marks(showLinks) {
      // Order pairs: pickup filled, delivery hollow, joined by a hairline.
      for (var i = 0; i < orders.length; i++) {
        var o = orders[i];
        if (showLinks) {
          ctx.strokeStyle = rgba(C.faint, 0.4);
          ctx.setLineDash([2, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sx(o.p.x), sy(o.p.y));
          ctx.lineTo(sx(o.d.x), sy(o.d.y));
          ctx.stroke();
          ctx.setLineDash([]);
        }

        ctx.fillStyle = rgba(C.ink, 0.75);
        ctx.beginPath();
        ctx.arc(sx(o.p.x), sy(o.p.y), 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = rgba(C.ink, 0.55);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx(o.d.x), sy(o.d.y), 3.6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Depot.
      var dx = sx(depot.x), dy = sy(depot.y);
      ctx.fillStyle = C.strong;
      ctx.strokeStyle = C.surface;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 7); ctx.lineTo(dx + 7, dy); ctx.lineTo(dx, dy + 7); ctx.lineTo(dx - 7, dy);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    function routePath(r) {
      ctx.beginPath();
      ctx.moveTo(sx(r.pts[0].x), sy(r.pts[0].y));
      for (var i = 1; i < r.pts.length; i++) ctx.lineTo(sx(r.pts[i].x), sy(r.pts[i].y));
    }

    /* Position along a route at `travelled` miles. */
    function at(r, travelled) {
      var total = r.cum[r.cum.length - 1];
      if (travelled >= total) return { x: r.pts[r.pts.length - 1].x, y: r.pts[r.pts.length - 1].y, leg: r.pts.length - 1 };
      for (var i = 1; i < r.cum.length; i++) {
        if (travelled <= r.cum[i]) {
          var seg = r.cum[i] - r.cum[i - 1] || 1;
          var f = (travelled - r.cum[i - 1]) / seg;
          return {
            x: r.pts[i - 1].x + (r.pts[i].x - r.pts[i - 1].x) * f,
            y: r.pts[i - 1].y + (r.pts[i].y - r.pts[i - 1].y) * f,
            leg: i
          };
        }
      }
      return { x: depot.x, y: depot.y, leg: 0 };
    }

    function truck(x, y, n) {
      var X = sx(x), Y = sy(y);
      ctx.fillStyle = C.strong;
      ctx.strokeStyle = C.surface;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X, Y, 9, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.fillStyle = C.surface;
      ctx.font = "700 10px " + (getComputedStyle(document.body).fontFamily || "sans-serif");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(n), X, Y + 0.5);
    }



    /* ---- data view ------------------------------------------------------ */
    /* The instance as an operator would receive it, before anything is solved. */

    function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

    function fillTables() {
      if (tableBody) {
        var rows = [];
        for (var i = 0; i < drivers.length; i++) {
          var d = drivers[i];
          var r = d.route;
          rows.push(
            "<tr><td>" + (i + 1) + "</td><td>" + esc(d.name) + "</td>" +
            "<td>" + (r ? r.orders.length + " orders" : "unassigned") + "</td>" +
            "<td>" + (r ? Math.round(r.miles).toLocaleString("en-US") + " mi" : "&ndash;") + "</td></tr>"
          );
        }
        tableBody.innerHTML = rows.join("");
      }

      if (orderBody) {
        var orows = [];
        for (var j = 0; j < orders.length; j++) {
          var o = orders[j];
          orows.push(
            "<tr><td>#" + (j + 1) + "</td>" +
            "<td>" + Math.round(o.miles).toLocaleString("en-US") + " mi</td>" +
            "<td>" + (o.live ? "live" : "drop") + "</td>" +
            "<td>" + (o.driver ? "D" + (drivers.indexOf(o.driver) + 1) : "&ndash;") + "</td></tr>"
          );
        }
        orderBody.innerHTML = orows.join("");
      }
    }

    /* ---- assignment view ------------------------------------------------ */
    /* Drivers down the left, orders down the right. A driver's first order is
       a straight line; each subsequent order on the same route arcs down from
       the previous one, so a route reads as a chain rather than a fan. */

    function drawAssignment(t) {
      var acx = actx;
      acx.setTransform(adpr, 0, 0, adpr, 0, 0);
      acx.clearRect(0, 0, AW, AH);
      acx.lineJoin = "round";
      acx.lineCap = "round";

      var padT = 34, padB = 18;
      var leftX = Math.max(78, AW * 0.17);
      /* The order column sits well left of the edge: the chain arcs bulge out
         to its right, and the labels have to clear them. */
      var rightX = Math.min(AW - 210, AW * 0.68);
      var labelX = rightX + 112;
      var dStep = (AH - padT - padB) / Math.max(1, drivers.length);
      var oStep = (AH - padT - padB) / Math.max(1, orders.length);

      function dy(i) { return padT + dStep * (i + 0.5); }
      function oy(i) { return padT + oStep * (i + 0.5); }

      acx.font = "500 11px " + (getComputedStyle(document.body).fontFamily || "sans-serif");
      acx.textBaseline = "middle";

      acx.fillStyle = C.faint;
      acx.textAlign = "left";
      acx.fillText("DRIVERS", leftX - 30, 16);
      acx.textAlign = "right";
      acx.fillText("ORDERS", rightX + 30, 16);

      // Orders land one by one first, exactly as they do on the map.
      var arrived = t < T_DATA
        ? Math.min(orders.length, Math.floor(t / T_DATA * orders.length) + 1)
        : orders.length;

      // Then routes settle one after another, over the same window the readout
      // uses to report them. A fixed 1.5s per route ran past T_PICK, so the
      // panel claimed every order served while this view still had routes to
      // draw.
      var pickSpan = Math.max(0.001, T_PICK - T_COLS);
      var reveal = chosen.length *
        Math.max(0, Math.min(1, (t - T_COLS) / pickSpan));

      for (var c = 0; c < chosen.length; c++) {
        var r = chosen[c];
        if (!r.driver) continue;
        var di = drivers.indexOf(r.driver);
        var done = Math.min(1, Math.max(0, reveal - c));
        if (done <= 0) continue;

        // Stop order as the solver sequenced it, de-duplicated to first touch.
        var seq = [], seen = {};
        for (var k = 0; k < r.stops.length; k++) {
          var oid = r.stops[k].order;
          if (!seen[oid]) { seen[oid] = true; seq.push(oid); }
        }

        var prevX = leftX, prevY = dy(di);
        for (var m = 0; m < seq.length; m++) {
          var oi = seq[m];
          var tx = rightX, ty = oy(oi);
          var leg = Math.min(1, Math.max(0, done * seq.length - m));
          if (leg <= 0) break;

          acx.strokeStyle = rgba(C.brand, 0.16 + 0.5 * leg);
          acx.lineWidth = 1.6;
          acx.beginPath();
          acx.moveTo(prevX, prevY);

          if (m === 0) {
            // Straight across to the first order.
            var mx = prevX + (tx - prevX) * leg;
            var my = prevY + (ty - prevY) * leg;
            acx.lineTo(mx, my);
          } else {
            // Arc out to the right and down to the next order in the chain.
            var bulge = 46 + 16 * m;
            var c1x = prevX + bulge, c1y = prevY;
            var c2x = tx + bulge, c2y = ty;
            if (leg >= 1) {
              acx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
            } else {
              // Partial arc: subdivide the cubic at `leg`.
              var u = leg;
              var p0x = prevX, p0y = prevY;
              var ax1 = p0x + (c1x - p0x) * u, ay1 = p0y + (c1y - p0y) * u;
              var bx1 = c1x + (c2x - c1x) * u, by1 = c1y + (c2y - c1y) * u;
              var cx1 = c2x + (tx - c2x) * u, cy1 = c2y + (ty - c2y) * u;
              var ax2 = ax1 + (bx1 - ax1) * u, ay2 = ay1 + (by1 - ay1) * u;
              var bx2 = bx1 + (cx1 - bx1) * u, by2 = by1 + (cy1 - by1) * u;
              var ex = ax2 + (bx2 - ax2) * u, ey = ay2 + (by2 - ay2) * u;
              acx.bezierCurveTo(ax1, ay1, ax2, ay2, ex, ey);
            }
          }
          acx.stroke();
          if (leg >= 1) { prevX = tx; prevY = ty; }
        }
      }

      // Driver chips.
      for (var i = 0; i < drivers.length; i++) {
        var dv = drivers[i], y = dy(i);
        acx.fillStyle = C.strong;
        acx.beginPath();
        acx.arc(leftX, y, 11, 0, Math.PI * 2);
        acx.fill();
        acx.fillStyle = C.surface;
        acx.textAlign = "center";
        acx.font = "700 10px " + (getComputedStyle(document.body).fontFamily || "sans-serif");
        acx.fillText(String(i + 1), leftX, y + 0.5);

        acx.fillStyle = C.muted;
        acx.textAlign = "right";
        acx.font = "500 10.5px " + (getComputedStyle(document.body).fontFamily || "sans-serif");
        /* Miles, not hours: the model prices routes by distance and never
           checks a clock, so showing hours here would imply a constraint that
           is not enforced. */
        acx.fillText(dv.name + (dv.route ? "  " + Math.round(dv.route.miles).toLocaleString("en-US") + " mi" : ""), leftX - 17, y);
      }

      // Order chips.
      for (var j = 0; j < arrived; j++) {
        var o = orders[j], oyy = oy(j);
        var assigned = !!o.driver && reveal > 0;
        acx.beginPath();
        acx.arc(rightX, oyy, 6, 0, Math.PI * 2);
        if (assigned) { acx.fillStyle = rgba(C.brand, 0.85); acx.fill(); }
        else { acx.strokeStyle = rgba(C.ink, 0.4); acx.lineWidth = 1.4; acx.stroke(); }

        acx.fillStyle = C.muted;
        acx.textAlign = "left";
        acx.font = "500 10.5px " + (getComputedStyle(document.body).fontFamily || "sans-serif");
        acx.fillText("#" + (j + 1) + "  " + Math.round(o.miles) + " mi", labelX, oyy);
      }
    }

    /* ---- phases -------------------------------------------------------- */

    var T_DATA = 2.6, T_COLS = 6.4, T_PICK = 8.2, T_RUN = 20.5, T_END = 23.5;
    var clock = 0, phase = "";

    function setPhase(name) {
      if (phase === name) return;
      phase = name;
      stepEls.forEach(function (el) {
        el.setAttribute("aria-current", String(el.getAttribute("data-step") === name));
      });
    }
    function stat(key, value) {
      if (out[key]) out[key].textContent = value;
    }

    /* Phase and readout, independent of which view is showing. */
    function readouts(t) {
      var i, total = 0, longest = 0, served = 0;
      for (i = 0; i < chosen.length; i++) {
        total += chosen[i].miles;
        longest = Math.max(longest, chosen[i].miles);
        served += chosen[i].orders.length;
      }

      if (t < T_DATA) {
        setPhase("data");
        var shown = Math.min(orders.length, Math.floor(t / T_DATA * orders.length) + 1);
        stat("orders", shown + " / " + N_ORDERS);
        stat("served", "0 / " + N_ORDERS);
        stat("columns", "0");
        stat("routes", "\u2014");
        stat("miles", "\u2014");
        stat("longest", "\u2014");
        return;
      }

      stat("orders", N_ORDERS + " / " + N_ORDERS);

      if (t < T_COLS) {
        setPhase("columns");
        var f = (t - T_DATA) / (T_COLS - T_DATA);
        stat("columns", Math.max(1, Math.floor(f * columns.length)).toLocaleString("en-US"));
        stat("served", "0 / " + N_ORDERS);
        stat("routes", "\u2014");
        stat("miles", "\u2014");
        stat("longest", "\u2014");
        return;
      }

      stat("columns", columns.length.toLocaleString("en-US"));

      if (t < T_PICK) {
        setPhase("select");
        var g = (t - T_COLS) / (T_PICK - T_COLS);
        var live = Math.min(chosen.length, Math.floor(g * (chosen.length + 0.6)) + 1);
        var sv = 0;
        for (i = 0; i < live; i++) sv += chosen[i].orders.length;
        stat("routes", live + " of " + chosen.length);
        stat("served", sv + " / " + N_ORDERS);
        stat("miles", "\u2014");
        stat("longest", "\u2014");
        return;
      }

      setPhase("dispatch");
      stat("routes", chosen.length + " of " + chosen.length);
      stat("served", served + " / " + N_ORDERS);
      stat("longest", Math.round(longest).toLocaleString("en-US") + " mi");

      if (t < T_RUN) {
        var prog = (t - T_PICK) / (T_RUN - T_PICK);
        var driven = 0;
        for (i = 0; i < chosen.length; i++) {
          driven += Math.min(chosen[i].miles, chosen[i].miles * prog);
        }
        stat("miles", Math.round(driven).toLocaleString("en-US") + " mi");
      } else {
        stat("miles", Math.round(total).toLocaleString("en-US") + " mi");
      }
    }

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      var i, r;

      if (t < T_DATA) {
        // Orders arrive.
        var shown = Math.min(orders.length, Math.floor(t / T_DATA * orders.length) + 1);
        var keep = orders;
        orders = orders.slice(0, shown);
        marks(true);
        orders = keep;

      } else if (t < T_COLS) {
        // Candidate routes flicker past, a window of them at a time.
        var f = (t - T_DATA) / (T_COLS - T_DATA);
        var upto = Math.max(1, Math.floor(f * columns.length));
        ctx.strokeStyle = rgba(C.brand, 0.16);
        ctx.lineWidth = 1;
        for (i = Math.max(0, upto - 7); i < upto; i++) {
          var col = columns[i];
          ctx.beginPath();
          ctx.moveTo(sx(depot.x), sy(depot.y));
          for (var k = 0; k < col.stops.length; k++) ctx.lineTo(sx(col.stops[k].pt.x), sy(col.stops[k].pt.y));
          ctx.lineTo(sx(depot.x), sy(depot.y));
          ctx.stroke();
        }
        marks(true);

      } else if (t < T_PICK) {
        // The cover settles in, one route at a time.
        var g = (t - T_COLS) / (T_PICK - T_COLS);
        var live = Math.min(chosen.length, Math.floor(g * (chosen.length + 0.6)) + 1);
        for (i = 0; i < live; i++) {
          r = chosen[i];
          ctx.strokeStyle = rgba(C.brand, 0.55);
          ctx.lineWidth = 1.8;
          routePath(r);
          ctx.stroke();
        }
        marks(false);

      } else if (t < T_RUN) {
        var prog = (t - T_PICK) / (T_RUN - T_PICK);
        var driven = 0;

        for (i = 0; i < chosen.length; i++) {
          r = chosen[i];
          var total = r.cum[r.cum.length - 1];
          var travelled = Math.min(total, total * prog);
          driven += travelled;

          // The whole route, faint; the part already driven, solid.
          ctx.strokeStyle = rgba(C.brand, 0.22);
          ctx.lineWidth = 1.6;
          routePath(r);
          ctx.stroke();

          var pos = at(r, travelled);
          ctx.strokeStyle = rgba(C.strong, 0.95);
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(sx(r.pts[0].x), sy(r.pts[0].y));
          for (var s = 1; s < pos.leg; s++) ctx.lineTo(sx(r.pts[s].x), sy(r.pts[s].y));
          ctx.lineTo(sx(pos.x), sy(pos.y));
          ctx.stroke();
        }

        marks(false);
        for (i = 0; i < chosen.length; i++) {
          r = chosen[i];
          var tot = r.cum[r.cum.length - 1];
          var p2 = at(r, Math.min(tot, tot * prog));
          truck(p2.x, p2.y, i + 1);
        }

      } else {
        for (i = 0; i < chosen.length; i++) {
          r = chosen[i];
          ctx.strokeStyle = rgba(C.strong, 0.8);
          ctx.lineWidth = 2.2;
          routePath(r);
          ctx.stroke();
        }
        marks(false);
        for (i = 0; i < chosen.length; i++) truck(depot.x, depot.y + (i - (chosen.length - 1) / 2) * 26, i + 1);
      }

    }

    /* ---- loop ---------------------------------------------------------- */

    var running = false, paused = false, last = 0, accum = 0, ready = false;
    var transportReg = null, rate = 1;
    var FRAME_MS = 1000 / 30;

    function draw(t) {
      readouts(t);
      if (view === "assign" && actx) drawAssignment(t);
      else if (view === "map") render(t);
      // The data view is a table; the readout pass above keeps it current.
    }

    function frame(now) {
      if (!running) return;
      window.requestAnimationFrame(frame);
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      clock += dt / 1000 * rate;
      if (clock > T_END) { endPass(); return; }

      accum += dt;
      if (accum < FRAME_MS) return;
      accum = 0;
      draw(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }

    function start() {
      if (paused) return;
      if (running || prefersReduced() || !ready) return;
      running = true; last = 0; accum = FRAME_MS;
      window.requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    /* A reader lands on the answer, not an empty board. The solve has already
       happened; the animation is how it got there, and watching it is a
       choice rather than a wait. */
    var armed = false;

    function settle() {
      clock = T_END - 1;        // the finished solution, trucks parked
      draw(clock);
    }

    /* These panels can boot late, inside a tab that was closed when the
       control bar was wired up, so arming has to refresh the bar too. */
    function arm(on) {
      armed = !!on;
      if (!transportReg) return;
      if (transportReg.onArm) transportReg.onArm(armed);
      if (transportReg.onTick) transportReg.onTick(clock);
    }

    function endPass() {
      paused = true; stop(); settle(); arm(true);
    }

    function runPass() {
      paused = false; arm(false);
      clock = 0; last = 0; accum = FRAME_MS;
      draw(clock);
      start();
    }

    function setView(name) {
      if (!panes[name]) return;
      view = name;
      Object.keys(panes).forEach(function (k) {
        if (panes[k]) panes[k].hidden = k !== name;
      });
      views.forEach(function (b) {
        b.setAttribute("aria-selected", String(b.getAttribute("data-view") === name));
        b.tabIndex = b.getAttribute("data-view") === name ? 0 : -1;
      });
      // The canvases have no size while hidden, so measure on the way in.
      resize();
      draw(clock);
    }

    views.forEach(function (b) {
      b.addEventListener("click", function () { setView(b.getAttribute("data-view")); });
    });

    if (replay) {
      replay.addEventListener("click", function () {
        seed++; solve(); fillTables(); runPass();
      });
    }

    readColours();
    solve();
    fillTables();

    /* This panel can start inside a closed tab, where it measures zero.
       Bailing there would mean it never initialises at all, so first paint
       waits for a real measurement. */
    function firstPaint() {
      if (ready || !resize()) return;
      ready = true;
      settle();
      if (!prefersReduced()) { paused = true; arm(true); }
    }
    firstPaint();
    if (!ready) window.addEventListener("resize", firstPaint);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      /* offsetParent is null inside a closed tab panel; without this the hidden
         panels all resume animating whenever the browser tab regains focus. */
      document.hidden ? stop() : (root.offsetParent && start());
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { if (resize()) draw(clock); }, 150);
    });

    new MutationObserver(function () {
      readColours();
      /* firstPaint() as well as draw(), because this module -- unlike the
         other three -- keeps its boot behind a separate function. Printing
         reveals the closed tab panels, and a panel that was never open has
         never had a non-zero box, so without this the dispatch figure went
         to paper unmeasured at W=0. firstPaint() returns immediately once
         ready. */
      firstPaint();
      draw(clock);
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme", "data-style", "data-print"]
    });


    transportReg = TRANSPORTS["dispatch"] = {
      isArmed: function () { return armed; },
      run: runPass,
      disarm: function () { if (armed) arm(false); },
      onArm: null,
      setRate: function (r) { rate = r; },
      getRate: function () { return rate; },
      duration: T_END,
      now: function () { return clock; },
      isPaused: function () { return paused; },
      setPaused: function (v) {
        paused = !!v;
        if (paused) stop(); else { last = 0; accum = FRAME_MS; start(); }
      },
      seek: function (t) {
        clock = t;
        draw(clock);
      },
      onTick: null
    };

    reduceMotion.addEventListener("change", function () {
      prefersReduced() ? stop() : start();
    });
  }

  /* --- Pricing: lane rates, borrowed strength ---------------------------- */
  /* The hard part of freight pricing is not the dense lanes, it is that most
     lanes barely move. A lane with five loads has an average, but that average
     is mostly noise, and quoting off it loses money in both directions. So the
     lane is not priced on its own: a three level Normal hierarchy puts each
     lane inside its region and each region inside the network, and the
     posterior mean is a precision weighted blend of the lane's own average and
     its region's. Everything drawn below is computed from the seeded sample,
     so the arithmetic on the canvas is the arithmetic that ran. */

  function initPricing() {
    var root = document.querySelector("[data-pricing]");
    if (!root) return;

    var canvas = root.querySelector(".pricing__canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var caption = root.querySelector("[data-pricing-caption]");
    var stepEls = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var out = {};
    root.querySelectorAll("[data-stat]").forEach(function (el) {
      out[el.getAttribute("data-stat")] = el;
    });

    var NOVALUE = "\u2014";            // the placeholder the markup ships with
    var SIG = "\u03c3\u00b2";          // sigma squared
    var TAU = "\u03c4\u00b2";          // tau squared

    /* ---- the board ------------------------------------------------------ */

    var WEEKS = 40;                    // weeks of history the warehouse holds
    var W_REF = WEEKS - 1;             // "now": the week every level is quoted at
    var HORIZON = 12;                  // weeks quoted forward

    var REGIONS = [
      { name: "West", base: 2.44 },
      { name: "Midwest", base: 2.05 },
      { name: "South", base: 2.24 }
    ];

    /* per > 0 is a dense lane that runs every week; k is the number of weeks a
       thin lane happened to move at all. The imbalance is the whole point. */
    var SPEC = [
      { o: "LAX", d: "PHX", r: 0, per: 3, k: 0,  off:  0.07 },
      { o: "OAK", d: "LAS", r: 0, per: 0, k: 16, off: -0.03 },
      { o: "SEA", d: "BOI", r: 0, per: 0, k: 7,  off: -0.04 },
      { o: "CHI", d: "ATL", r: 1, per: 3, k: 0,  off: -0.06 },
      { o: "DET", d: "CLE", r: 1, per: 0, k: 23, off:  0.08 },
      { o: "MSP", d: "OMA", r: 1, per: 0, k: 5,  off: -0.02 },
      { o: "DFW", d: "DEN", r: 2, per: 2, k: 0,  off:  0.04 },
      { o: "HOU", d: "MEM", r: 2, per: 0, k: 12, off: -0.07 },
      { o: "ATL", d: "JAX", r: 2, per: 0, k: 9,  off:  0.03 }
    ];

    /* Truth used only to make the sample. Nothing below reads these again. */
    var SEED = 2507;
    var SIGMA_TRUE = 0.23;             // load to load spread, dollars per mile
    var MK_PHI = 0.88, MK_SD = 0.070;  // the market wanders, week to week
    var TREND_TRUE = 0.0035;

    /* ---- seeded sample -------------------------------------------------- */

    function mulberry32(seed) {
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

    var lanes = [];
    var model = {};

    function build() {
      var rand = mulberry32(SEED), i, w, k;

      /* One market path shared by every lane: an AR(1) around the trend, which
         is why the forecast has to widen with the horizon. */
      var market = [], m = 0, mbar = 0;
      for (w = 0; w < WEEKS; w++) {
        m = MK_PHI * m + gauss(rand) * MK_SD;
        market.push(m);
        mbar += m;
      }
      mbar /= WEEKS;
      for (w = 0; w < WEEKS; w++) market[w] -= mbar;

      for (i = 0; i < SPEC.length; i++) {
        var S = SPEC[i], weeks = [];
        if (S.per > 0) {
          for (w = 0; w < WEEKS; w++) {
            var cnt = S.per + (rand() < 0.42 ? 1 : 0);
            for (var q = 0; q < cnt; q++) weeks.push(w);
          }
        } else {
          var pool = [];
          for (w = 0; w < WEEKS; w++) pool.push(w);
          for (w = WEEKS - 1; w > 0; w--) {
            var j = Math.floor(rand() * (w + 1));
            var sw = pool[w]; pool[w] = pool[j]; pool[j] = sw;
          }
          weeks = pool.slice(0, S.k);
          weeks.sort(function (a, b) { return a - b; });
        }

        var level = REGIONS[S.r].base + S.off, obs = [], seen = {}, cover = 0;
        for (k = 0; k < weeks.length; k++) {
          obs.push({
            w: weeks[k],
            y: level + TREND_TRUE * (weeks[k] - W_REF) + market[weeks[k]] + gauss(rand) * SIGMA_TRUE
          });
          if (!seen[weeks[k]]) { seen[weeks[k]] = 1; cover++; }
        }

        lanes.push({
          o: S.o, d: S.d, r: S.r,
          label: S.o + " to " + S.d,
          n: obs.length, obs: obs, cover: cover
        });
      }
    }

    /* ---- empirical Bayes, three levels ---------------------------------- */

    function fit() {
      var i, k, ln;

      /* 1. One shared trend, estimated within lanes so no lane's level can
            leak into it. This is the pooled fixed effects slope. */
      var sxy = 0, sxx = 0;
      for (i = 0; i < lanes.length; i++) {
        ln = lanes[i];
        if (ln.n < 2) continue;
        var wb = 0, yb = 0;
        for (k = 0; k < ln.n; k++) { wb += ln.obs[k].w; yb += ln.obs[k].y; }
        wb /= ln.n; yb /= ln.n;
        for (k = 0; k < ln.n; k++) {
          sxy += (ln.obs[k].w - wb) * (ln.obs[k].y - yb);
          sxx += (ln.obs[k].w - wb) * (ln.obs[k].w - wb);
        }
      }
      var trend = sxy / sxx;

      /* 2. Every load is carried to the quoting week, so the hierarchy is on
            one comparable number per lane. */
      var ssw = 0, dfw = 0, ntot = 0;
      for (i = 0; i < lanes.length; i++) {
        ln = lanes[i];
        var s = 0;
        for (k = 0; k < ln.n; k++) {
          ln.obs[k].z = ln.obs[k].y - trend * (ln.obs[k].w - W_REF);
          s += ln.obs[k].z;
        }
        ln.ybar = s / ln.n;
        ln.lo = ln.obs[0].y; ln.hi = ln.obs[0].y;
        for (k = 0; k < ln.n; k++) {
          ssw += (ln.obs[k].z - ln.ybar) * (ln.obs[k].z - ln.ybar);
          if (ln.obs[k].y < ln.lo) ln.lo = ln.obs[k].y;
          if (ln.obs[k].y > ln.hi) ln.hi = ln.obs[k].y;
        }
        dfw += ln.n - 1;
        ntot += ln.n;
      }
      var sigma2 = ssw / (dfw - 1);     // one slope spent, hence the extra df

      /* 3. tau2 is the spread of lane levels inside a region. A plain variance
            of the lane averages would count the sampling noise of the thin
            lanes as real lane to lane spread, so solve the weighted moment
            equation instead: each squared deviation is scaled by the variance
            it should have, and the total is matched to its degrees of freedom.
            The root is found by bisection because the left side falls
            monotonically in tau2. */
      function regionFit(t2) {
        var pr = [0, 0, 0], wm = [0, 0, 0], mu = [], a;
        for (a = 0; a < lanes.length; a++) {
          var p = 1 / (t2 + sigma2 / lanes[a].n);
          pr[lanes[a].r] += p;
          wm[lanes[a].r] += p * lanes[a].ybar;
        }
        for (a = 0; a < REGIONS.length; a++) mu.push(wm[a] / pr[a]);
        return { mu: mu, pr: pr };
      }
      function moment(t2) {
        var rf = regionFit(t2), s = 0, a;
        for (a = 0; a < lanes.length; a++) {
          var dv = lanes[a].ybar - rf.mu[lanes[a].r];
          s += dv * dv / (t2 + sigma2 / lanes[a].n);
        }
        return s - (lanes.length - REGIONS.length);
      }
      var lo = 0.00002, hi = 0.25;
      for (i = 0; i < 70; i++) {
        var mid = (lo + hi) / 2;
        if (moment(mid) > 0) lo = mid; else hi = mid;
      }
      var tau2 = (lo + hi) / 2;
      var rf = regionFit(tau2);

      /* 4. The top level. Regions are themselves drawn from the network, so a
            region with little behind it would be pulled in too. These three
            have plenty, so they barely move, and that is worth showing. */
      var mu0 = 0, a2;
      for (a2 = 0; a2 < REGIONS.length; a2++) mu0 += rf.mu[a2];
      mu0 /= REGIONS.length;
      var sr = 0, invp = 0;
      for (a2 = 0; a2 < REGIONS.length; a2++) {
        sr += (rf.mu[a2] - mu0) * (rf.mu[a2] - mu0);
        invp += 1 / rf.pr[a2];
      }
      sr /= REGIONS.length - 1;
      var tau02 = Math.max(0.0004, sr - invp / REGIONS.length);

      var mur = [], regw = [], regVar = [];
      for (a2 = 0; a2 < REGIONS.length; a2++) {
        var pp = 1 / tau02;
        mur.push((rf.pr[a2] * rf.mu[a2] + pp * mu0) / (rf.pr[a2] + pp));
        regw.push(rf.pr[a2] / (rf.pr[a2] + pp));
        /* The region level is itself estimated. Carrying its variance is what
           keeps the thin lanes' bands honest below. */
        regVar.push(1 / (rf.pr[a2] + pp));
      }

      /* 5. How far the level itself drifts in a week. Build the network's
            weekly index out of the within lane residuals, then read the growth
            of the squared change against the lag: the intercept of that line
            is the measurement noise and the slope is the weekly drift, so no
            noise correction has to be guessed at. */
      var idxS = [], idxC = [], w2;
      for (w2 = 0; w2 < WEEKS; w2++) { idxS.push(0); idxC.push(0); }
      for (i = 0; i < lanes.length; i++) {
        ln = lanes[i];
        for (k = 0; k < ln.n; k++) {
          idxS[ln.obs[k].w] += ln.obs[k].z - ln.ybar;
          idxC[ln.obs[k].w]++;
        }
      }
      var idx = [];
      for (w2 = 0; w2 < WEEKS; w2++) idx.push(idxC[w2] ? idxS[w2] / idxC[w2] : null);

      var gxs = [], gys = [], lag;
      for (lag = 1; lag <= 8; lag++) {
        var acc = 0, cc = 0;
        for (w2 = 0; w2 + lag < WEEKS; w2++) {
          if (idx[w2] === null || idx[w2 + lag] === null) continue;
          var dv2 = idx[w2 + lag] - idx[w2];
          acc += dv2 * dv2; cc++;
        }
        if (cc) { gxs.push(lag); gys.push(acc / cc); }
      }
      var mx = 0, my = 0;
      for (i = 0; i < gxs.length; i++) { mx += gxs[i]; my += gys[i]; }
      mx /= gxs.length; my /= gys.length;
      var num2 = 0, den2 = 0;
      for (i = 0; i < gxs.length; i++) {
        num2 += (gxs[i] - mx) * (gys[i] - my);
        den2 += (gxs[i] - mx) * (gxs[i] - mx);
      }
      var drift2 = Math.max(0.0002, num2 / den2);

      /* 6. The conjugate posterior, one lane at a time. */
      for (i = 0; i < lanes.length; i++) {
        ln = lanes[i];
        ln.precData = ln.n / sigma2;
        ln.precPrior = 1 / tau2;
        ln.mur = mur[ln.r];
        ln.post = (ln.precData * ln.ybar + ln.precPrior * ln.mur) / (ln.precData + ln.precPrior);
        ln.weight = ln.precData / (ln.precData + ln.precPrior);
        /* 1/(precData+precPrior) is the variance with the region level treated
           as known, which it is not. The lane's estimate leans on that level by
           exactly (1 - weight), so the level's own variance comes through
           squared by the same factor. Leaving it out understates the band on
           precisely the thin lanes this panel exists to price. */
        ln.postVar = 1 / (ln.precData + ln.precPrior)
                   + (1 - ln.weight) * (1 - ln.weight) * regVar[ln.r];
        ln.quote = ln.post + trend;
        ln.quoteSd = Math.sqrt(ln.postVar + drift2);
        ln.quoteLo = ln.quote - 1.96 * ln.quoteSd;
        ln.quoteHi = ln.quote + 1.96 * ln.quoteSd;

        /* The chart has to hold the history and the widest band it will draw. */
        var far = ln.post + trend * HORIZON;
        var sdFar = Math.sqrt(ln.postVar + sigma2 + drift2 * HORIZON);
        ln.yLo = Math.min(ln.lo, far - 1.96 * sdFar) - 0.05;
        ln.yHi = Math.max(ln.hi, far + 1.96 * sdFar) + 0.05;
      }

      model = {
        trend: trend, sigma2: sigma2, tau2: tau2, tau02: tau02,
        drift2: drift2, mu0: mu0, mur: mur, regw: regw, ntot: ntot
      };
    }

    build();
    fit();

    /* Predictive spread for one load h weeks out, and for the lane level. */
    function predSd(ln, h) {
      return Math.sqrt(ln.postVar + model.sigma2 + model.drift2 * h);
    }
    function levelSd(ln, h) {
      return Math.sqrt(ln.postVar + model.drift2 * h);
    }

    /* ---- canvas plumbing ------------------------------------------------ */

    var W = 0, H = 0, dpr = 1, C = {}, sized = false, booted = false;

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#2b7fd4");
      C.strong = v("--brand-strong", "#1a63ad");
      C.ink = v("--ink", "#0d2436");
      C.muted = v("--ink-muted", "#557189");
      C.faint = v("--ink-faint", "#8aa2b6");
      C.line = v("--line", "#d9e6f2");
      C.surface = v("--bg-elevated", "#ffffff");
      C.family = getComputedStyle(document.body).fontFamily || "sans-serif";
    }
    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(43,127,212," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }

    /* This panel is laid out inside a tab that starts closed, so the first
       measurement is zero. Report failure instead of latching: the resize
       event fired when the tab opens brings the canvas up for real. */
    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      sized = true;
      return true;
    }

    /* ---- small helpers --------------------------------------------------- */

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
    function ease(v) { var u = 1 - clamp01(v); return 1 - u * u * u; }
    function lerp(a, b, f) { return a + (b - a) * f; }
    function money(v) { return "$" + v.toFixed(2); }
    function num(v) { return Math.round(v).toLocaleString("en-US"); }
    function pct(v) { return (v * 100).toFixed(0) + "%"; }
    function setFont(px, weight) { ctx.font = (weight || 500) + " " + px + "px " + C.family; }

    function text(str, x, y, colour, align, px, weight) {
      setFont(px, weight);
      ctx.textAlign = align || "left";
      ctx.fillStyle = colour;
      ctx.fillText(str, x, y);
    }

    /* Longest wording that still fits, then shrink the type as a last resort.
       The panel is narrow on a phone and a clipped sentence is worse than a
       shorter one. */
    function textFit(options, x, y, colour, align, px, weight, maxW) {
      var i;
      for (i = 0; i < options.length; i++) {
        setFont(px, weight);
        if (ctx.measureText(options[i]).width <= maxW) {
          text(options[i], x, y, colour, align, px, weight);
          return;
        }
      }
      var last = options[options.length - 1], p = px;
      setFont(p, weight);
      while (p > 6.5 && ctx.measureText(last).width > maxW) { p -= 0.4; setFont(p, weight); }
      text(last, x, y, colour, align, p, weight);
    }

    function rrect(x, y, w, h, r) {
      var m = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + m, y);
      ctx.lineTo(x + w - m, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + m);
      ctx.lineTo(x + w, y + h - m);
      ctx.quadraticCurveTo(x + w, y + h, x + w - m, y + h);
      ctx.lineTo(x + m, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - m);
      ctx.lineTo(x, y + m);
      ctx.quadraticCurveTo(x, y, x + m, y);
      ctx.closePath();
    }

    /* ---- phases, in seconds ---------------------------------------------- */

    var T_BOARD = 2.0;                 // the board alone, selection landing
    var T_COLLECT = 6.2;
    var T_POOL = 12.2;
    var T_FIT = 17.2;
    var T_END = 24.2;

    var STREAM_FROM = 2.7;             // loads start lifting off the board
    var FLIGHT = 0.85;

    /* ---- state ----------------------------------------------------------- */

    var selected = 0, cursor = 0, hover = -1, focused = false;
    var clock = 0, boardF = 0, shrunk = false;
    var rows = [];

    /* ---- board layout ----------------------------------------------------- */

    function layout(f) {
      var bw = lerp(Math.min(470, Math.max(280, W - 90)), Math.min(200, W * 0.30), f);
      var rowH = lerp(23, 16.5, f);
      var regH = lerp(19, 13.5, f);
      var headH = lerp(24, 17, f);
      var padX = lerp(14, 8, f);
      var bh = headH + REGIONS.length * (regH + 3 * rowH) + 10;

      /* A short canvas still has to show all nine rows and the two lines of
         help around the full board, so the rows give way rather than spill. */
      var room = H - lerp(56, 44, f);
      var k = bh > room ? room / bh : 1;
      if (k < 1) {
        rowH *= k; regH *= k; headH *= k;
        bh = headH + REGIONS.length * (regH + 3 * rowH) + 10 * k;
      }
      var bx = lerp((W - bw) / 2, 12, f);
      var by = lerp((H - bh) / 2, 22, f);

      rows = [];
      var y = by + headH, ri, li = 0;
      var bands = [];
      for (ri = 0; ri < REGIONS.length; ri++) {
        bands.push({ y: y, h: regH, region: ri });
        y += regH;
        for (var q = 0; q < 3; q++) {
          rows.push({ x: bx + 3, y: y, w: bw - 6, h: rowH, lane: li });
          y += rowH;
          li++;
        }
      }
      return {
        x: bx, y: by, w: bw, h: bh, rowH: rowH, headH: headH,
        padX: padX, bands: bands,
        fs: lerp(11.2, 8.8, f) * Math.max(0.78, k),
        fsSmall: lerp(9, 7.6, f) * Math.max(0.8, k)
      };
    }

    function drawBoard(f, pulse) {
      var L = layout(f);
      var i;

      ctx.save();
      ctx.fillStyle = C.surface;
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      rrect(L.x, L.y, L.w, L.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textBaseline = "middle";
      var hy = L.y + L.headH / 2 + 2;
      text("Load board", L.x + L.padX, hy, C.ink, "left", L.fs, 700);
      text("loads", L.x + L.w * 0.66, hy, C.faint, "right", L.fsSmall, 600);
      text("$/mi", L.x + L.w - L.padX, hy, C.faint, "right", L.fsSmall, 600);
      ctx.fillStyle = C.line;
      ctx.fillRect(L.x + 10, L.y + L.headH - 1, L.w - 20, 1);

      for (i = 0; i < L.bands.length; i++) {
        var b = L.bands[i];
        text(REGIONS[b.region].name, L.x + L.padX, b.y + b.h / 2 + 1,
             C.faint, "left", L.fsSmall, 700);
        ctx.fillStyle = rgba(C.line, 0.8);
        ctx.fillRect(L.x + L.padX + 46, b.y + b.h / 2, L.w - L.padX * 2 - 46, 1);
      }

      for (i = 0; i < rows.length; i++) {
        var r = rows[i], ln = lanes[i];
        var on = i === selected;
        var cy = r.y + r.h / 2 + 1;

        if (on) {
          ctx.fillStyle = rgba(C.strong, 0.10 + 0.05 * pulse);
          rrect(r.x, r.y + 1, r.w, r.h - 2, 4);
          ctx.fill();
          ctx.fillStyle = C.strong;
          rrect(r.x + 1, r.y + 3, 2.5, r.h - 6, 1.2);
          ctx.fill();
        } else if (i === hover) {
          ctx.fillStyle = rgba(C.brand, 0.07);
          rrect(r.x, r.y + 1, r.w, r.h - 2, 4);
          ctx.fill();
        }

        text(ln.label, L.x + L.padX, cy, on ? C.strong : C.ink, "left", L.fs, on ? 700 : 500);
        text(String(ln.n), L.x + L.w * 0.66, cy, on ? C.strong : C.muted, "right", L.fs, 600);
        text(ln.ybar.toFixed(2), L.x + L.w - L.padX, cy,
             on ? C.strong : C.muted, "right", L.fs, 600);

        /* A thin lane should look thin from across the room. */
        var bar = Math.min(1, ln.n / 140);
        ctx.fillStyle = rgba(on ? C.strong : C.brand, on ? 0.55 : 0.28);
        ctx.fillRect(L.x + L.w * 0.67, cy + L.rowH * 0.30, (L.w * 0.14) * bar, 2);

        if (focused && i === cursor) {
          ctx.save();
          ctx.setLineDash([3, 2]);
          ctx.strokeStyle = C.brand;
          ctx.lineWidth = 1.4;
          rrect(r.x - 1, r.y, r.w + 2, r.h, 5);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
      ctx.textBaseline = "alphabetic";
      return L;
    }

    /* ---- the analysis area ------------------------------------------------ */

    function areaRect(L) {
      var x = L.x + L.w + 18;
      return { x: x, y: 22, w: Math.max(140, W - x - 16), h: H - 44 };
    }

    /* ---- beat 1: collect --------------------------------------------------- */

    function hopper(A, n) {
      var rim = Math.min(92, A.w * 0.22);
      var neck = Math.max(14, rim * 0.33);
      var depth = Math.min(118, A.h * 0.34);
      var top = A.y + Math.min(104, A.h * 0.30);
      /* Tighten the packing rather than allow a dense lane to pile out of the top:
         capacity is about depth times the mean width over the pitch squared. */
      var pitch = Math.min(8.2, Math.sqrt(depth * Math.max(12, rim + neck - 6) / Math.max(1, n)));
      return {
        cx: A.x + A.w * 0.60, top: top, rim: rim, neck: neck,
        depth: depth, pitch: Math.max(3.2, pitch)
      };
    }

    function pileSlot(hp, i) {
      /* Rows fill from the narrow bottom of the funnel upwards, so the pile
         grows the way a pile grows and a five load lane stays visibly empty. */
      var row = 0, seen = 0, cap = 3;
      while (row < 80) {
        cap = Math.max(3, Math.floor(
          (lerp(hp.neck, hp.rim, clamp01(row * hp.pitch / hp.depth)) * 2 - 6) / hp.pitch));
        if (seen + cap > i) break;
        seen += cap;
        row++;
      }
      var span = (cap - 1) * hp.pitch;
      return {
        x: hp.cx - span / 2 + (i - seen) * hp.pitch,
        y: hp.top + hp.depth - 5 - row * hp.pitch
      };
    }

    function drawHopper(A, ln, landed, alpha) {
      var hp = hopper(A, ln.n);
      ctx.save();
      ctx.globalAlpha = aBase * alpha;

      ctx.beginPath();
      ctx.moveTo(hp.cx - hp.rim, hp.top);
      ctx.lineTo(hp.cx - hp.neck, hp.top + hp.depth);
      ctx.lineTo(hp.cx + hp.neck, hp.top + hp.depth);
      ctx.lineTo(hp.cx + hp.rim, hp.top);
      ctx.closePath();
      ctx.fillStyle = rgba(C.brand, 0.05);
      ctx.fill();
      ctx.strokeStyle = rgba(C.brand, 0.55);
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.strokeStyle = rgba(C.brand, 0.75);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hp.cx - hp.rim - 8, hp.top);
      ctx.lineTo(hp.cx + hp.rim + 8, hp.top);
      ctx.stroke();

      var i;
      for (i = 0; i < landed; i++) {
        var s = pileSlot(hp, i);
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.9, 0, Math.PI * 2);
        ctx.fillStyle = rgba(C.brand, 0.62);
        ctx.fill();
      }

      var ly = hp.top + hp.depth;
      text(String(Math.round(landed)), hp.cx, ly + 34, C.ink, "center", 26, 800);
      text("of " + ln.n + " loads observed", hp.cx, ly + 50, C.muted, "center", 9.4, 600);
      ctx.restore();
    }

    function drawCollect(t, A, L) {
      var ln = lanes[selected];
      var hp = hopper(A, ln.n);
      /* Departures are spaced so that the LAST load lands before the beat
         ends, which is why a dense lane pours and a thin one drips. */
      var landBy = T_COLLECT - 0.35;
      var gap = (landBy - FLIGHT - STREAM_FROM) / Math.max(1, ln.n);
      var landed = 0, i;

      for (i = 0; i < ln.n; i++) {
        var dep = STREAM_FROM + i * gap;
        if (t >= dep + FLIGHT) landed++;
      }

      textFit([ln.label], A.x, A.y + 22, C.strong, "left", 15, 800, A.w);
      textFit(["every load this lane has moved in " + WEEKS + " weeks",
               ln.n + " loads, " + WEEKS + " weeks"],
              A.x, A.y + 38, C.muted, "left", 9.4, 500, A.w);

      drawHopper(A, ln, landed, seg(t, STREAM_FROM - 0.5, STREAM_FROM + 0.2));

      /* The observations are in week order, so the covered weeks fill in as
         the loads land, and a thin lane shows its gaps as it goes. */
      var seenW = {}, covered = 0;
      for (i = 0; i < landed; i++) {
        if (!seenW[ln.obs[i].w]) { seenW[ln.obs[i].w] = 1; covered++; }
      }
      var stripW = Math.min(A.w * 0.46, 300);
      var cellW = Math.max(1.6, (stripW - (WEEKS - 1) * 1.5) / WEEKS);
      var stripY = A.y + 68;
      ctx.save();
      ctx.globalAlpha = aBase * seg(t, STREAM_FROM - 0.5, STREAM_FROM + 0.2);
      textFit(["weeks with freight", "weeks"], A.x, stripY - 6, C.faint, "left", 8.6, 600,
              Math.max(24, stripW - 52));
      text(covered + " of " + WEEKS, A.x + stripW, stripY - 6, C.muted, "right", 8.6, 700);
      for (i = 0; i < WEEKS; i++) {
        var cxw = A.x + i * (cellW + 1.5);
        ctx.fillStyle = seenW[i] ? rgba(C.brand, 0.75) : rgba(C.line, 1);
        ctx.fillRect(cxw, stripY, cellW, 12);
      }
      ctx.restore();

      var src = rows[selected];
      var sx = src.x + src.w - 6, sy = src.y + src.h / 2;

      for (i = 0; i < ln.n; i++) {
        var d2 = STREAM_FROM + i * gap;
        if (t < d2 || t > d2 + FLIGHT) continue;
        var f = (t - d2) / FLIGHT, e = ease(f);
        var slot = pileSlot(hp, i);
        var mxp = (sx + slot.x) / 2;
        /* Fly under the coverage strip, not across the heading. */
        var myp = Math.max(A.y + 88, Math.min(sy, slot.y) - 58);
        var px = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mxp + e * e * slot.x;
        var py = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * myp + e * e * slot.y;
        ctx.beginPath();
        ctx.arc(px, py, 2.9, 0, Math.PI * 2);
        ctx.fillStyle = rgba(C.brand, 0.85 * (1 - f * 0.25));
        ctx.fill();
      }

      if (t > landBy) {
        ctx.save();
        ctx.globalAlpha = aBase * seg(t, landBy, landBy + 0.3);
        textFit(["raw average " + money(ln.ybar) + " per mile",
                 "raw average " + money(ln.ybar)],
                hp.cx, hp.top + hp.depth + 74, C.ink, "center", 11, 700, A.w);
        ctx.restore();
      }
    }

    /* ---- beat 2: pool ------------------------------------------------------ */

    /* textAlpha is separate from alpha because the box and the words in it
       have different jobs. Dimming an unfocused node is a visual cue; the
       region name and its rate are readable text at 9.2 and 10.2px, and at
       the old shared 0.55 brass came out at 2.4:1 on the light ground and
       3.5:1 on the dark -- both under the 4.5:1 AA floor for small text.
       The chrome stays dim, the words come back up, and the focused node is
       still marked by tone. Callers that pass nothing keep the old
       behaviour, so the entrance fade still drives both. */
    function node(x, y, w, h, label, value, tone, alpha, textAlpha) {
      ctx.save();
      ctx.globalAlpha = aBase * alpha;
      ctx.fillStyle = rgba(tone, 0.08);
      ctx.strokeStyle = rgba(tone, 0.55);
      ctx.lineWidth = 1.2;
      rrect(x - w / 2, y - h / 2, w, h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = aBase * (textAlpha === undefined ? alpha : textAlpha);
      text(label, x, y - 2, tone, "center", 9.2, 700);
      text(value, x, y + 11, tone, "center", 10.2, 600);
      ctx.restore();
    }

    function link(x1, y1, x2, y2, tone, alpha, wide) {
      ctx.save();
      ctx.globalAlpha = aBase * alpha;
      ctx.strokeStyle = rgba(tone, wide ? 0.7 : 0.3);
      ctx.lineWidth = wide ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    /* The rate axis is a fixed 70 cent window on every lane, so a lane that
       hardly moves cannot be made to look like one that moves a long way. */
    var POOL_SPAN = 0.70;

    function drawShrink(x, y, w, ln, slide, showWeight) {
      var c = ln.mur, x0 = c - POOL_SPAN / 2, x1 = c + POOL_SPAN / 2;
      function gx(v) { return x + (clamp01((v - x0) / (x1 - x0))) * w; }

      ctx.strokeStyle = rgba(C.line, 1);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y + 0.5); ctx.lineTo(x + w, y + 0.5);
      ctx.stroke();

      var tick;
      for (tick = -3; tick <= 3; tick++) {
        var v = c + tick * 0.1;
        ctx.fillStyle = rgba(C.faint, 0.5);
        ctx.fillRect(gx(v), y - 3, 1, 6);
        text(v.toFixed(2), gx(v), y + 16, C.faint, "center", 8, 500);
      }

      var rx = gx(ln.mur), ax = gx(ln.ybar);

      ctx.strokeStyle = rgba(C.muted, 0.9);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(rx, y - 26); ctx.lineTo(rx, y - 4);
      ctx.stroke();
      text(REGIONS[ln.r].name + " mean " + money(ln.mur), rx, y - 32, C.muted, "center", 9, 700);

      ctx.strokeStyle = rgba(C.ink, 0.8);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ax, y + 24); ctx.lineTo(ax, y + 4);
      ctx.stroke();
      text("lane mean " + money(ln.ybar) + ", " + ln.n + " loads",
           ax, y + 38, C.ink, "center", 9, 700);

      /* The estimate itself, sliding exactly the shrinkage distance. */
      var px = lerp(ax, gx(ln.post), slide);
      ctx.save();
      ctx.strokeStyle = rgba(C.strong, 0.35);
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(ax, y); ctx.lineTo(px, y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = C.strong;
      ctx.beginPath();
      ctx.moveTo(px, y - 7);
      ctx.lineTo(px + 6, y - 15);
      ctx.lineTo(px - 6, y - 15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, y, 4.2, 0, Math.PI * 2);
      ctx.fill();

      if (showWeight > 0.01) {
        ctx.save();
        ctx.globalAlpha = ctx.globalAlpha * showWeight;
        text(money(lerp(ln.ybar, ln.post, slide)), px, y - 20, C.strong, "center", 11, 800);
        ctx.restore();
      }
    }

    function drawPool(t, A) {
      var ln = lanes[selected];
      var u = t - T_COLLECT;
      var cx = A.x + A.w / 2;
      var aNet = ease(seg(u, 0.0, 0.7));
      var aReg = ease(seg(u, 0.7, 1.5));
      var aLane = ease(seg(u, 1.5, 2.2));
      var aAxis = ease(seg(u, 2.3, 3.0));
      var slide = ease(seg(u, 3.2, 4.5));
      var aMath = seg(u, 4.4, 5.0);

      var yNet = A.y + 26, yReg = A.y + 78, yLane = A.y + 130;
      var gapX = Math.min(132, A.w * 0.30), nodeW = gapX * 0.90;
      var i, rxs = [];
      for (i = 0; i < REGIONS.length; i++) rxs.push(cx + (i - 1) * gapX);

      for (i = 0; i < REGIONS.length; i++) {
        link(cx, yNet + 13, rxs[i], yReg - 13, C.brand, aReg, i === ln.r);
      }
      link(rxs[ln.r], yReg + 13, cx, yLane - 13, C.strong, aLane, true);
      for (i = 0; i < 3; i++) {
        var sx2 = rxs[ln.r] + (i - 1) * gapX * 0.35;
        if (i !== 1) link(rxs[ln.r], yReg + 13, sx2, yLane - 13, C.brand, aLane * 0.6, false);
      }

      node(cx, yNet, Math.min(158, A.w * 0.42), 26, "Network, 9 lanes",
           money(model.mu0), C.brand, aNet);
      for (i = 0; i < REGIONS.length; i++) {
        node(rxs[i], yReg, nodeW, 26, REGIONS[i].name,
             money(model.mur[i]), i === ln.r ? C.strong : C.brand,
             aReg * (i === ln.r ? 1 : 0.55),
             aReg * (i === ln.r ? 1 : 0.9));
      }
      node(cx, yLane, Math.min(166, A.w * 0.44), 26, ln.label,
           ln.n + " loads", C.strong, aLane);

      /* The top level is not decoration: the regions are shrunk towards the
         network too, they simply have enough behind them not to move. */
      ctx.save();
      ctx.globalAlpha = aBase * aReg;
      textFit(["each region keeps " + pct(model.regw[ln.r]) + " of its own data",
               "regions keep " + pct(model.regw[ln.r])],
              cx, yNet - 20, C.faint, "center", 8.6, 500, A.w);
      ctx.restore();

      if (aAxis > 0.01) {
        ctx.save();
        ctx.globalAlpha = aBase * aAxis;
        drawShrink(A.x + 34, A.y + 214, A.w - 68, ln, slide, slide);
        ctx.restore();
      }

      if (aMath > 0.01) {
        ctx.save();
        ctx.globalAlpha = aBase * aMath;
        var y0 = A.y + A.h - 46;
        textFit([pct(ln.weight) + " weight on this lane's own data",
                 pct(ln.weight) + " weight on this lane"],
                A.x, y0, C.strong, "left", 14, 800, A.w);
        textFit(["data precision  n / " + SIG + " = " + ln.n + " / " + model.sigma2.toFixed(4) +
                 " = " + num(ln.precData),
                 "n / " + SIG + " = " + num(ln.precData)],
                A.x, y0 + 18, C.muted, "left", 9.2, 500, A.w);
        textFit(["prior precision  1 / " + TAU + " = 1 / " + model.tau2.toFixed(5) +
                 " = " + num(ln.precPrior),
                 "1 / " + TAU + " = " + num(ln.precPrior)],
                A.x, y0 + 31, C.muted, "left", 9.2, 500, A.w);
        textFit([num(ln.precData) + " / (" + num(ln.precData) + " + " + num(ln.precPrior) +
                 ") = " + (ln.weight * 100).toFixed(1) + "%"],
                A.x, y0 + 44, C.faint, "left", 9.2, 500, A.w);
        ctx.restore();
      }
    }

    /* ---- beats 3 and 4: fit and forecast ------------------------------------ */

    function chartRect(A) {
      return { x: A.x + 40, y: A.y + 34, w: A.w - 52, h: A.h - 82 };
    }

    function drawChart(R, ln, xMax, showPts, fitLine, band95, band50, mid, lvl, quoteA) {
      var x0 = -1, x1 = xMax;
      function gx(w) { return R.x + (w - x0) / (x1 - x0) * R.w; }
      function gy(v) { return R.y + R.h - (v - ln.yLo) / (ln.yHi - ln.yLo) * R.h; }

      var i, h, tickv;

      /* axes */
      ctx.strokeStyle = rgba(C.line, 1);
      ctx.lineWidth = 1;
      var step = (ln.yHi - ln.yLo) / 4;
      for (i = 0; i <= 4; i++) {
        tickv = ln.yLo + i * step;
        var yy = Math.round(gy(tickv)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(R.x, yy); ctx.lineTo(R.x + R.w, yy);
        ctx.stroke();
        text(money(tickv), R.x - 7, yy + 3, C.faint, "right", 8.2, 500);
      }

      var xt = [0, 10, 20, 30, W_REF, 45, 51];
      var xl = ["-39", "-29", "-19", "-9", "now", "+6", "+12"];
      for (i = 0; i < xt.length; i++) {
        if (xt[i] > xMax) continue;
        text(xl[i], gx(xt[i]), R.y + R.h + 15, C.faint, "center", 8.2, 500);
      }
      text("week", R.x + R.w, R.y + R.h + 29, C.faint, "right", 8.2, 500);

      /* the bands, drawn widest first */
      function band(mult, alpha, upto) {
        ctx.fillStyle = rgba(C.brand, alpha);
        ctx.beginPath();
        for (h = 0; h <= upto; h++) {
          var v = ln.post + model.trend * h + mult * predSd(ln, Math.max(h, 0.001));
          h === 0 ? ctx.moveTo(gx(W_REF + h), gy(v)) : ctx.lineTo(gx(W_REF + h), gy(v));
        }
        for (h = upto; h >= 0; h--) {
          var v2 = ln.post + model.trend * h - mult * predSd(ln, Math.max(h, 0.001));
          ctx.lineTo(gx(W_REF + h), gy(v2));
        }
        ctx.closePath();
        ctx.fill();
      }

      if (band95 > 0.01) band(1.96, 0.14, Math.max(1, Math.round(band95 * HORIZON)));
      if (band50 > 0.01) band(0.674, 0.20, Math.max(1, Math.round(band50 * HORIZON)));

      if (lvl > 0.01) {
        var uptoL = Math.max(1, Math.round(lvl * HORIZON));
        ctx.fillStyle = rgba(C.strong, 0.26);
        ctx.beginPath();
        for (h = 0; h <= uptoL; h++) {
          var v3 = ln.post + model.trend * h + 1.96 * levelSd(ln, Math.max(h, 0.001));
          h === 0 ? ctx.moveTo(gx(W_REF + h), gy(v3)) : ctx.lineTo(gx(W_REF + h), gy(v3));
        }
        for (h = uptoL; h >= 0; h--) {
          var v4 = ln.post + model.trend * h - 1.96 * levelSd(ln, Math.max(h, 0.001));
          ctx.lineTo(gx(W_REF + h), gy(v4));
        }
        ctx.closePath();
        ctx.fill();
      }

      /* history */
      if (showPts > 0) {
        var upto = Math.round(showPts * ln.n);
        for (i = 0; i < upto && i < ln.n; i++) {
          ctx.beginPath();
          ctx.arc(gx(ln.obs[i].w), gy(ln.obs[i].y), 2.4, 0, Math.PI * 2);
          ctx.fillStyle = rgba(C.ink, 0.42);
          ctx.fill();
        }
      }

      /* the fitted level and trend through the history */
      if (fitLine > 0.01) {
        var wEnd = lerp(0, W_REF, fitLine);
        ctx.strokeStyle = C.strong;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx(0), gy(ln.post + model.trend * (0 - W_REF)));
        ctx.lineTo(gx(wEnd), gy(ln.post + model.trend * (wEnd - W_REF)));
        ctx.stroke();
      }

      /* the predictive median */
      if (mid > 0.01) {
        var uptoM = lerp(0, HORIZON, mid);
        ctx.strokeStyle = C.strong;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(gx(W_REF), gy(ln.post));
        ctx.lineTo(gx(W_REF + uptoM), gy(ln.post + model.trend * uptoM));
        ctx.stroke();
        ctx.setLineDash([]);
      }

      /* the "now" rule */
      if (xMax > W_REF + 0.5) {
        ctx.save();
        ctx.strokeStyle = rgba(C.faint, 0.6);
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx(W_REF), R.y); ctx.lineTo(gx(W_REF), R.y + R.h);
        ctx.stroke();
        ctx.restore();
      }

      if (quoteA > 0.01) {
        ctx.save();
        ctx.globalAlpha = aBase * quoteA;
        var qx = gx(W_REF + 1), qy = gy(ln.quote);
        ctx.fillStyle = C.strong;
        ctx.strokeStyle = C.surface;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(qx, qy, 4.5, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        var l1 = money(ln.quote) + " per mile next week";
        var l2 = "95% " + money(ln.quoteLo) + " to " + money(ln.quoteHi) + " on the lane level";
        setFont(9, 500);
        if (ctx.measureText(l2).width + 18 > R.w) {
          l2 = "95% " + money(ln.quoteLo) + " to " + money(ln.quoteHi);
        }
        setFont(11.5, 700);
        var w1 = ctx.measureText(l1).width;
        setFont(9, 500);
        var w2 = ctx.measureText(l2).width;
        var pw = Math.max(w1, w2) + 18;
        var px = Math.max(R.x, Math.min(qx + 12, R.x + R.w - pw));
        var py = Math.max(R.y + 4, qy - 46);
        ctx.fillStyle = C.surface;
        ctx.strokeStyle = rgba(C.strong, 0.45);
        ctx.lineWidth = 1;
        rrect(px, py, pw, 38, 6);
        ctx.fill(); ctx.stroke();
        text(l1, px + 9, py + 16, C.strong, "left", 11.5, 700);
        text(l2, px + 9, py + 30, C.muted, "left", 9, 500);
        ctx.restore();
      }
    }

    function drawFit(t, A) {
      var ln = lanes[selected];
      var u = t - T_POOL;
      var R = chartRect(A);
      textFit([ln.label + ", " + ln.n + " loads over " + WEEKS + " weeks",
               ln.label + ", " + ln.n + " loads"],
              A.x, A.y + 16, C.ink, "left", 11.5, 700, A.w);
      drawChart(R, ln, W_REF + 1, seg(u, 0.2, 2.8), ease(seg(u, 2.6, 4.2)), 0, 0, 0, 0, 0);

      if (u > 2.9) {
        ctx.save();
        ctx.globalAlpha = aBase * seg(u, 2.9, 3.4);
        var sign = model.trend >= 0 ? "+" : "";
        textFit(["pooled level " + money(ln.post) + ", shared trend " + sign +
                 (model.trend * 100).toFixed(2) + " cents per mile per week",
                 "level " + money(ln.post) + ", trend " + sign +
                 (model.trend * 100).toFixed(2) + "c per week"],
                A.x, A.y + A.h - 6, C.strong, "left", 10, 700, A.w);
        ctx.restore();
      }
    }

    function drawForecast(t, A) {
      var ln = lanes[selected];
      var u = t - T_FIT;
      var R = chartRect(A);
      var xMax = lerp(W_REF + 1, W_REF + HORIZON + 1, ease(seg(u, 0, 1.0)));
      textFit([ln.label + ", " + HORIZON + " weeks ahead", ln.label],
              A.x, A.y + 16, C.ink, "left", 11.5, 700, A.w);
      drawChart(R, ln, xMax, 1, 1,
        ease(seg(u, 0.8, 2.8)), ease(seg(u, 1.5, 3.4)),
        ease(seg(u, 2.0, 3.8)), ease(seg(u, 2.6, 4.2)), seg(u, 4.2, 4.9));

      ctx.save();
      ctx.globalAlpha = aBase * seg(u, 1.2, 1.9);
      textFit(["95% and 50% of individual loads, and the darker band is the lane level itself",
               "95% and 50% of loads, dark band is the lane level",
               "95%, 50%, and the lane level"],
              A.x, A.y + A.h - 6, C.faint, "left", 8.8, 500, A.w);
      ctx.restore();
    }

    /* ---- frame ------------------------------------------------------------- */

    var curF = 0, aBase = 1;

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";
      ctx.textBaseline = "alphabetic";

      var f = shrunk ? 1 : ease(seg(t, T_BOARD, T_BOARD + 1.0));
      if (f >= 1) shrunk = true;
      curF = f;

      var pulse = t < T_BOARD ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
      var L = drawBoard(f, pulse);
      var A = areaRect(L);

      if (t < T_BOARD) {
        ctx.save();
        ctx.globalAlpha = 1 - f;
        textFit(["Nine lanes, three regions, wildly uneven history",
                 "Nine lanes, three regions"],
                L.x + L.w / 2, L.y - 12, C.muted, "center", 10.5, 600, L.w);
        textFit(["Click a lane, or use the arrow keys and Enter",
                 "Click a lane, or press Enter"],
                L.x + L.w / 2, L.y + L.h + 18, C.faint, "center", 9.4, 500, L.w);
        ctx.restore();
        return;
      }

      ctx.save();
      aBase = seg(t, T_BOARD + 0.3, T_BOARD + 0.9);
      ctx.globalAlpha = aBase;
      if (t < T_COLLECT) drawCollect(t, A, L);
      else if (t < T_POOL) drawPool(t, A);
      else if (t < T_FIT) drawFit(t, A);
      else drawForecast(t, A);
      ctx.restore();
      aBase = 1;
    }

    /* One settled frame for reduced motion: a thin lane, its shrinkage and its
       finished forecast, both done. */
    function renderStatic() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.textBaseline = "alphabetic";
      shrunk = true;
      curF = 1;

      var L = drawBoard(1, 0);
      var A = areaRect(L);
      var ln = lanes[selected];

      var R = { x: A.x + 40, y: A.y + 26, w: A.w - 52, h: A.h * 0.52 };
      textFit([ln.label + ", " + ln.n + " loads, quoted " + HORIZON + " weeks out",
               ln.label + ", " + ln.n + " loads"],
              A.x, A.y + 12, C.ink, "left", 11.5, 700, A.w);
      drawChart(R, ln, W_REF + HORIZON + 1, 1, 1, 1, 1, 1, 1, 1);
      drawShrink(A.x + 34, A.y + A.h - 52, A.w - 68, ln, 1, 1);
      textFit([pct(ln.weight) + " weight on this lane's own data",
               pct(ln.weight) + " weight on this lane"],
              A.x + A.w, A.y + A.h - 4, C.strong, "right", 10.5, 700, A.w);
    }

    /* ---- readouts ----------------------------------------------------------- */

    var phase = "";
    function setPhase(name) {
      if (phase === name) return;
      phase = name;
      stepEls.forEach(function (el) {
        el.setAttribute("aria-current", String(el.getAttribute("data-step") === name));
      });
    }
    function stat(key, value) {
      if (out[key]) out[key].textContent = value;
    }
    function blank(keys) {
      for (var i = 0; i < keys.length; i++) stat(keys[i], NOVALUE);
    }

    function readouts(t) {
      var ln = lanes[selected];
      stat("lane", ln.label);

      if (t < T_COLLECT) {
        setPhase("collect");
        var gap = (T_COLLECT - 0.35 - FLIGHT - STREAM_FROM) / Math.max(1, ln.n);
        var shown = Math.max(0, Math.min(ln.n,
          Math.floor((t - STREAM_FROM - FLIGHT) / gap) + 1));
        stat("loads", shown ? shown + " of " + ln.n : NOVALUE);
        blank(["raw", "pooled", "weight", "quote"]);
        return;
      }

      stat("loads", String(ln.n));
      stat("raw", money(ln.ybar));

      if (t < T_POOL) {
        setPhase("pool");
        var slide = ease(seg(t - T_COLLECT, 3.2, 4.5));
        stat("pooled", slide > 0.02 ? money(lerp(ln.ybar, ln.post, slide)) : NOVALUE);
        stat("weight", slide >= 1 ? pct(ln.weight) : NOVALUE);
        stat("quote", NOVALUE);
        return;
      }

      stat("pooled", money(ln.post));
      stat("weight", pct(ln.weight));

      if (t < T_FIT) {
        setPhase("fit");
        stat("quote", NOVALUE);
        return;
      }

      setPhase("forecast");
      stat("quote", t - T_FIT < 4.2 ? NOVALUE
        : money(ln.quote) + " +/- " + (1.96 * ln.quoteSd).toFixed(2));
    }

    function setCaption(t) {
      if (!caption) return;
      var ln = lanes[selected];
      var txt;
      if (t < T_BOARD) {
        txt = "Nine lanes across three regions. " + ln.label + " is up next, with " +
              ln.n + " observed loads against a board where the counts run from 5 to 139.";
      } else if (t < T_COLLECT) {
        txt = "Collecting every load " + ln.label + " has moved: " + ln.n + " of them over " +
              ln.cover + " active weeks. A dense lane pours, a thin lane trickles.";
      } else if (t < T_POOL) {
        txt = ln.label + " gets " + pct(ln.weight) + " of the weight on its own average of " +
              money(ln.ybar) + ". The rest comes from the " + REGIONS[ln.r].name +
              " mean of " + money(ln.mur) + ", which pulls the estimate to " + money(ln.post) + ".";
      } else if (t < T_FIT) {
        txt = "Forty weeks of " + ln.label + " loads, with the pooled level of " +
              money(ln.post) + " and the shared market trend of " +
              (model.trend * 100).toFixed(2) + " cents per mile per week drawn through them.";
      } else {
        txt = "Twelve weeks ahead on " + ln.label + ". Next week quotes at " + money(ln.quote) +
              " per mile, with a 95% interval of " + money(ln.quoteLo) + " to " +
              money(ln.quoteHi) + " on the lane level.";
      }
      caption.innerHTML = txt;
    }

    function paint(t) {
      if (!sized && !resize()) return;
      render(t);
      readouts(t);
    }

    /* ---- selection ----------------------------------------------------------- */

    function select(i) {
      selected = ((i % lanes.length) + lanes.length) % lanes.length;
      cursor = selected;
      clock = 0;
      if (!sized) return;
      /* Under reduced motion nothing animates, so running a pass would reset
         the readouts to dashes and then refuse to advance them. Jump the newly
         picked lane straight to its answer instead. */
      if (prefersReduced()) { endPass(); return; }
      /* Picking a lane is the request to price it, so it runs. */
      runPass();
    }

    function hitTest(e) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return -1;
      /* The backing store is dpr times the CSS box, and the context is scaled
         by dpr, so the drawing coordinates are CSS pixels either way. */
      var px = (e.clientX - rect.left) * (canvas.width / rect.width) / dpr;
      var py = (e.clientY - rect.top) * (canvas.height / rect.height) / dpr;
      layout(curF);
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
      }
      return -1;
    }

    canvas.removeAttribute("aria-hidden");
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    canvas.setAttribute("aria-label",
      "Freight load board with nine lanes. Use the up and down arrow keys to move " +
      "between lanes and Enter to price the highlighted lane.");

    canvas.addEventListener("click", function (e) {
      var i = hitTest(e);
      if (i >= 0) select(i);
    });
    canvas.addEventListener("mousemove", function (e) {
      var i = hitTest(e);
      if (i === hover) return;
      hover = i;
      canvas.style.cursor = i >= 0 ? "pointer" : "default";
      if (!running && sized) paint(clock);
    });
    canvas.addEventListener("mouseleave", function () {
      hover = -1;
      canvas.style.cursor = "default";
    });
    canvas.addEventListener("focus", function () { focused = true; });
    canvas.addEventListener("blur", function () { focused = false; });
    canvas.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Home" || k === "End") {
        e.preventDefault();
        if (k === "Home") cursor = 0;
        else if (k === "End") cursor = lanes.length - 1;
        else cursor = (cursor + (k === "ArrowDown" ? 1 : lanes.length - 1)) % lanes.length;
        if (!running && sized) paint(clock);
      } else if (k === "Enter" || k === " " || k === "Spacebar") {
        e.preventDefault();
        select(cursor);
      }
    });

    /* ---- loop ---------------------------------------------------------------- */

    var running = false, paused = false, last = 0, accum = 0, tick = 0;
    var transportReg = null, rate = 1;
    var FRAME_MS = 1000 / 30;

    function frame(now) {
      if (!running) return;
      window.requestAnimationFrame(frame);
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      clock += dt / 1000 * rate;
      if (clock > T_END) { endPass(); return; }

      accum += dt;
      if (accum < FRAME_MS) return;
      accum = 0;

      paint(clock);
      if (++tick % 6 === 0) setCaption(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }

    function start() {
      if (paused) return;
      if (running || prefersReduced() || !sized) return;
      running = true; last = 0; accum = FRAME_MS;
      window.requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    /* The panel opens on a priced lane, not an empty board. MSP to OMA has
       five loads, which is the whole argument in one row. */
    var armed = false;

    function settle(pick) {
      if (pick) { selected = 5; cursor = selected; }
      clock = T_END - 1;
      renderStatic();
      readouts(clock);
      setCaption(clock);
    }

    /* These panels can boot late, inside a tab that was closed when the
       control bar was wired up, so arming has to refresh the bar too. */
    function arm(on) {
      armed = !!on;
      if (!transportReg) return;
      if (transportReg.onArm) transportReg.onArm(armed);
      if (transportReg.onTick) transportReg.onTick(clock);
    }

    function endPass() {
      paused = true; stop(); settle(false); arm(true);
    }

    function runPass() {
      paused = false; arm(false);
      clock = 0; last = 0; accum = FRAME_MS;
      paint(clock); setCaption(clock);
      start();
    }

    /* First paint waits for a real measurement rather than bailing for good. */
    function boot() {
      if (booted || !resize()) return false;
      booted = true;
      settle(true);
      if (!prefersReduced()) { paused = true; arm(true); }
      return true;
    }

    readColours();
    boot();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      /* offsetParent is null inside a closed tab panel; without this the hidden
         panels all resume animating whenever the browser tab regains focus. */
      document.hidden ? stop() : (root.offsetParent && start());
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!booted) { boot(); return; }
        if (!resize()) return;
        if (prefersReduced()) settle();
        else { paint(clock); setCaption(clock); }
      }, 150);
    });

    new MutationObserver(function () {
      readColours();
      if (!booted) { boot(); return; }
      if (prefersReduced()) settle();
      else paint(clock);
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme", "data-style", "data-print"]
    });


    transportReg = TRANSPORTS["pricing"] = {
      isArmed: function () { return armed; },
      run: runPass,
      disarm: function () { if (armed) arm(false); },
      onArm: null,
      setRate: function (r) { rate = r; },
      getRate: function () { return rate; },
      duration: T_END,
      now: function () { return clock; },
      isPaused: function () { return paused; },
      setPaused: function (v) {
        paused = !!v;
        if (paused) stop(); else { last = 0; accum = FRAME_MS; start(); }
      },
      seek: function (t) {
        clock = t;
        paint(clock);
        setCaption(clock);
      },
      onTick: null
    };

    reduceMotion.addEventListener("change", function () {
      if (prefersReduced()) {
        stop();
        settle();
      } else {
        start();
      }
    });
  }

  /* --- Capacity: committing before demand is known ----------------------- */
  /* The other three panels each do one thing: retrieve, optimise, infer. This
     one has to do two at once, which is the part of the job that actually
     bites. Contract volume is committed for the quarter before the quarter is
     known. Under-commit and the overflow goes to the spot market at a premium;
     over-commit and a shortfall fee lands on trucks that never moved. The
     fleet is finite, so the lanes compete.

     That is a two stage stochastic program with recourse. It is solved here by
     sample average approximation: 400 demand scenarios per lane, and the plan
     that minimises mean cost over all of them. The structure is worth knowing,
     because it is what makes this tractable in a browser at all. The capacity
     constraint binds only the first stage variables, and the second stage
     separates by lane, so the Lagrangian decomposes: given one price on
     capacity, each lane's commitment is its own newsvendor quantile, and the
     whole problem collapses to finding the scalar that makes the parts add up
     to the fleet. Correlated demand does not break this, because a lane's
     quantile only ever reads its own marginal.

     Three costs come out, and the ordering between them holds for the exact
     problem: perfect information <= this plan <= planning on mean demand. The
     solver here uses interpolated sample quantiles and largest-remainder
     rounding, so the ordering is not guaranteed by construction; it is checked
     against the same 400 scenarios that are drawn. The two gaps are EVPI and the value of the stochastic solution,
     and both are measured on the same 400 scenarios that are drawn. */

  function initCapacity() {
    var root = document.querySelector("[data-capacity]");
    if (!root) return;

    var canvas = root.querySelector(".capacity__canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var caption = root.querySelector("[data-capacity-caption]");
    var stepEls = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var out = {};
    root.querySelectorAll("[data-stat]").forEach(function (el) {
      out[el.getAttribute("data-stat")] = el;
    });

    var NOVALUE = "—";
    var LAM = "λ";

    /* ---- the instance ---------------------------------------------------- */
    /* Eight of the nine lanes are the pricing board's, and PHX to SLC is a
       lane that opened this quarter. The numbers are arranged the way they
       actually arrange themselves in a tight market, which is the only reason
       this problem is interesting: the fattest spot premium on the board sits
       on the lane with six loads of history, and the carrier has priced that
       uncertainty back as a steep minimum volume fee. Planning on a single
       demand number walks straight into it.
         n  loads of history, which sets how well demand is pinned down
         mu expected loads next quarter
         c  contracted cost per load
         s  spot cost per load, always the dearer of the two
         p  minimum volume fee per committed load that goes unused */
    var SPEC = [
      { label: "LAX to PHX", n: 139, mu: 205, c:  980, s: 1290, p:  120 },
      { label: "CHI to ATL", n: 135, mu: 190, c: 1760, s: 2180, p:  170 },
      { label: "DFW to DEN", n: 104, mu: 158, c: 1940, s: 2300, p:  140 },
      { label: "PHX to SLC", n:   6, mu: 145, c: 1180, s: 1880, p: 1150 },
      { label: "DET to CLE", n:  23, mu:  70, c:  520, s:  690, p:   90 },
      { label: "OAK to LAS", n:  16, mu:  52, c: 1420, s: 1910, p:  520 },
      { label: "HOU to MEM", n:  12, mu:  44, c: 1430, s: 1980, p:  610 },
      { label: "ATL to JAX", n:   9, mu:  32, c:  930, s: 1270, p:  430 },
      { label: "MSP to OMA", n:   5, mu:  20, c: 1010, s: 1420, p:  560 }
    ];

    var K = 400;                 // scenarios in the sample average
    var CAP = 700;               // loads the fleet can carry this quarter
    var MARKET = 0.075;          // one shared shock: the whole market moves together
    var SEED = 60317;

    /* ---- scenarios ------------------------------------------------------- */

    function mulberry32(seed) {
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

    var lanes = [];
    var SCALE = 1, TOTSCALE = 1, EXPSCALE = 1;

    function quantile(sorted, q) {
      if (q <= 0) return sorted[0];
      if (q >= 1) return sorted[sorted.length - 1];
      var h = (sorted.length - 1) * q, lo = Math.floor(h);
      return sorted[lo] + (h - lo) * (sorted[lo + 1] - sorted[lo]);
    }

    function build() {
      var rand = mulberry32(SEED), i, k;

      /* One market path shared by every lane. It does not change any lane's
         own quantile, and so does not change the plan; it does change what the
         plan is worth, which is the honest part. */
      var shock = [];
      for (k = 0; k < K; k++) shock.push(gauss(rand));

      for (i = 0; i < SPEC.length; i++) {
        var S = SPEC[i];
        /* Thin history means a loose forecast. Same argument the pricing panel
           makes, carried forward into the decision. */
        var cv = 0.10 + 0.55 / Math.sqrt(S.n);
        var sd = S.mu * cv;
        var d = [];
        for (k = 0; k < K; k++) {
          var v = S.mu * (1 + MARKET * shock[k]) + sd * gauss(rand);
          d.push(Math.max(0, Math.round(v)));
        }
        var sorted = d.slice().sort(function (a, b) { return a - b; });
        lanes.push({
          label: S.label, n: S.n, mu: S.mu, sd: sd,
          c: S.c, s: S.s, p: S.p,
          spread: S.s - S.c,            // premium avoided by committing
          d: d, sorted: sorted,
          q10: quantile(sorted, 0.10),
          q50: quantile(sorted, 0.50),
          q90: quantile(sorted, 0.90),
          q99: quantile(sorted, 0.99),
          dbar: d.reduce(function (a, b) { return a + b; }, 0) / K,
          x: 0, xFree: 0
        });
      }
    }

    /* ---- the program ----------------------------------------------------- */

    /* Given one price on capacity, every lane is a newsvendor on its own
       marginal: commit while the spot premium avoided still beats the
       shortfall fee risked, net of what the capacity itself costs. */
    function fractile(ln, lam) {
      return (ln.spread - lam) / (ln.spread + ln.p);
    }
    function allocate(lam) {
      var x = [], tot = 0;
      for (var i = 0; i < lanes.length; i++) {
        var q = fractile(lanes[i], lam);
        var v = q <= 0 ? 0 : quantile(lanes[i].sorted, q);
        if (v < 0) v = 0;
        x.push(v); tot += v;
      }
      return { x: x, tot: tot };
    }

    /* Whole loads, and they must still add to the fleet exactly. Largest
       remainder does that without quietly inventing or losing one. */
    function roundToCap(x, cap) {
      var i, out = [], frac = [], sum = 0;
      for (i = 0; i < x.length; i++) {
        var f = Math.floor(x[i]);
        out.push(f); frac.push({ i: i, r: x[i] - f }); sum += f;
      }
      var left = Math.round(cap) - sum;
      frac.sort(function (a, b) { return b.r - a.r; });
      for (i = 0; i < frac.length && left > 0; i++) { out[frac[i].i]++; left--; }
      for (i = frac.length - 1; i >= 0 && left < 0; i--) {
        if (out[frac[i].i] > 0) { out[frac[i].i]--; left++; }
      }
      return out;
    }

    /* Second stage, evaluated on the sample rather than assumed.

       Worth writing the cost out, because it splits cleanly and the split is
       what makes the comparison legible:

         c*min(d,x) + p*(x-d)+ + s*(d-x)+  ==  c*d + spread*(d-x)+ + p*(x-d)+

       The first term values every load at the contract price. It does not
       contain x at all, so no plan can touch it: $1.23M on this instance. It
       is a baseline of the decomposition, not the contracted spend, which is
       c*min(d,x) and does move with the plan. Everything the decision controls
       is in the second part, the spot premium paid on loads that were not
       covered plus the fee on commitments that went unused. That is what gets
       compared below, and it is why the axis there can start at zero. */
    function exposure(x) {
      var tot = 0;
      for (var k = 0; k < K; k++) {
        for (var i = 0; i < lanes.length; i++) {
          var ln = lanes[i], d = ln.d[k], xi = x[i];
          tot += ln.spread * (d > xi ? d - xi : 0) + ln.p * (xi > d ? xi - d : 0);
        }
      }
      return tot / K;
    }

    /* Fill the fleet by the premium each load avoids, richest lane first.
       This is what "plan against a number" looks like once capacity binds, and
       it is also the right answer when demand is genuinely known. */
    function greedyFill(want, cap) {
      var order = [], i;
      for (i = 0; i < lanes.length; i++) order.push(i);
      order.sort(function (a, b) { return lanes[b].spread - lanes[a].spread; });
      var x = [], left = cap;
      for (i = 0; i < lanes.length; i++) x.push(0);
      for (i = 0; i < order.length; i++) {
        var j = order[i], take = Math.min(want[j], left);
        x[j] = take; left -= take;
      }
      return x;
    }

    var res = {};

    function solve() {
      var i;

      /* No price on capacity yet: what every lane would take on its own. */
      var free = allocate(0);
      for (i = 0; i < lanes.length; i++) lanes[i].xFree = free.x[i];
      res.free = free.tot;

      /* Bisect the dual until the parts add up to the fleet. If the lanes
         together want less than the fleet, capacity is free and lambda is 0. */
      var lam = 0;
      if (free.tot > CAP) {
        var hiLam = 0;
        for (i = 0; i < lanes.length; i++) hiLam = Math.max(hiLam, lanes[i].spread);
        var lo = 0, hi = hiLam;
        for (i = 0; i < 60; i++) {
          var mid = (lo + hi) / 2;
          if (allocate(mid).tot > CAP) lo = mid; else hi = mid;
        }
        lam = (lo + hi) / 2;
      }
      res.lam = lam;

      var got = allocate(lam);
      var xInt = roundToCap(got.x, Math.min(CAP, Math.round(got.tot)));
      for (i = 0; i < lanes.length; i++) lanes[i].x = xInt[i];
      res.x = xInt;
      res.committed = xInt.reduce(function (a, b) { return a + b; }, 0);

      /* The three exposures, all on the same 400 scenarios. */
      res.expPlan = exposure(xInt);

      /* Plan against one demand number and capacity goes to whoever offers the
         biggest premium, because with demand known there is nothing else to
         weigh. That is the right answer to the wrong question. */
      /* The sample mean, not the generating mu. Every other exposure here is
         measured on these 400 scenarios, so the mean-value plan has to be the
         mean of the same draw or the difference is not the VSS of the problem
         actually being solved. */
      var meanWant = [];
      for (i = 0; i < lanes.length; i++) meanWant.push(Math.round(lanes[i].dbar));
      res.xMean = roundToCap(greedyFill(meanWant, CAP), Math.min(CAP,
        meanWant.reduce(function (a, b) { return a + b; }, 0)));
      res.expMean = exposure(res.xMean);

      /* Perfect information: solve each scenario knowing its own demand. Not
         achievable, which is the point of measuring it. */
      var tot = 0;
      for (var k = 0; k < K; k++) {
        var want = [];
        for (i = 0; i < lanes.length; i++) want.push(lanes[i].d[k]);
        var xk = greedyFill(want, CAP);
        for (i = 0; i < lanes.length; i++) {
          var ln = lanes[i], d = ln.d[k], xi = xk[i];
          tot += ln.spread * (d > xi ? d - xi : 0) + ln.p * (xi > d ? xi - d : 0);
        }
      }
      res.expPerfect = tot / K;

      /* Every load valued at the contract rate. This term carries no x, so it
         is identical under every plan; it is the decomposition's baseline, not
         the contracted spend. Shown so the gaps below are read against the
         right denominator. */
      var base = 0;
      for (var k2 = 0; k2 < K; k2++) {
        for (i = 0; i < lanes.length; i++) base += lanes[i].c * lanes[i].d[k2];
      }
      res.base = base / K;

      res.vss = res.expMean - res.expPlan;      // value of the stochastic solution
      res.evpi = res.expPlan - res.expPerfect;  // value of perfect information

      var mx = 0;
      for (i = 0; i < lanes.length; i++) {
        mx = Math.max(mx, lanes[i].q99, lanes[i].xFree, res.xMean[i]);
      }
      SCALE = mx * 1.05;
      TOTSCALE = Math.max(res.free, CAP) * 1.08;
      EXPSCALE = Math.max(res.expMean, res.expPlan, res.expPerfect) * 1.14;
    }

    /* ---- canvas plumbing ------------------------------------------------- */

    var W = 0, H = 0, dpr = 1, C = {}, sized = false, booted = false;

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#47515f");
      C.strong = v("--brand-strong", "#2a323c");
      C.ink = v("--ink", "#12161c");
      C.muted = v("--ink-muted", "#59636f");
      C.faint = v("--ink-faint", "#8b96a3");
      C.line = v("--line", "#dfe2e7");
      C.surface = v("--bg-elevated", "#ffffff");
      C.family = getComputedStyle(document.body).fontFamily || "sans-serif";
    }
    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(71,81,95," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      sized = true;
      return true;
    }

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
    function ease(v) { var u = 1 - clamp01(v); return 1 - u * u * u; }
    function lerp(a, b, f) { return a + (b - a) * f; }
    function num(v) { return Math.round(v).toLocaleString("en-US"); }
    function money(v) { return "$" + Math.round(v).toLocaleString("en-US"); }
    function setFont(px, weight) { ctx.font = (weight || 500) + " " + px + "px " + C.family; }

    function text(str, x, y, colour, align, px, weight) {
      setFont(px, weight);
      ctx.textAlign = align || "left";
      ctx.fillStyle = colour;
      ctx.fillText(str, x, y);
    }
    function textFit(options, x, y, colour, align, px, weight, maxW) {
      var i;
      for (i = 0; i < options.length; i++) {
        setFont(px, weight);
        if (ctx.measureText(options[i]).width <= maxW) {
          text(options[i], x, y, colour, align, px, weight);
          return;
        }
      }
      var last = options[options.length - 1], p = px;
      setFont(p, weight);
      while (p > 6.5 && ctx.measureText(last).width > maxW) { p -= 0.4; setFont(p, weight); }
      text(last, x, y, colour, align, p, weight);
    }
    function rrect(x, y, w, h, r) {
      var m = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + m, y);
      ctx.lineTo(x + w - m, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + m);
      ctx.lineTo(x + w, y + h - m);
      ctx.quadraticCurveTo(x + w, y + h, x + w - m, y + h);
      ctx.lineTo(x + m, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - m);
      ctx.lineTo(x, y + m);
      ctx.quadraticCurveTo(x, y, x + m, y);
      ctx.closePath();
    }

    /* ---- timeline -------------------------------------------------------- */

    var T_SCEN = 3.8, T_TRADE = 6.6, T_DUAL = 12.0, T_COMMIT = 13.8, T_END = 18.4;
    var clock = 0;

    function geom() {
      var padX = Math.max(12, W * 0.024);
      var labelW = Math.max(52, Math.min(96, W * 0.113));
      var valueW = Math.max(34, Math.min(58, W * 0.068));
      return {
        padX: padX,
        x0: padX + labelW,
        x1: W - padX - valueW,
        rowsY: H * 0.058,
        rowH: (H * 0.492) / lanes.length,
        totalY: H * 0.602,
        totalH: Math.max(14, H * 0.05),
        cmpY: H * 0.715,
        cmpH: H * 0.25
      };
    }

    /* The dual, and every lane's commitment under it, at time t. */
    function stateAt(t) {
      if (t < T_TRADE) return { lam: 0, grow: ease(seg(t, T_SCEN + 0.15, T_TRADE - 0.2)) };
      if (t < T_DUAL) {
        var f = ease(seg(t, T_TRADE + 0.25, T_DUAL - 0.25));
        return { lam: res.lam * f, grow: 1 };
      }
      return { lam: res.lam, grow: 1 };
    }

    /* ---- drawing --------------------------------------------------------- */

    var DOTS = 44;                     // scenarios drawn per lane, of the 400

    function drawRow(g, i, st, fan, dotF, allocF, showMean) {
      var ln = lanes[i];
      var y = g.rowsY + i * g.rowH + g.rowH * 0.5;
      var span = g.x1 - g.x0;
      function sx(v) { return g.x0 + (v / SCALE) * span; }

      ctx.strokeStyle = rgba(C.line, 1);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(g.x0, y + g.rowH * 0.34);
      ctx.lineTo(g.x1, y + g.rowH * 0.34);
      ctx.stroke();

      textFit([ln.label, ln.label.replace(" to ", "-")],
              g.x0 - 7, y + 3.2, C.muted, "right", 9.4, 600, g.x0 - g.padX - 7);

      /* the sample itself, thinned so the shape reads */
      if (dotF > 0) {
        var shown = Math.round(DOTS * clamp01(dotF));
        ctx.fillStyle = rgba(C.brand, fan > 0 ? 0.16 : 0.34);
        for (var k = 0; k < shown; k++) {
          var idx = (k * 9 + i * 3) % K;
          var jitter = ((idx % 7) - 3) / 3 * (g.rowH * 0.19);
          ctx.fillRect(sx(ln.d[idx]) - 0.75, y + jitter - 0.75, 1.5, 1.5);
        }
      }

      /* the predictive, once the sample has landed */
      if (fan > 0) {
        var lo = sx(ln.q10), hi = sx(ln.q90), med = sx(ln.q50);
        var cx = lerp(med, lo, fan), w = (hi - lo) * fan;
        /* The band is the point of the panel, so its edges have to be
           findable. A pale fill alone disappears against the surface. */
        ctx.fillStyle = rgba(C.brand, 0.1);
        rrect(cx, y - g.rowH * 0.24, w, g.rowH * 0.48, 3);
        ctx.fill();
        ctx.strokeStyle = rgba(C.brand, 0.3);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.strokeStyle = rgba(C.brand, 0.5);
        ctx.beginPath();
        ctx.moveTo(med, y - g.rowH * 0.26);
        ctx.lineTo(med, y + g.rowH * 0.26);
        ctx.stroke();
      }

      /* what this lane asked for before the fleet was priced */
      if (st.lam > 0.01) {
        var fx = sx(ln.xFree);
        ctx.strokeStyle = rgba(C.faint, 0.8);
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.moveTo(fx, y - g.rowH * 0.3);
        ctx.lineTo(fx, y + g.rowH * 0.3);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      /* The commitment. Once the plan is settled the row reports the integer
         plan itself, so the nine rows visibly add to the fleet in the readout
         rather than to a rounding of nine separate quantiles. */
      if (allocF > 0) {
        var q = fractile(ln, st.lam);
        var xv = q <= 0 ? 0 : quantile(ln.sorted, q);
        if (xv < 0) xv = 0;
        if (showMean > 0) xv = res.x[i];
        var bw = (sx(xv) - g.x0) * allocF;
        var half = showMean > 0.3 ? 3 : 3.5;
        ctx.fillStyle = C.strong;
        rrect(g.x0, y - half, bw, half * 2, 2.5);
        ctx.fill();

        /* what planning on one demand number would have committed instead */
        if (showMean > 0) {
          ctx.save();
          ctx.globalAlpha = showMean;
          ctx.fillStyle = rgba(C.ink, 0.34);
          rrect(g.x0, y + half + 1.5, Math.max(1.5, sx(res.xMean[i]) - g.x0), 3.5, 1.75);
          ctx.fill();
          ctx.restore();
        }
        text(num(xv), g.x1 + 7, y + 3.2, C.ink, "left", 9.4, 700);
        return xv;
      }
      return 0;
    }

    function drawTotal(g, total, reveal, settled) {
      var y = g.totalY, h = g.totalH, span = g.x1 - g.x0;
      function sx(v) { return g.x0 + (v / TOTSCALE) * span; }

      ctx.fillStyle = rgba(C.line, 0.6);
      rrect(g.x0, y, span, h, 4); ctx.fill();

      var over = total > CAP + 0.5;
      ctx.fillStyle = over ? rgba(C.ink, 0.78) : C.brand;
      rrect(g.x0, y, Math.max(2, sx(total) - g.x0), h, 4); ctx.fill();

      var cx = sx(CAP);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, y - 8); ctx.lineTo(cx, y + h + 8);
      ctx.stroke();
      text("fleet " + num(CAP), cx + 6, y - 12, C.ink, "left", 9, 700);

      if (reveal > 0.02) {
        var msg = over
          ? [num(total) + " loads asked for, " + num(total - CAP) + " over the fleet",
             num(total) + " asked, " + num(total - CAP) + " over"]
          : settled
            ? [num(total) + " loads committed, fleet full", num(total) + " committed"]
            : [num(total) + " loads committed", num(total) + " committed"];
        msg.push(num(total));
        /* The label lives inside the fill, so the fill is the width it has to
           fit. When even the bare number will not, it moves outside. */
        var fillW = Math.max(2, sx(total) - g.x0);
        if (fillW > 54) {
          textFit(msg, g.x0 + 9, y + h * 0.5 + 3.3, C.surface, "left", 9.4, 700, fillW - 18);
        } else {
          text(num(total), g.x0 + fillW + 7, y + h * 0.5 + 3.3, C.ink, "left", 9.4, 700);
        }
      }
      textFit(["total commitment", "total"],
              g.x0 - 7, y + h * 0.5 + 3.2, C.muted, "right", 9.4, 600, g.x0 - g.padX - 7);
    }

    /* Before the answer exists, the lower third carries the argument. */
    function drawNote(g, t) {
      var y = g.cmpY + g.cmpH * 0.34, span = g.x1 - g.x0;
      var a, msg;
      if (t < T_SCEN) {
        a = ease(seg(t, 0.3, 1.2));
        msg = ["400 demand scenarios a lane. The lanes with the least history fan the widest",
               "400 demand scenarios a lane",
               "400 scenarios a lane"];
      } else if (t < T_TRADE) {
        a = ease(seg(t, T_SCEN, T_SCEN + 0.5));
        msg = ["Each lane's own optimum: commit while the spot premium avoided still beats the shortfall fee risked",
               "Each lane's own optimum, before the fleet is considered",
               "Each lane's own optimum"];
      } else {
        a = ease(seg(t, T_TRADE, T_TRADE + 0.5));
        msg = ["One price on capacity for every lane at once. The thinner the spot premium, the more the lane gives up.",
               "One price on capacity, applied to every lane at once",
               "One price on capacity"];
      }
      ctx.save();
      ctx.globalAlpha = a;
      textFit(msg, g.x0 + span / 2, y, C.muted, "center", 10.2, 500, span);
      if (t >= T_TRADE) {
        textFit([LAM + " = " + money(stateAt(t).lam) + " per load of fleet",
                 LAM + " = " + money(stateAt(t).lam)],
                g.x0 + span / 2, y + 22, C.ink, "center", 13, 700, span);
      }
      ctx.restore();
    }

    /* Perfect information <= this plan <= the mean demand plan. For the exact
       problem that ordering is structural: no plan can beat knowing, and the
       plan that reads the whole distribution cannot do worse than the one that
       reads its mean. This solver rounds, so it is checked rather than assumed.
       The sizes of the two gaps were never guaranteed, and they are the only
       numbers here worth arguing about. Bars start at zero because exposure
       genuinely starts at zero. */
    function drawCompare(g, f) {
      /* These labels are wordier than a lane name, so where the board is wide
         enough the bars give up a little length to let them say what they mean
         instead of falling back to one word. */
      var x0 = g.x0 + ((g.x1 - g.x0) > 420 ? 38 : 0);
      var span = g.x1 - x0;
      function sx(v) { return (v / EXPSCALE) * span; }

      ctx.save();
      ctx.globalAlpha = ease(seg(f, 0, 0.16));
      textFit(["Spot premium and unused-commitment fees. The left gap is unreachable; the right gap is what this plan wins back.",
               "Spot premium and unused-commitment fees, over the same 400 scenarios",
               "Spot premium and unused-commitment fees"],
              g.x0, g.cmpY + 1, C.muted, "left", 9.6, 600, g.x1 - g.x0);
      ctx.restore();

      var bars = [
        { v: res.expPerfect, at: 0.16, tone: 0,
          label: ["if demand were known", "if known"] },
        { v: res.expPlan, at: 0.38, tone: 2, label: ["this plan", "plan"] },
        { v: res.expMean, at: 0.64, tone: 1,
          label: ["planned on mean demand", "on mean demand", "mean"] }
      ];
      var barH = Math.max(8, g.cmpH * 0.13);
      var gap = g.cmpH * 0.195;
      var top = g.cmpY + g.cmpH * 0.14;
      var i, bar, a2, y, w;

      for (i = 0; i < bars.length; i++) {
        bar = bars[i];
        a2 = ease(seg(f, bar.at, bar.at + 0.13));
        if (a2 <= 0.01) continue;
        y = top + i * gap;
        w = sx(bar.v) * a2;
        ctx.save();
        ctx.globalAlpha = a2;
        ctx.fillStyle = rgba(C.line, 0.55);
        rrect(x0, y, span, barH, 3); ctx.fill();
        ctx.fillStyle = bar.tone === 2 ? C.strong : bar.tone === 1 ? rgba(C.ink, 0.42) : rgba(C.brand, 0.4);
        rrect(x0, y, Math.max(2, w), barH, 3); ctx.fill();
        textFit(bar.label, x0 - 7, y + barH * 0.5 + 3.2,
                bar.tone === 2 ? C.ink : C.muted, "right",
                bar.tone === 2 ? 9.4 : 9, bar.tone === 2 ? 700 : 500, x0 - g.padX - 7);
        textFit([money(bar.v)], x0 + Math.max(2, w) + 7, y + barH * 0.5 + 3.2,
                bar.tone === 2 ? C.ink : C.muted, "left", 9.2, bar.tone === 2 ? 700 : 500, 90);
        ctx.restore();
      }

      /* Both gaps are differences between bar lengths, so guides through the
         whole block and one line of brackets underneath say it without
         crowding any single row. */
      var bottom = top + 2 * gap + barH;
      var marks = [
        { from: res.expPerfect, to: res.expPlan, at: 0.52,
          label: "EVPI " + money(res.evpi), strong: false },
        { from: res.expPlan, to: res.expMean, at: 0.78,
          label: "VSS " + money(res.vss), strong: true }
      ];
      /* On a narrow board the two spans are close enough that centred labels
         overlap, so they go on separate lines instead of shrinking to nothing. */
      setFont(9.6, 700);
      var lw0 = ctx.measureText(marks[0].label).width;
      var lw1 = ctx.measureText(marks[1].label).width;
      var mid0 = x0 + (sx(marks[0].from) + sx(marks[0].to)) / 2;
      var mid1 = x0 + (sx(marks[1].from) + sx(marks[1].to)) / 2;
      var stack = (mid0 + lw0 / 2 + 8) > (mid1 - lw1 / 2);

      for (i = 0; i < marks.length; i++) {
        var mk = marks[i];
        a2 = ease(seg(f, mk.at, mk.at + 0.14));
        if (a2 <= 0.01) continue;
        var xa = x0 + sx(mk.from), xb = x0 + sx(mk.to);
        var yb = bottom + 9;
        ctx.save();
        ctx.globalAlpha = a2;
        ctx.strokeStyle = mk.strong ? C.strong : rgba(C.ink, 0.45);
        ctx.lineWidth = 1;
        ctx.setLineDash([2.5, 2.5]);
        ctx.beginPath();
        ctx.moveTo(xa, top - 4); ctx.lineTo(xa, yb);
        ctx.moveTo(xb, top - 4); ctx.lineTo(xb, yb);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(xa, yb); ctx.lineTo(xb, yb);
        ctx.moveTo(xa, yb - 3); ctx.lineTo(xa, yb + 3);
        ctx.moveTo(xb, yb - 3); ctx.lineTo(xb, yb + 3);
        ctx.stroke();
        textFit([mk.label], (xa + xb) / 2, yb + (stack ? 14 + i * 12 : 14),
                mk.strong ? C.strong : C.muted, "center", 9.6, 700,
                stack ? span : Math.max(64, Math.abs(xb - xa) + 40));
        ctx.restore();
      }
    }

    function frameAt(t) {
      var g = geom();
      var st = stateAt(t);
      var dotF = seg(t, 0.35, T_SCEN - 0.5);
      var fan = ease(seg(t, T_SCEN - 0.9, T_SCEN + 0.1));
      var allocF = ease(seg(t, T_SCEN + 0.15, T_SCEN + 0.9));
      var total = 0, i;

      var showMean = t >= T_COMMIT ? ease(seg(t, T_COMMIT + 0.3, T_COMMIT + 1.1)) : 0;
      for (i = 0; i < lanes.length; i++) {
        total += drawRow(g, i, st, fan, dotF, allocF * st.grow, showMean);
      }
      if (showMean > 0.02) {
        ctx.save();
        ctx.globalAlpha = showMean;
        textFit(["lower bar: where planning on mean demand would have put the fleet",
                 "lower bar: the mean demand plan", "lower bar: mean demand"],
                g.x1, g.rowsY - 5, C.faint, "right", 8.6, 500, (g.x1 - g.x0) * 0.8);
        ctx.restore();
      }

      if (t >= T_COMMIT) total = res.committed;
      drawTotal(g, total, allocF, t >= T_COMMIT);

      if (t < T_COMMIT) drawNote(g, t);
      else drawCompare(g, seg(t, T_COMMIT + 0.15, T_END - 0.4));
    }

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";
      ctx.textBaseline = "alphabetic";
      frameAt(t);
    }
    function renderStatic() { render(T_END - 0.4); }

    /* ---- readouts -------------------------------------------------------- */

    var phase = "";
    function setPhase(name) {
      if (phase === name) return;
      phase = name;
      stepEls.forEach(function (el) {
        el.setAttribute("aria-current", String(el.getAttribute("data-step") === name));
      });
    }
    function stat(key, value) { if (out[key]) out[key].textContent = value; }
    function blank(keys) { for (var i = 0; i < keys.length; i++) stat(keys[i], NOVALUE); }

    function readouts(t) {
      if (t < T_SCEN) {
        setPhase("scenarios");
        var shown = Math.round(K * clamp01(seg(t, 0.35, T_SCEN - 0.5)));
        stat("scenarios", shown ? num(shown) + " of " + num(K) : NOVALUE);
        blank(["committed", "lambda", "cost", "vss", "evpi"]);
        return;
      }

      stat("scenarios", num(K) + " of " + num(K));

      if (t < T_TRADE) {
        setPhase("trade");
        stat("committed", num(res.free) + " asked, " + num(CAP) + " fleet");
        stat("lambda", NOVALUE);
        blank(["cost", "vss", "evpi"]);
        return;
      }

      var st = stateAt(t);
      if (t < T_DUAL) {
        setPhase("dual");
        stat("committed", num(allocate(st.lam).tot) + " of " + num(CAP));
        stat("lambda", money(st.lam) + " / load");
        blank(["cost", "vss", "evpi"]);
        return;
      }

      stat("committed", num(res.committed) + " of " + num(CAP));
      stat("lambda", money(res.lam) + " / load");

      if (t < T_COMMIT) {
        setPhase("commit");
        blank(["cost", "vss", "evpi"]);
        return;
      }

      setPhase("worth");
      var f = seg(t, T_COMMIT + 0.15, T_END - 0.4);
      stat("cost", f > 0.51 ? money(res.expPlan) : NOVALUE);
      stat("evpi", f > 0.66 ? money(res.evpi) : NOVALUE);
      stat("vss", f > 0.92 ? money(res.vss) : NOVALUE);
    }

    function setCaption(t) {
      if (!caption) return;
      var txt;
      if (t < T_SCEN) {
        txt = "Four hundred demand scenarios a lane, each lane's spread set by how much " +
              "history stands behind it. The lanes with the least history fan the widest.";
      } else if (t < T_TRADE) {
        txt = "On its own, each lane commits up to a newsvendor quantile: the point where the " +
              "spot premium it avoids stops beating the shortfall fee it risks. Together they " +
              "ask for " + num(res.free) + " loads against a fleet of " + num(CAP) + ".";
      } else if (t < T_DUAL) {
        txt = "One price on capacity applies to every lane at once. As it rises each lane " +
              "slides down its own predictive, and the lanes with the thinnest spot premium " +
              "give up the most.";
      } else if (t < T_COMMIT) {
        txt = "The dual settles at " + money(res.lam) + " a load, which is what one more load " +
              "of fleet capacity is worth this quarter. DET to CLE carries the thinnest premium " +
              "on the board, so it is the first lane to stop being protected at all.";
      } else {
        var d = res.x[3] - res.xMean[3], l = res.x[0] - res.xMean[0];
        txt = "Valuing every load at the contract rate comes to " + money(res.base) + ", and no " +
              "plan changes it, so the only thing on the table is the " + money(res.expPlan) +
              " of premium and fees. " +
              "Planning on mean demand pushes " + Math.abs(d) + " more loads onto PHX to SLC, " +
              "the lane with six loads of history, and takes " + Math.abs(l) + " off LAX to PHX, " +
              "the one it knows best. That trade costs " + money(res.vss) + " a quarter.";
      }
      caption.textContent = txt;
    }

    function paint(t) {
      if (!sized && !resize()) return;
      render(t);
      readouts(t);
    }

    /* ---- loop ------------------------------------------------------------ */

    var running = false, paused = false, last = 0, accum = 0, tick = 0;
    var transportReg = null, rate = 1;
    var FRAME_MS = 1000 / 30;

    function frame(now) {
      if (!running) return;
      window.requestAnimationFrame(frame);
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      clock += dt / 1000 * rate;
      if (clock > T_END) { endPass(); return; }

      accum += dt;
      if (accum < FRAME_MS) return;
      accum = 0;

      paint(clock);
      if (++tick % 6 === 0) setCaption(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }

    function start() {
      if (paused) return;
      if (running || prefersReduced() || !sized) return;
      running = true; last = 0; accum = FRAME_MS;
      window.requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    /* The panel opens on the finished plan: the fleet is already committed and
       the two gaps are already measured. */
    var armed = false;

    function settle() {
      clock = T_END - 0.4;
      renderStatic();
      readouts(clock);
      setCaption(clock);
    }

    function arm(on) {
      armed = !!on;
      if (!transportReg) return;
      if (transportReg.onArm) transportReg.onArm(armed);
      if (transportReg.onTick) transportReg.onTick(clock);
    }

    function endPass() {
      paused = true; stop(); settle(); arm(true);
    }

    function runPass() {
      paused = false; arm(false);
      clock = 0; last = 0; accum = FRAME_MS;
      paint(clock); setCaption(clock);
      start();
    }

    function boot() {
      if (booted || !resize()) return false;
      booted = true;
      settle();
      if (!prefersReduced()) { paused = true; arm(true); }
      return true;
    }

    build();
    solve();
    readColours();
    boot();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      /* offsetParent is null inside a closed tab panel; without this the hidden
         panels all resume animating whenever the browser tab regains focus. */
      document.hidden ? stop() : (root.offsetParent && start());
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!booted) { boot(); return; }
        if (!resize()) return;
        if (prefersReduced()) settle();
        else { paint(clock); setCaption(clock); }
      }, 150);
    });

    new MutationObserver(function () {
      readColours();
      if (!booted) { boot(); return; }
      if (prefersReduced()) settle();
      else paint(clock);
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme", "data-style", "data-print"]
    });

    transportReg = TRANSPORTS["capacity"] = {
      isArmed: function () { return armed; },
      run: runPass,
      disarm: function () { if (armed) arm(false); },
      onArm: null,
      setRate: function (r) { rate = r; },
      getRate: function () { return rate; },
      duration: T_END,
      now: function () { return clock; },
      isPaused: function () { return paused; },
      setPaused: function (v) {
        paused = !!v;
        if (paused) stop(); else { last = 0; accum = FRAME_MS; start(); }
      },
      seek: function (t) {
        clock = t;
        paint(clock);
        setCaption(clock);
      },
      onTick: null
    };

    reduceMotion.addEventListener("change", function () {
      if (prefersReduced()) { stop(); settle(); } else { start(); }
    });
  }

  /* --- Forecast: a year of cash as a range, then the number to hold ------ */
  /* The model lives in forecast-model.js so it can be checked outside the
     page; it was checked against statsmodels on this exact series. Every
     figure drawn here comes out of that file at load: the fit, thirteen
     refits for the backtest, the forecast and its annual total. The series
     is invented and seeded, so the page draws the same picture every time. */

  function initForecast() {
    var root = document.querySelector("[data-forecast]");
    var FM = window.ForecastModel;
    if (!root || !FM) return;

    var canvas = root.querySelector(".forecast__canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var caption = root.querySelector("[data-forecast-caption]");
    var stepEls = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var out = {};
    root.querySelectorAll("[data-stat]").forEach(function (el) {
      out[el.getAttribute("data-stat")] = el;
    });
    var NOVALUE = "—";

    /* ---- the instance ---------------------------------------------------- */

    var SEED = 20261201, MONTHS = 60, H = 12, Z95 = 1.959964, Z90 = 1.281552;
    var y = FM.series(SEED, MONTHS);
    var model = FM.fit(y);
    var fc = FM.forecast(model, H);
    var origins = [];
    for (var o = 36; o <= MONTHS - H; o++) origins.push(o);
    var rows = FM.backtest(y, origins, H);
    var score = FM.wape(rows, H);
    var hold = fc.total + Z90 * fc.totalSd;
    var lo95 = fc.total - Z95 * fc.totalSd, hi95 = fc.total + Z95 * fc.totalSd;
    var BURN = FM.N;  // months before the filter can tell level, drift and season apart
    var HOLD_F = 0.72; // share of the last phase after which the hold is shown, canvas and readout alike
    var DOT_F = 0.38;  // after which the expected total and its interval are shown
    var LINE = 0.6;    // share of a backtest slot spent drawing that cutoff's line

    /* The vertical range covers everything that will ever be drawn, so the
       axis never moves mid-animation. */
    var vMin = Infinity, vMax = -Infinity;
    function cover(v) { if (v < vMin) vMin = v; if (v > vMax) vMax = v; }
    y.forEach(cover);
    fc.mean.forEach(function (m, h) { cover(m - Z95 * fc.sd[h]); cover(m + Z95 * fc.sd[h]); });
    rows.forEach(function (r) { r.model.forEach(cover); cover(r.runRate); });
    var STEP = (vMax - vMin) > 600 ? 200 : 100;
    var LO = Math.floor(vMin / STEP) * STEP, HI = Math.ceil(vMax / STEP) * STEP;

    /* ---- canvas plumbing ------------------------------------------------- */

    var W = 0, Ht = 0, dpr = 1, C = {}, sized = false, booted = false;

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#47515f");
      C.strong = v("--brand-strong", "#2a323c");
      C.ink = v("--ink", "#12161c");
      C.muted = v("--ink-muted", "#59636f");
      C.faint = v("--ink-faint", "#8b96a3");
      C.line = v("--line", "#dfe2e7");
      C.surface = v("--bg-elevated", "#ffffff");
      C.family = getComputedStyle(document.body).fontFamily || "sans-serif";
    }
    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(71,81,95," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }
    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; Ht = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(Ht * dpr);
      sized = true;
      return true;
    }

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
    function ease(v) { var u = 1 - clamp01(v); return 1 - u * u * u; }
    function pct(v) { return (100 * v).toFixed(1) + "%"; }
    /* The series is in thousands of dollars. */
    function k(v) { return "$" + Math.round(v).toLocaleString("en-US") + "k"; }
    function mm(v) { return "$" + (v / 1000).toFixed(2) + "M"; }
    function setFont(px, weight) { ctx.font = (weight || 500) + " " + px + "px " + C.family; }
    function text(str, x, y0, colour, align, px, weight) {
      setFont(px, weight);
      ctx.textAlign = align || "left";
      ctx.fillStyle = colour;
      ctx.fillText(str, x, y0);
    }
    function textFit(options, x, y0, colour, align, px, weight, maxW) {
      for (var i = 0; i < options.length; i++) {
        setFont(px, weight);
        if (ctx.measureText(options[i]).width <= maxW) {
          text(options[i], x, y0, colour, align, px, weight);
          return;
        }
      }
      var last = options[options.length - 1], p = px;
      setFont(p, weight);
      while (p > 7 && ctx.measureText(last).width > maxW) { p -= 0.4; setFont(p, weight); }
      text(last, x, y0, colour, align, p, weight);
    }

    /* ---- timeline -------------------------------------------------------- */

    var T_HIST = 3.4, T_SPLIT = 6.6, T_BACK = 12.6, T_FC = 15.0, T_END = 19.4;
    var PER = (T_BACK - T_SPLIT - 0.4) / origins.length;
    var clock = 0;

    function geom() {
      var narrow = W < 560;
      var padX = Math.max(12, W * 0.024);
      var axisW = narrow ? 40 : 50;
      var g = {
        narrow: narrow,
        padX: padX,
        x0: padX + axisW,
        x1: W - padX,
        cy0: Ht * (narrow ? 0.075 : 0.09),
        cy1: Ht * (narrow ? 0.53 : 0.6),
        by0: Ht * (narrow ? 0.64 : 0.73),
        by1: Ht * 0.955
      };
      g.xm = function (i) { return g.x0 + (i + 0.5) / (MONTHS + H) * (g.x1 - g.x0); };
      g.yv = function (v) { return g.cy1 - (v - LO) / (HI - LO) * (g.cy1 - g.cy0); };
      return g;
    }

    function path(g, from, to, val) {
      ctx.beginPath();
      for (var i = from; i <= to; i++) {
        var X = g.xm(i), Y = g.yv(val(i));
        if (i === from) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
    }

    /* ---- drawing --------------------------------------------------------- */

    function drawAxes(g) {
      var v;
      ctx.lineWidth = 1;
      for (v = LO; v <= HI + 0.5; v += STEP) {
        var Y = Math.round(g.yv(v)) + 0.5;
        ctx.strokeStyle = C.line;
        ctx.beginPath(); ctx.moveTo(g.x0, Y); ctx.lineTo(g.x1, Y); ctx.stroke();
        text(k(v), g.x0 - 6, Y + 3.5, C.faint, "right", 10, 500);
      }
      textFit(["Monthly rebate cash, invented. The axis starts at " + k(LO) + ", not zero.",
               "Monthly cash, invented. Axis starts at " + k(LO) + ".",
               "Axis starts at " + k(LO)],
              g.x0, g.cy0 - 10, C.faint, "left", 10, 500, g.x1 - g.x0 - (g.narrow ? 84 : 230));

      for (var yr = 0; yr <= MONTHS / 12; yr++) {
        var X = Math.round(g.x0 + yr * 12 / (MONTHS + H) * (g.x1 - g.x0)) + 0.5;
        if (yr > 0) {
          ctx.strokeStyle = yr === MONTHS / 12 ? C.muted : C.line;
          ctx.setLineDash(yr === MONTHS / 12 ? [3, 3] : []);
          ctx.beginPath(); ctx.moveTo(X, g.cy0); ctx.lineTo(X, g.cy1 + 4); ctx.stroke();
          ctx.setLineDash([]);
        }
        var label = yr < MONTHS / 12 ? (g.narrow ? "Y" + (yr + 1) : "Year " + (yr + 1)) :
                    (g.narrow ? "Next" : "Next year");
        text(label, X + 6 / (MONTHS + H) * (g.x1 - g.x0), g.cy1 + 15, yr < MONTHS / 12 ? C.faint : C.ink,
             "center", 10, yr < MONTHS / 12 ? 500 : 600);
      }
    }

    function drawHistory(g, upTo) {
      if (upTo < 0) return;
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.1;
      path(g, 0, upTo, function (i) { return y[i]; });
      ctx.stroke();
      ctx.fillStyle = C.muted;
      for (var i = 0; i <= upTo; i++) {
        ctx.beginPath();
        ctx.arc(g.xm(i), g.yv(y[i]), (i % 12 === 11) ? 2.6 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawLevel(g, f, alpha) {
      var last = BURN + Math.floor(f * (MONTHS - 1 - BURN));
      if (last <= BURN) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      /* The level is an estimate too, so it carries its 95% interval. */
      ctx.fillStyle = rgba(C.brand, 0.12);
      ctx.beginPath();
      var i;
      for (i = BURN; i <= last; i++) {
        var up = model.run.level[i] + Z95 * Math.sqrt(model.run.levelVar[i]);
        if (i === BURN) ctx.moveTo(g.xm(i), g.yv(up)); else ctx.lineTo(g.xm(i), g.yv(up));
      }
      for (i = last; i >= BURN; i--) {
        ctx.lineTo(g.xm(i), g.yv(model.run.level[i] - Z95 * Math.sqrt(model.run.levelVar[i])));
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = C.brand;
      ctx.lineWidth = 2;
      path(g, BURN, last, function (i2) { return model.run.level[i2]; });
      ctx.stroke();
      ctx.restore();
      /* Keyed at the top right rather than labelled in place: the end of the
         line sits inside the December spikes, where no label stays legible. */
      var kx = g.x1 - 70;
      ctx.strokeStyle = C.brand; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(kx, g.cy0 - 13.5); ctx.lineTo(kx + 14, g.cy0 - 13.5); ctx.stroke();
      text("fitted level", kx + 19, g.cy0 - 10, C.ink, "left", 10, 500);
    }

    function drawBacktest(g, t) {
      var u = (t - T_SPLIT - 0.2) / PER;
      var cur = Math.min(origins.length - 1, Math.floor(u));
      if (u < 0) return;
      for (var j = 0; j <= cur; j++) {
        var r = rows[j], o = r.origin, live = j === cur;
        /* A line takes 0.6 of a slot to draw and reaches its last month only
           when it is complete, which is when doneAt counts it. */
        var f = live ? ease(clamp01((u - j) / LINE)) : 1;
        var to = o + Math.floor(f * (H - 1) + 1e-9);
        ctx.save();
        ctx.globalAlpha = live ? 1 : 0.13;
        ctx.strokeStyle = C.brand;
        ctx.lineWidth = live ? 1.8 : 1.2;
        path(g, o, to, function (i) { return r.model[i - o]; });
        ctx.stroke();
        if (live) {
          ctx.strokeStyle = C.ink;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(g.xm(o), g.yv(r.runRate)); ctx.lineTo(g.xm(to), g.yv(r.runRate));
          ctx.stroke();
          ctx.setLineDash([]);
          var X = Math.round(g.xm(o) - (g.xm(1) - g.xm(0)) / 2) + 0.5;
          ctx.strokeStyle = C.muted;
          ctx.beginPath(); ctx.moveTo(X, g.cy0); ctx.lineTo(X, g.cy1); ctx.stroke();
          text("cutoff", X - 4, g.cy0 + 11, C.muted, "right", 10, 500);
        }
        ctx.restore();
      }
      var r0 = rows[cur];
      if (!g.narrow) {
        textFit(["model", "model"], g.xm(r0.origin + H - 1) + 6, g.yv(r0.model[H - 1]) + 3, C.strong, "left", 10, 600, 60);
      }
    }

    function drawForecast(g, f) {
      if (f <= 0) return;
      var last = Math.max(0, Math.min(H - 1, Math.floor(f * (H - 1) + 0.0001)));
      var i;
      ctx.fillStyle = rgba(C.brand, 0.13);
      ctx.beginPath();
      for (i = 0; i <= last; i++) {
        var X = g.xm(MONTHS + i), Y = g.yv(fc.mean[i] + Z95 * fc.sd[i]);
        if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      for (i = last; i >= 0; i--) ctx.lineTo(g.xm(MONTHS + i), g.yv(fc.mean[i] - Z95 * fc.sd[i]));
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = rgba(C.brand, 0.6);
      ctx.lineWidth = 1;
      path(g, MONTHS, MONTHS + last, function (i2) { return fc.mean[i2 - MONTHS] + Z95 * fc.sd[i2 - MONTHS]; });
      ctx.stroke();
      path(g, MONTHS, MONTHS + last, function (i2) { return fc.mean[i2 - MONTHS] - Z95 * fc.sd[i2 - MONTHS]; });
      ctx.stroke();

      ctx.strokeStyle = C.brand;
      ctx.lineWidth = 2;
      path(g, MONTHS, MONTHS + last, function (i2) { return fc.mean[i2 - MONTHS]; });
      ctx.stroke();
      ctx.fillStyle = C.brand;
      for (i = 0; i <= last; i++) {
        ctx.beginPath(); ctx.arc(g.xm(MONTHS + i), g.yv(fc.mean[i]), 1.8, 0, Math.PI * 2); ctx.fill();
      }
      if (last === H - 1) {
        if (g.narrow) {
          text("95%", g.xm(MONTHS + H - 1), g.yv(fc.mean[H - 1] + Z95 * fc.sd[H - 1]) - 6,
               C.strong, "right", 10, 600);
        } else {
          var bx = g.x1 - 216;
          ctx.fillStyle = rgba(C.brand, 0.13);
          ctx.fillRect(bx, g.cy0 - 18, 14, 9);
          ctx.strokeStyle = rgba(C.brand, 0.6);
          ctx.lineWidth = 1;
          ctx.strokeRect(bx + 0.5, g.cy0 - 17.5, 13, 8);
          text("95% interval, each month", bx + 19, g.cy0 - 10, C.ink, "left", 10, 500);
        }
      }
    }

    function drawScore(g, nDone, x, y0, w) {
      var s = nDone ? FM.wape(rows.slice(0, nDone), H) : null;
      text("Backtest", x, y0, C.ink, "left", 11, 600);
      textFit([nDone + " of " + origins.length + " cutoffs, 1 to 12 months ahead", nDone + " of " + origins.length + " cutoffs"],
              x, y0 + 15, C.faint, "left", 10, 500, w);
      var rowY = y0 + 34;
      ctx.fillStyle = C.brand;
      ctx.fillRect(x, rowY - 5, 14, 2);
      text("Model error " + (s ? pct(s.model) : NOVALUE), x + 20, rowY, C.ink, "left", 11, 500);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(x, rowY + 13); ctx.lineTo(x + 14, rowY + 13); ctx.stroke();
      ctx.setLineDash([]);
      text("Run rate error " + (s ? pct(s.runRate) : NOVALUE), x + 20, rowY + 17, C.ink, "left", 11, 500);
      text("Seasonal naive error " + (s ? pct(s.naive) : NOVALUE), x + 20, rowY + 34, C.ink, "left", 11, 500);
      if (s && nDone === origins.length) {
        textFit(["Error as a share of actual cash", "Share of actual cash"], x, rowY + 51, C.faint, "left", 10, 500, w);
      }
    }

    /* The annual total as a distribution: an estimate gets a dot and an
       interval, and the number to hold is marked where it sits in it. */
    function drawDecision(g, f, x0, y0, x1, y1) {
      if (f <= 0) return;
      var sd = fc.totalSd, mu = fc.total;
      var a = mu - 3.3 * sd, b = mu + 3.3 * sd;
      function xs(v) { return x0 + (v - a) / (b - a) * (x1 - x0); }
      var base = y1 - 32, top = y0 + 26, amp = base - top;
      function dens(v) { var z = (v - mu) / sd; return Math.exp(-0.5 * z * z); }

      text("Next 12 months, total", x0, y0 + 2, C.ink, "left", 11, 600);
      setFont(11, 600);
      var tw = ctx.measureText("Next 12 months, total").width;
      textFit(["axis shows the likely range, not zero", "axis not from zero", ""],
              x0 + tw + 10, y0 + 2, C.faint, "left", 10, 500, x1 - x0 - tw - 10);

      var fc1 = ease(seg(f, 0, 0.35));
      var steps = 80, i, v;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, (x1 - x0) * fc1, y1 - y0);
      ctx.clip();
      ctx.fillStyle = rgba(C.brand, 0.10);
      ctx.beginPath();
      ctx.moveTo(xs(hold), base);
      for (i = 0; i <= steps; i++) {
        v = hold + (b - hold) * i / steps;
        ctx.lineTo(xs(v), base - amp * dens(v));
      }
      ctx.lineTo(xs(b), base);
      ctx.closePath();
      if (f > HOLD_F) ctx.fill();
      ctx.strokeStyle = C.muted;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (i = 0; i <= steps; i++) {
        v = a + (b - a) * i / steps;
        var X = xs(v), Y = base - amp * dens(v);
        if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.stroke();
      ctx.strokeStyle = C.line;
      ctx.beginPath(); ctx.moveTo(x0, base + 0.5); ctx.lineTo(x1, base + 0.5); ctx.stroke();
      ctx.restore();
      /* The axis covers the likely range, not zero to the top, so its ends
         are labelled. */
      if (f > 0) {
        text(mm(a), x0, base + 28, C.faint, "left", 10, 500);
        text(mm(b), x1, base + 28, C.faint, "right", 10, 500);
      }

      if (f > DOT_F) {
        ctx.save();
        ctx.globalAlpha = ease(seg(f, DOT_F, DOT_F + 0.22));
        var wy = base + 8;
        ctx.strokeStyle = C.brand;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(xs(lo95), wy); ctx.lineTo(xs(hi95), wy);
        ctx.moveTo(xs(lo95), wy - 4); ctx.lineTo(xs(lo95), wy + 4);
        ctx.moveTo(xs(hi95), wy - 4); ctx.lineTo(xs(hi95), wy + 4);
        ctx.stroke();
        ctx.fillStyle = C.brand;
        ctx.beginPath(); ctx.arc(xs(mu), wy, 4, 0, Math.PI * 2); ctx.fill();
        text(mm(lo95), xs(lo95) - 6, wy + 4, C.muted, "right", 10, 500);
        text(mm(hi95), xs(hi95) + 6, wy + 4, C.muted, "left", 10, 500);
        text("expected " + mm(mu), xs(mu), top - 6, C.ink, "center", 10, 500);
        ctx.restore();
      }
      if (f > HOLD_F) {
        ctx.save();
        ctx.globalAlpha = ease(seg(f, HOLD_F, HOLD_F + 0.18));
        var hx = Math.round(xs(hold)) + 0.5;
        ctx.strokeStyle = C.strong;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(hx, top + 6); ctx.lineTo(hx, base); ctx.stroke();
        /* Paper behind the two labels, so the curve passes under them. */
        setFont(11, 600);
        var lw = Math.min(x1 - hx - 3, Math.max(ctx.measureText("hold " + mm(hold)).width,
                 (setFont(10, 500), ctx.measureText("the 90th percentile").width)) + 6);
        ctx.fillStyle = C.surface;
        ctx.fillRect(hx + 2, top + 4, lw, 31);
        textFit(["hold " + mm(hold), mm(hold)], hx + 5, top + 16, C.strong, "left", 11, 600, x1 - hx - 5);
        textFit(["the 90th percentile", "90th pct."], hx + 5, top + 30, C.muted, "left", 10, 500, x1 - hx - 5);
        ctx.restore();
      }
    }

    function frameAt(t) {
      var g = geom();
      drawAxes(g);

      var hist = t < T_HIST ? Math.floor(seg(t, 0.2, T_HIST - 0.3) * (MONTHS - 1)) : MONTHS - 1;
      drawHistory(g, hist);

      if (t >= T_HIST) {
        var lf = ease(seg(t, T_HIST + 0.2, T_SPLIT - 0.4));
        /* Hidden during the backtest: this level is fitted on all sixty
           months, which no cutoff had. */
        if (t < T_SPLIT || t >= T_BACK) drawLevel(g, lf, t < T_SPLIT ? 1 : 0.6);
      }
      if (t >= T_SPLIT && t < T_BACK) drawBacktest(g, t);
      if (t >= T_BACK) drawForecast(g, ease(seg(t, T_BACK + 0.1, T_FC - 0.3)));

      /* The strip under the chart: the backtest score on the left, the
         decision on the right. Stacked on a phone. */
      var nDone = doneAt(t);
      var showScore = t >= T_SPLIT;
      var df = t >= T_FC ? seg(t, T_FC, T_END - 0.4) : 0;
      if (g.narrow) {
        if (showScore && df <= 0) drawScore(g, nDone, g.padX, g.by0 + 6, W - 2 * g.padX);
        if (df > 0) drawDecision(g, df, g.padX + 4, g.by0, W - g.padX - 4, g.by1);
      } else {
        var split = g.x0 + (g.x1 - g.x0) * 0.32;
        if (showScore) drawScore(g, nDone, g.x0, g.by0 + 6, split - g.x0 - 16);
        drawDecision(g, df, split + 24, g.by0, g.x1, g.by1);
      }
    }

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, Ht);
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";
      ctx.textBaseline = "alphabetic";
      frameAt(t);
    }

    /* ---- readouts -------------------------------------------------------- */

    var phase = "";
    function setPhase(name) {
      if (phase === name) return;
      phase = name;
      stepEls.forEach(function (el) {
        el.setAttribute("aria-current", String(el.getAttribute("data-step") === name));
      });
    }
    function stat(key, value) { if (out[key]) out[key].textContent = value; }
    function blank(keys) { for (var i = 0; i < keys.length; i++) stat(keys[i], NOVALUE); }

    function doneAt(t) {
      if (t < T_SPLIT) return 0;
      if (t >= T_BACK) return origins.length;
      /* A cutoff counts once its line is fully drawn, LINE of a slot after
         it starts. */
      return Math.min(origins.length, Math.max(0, Math.floor((t - T_SPLIT - 0.2) / PER - LINE) + 1));
    }

    function readouts(t) {
      if (t < T_HIST) {
        setPhase("history");
        var shown = Math.floor(seg(t, 0.2, T_HIST - 0.3) * (MONTHS - 1)) + 1;
        stat("history", shown + " of " + MONTHS + " months");
        blank(["err", "rr", "naive", "total", "interval", "hold"]);
        return;
      }
      stat("history", MONTHS + " months");
      if (t < T_SPLIT) {
        setPhase("split");
        blank(["err", "rr", "naive", "total", "interval", "hold"]);
        return;
      }
      var n = doneAt(t);
      if (n) {
        var s = FM.wape(rows.slice(0, n), H);
        stat("err", pct(s.model));
        stat("rr", pct(s.runRate));
        stat("naive", pct(s.naive));
      } else blank(["err", "rr", "naive"]);
      if (t < T_BACK) {
        setPhase("backtest");
        blank(["total", "interval", "hold"]);
        return;
      }
      if (t < T_FC) {
        setPhase("forecast");
        blank(["total", "interval", "hold"]);
        return;
      }
      setPhase("decide");
      var df = seg(t, T_FC, T_END - 0.4);
      if (df > DOT_F) { stat("total", mm(fc.total)); stat("interval", mm(lo95) + " to " + mm(hi95)); }
      else blank(["total", "interval"]);
      stat("hold", df > HOLD_F ? mm(hold) : NOVALUE);
    }

    function setCaption(t) {
      if (!caption) return;
      var txt;
      if (t < T_HIST) {
        txt = "Five years of monthly rebate cash for one invented business unit. Rebates settle " +
              "at quarter end and December carries the annual true-ups, so the calendar says " +
              "more about next month than last month does.";
      } else if (t < T_SPLIT) {
        txt = "The Kalman filter splits each month into a level that wanders upward and a " +
              "seasonal shape that can drift from year to year. It needs a little over a year of data before " +
              "it can tell them apart, so the level line, with its 95% interval, starts early in year two.";
      } else if (t < T_BACK) {
        var nd = doneAt(t);
        txt = "At each cutoff the model is refit on the months before it and asked for the next " +
              "twelve. Two simple methods take the same test: the run rate, the last three months " +
              "carried flat, and a seasonal naive forecast, last year's month moved up by the " +
              "year's growth.";
        if (nd) {
          var s = FM.wape(rows.slice(0, nd), H);
          txt += " After " + nd + " of " + origins.length + " cutoffs the model misses by " +
                 pct(s.model) + " of actual cash, the run rate by " + pct(s.runRate) +
                 " and the seasonal naive by " + pct(s.naive) + ".";
        }
      } else if (t < T_FC) {
        txt = "Refit on all sixty months, each month ahead gets a 95% interval. The band " +
              "widens with the horizon because the level and the seasonal shape can both keep " +
              "moving after the data stops.";
      } else {
        var cf = seg(t, T_FC, T_END - 0.4);
        txt = "Summed over the year, the twelve months become one distribution. Its interval " +
              "accounts for how the months move together, so it is not the monthly band added up.";
        if (cf > DOT_F) {
          txt = "Summed over the year, the expected total is " + mm(fc.total) + ", with a 95% " +
                "interval of " + mm(lo95) + " to " + mm(hi95) + ". The annual interval accounts " +
                "for how the months move together, so it is not the monthly band added up.";
        }
        if (cf > HOLD_F) {
          txt += " Under the model, holding " + mm(hold) + ", the 90th percentile, leaves a one " +
                 "in ten chance of coming up short. Choosing that percentile is the decision " +
                 "the forecast exists to support.";
        }
      }
      caption.textContent = txt;
    }

    function paint(t) {
      if (!sized && !resize()) return;
      render(t);
      readouts(t);
    }

    /* ---- loop ------------------------------------------------------------ */

    var running = false, paused = false, last = 0, accum = 0, tick = 0;
    var transportReg = null, rate = 1;
    var FRAME_MS = 1000 / 30;

    var rafId = 0;
    function frame(now) {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      clock += dt / 1000 * rate;
      if (clock > T_END) { endPass(); return; }
      accum += dt;
      if (accum < FRAME_MS) return;
      accum = 0;
      paint(clock);
      /* Every frame, not every sixth: the caption quotes running counts
         that have to match the canvas. */
      setCaption(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }
    function start() {
      if (paused) return;
      if (running || prefersReduced() || !sized) return;
      running = true; last = 0; accum = FRAME_MS;
      rafId = window.requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      if (rafId) { window.cancelAnimationFrame(rafId); rafId = 0; }
    }

    /* The panel opens on the finished answer: the band, the total and the
       number to hold are already on screen. */
    var armed = false;
    function settle() {
      clock = T_END - 0.4;
      render(clock);
      readouts(clock);
      setCaption(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }
    function arm(on) {
      armed = !!on;
      if (!transportReg) return;
      if (transportReg.onArm) transportReg.onArm(armed);
      if (transportReg.onTick) transportReg.onTick(clock);
    }
    function endPass() { paused = true; stop(); settle(); arm(true); }
    function runPass() {
      paused = false; arm(false);
      clock = 0; last = 0; accum = FRAME_MS;
      paint(clock); setCaption(clock);
      start();
    }
    function boot() {
      if (booted || !resize()) return false;
      booted = true;
      settle();
      paused = true;
      if (!prefersReduced()) arm(true);
      else if (transportReg && transportReg.onTick) transportReg.onTick(clock);
      return true;
    }

    readColours();
    boot();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : (root.offsetParent && start());
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!booted) { boot(); return; }
        if (!resize()) return;
        /* Repaint where the reader is. Tab switches fire this too, so
           settling here would throw away a scrub. */
        paint(clock); setCaption(clock);
      }, 150);
    });

    new MutationObserver(function () {
      readColours();
      if (!booted) { boot(); return; }
      if (prefersReduced()) settle();
      else paint(clock);
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme", "data-style", "data-print"]
    });

    transportReg = TRANSPORTS["forecast"] = {
      isArmed: function () { return armed; },
      run: runPass,
      disarm: function () { if (armed) arm(false); },
      onArm: null,
      setRate: function (r) { rate = r; },
      getRate: function () { return rate; },
      duration: T_END,
      now: function () { return clock; },
      isPaused: function () { return paused; },
      setPaused: function (v) {
        paused = !!v;
        if (paused) stop(); else { last = 0; accum = FRAME_MS; start(); }
      },
      seek: function (t) {
        clock = t;
        paint(clock);
        setCaption(clock);
      },
      onTick: null
    };

    reduceMotion.addEventListener("change", function () {
      if (prefersReduced()) { stop(); settle(); } else { start(); }
    });
  }

  /* --- Contracts: one agreement, followed end to end --------------------- */
  /* A scatter of hundreds of chunks reads as decoration. One document, six
     beats, is something a visitor can actually follow: it arrives, a model
     reads it, it lands in the lake, it is chunked into a vector index, an
     agent pulls back only the rows it needs, and the rebate owed falls out.
     Every figure on the canvas is derived from the constants below, so the
     arithmetic holds up if anyone checks it. Those constants are invented,
     and must stay invented: this is the shape of a pipeline, never a real
     employer's corpus, customer, or commercial terms. */

  function initContracts() {
    var root = document.querySelector("[data-contracts]");
    if (!root) return;

    var canvas = root.querySelector(".contracts__canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var caption = root.querySelector("[data-contracts-caption]");
    var stepEls = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var out = {};
    root.querySelectorAll("[data-stat]").forEach(function (el) {
      out[el.getAttribute("data-stat")] = el;
    });

    /* ---- the numbers ---------------------------------------------------- */

    var PAGES = 14;
    var CLAUSES = 6;
    var CHUNKS = 38;
    var TOK_FULL = 48200;              // whole contract pasted into the prompt
    var TOK_RAG = 1840;                // only the retrieved chunks
    var SAVED_PCT = (1 - TOK_RAG / TOK_FULL) * 100;
    /* Every number here is invented, and the customer does not exist. This
       panel shows the shape of a retrieval pipeline, not data from one. Keep
       it that way: nothing from a real contract estate belongs on this canvas. */
    var REVENUE = 4812400;             // eligible revenue for the invented account
    var TIER_NO = 3;
    var TIER_MIN = 4000000;
    var TIER_RATE = 0.126;
    var OWED = REVENUE * TIER_RATE;
    var CUSTOMER = "Northstar Surgical";   // fictional
    var TITLE = "Master Distribution Agreement";
    var KEY_LINE = "Tier " + TIER_NO + ": " + (TIER_RATE * 100).toFixed(1) +
                   "% on all eligible revenue once it exceeds $" + TIER_MIN.toLocaleString("en-US");
    var RETRIEVED = [28, 32, 36];      // the index rows carrying the rebate clause
    var NOVALUE = "\u2014";            // the placeholder the markup ships with

    /* ---- phases, in seconds --------------------------------------------- */

    var T_ARRIVE = 3.4;
    var T_READ = 10.0;
    var T_STORE = 13.2;
    var T_INDEX = 19.4;
    var T_RETRIEVE = 29.4;
    var T_HOLD = 36.4;                 // dashboard finished, holding
    var T_END = 38.4;

    /* The payoff gets the room: five dashboard elements, a beat between each,
       then a hold before the loop starts over. */
    var D_REV = T_RETRIEVE + 1.3;
    var D_TIER = T_RETRIEVE + 3.2;
    var D_MULT = T_RETRIEVE + 4.5;
    var D_OWED = T_RETRIEVE + 5.6;
    var COUNT_DUR = 1.4;

    /* ---- the document --------------------------------------------------- */
    /* Fractions of the page box. Four lines are set as real text, the rest as
       rules, which is what a page looks like from reading distance. */

    var PAGE_W = 292, PAGE_H = 330;

    var SECTIONS = [
      { label: "pricing", top: 0.140, bottom: 0.278, rows: [
        { y: 0.163, w: 0.30, head: true },
        { y: 0.201, w: 0.92 },
        { y: 0.231, w: 0.86 },
        { y: 0.261, w: 0.55 }
      ] },
      { label: "term", top: 0.300, bottom: 0.404, rows: [
        { y: 0.328, text: "Term: 36 months from the effective date." },
        { y: 0.362, w: 0.80 },
        { y: 0.390, w: 0.46 }
      ] },
      { label: "delivery", top: 0.424, bottom: 0.528, rows: [
        { y: 0.449, w: 0.26, head: true },
        { y: 0.486, w: 0.90 },
        { y: 0.514, w: 0.62 }
      ] },
      { label: "rebate tiers", top: 0.548, bottom: 0.684, rows: [
        { y: 0.575, text: "3.4 Rebate tiers", bold: true },
        { y: 0.612, text: KEY_LINE, key: true },
        { y: 0.648, text: "Applies to all eligible revenue once a tier is cleared." }
      ] },
      { label: "indemnity", top: 0.704, bottom: 0.808, rows: [
        { y: 0.729, w: 0.29, head: true },
        { y: 0.766, w: 0.88 },
        { y: 0.794, w: 0.70 }
      ] },
      { label: "warranty", top: 0.828, bottom: 0.932, rows: [
        { y: 0.853, w: 0.27, head: true },
        { y: 0.890, w: 0.84 },
        { y: 0.918, w: 0.58 }
      ] }
    ];
    var REBATE = 3;                    // index of the rebate section above

    /* ---- canvas plumbing ------------------------------------------------ */

    var W = 0, H = 0, dpr = 1, C = {}, sized = false, booted = false;

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#2b7fd4");
      C.strong = v("--brand-strong", "#1a63ad");
      C.ink = v("--ink", "#0d2436");
      C.muted = v("--ink-muted", "#557189");
      C.faint = v("--ink-faint", "#8aa2b6");
      C.line = v("--line", "#d9e6f2");
      C.surface = v("--bg-elevated", "#ffffff");
      C.family = getComputedStyle(document.body).fontFamily || "sans-serif";
    }
    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(43,127,212," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }

    /* This panel is laid out inside a tab that starts closed, so the first
       measurement is zero. Report failure instead of latching: the resize
       event fired when the tab opens brings the canvas up for real. */
    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      sized = true;
      return true;
    }

    /* ---- small helpers --------------------------------------------------- */

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
    function ease(v) { var u = 1 - clamp01(v); return 1 - u * u * u; }
    function lerp(a, b, f) { return a + (b - a) * f; }
    function num(v) { return Math.round(v).toLocaleString("en-US"); }
    function money(v) { return "$" + num(v); }
    function setFont(px, weight) { ctx.font = (weight || 500) + " " + px + "px " + C.family; }

    function fitFont(text, maxW, px, weight) {
      setFont(px, weight);
      while (px > 6.5 && ctx.measureText(text).width > maxW) {
        px -= 0.4;
        setFont(px, weight);
      }
      return px;
    }

    function rrect(x, y, w, h, r) {
      var m = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + m, y);
      ctx.lineTo(x + w - m, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + m);
      ctx.lineTo(x + w, y + h - m);
      ctx.quadraticCurveTo(x + w, y + h, x + w - m, y + h);
      ctx.lineTo(x + m, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - m);
      ctx.lineTo(x, y + m);
      ctx.quadraticCurveTo(x, y, x + m, y);
      ctx.closePath();
    }

    function wrapLines(text, maxW) {
      var words = text.split(" "), lines = [], cur = "";
      for (var i = 0; i < words.length; i++) {
        var test = cur ? cur + " " + words[i] : words[i];
        if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = words[i]; }
        else cur = test;
      }
      if (cur) lines.push(cur);
      return lines;
    }

    /* A settled hash so every vector glyph is stable across frames without
       carrying a random generator around. */
    function barAt(i, k) {
      var s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
      return 0.22 + (s - Math.floor(s)) * 0.78;
    }
    function chunkTag(i) {
      for (var r = 0; r < RETRIEVED.length; r++) if (RETRIEVED[r] === i) return "rebate tiers";
      return SECTIONS[(i * 7 + 1) % SECTIONS.length].label;
    }

    /* ---- the page -------------------------------------------------------- */

    function drawPage(box, opts) {
      var s = box.w / PAGE_W;
      var detail = opts.detail === undefined ? 1 : opts.detail;
      ctx.save();
      ctx.globalAlpha = opts.alpha === undefined ? 1 : opts.alpha;
      ctx.translate(box.x, box.y);
      ctx.scale(s, s);
      ctx.lineWidth = 1 / s;

      // A short stack behind the front sheet: this is 14 pages, not one.
      ctx.strokeStyle = C.line;
      ctx.fillStyle = C.surface;
      var o;
      for (o = 2; o >= 1; o--) {
        rrect(o * 5, o * 5, PAGE_W, PAGE_H, 6);
        ctx.fill();
        ctx.stroke();
      }
      rrect(0, 0, PAGE_W, PAGE_H, 6);
      ctx.fill();
      ctx.stroke();

      if (s > 0.34 && detail > 0.02) {
        ctx.save();
        ctx.globalAlpha *= detail;
        ctx.textAlign = "left";
        ctx.fillStyle = C.ink;
        fitFont(TITLE, PAGE_W - 90, 13, 700);
        ctx.fillText(TITLE, 14, 26);
        ctx.textAlign = "right";
        setFont(8.4, 600);
        ctx.fillStyle = C.faint;
        ctx.fillText(PAGES + " pages", PAGE_W - 14, 26);
        ctx.fillStyle = C.line;
        ctx.fillRect(14, 34, PAGE_W - 28, 1);

        ctx.textAlign = "left";
        var i, j;
        for (i = 0; i < SECTIONS.length; i++) {
          var rows = SECTIONS[i].rows;
          for (j = 0; j < rows.length; j++) {
            var r = rows[j], ry = r.y * PAGE_H;
            if (r.text) {
              ctx.fillStyle = r.key ? C.ink : C.muted;
              fitFont(r.text, PAGE_W - 28, r.key || r.bold ? 9.2 : 8.8, r.key || r.bold ? 700 : 500);
              ctx.fillText(r.text, 14, ry);
            } else {
              ctx.fillStyle = r.head ? rgba(C.ink, 0.45) : rgba(C.faint, 0.55);
              rrect(14, ry - (r.head ? 5 : 3.4), r.w * (PAGE_W - 28), r.head ? 5 : 3.4, 1.8);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }

      // Clause outlines, each one fading in behind the sweep that found it.
      if (opts.clauses) {
        for (var k = 0; k < SECTIONS.length; k++) {
          var a = opts.clauses[k];
          if (a <= 0.01) continue;
          var sec = SECTIONS[k];
          var y0 = sec.top * PAGE_H, hgt = (sec.bottom - sec.top) * PAGE_H;
          var key = k === REBATE;
          if (key) {
            ctx.fillStyle = rgba(C.strong, 0.09 * a);
            rrect(8, y0, PAGE_W - 16, hgt, 5);
            ctx.fill();
          }
          ctx.strokeStyle = key ? rgba(C.strong, 0.95 * a) : rgba(C.brand, 0.45 * a);
          ctx.lineWidth = (key ? 1.8 : 1.1) / s;
          rrect(8, y0, PAGE_W - 16, hgt, 5);
          ctx.stroke();
        }
      }

      // The sweep itself: a band trailing the line that is doing the reading.
      if (opts.scan >= 0) {
        var sy = opts.scan * PAGE_H;
        var g = ctx.createLinearGradient(0, sy - 46, 0, sy);
        g.addColorStop(0, rgba(C.brand, 0));
        g.addColorStop(1, rgba(C.brand, 0.18));
        ctx.fillStyle = g;
        ctx.fillRect(2, Math.max(0, sy - 46), PAGE_W - 4, Math.min(46, sy));
        ctx.fillStyle = rgba(C.brand, 0.9);
        ctx.fillRect(2, sy, PAGE_W - 4, 1.6 / s);
      }

      ctx.restore();
    }

    function drawChips(box, amounts, alpha) {
      var cx = box.x + PAGE_W + 18;
      ctx.save();
      ctx.globalAlpha = alpha;
      for (var i = 0; i < SECTIONS.length; i++) {
        var a = amounts[i];
        if (a <= 0.01) continue;
        var sec = SECTIONS[i];
        var cy = box.y + (sec.top + sec.bottom) / 2 * PAGE_H;
        var key = i === REBATE;
        setFont(9.4, key ? 700 : 600);
        var tw = ctx.measureText(sec.label).width;
        ctx.globalAlpha = alpha * a;

        ctx.strokeStyle = rgba(key ? C.strong : C.brand, 0.4);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(box.x + PAGE_W - 6, cy);
        ctx.lineTo(cx - 6, cy);
        ctx.stroke();

        ctx.fillStyle = rgba(key ? C.strong : C.brand, key ? 0.16 : 0.08);
        rrect(cx, cy - 9, tw + 18, 18, 9);
        ctx.fill();
        ctx.strokeStyle = rgba(key ? C.strong : C.brand, key ? 0.7 : 0.28);
        ctx.stroke();

        ctx.fillStyle = key ? C.strong : C.muted;
        ctx.textAlign = "left";
        ctx.fillText(sec.label, cx + 9, cy + 3.4);
      }
      ctx.restore();
    }

    function drawClauseCounter(n, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = "right";
      setFont(17, 800);
      ctx.fillStyle = C.ink;
      ctx.fillText(n + " of " + CLAUSES, W - 24, 56);
      setFont(9, 600);
      ctx.fillStyle = C.muted;
      ctx.fillText("clauses detected", W - 24, 72);
      ctx.restore();
    }

    /* ---- the data lake ---------------------------------------------------- */

    function drawBucket(cx, cy, s, alpha, labelled) {
      var rx = 56 * s, ry = 15 * s, body = 70 * s;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.4;

      ctx.fillStyle = rgba(C.brand, 0.10);
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy);
      ctx.lineTo(cx - rx, cy + body);
      ctx.ellipse(cx, cy + body, rx, ry, 0, Math.PI, 0, true);
      ctx.lineTo(cx + rx, cy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = rgba(C.brand, 0.75);
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy);
      ctx.lineTo(cx - rx, cy + body);
      ctx.moveTo(cx + rx, cy);
      ctx.lineTo(cx + rx, cy + body);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy + body, rx, ry, 0, 0, Math.PI);
      ctx.stroke();

      ctx.fillStyle = C.surface;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Two ribs, the usual shorthand for a store rather than a jar.
      ctx.strokeStyle = rgba(C.brand, 0.32);
      ctx.lineWidth = 1;
      for (var i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(cx, cy + body * i / 3, rx, ry, 0, 0.12, Math.PI - 0.12);
        ctx.stroke();
      }

      if (labelled) {
        ctx.textAlign = "center";
        setFont(11 * Math.max(0.72, s), 700);
        ctx.fillStyle = C.ink;
        ctx.fillText("Azure Data Lake", cx, cy + body + ry + 22 * Math.max(0.72, s));
      }
      ctx.restore();
    }

    /* ---- the index -------------------------------------------------------- */

    var ROW_H = 17, HEAD_H = 30;

    function drawIndexRow(bx, ry, bw, i, glow) {
      var id = "c" + (i < 9 ? "0" : "") + (i + 1);
      if (glow > 0.01) {
        ctx.fillStyle = rgba(C.strong, 0.16 * glow);
        rrect(bx + 8, ry + 1, bw - 16, ROW_H - 3, 4);
        ctx.fill();
      }
      ctx.textAlign = "left";
      setFont(8.6, 700);
      ctx.fillStyle = glow > 0.4 ? C.strong : C.muted;
      ctx.fillText(id, bx + 14, ry + 12);
      setFont(8.6, 500);
      ctx.fillStyle = glow > 0.4 ? C.strong : C.faint;
      ctx.fillText(chunkTag(i), bx + 44, ry + 12);

      var gw = 33, gx = bx + bw - 14 - gw;
      ctx.fillStyle = glow > 0.4 ? rgba(C.strong, 0.9) : rgba(C.brand, 0.5);
      for (var k = 0; k < 7; k++) {
        var h = 2.5 + barAt(i, k) * 8;
        ctx.fillRect(gx + k * 5, ry + ROW_H - 4 - h, 3, h);
      }
    }

    function visibleRows(bh) { return Math.max(1, Math.floor((bh - HEAD_H - 4) / ROW_H)); }
    function rowScroll(bh, landed) {
      return Math.max(0, landed - visibleRows(bh)) * ROW_H;
    }

    function drawIndexBox(bx, by, bw, bh, landed, hi, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = C.surface;
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      rrect(bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      setFont(10.5, 700);
      ctx.fillStyle = C.ink;
      ctx.fillText("Vector search index", bx + 14, by + 19);
      ctx.textAlign = "right";
      setFont(9.2, 600);
      ctx.fillStyle = C.muted;
      ctx.fillText(Math.floor(landed) + " of " + CHUNKS, bx + bw - 14, by + 19);
      ctx.strokeStyle = C.line;
      ctx.beginPath();
      ctx.moveTo(bx + 10, by + HEAD_H - 5);
      ctx.lineTo(bx + bw - 10, by + HEAD_H - 5);
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.rect(bx + 1, by + HEAD_H - 4, bw - 2, bh - HEAD_H + 2);
      ctx.clip();
      var scroll = rowScroll(bh, landed);
      var n = Math.floor(landed);
      for (var i = 0; i < n; i++) {
        var ry = by + HEAD_H + i * ROW_H - scroll;
        if (ry < by - ROW_H || ry > by + bh) continue;
        drawIndexRow(bx, ry, bw, i, hi && hi[i] ? hi[i] : 0);
      }
      ctx.restore();
      ctx.restore();
    }

    function rowY(by, bh, landed, i) {
      return by + HEAD_H + i * ROW_H - rowScroll(bh, landed);
    }

    /* ---- the agent and the token comparison -------------------------------- */

    function drawAgent(cx, cy, r, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        var ang = Math.PI / 6 + i * Math.PI / 3;
        var px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = rgba(C.strong, 0.12);
      ctx.fill();
      ctx.strokeStyle = C.strong;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.textAlign = "center";
      setFont(10, 700);
      ctx.fillStyle = C.strong;
      ctx.fillText("Agent", cx, cy + 3.6);
      ctx.restore();
    }


    /* A four point twinkle reads as a sparkle at this size; a round dot just
       looks like dirt on the screen. */
    function sparkPoint(cx, cy, s) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.quadraticCurveTo(cx + s * 0.2, cy - s * 0.2, cx + s, cy);
      ctx.quadraticCurveTo(cx + s * 0.2, cy + s * 0.2, cx, cy + s);
      ctx.quadraticCurveTo(cx - s * 0.2, cy + s * 0.2, cx - s, cy);
      ctx.quadraticCurveTo(cx - s * 0.2, cy - s * 0.2, cx, cy - s);
      ctx.fill();
    }

    function drawSparkle(cx, cy, r, prog, now) {
      var launch = prog < 1 ? prog : 1;
      var i;
      ctx.save();

      // Two rings expanding out of the number as it lands.
      for (i = 0; i < 2; i++) {
        var rp = launch * 1.5 - i * 0.3;
        if (rp <= 0 || rp >= 1) continue;
        ctx.globalAlpha = 0.3 * (1 - rp);
        ctx.strokeStyle = C.brand;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * (0.62 + rp * 0.7), r * (0.62 + rp * 0.7) * 0.48, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Then a ring of twinkles that keeps going while the number is up.
      var n = 14;
      for (i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2 + now * 0.2;
        var wob = 0.84 + 0.18 * Math.sin(now * 2.3 + i * 1.7);
        var px = cx + Math.cos(a) * r * wob;
        var py = cy + Math.sin(a) * r * wob * 0.48;
        var tw = 0.5 + 0.5 * Math.sin(now * 3.2 + i * 2.1);
        ctx.globalAlpha = (0.2 + 0.62 * tw) * launch;
        ctx.fillStyle = C.brand;
        sparkPoint(px, py, (1.3 + tw * 2.5) * launch);
      }
      ctx.restore();
    }

    function drawTokenBars(x, y, maxW, f1, f2, pct, spark, now) {
      var narrow = maxW < 210;
      var barH = 21;
      ctx.save();
      ctx.textAlign = "left";

      setFont(11, 700);
      ctx.fillStyle = C.ink;
      ctx.fillText("Tokens sent to the model", x, y + 12);

      setFont(9.4, 600);
      ctx.fillStyle = C.muted;
      ctx.fillText("Whole contract in the prompt", x, y + 40);
      ctx.fillStyle = rgba(C.line, 1);
      rrect(x, y + 48, maxW, barH, 4); ctx.fill();
      ctx.fillStyle = rgba(C.ink, 0.26);
      rrect(x, y + 48, Math.max(2, maxW * f1), barH, 4); ctx.fill();
      if (f1 > 0.02) {
        setFont(10, 700);
        ctx.fillStyle = C.ink;
        ctx.fillText(num(TOK_FULL), x + maxW * f1 + 8, y + 48 + barH / 2 + 3.6);
      }

      setFont(9.4, 600);
      ctx.fillStyle = C.muted;
      ctx.fillText("Retrieved chunks only", x, y + 96);
      ctx.fillStyle = rgba(C.line, 1);
      rrect(x, y + 104, maxW, barH, 4); ctx.fill();

      /* This bar starts level with the one above and collapses down to the
         retrieved size, with its number counting down as it goes. Growing a
         small bar from zero shows the same end state and none of the drop,
         which is the only thing worth looking at here. */
      var ratio = TOK_RAG / TOK_FULL;
      var w2 = maxW * (1 - f2 * (1 - ratio));
      var shown = Math.round(TOK_FULL + (TOK_RAG - TOK_FULL) * f2);
      ctx.fillStyle = rgba(C.brand, 0.95);
      rrect(x, y + 104, Math.max(2, w2), barH, 4); ctx.fill();
      setFont(10, 700);
      ctx.fillStyle = C.ink;
      ctx.fillText(num(shown), x + w2 + 8, y + 104 + barH / 2 + 3.6);

      if (pct > 0.01) {
        ctx.save();
        ctx.globalAlpha = pct;
        var big = SAVED_PCT.toFixed(1) + "%";
        setFont(27, 800);
        ctx.fillStyle = C.brand;
        ctx.fillText(big, x, y + 172);
        var bw = ctx.measureText(big).width;
        setFont(10.5, 600);
        ctx.fillStyle = C.muted;
        if (narrow) ctx.fillText("fewer tokens in the prompt", x, y + 190);
        else ctx.fillText("fewer tokens in the prompt", x + bw + 26, y + 172);
        setFont(9, 500);
        ctx.fillStyle = C.faint;
        ctx.fillText(num(TOK_RAG) + " tokens instead of " + num(TOK_FULL) + ".",
                     x, y + (narrow ? 210 : 196));
        ctx.restore();

        if (spark > 0) {
          setFont(27, 800);
          var sw = ctx.measureText(big).width;
          drawSparkle(x + sw / 2, y + 160, Math.max(sw * 0.80, 66), spark, now);
        }
      }
      ctx.restore();
    }

    /* ---- the dashboard ----------------------------------------------------- */
    /* Built one element at a time, because the point is that a reader can see
       where each number came from. */

    function drawDashboard(x, y, w, h, b) {
      ctx.save();
      ctx.fillStyle = C.surface;
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.globalAlpha = b.frame;
      rrect(x, y, w, h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      fitFont(CUSTOMER, w * 0.55, 15, 700);
      ctx.fillStyle = C.ink;
      ctx.fillText(CUSTOMER, x + 18, y + 28);
      ctx.textAlign = "right";
      setFont(9, 600);
      ctx.fillStyle = C.faint;
      ctx.fillText("Rebate statement, year to date", x + w - 18, y + 28);
      ctx.fillStyle = C.line;
      ctx.fillRect(x + 14, y + 44, w - 28, 1);

      var colB = x + w / 2 + 6;

      if (b.rev > 0.01) {
        ctx.save();
        ctx.globalAlpha = b.rev;
        ctx.textAlign = "left";
        setFont(9.4, 600);
        ctx.fillStyle = C.muted;
        ctx.fillText("Eligible revenue YTD", x + 18, y + 68);
        fitFont(money(REVENUE), w / 2 - 30, 19, 800);
        ctx.fillStyle = C.ink;
        ctx.fillText(money(REVENUE * b.revAmt), x + 18, y + 92);
        ctx.restore();
      }

      if (b.tier > 0.01) {
        ctx.save();
        ctx.globalAlpha = b.tier;
        ctx.textAlign = "left";
        setFont(9.4, 600);
        ctx.fillStyle = C.muted;
        ctx.fillText("Rebate tier", colB, y + 68);
        fitFont("Tier " + TIER_NO + " at " + (TIER_RATE * 100).toFixed(1) + "%", w / 2 - 30, 19, 800);
        ctx.fillStyle = C.ink;
        ctx.fillText("Tier " + TIER_NO + " at " + (TIER_RATE * 100).toFixed(1) + "%", colB, y + 92);
        setFont(8.4, 500);
        ctx.fillStyle = C.faint;
        ctx.fillText("threshold " + money(TIER_MIN) + " cleared", colB, y + 108);
        ctx.restore();
      }

      if (b.mult > 0.01) {
        ctx.save();
        ctx.globalAlpha = b.mult;
        ctx.fillStyle = C.line;
        ctx.fillRect(x + 14, y + 124, w - 28, 1);
        ctx.textAlign = "center";
        var line = money(REVENUE) + "   \u00d7   " + (TIER_RATE * 100).toFixed(1) + "%";
        fitFont(line, w - 60, 14, 600);
        ctx.fillStyle = C.ink;
        ctx.fillText(line, x + w / 2, y + 154);
        ctx.strokeStyle = rgba(C.ink, 0.35);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + w / 2 - 92, y + 166);
        ctx.lineTo(x + w / 2 + 92, y + 166);
        ctx.stroke();
        ctx.restore();
      }

      if (b.owed > 0.01) {
        ctx.save();
        ctx.globalAlpha = b.owed;
        ctx.textAlign = "center";
        setFont(10, 700);
        ctx.fillStyle = C.muted;
        ctx.fillText("Rebate owed", x + w / 2, y + 192);
        fitFont(money(OWED), w - 60, 31, 800);
        ctx.fillStyle = C.strong;
        ctx.fillText(money(OWED * b.owedAmt), x + w / 2, y + 228);

        setFont(8.6, 500);
        ctx.fillStyle = C.faint;
        var note = "The tier " + TIER_NO + " rate applies to all eligible revenue once the " +
                   money(TIER_MIN) + " threshold is cleared, not only the part above it.";
        var lines = wrapLines(note, w - 44);
        for (var i = 0; i < lines.length && i < 3; i++) {
          ctx.fillText(lines[i], x + w / 2, y + 254 + i * 13);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    function drawChip(x, y, label, value, alpha, fromRight) {
      ctx.save();
      ctx.globalAlpha = alpha;
      setFont(9.4, 700);
      var vw = ctx.measureText(value).width;
      setFont(9.4, 500);
      var lw = ctx.measureText(label).width;
      var w = vw + lw + 26;
      if (fromRight) x -= w;
      ctx.fillStyle = rgba(C.brand, 0.07);
      ctx.strokeStyle = rgba(C.brand, 0.25);
      ctx.lineWidth = 1;
      rrect(x, y, w, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "left";
      setFont(9.4, 700);
      ctx.fillStyle = C.ink;
      ctx.fillText(value, x + 12, y + 15.5);
      setFont(9.4, 500);
      ctx.fillStyle = C.muted;
      ctx.fillText(label, x + 12 + vw + 6, y + 15.5);
      ctx.restore();
      return w;
    }

    /* ---- beat maths shared by the drawing and the readouts ------------------ */

    function sweepAt(t) { return seg(t, T_ARRIVE + 0.9, T_ARRIVE + 5.3); }
    function clauseAmts(t) {
      var s = sweepAt(t), a = [];
      for (var i = 0; i < SECTIONS.length; i++) a.push(seg(s, SECTIONS[i].bottom, SECTIONS[i].bottom + 0.09));
      return a;
    }
    function detectedAt(t) {
      var a = clauseAmts(t), n = 0;
      for (var i = 0; i < a.length; i++) if (a[i] >= 1) n++;
      return n;
    }

    var CH_T0 = 1.0, CH_GAP = 0.113, CH_FL = 0.8;
    function landedAt(u) {
      var v = (u - CH_T0 - CH_FL) / CH_GAP + 1;
      return v < 0 ? 0 : v > CHUNKS ? CHUNKS : v;
    }

    var IDX_A = { x: 296, y: 118, w: 396, h: 254 };
    var IDX_B = { x: 24, y: 140, w: 226, h: 232 };
    var LAKE_X = 520, LAKE_Y = 140;
    var PIPE_X = 78, PIPE_Y = 76, ELBOW_Y = 300;

    /* ---- the beats --------------------------------------------------------- */

    function drawArrive(t) {
      var e = ease(seg(t, 0, 1.6));
      var cx = (W - PAGE_W) / 2;
      drawPage(
        { x: lerp(-PAGE_W - 40, cx, e), y: (H - PAGE_H) / 2 - 4, w: PAGE_W },
        { detail: seg(t, 0.9, 1.8), scan: -1 }
      );
    }

    function drawRead(t) {
      var slide = ease(seg(t, T_ARRIVE, T_ARRIVE + 0.9));
      var box = {
        x: lerp((W - PAGE_W) / 2, 46, slide),
        y: (H - PAGE_H) / 2 - 4,
        w: PAGE_W
      };
      var s = sweepAt(t);
      var amts = clauseAmts(t);
      drawPage(box, { detail: 1, clauses: amts, scan: s > 0 && s < 1 ? s : -1 });
      drawChips(box, amts, 1);
      drawClauseCounter(detectedAt(t), seg(t, T_ARRIVE + 0.6, T_ARRIVE + 1.2));
    }

    function drawStore(t) {
      var u = t - T_READ;
      var box = { x: 46, y: (H - PAGE_H) / 2 - 4, w: PAGE_W };
      var amts = clauseAmts(t);

      drawBucket(LAKE_X, LAKE_Y, 1, seg(u, 0, 0.7), true);
      ctx.save();
      ctx.globalAlpha = seg(u, 0.3, 0.9);
      ctx.textAlign = "center";
      setFont(9, 500);
      ctx.fillStyle = C.faint;
      ctx.fillText(PAGES + " pages, " + CLAUSES + " clauses, one system of record",
                   LAKE_X, LAKE_Y + 70 + 15 + 40);
      ctx.restore();

      var fly = ease(seg(u, 0.6, 2.3));
      var fade = 1 - seg(u, 1.9, 2.4);
      drawChips(box, amts, (1 - seg(u, 0, 0.5)) * 0.9);
      drawPage(
        {
          x: lerp(box.x, LAKE_X - 9, fly),
          y: lerp(box.y, LAKE_Y + 6, fly),
          w: lerp(PAGE_W, 18, fly)
        },
        { alpha: fade, detail: 1 - fly, clauses: amts, scan: -1 }
      );

      // A ring when it lands, so the arrival reads as an event.
      var land = seg(u, 2.2, 3.0);
      if (land > 0 && land < 1) {
        ctx.save();
        ctx.globalAlpha = 1 - land;
        ctx.strokeStyle = C.brand;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(LAKE_X, LAKE_Y, 56 + land * 26, 15 + land * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    function drawIndexPhase(t) {
      var u = t - T_STORE;
      var mv = ease(seg(u, 0, 0.8));
      var bx = lerp(LAKE_X, PIPE_X, mv), by = lerp(LAKE_Y, PIPE_Y, mv), bs = lerp(1, 0.55, mv);
      drawBucket(bx, by, bs, 1, mv < 0.35);

      var landed = landedAt(u);
      var pipe = seg(u, 0.6, 1.1);

      // The pipe: down out of the lake, then across into the index.
      ctx.save();
      ctx.globalAlpha = pipe;
      ctx.strokeStyle = rgba(C.brand, 0.55);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 5]);
      ctx.lineDashOffset = -(u * 34) % 8;
      ctx.beginPath();
      ctx.moveTo(PIPE_X, by + 70 * bs + 15 * bs);
      ctx.lineTo(PIPE_X, ELBOW_Y);
      ctx.lineTo(IDX_A.x, ELBOW_Y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      drawIndexBox(IDX_A.x, IDX_A.y, IDX_A.w, IDX_A.h, landed, null, seg(u, 0.5, 1.0));

      // The document comes back small and comes apart into blocks.
      var mp = seg(u, 0.5, 1.0);
      if (mp > 0.01) {
        ctx.save();
        ctx.globalAlpha = mp;
        var px = PIPE_X - 26, py = 178, pw = 52, ph = 66;
        ctx.fillStyle = C.surface;
        ctx.strokeStyle = C.line;
        ctx.lineWidth = 1;
        rrect(px, py, pw, ph, 3);
        ctx.fill();
        ctx.stroke();
        var left = 1 - landed / CHUNKS;
        for (var b = 0; b < 5; b++) {
          var bt = py + 5 + b * 12;
          ctx.globalAlpha = mp * (b / 5 < left ? 0.9 : 0.12);
          ctx.fillStyle = rgba(C.brand, 0.5);
          rrect(px + 5, bt, pw - 10, 9, 2);
          ctx.fill();
        }
        ctx.globalAlpha = mp;
        ctx.textAlign = "center";
        setFont(8.6, 600);
        ctx.fillStyle = C.faint;
        ctx.fillText("split into chunks", PIPE_X, py + ph + 14);
        ctx.restore();
      }

      // Chunks in flight, each one bound for the row it will occupy.
      for (var i = 0; i < CHUNKS; i++) {
        var dep = CH_T0 + i * CH_GAP;
        if (u < dep || u > dep + CH_FL) continue;
        var f = (u - dep) / CH_FL;
        var tx, ty;
        if (f < 0.42) {
          var f1 = f / 0.42;
          tx = PIPE_X;
          ty = lerp(210, ELBOW_Y, f1);
        } else {
          var f2 = (f - 0.42) / 0.58;
          var target = rowY(IDX_A.y, IDX_A.h, landed, i) + ROW_H / 2;
          tx = lerp(PIPE_X, IDX_A.x + 40, ease(f2));
          ty = lerp(ELBOW_Y, target, ease(f2));
        }
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = rgba(C.brand, 0.18);
        ctx.strokeStyle = rgba(C.brand, 0.8);
        ctx.lineWidth = 1;
        rrect(tx - 12, ty - 5, 24, 10, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = rgba(C.brand, 0.85);
        for (var k = 0; k < 4; k++) {
          var hh = 1.5 + barAt(i, k) * 5;
          ctx.fillRect(tx - 8 + k * 4, ty + 3 - hh, 2, hh);
        }
        ctx.restore();
      }
    }

    function drawRetrieve(t) {
      var u = t - T_INDEX;
      var f = ease(seg(u, 0, 0.7));
      var bx = lerp(IDX_A.x, IDX_B.x, f), by = lerp(IDX_A.y, IDX_B.y, f);
      var bw = lerp(IDX_A.w, IDX_B.w, f), bh = lerp(IDX_A.h, IDX_B.h, f);

      var glow = seg(u, 1.0, 1.6);
      var hi = {};
      for (var r = 0; r < RETRIEVED.length; r++) hi[RETRIEVED[r]] = glow;
      drawIndexBox(bx, by, bw, bh, CHUNKS, hi, 1);

      var ax = 137, ay = 74;
      drawAgent(ax, ay, 27, seg(u, 0.15, 0.7));

      ctx.save();
      ctx.globalAlpha = seg(u, 0.6, 1.1);
      ctx.textAlign = "left";
      setFont(8.8, 600);
      ctx.fillStyle = C.muted;
      ctx.fillText("Query: rebate terms for " + CUSTOMER, IDX_B.x, IDX_B.y - 12);
      ctx.restore();

      // The retrieved rows leave the index and go to the agent.
      for (r = 0; r < RETRIEVED.length; r++) {
        var i = RETRIEVED[r];
        var start = 1.5 + r * 0.16;
        var fl = seg(u, start, start + 0.9);
        if (fl <= 0 || fl >= 1) continue;
        var sy = rowY(by, bh, CHUNKS, i) + ROW_H / 2;
        var sx = bx + bw / 2;
        var e = ease(fl);
        var cxp = lerp(sx, ax, e) - 40 * Math.sin(Math.PI * fl);
        var cyp = lerp(sy, ay, e);
        ctx.save();
        ctx.globalAlpha = 0.9 * (1 - fl * 0.3);
        ctx.fillStyle = rgba(C.strong, 0.2);
        ctx.strokeStyle = C.strong;
        ctx.lineWidth = 1;
        rrect(cxp - 13, cyp - 5.5, 26, 11, 3);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      /* Deliberately unhurried. The entire case for the vector index lives in
         the gap between these two bars, and it is missed if it snaps shut. */
      drawTokenBars(292, 86, 300,
        ease(seg(u, 2.4, 3.6)),
        ease(seg(u, 4.4, 7.4)),
        seg(u, 7.5, 8.3),
        seg(u, 7.5, 8.6),
        t);
    }

    function drawAnswer(t) {
      var pw = 430, ph = 292;
      var px = (W - pw) / 2, py = 62;
      var chip = seg(t, T_RETRIEVE + 0.2, T_RETRIEVE + 0.8);
      drawChip(24, 24, "chunks indexed", String(CHUNKS), chip);
      drawChip(W - 24, 24, "fewer prompt tokens", SAVED_PCT.toFixed(1) + "%", chip, true);

      drawDashboard(px, py, pw, ph, {
        frame: ease(seg(t, T_RETRIEVE, T_RETRIEVE + 0.5)),
        rev: seg(t, D_REV, D_REV + 0.45),
        revAmt: ease(seg(t, D_REV, D_REV + COUNT_DUR)),
        tier: seg(t, D_TIER, D_TIER + 0.45),
        mult: seg(t, D_MULT, D_MULT + 0.45),
        owed: seg(t, D_OWED, D_OWED + 0.45),
        owedAmt: ease(seg(t, D_OWED, D_OWED + COUNT_DUR))
      });
    }

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";
      ctx.textBaseline = "alphabetic";

      if (t < T_ARRIVE) drawArrive(t);
      else if (t < T_READ) drawRead(t);
      else if (t < T_STORE) drawStore(t);
      else if (t < T_INDEX) drawIndexPhase(t);
      else if (t < T_RETRIEVE) drawRetrieve(t);
      else drawAnswer(t);
    }

    /* One settled frame for reduced motion: the two things worth keeping, the
       comparison and the answer, side by side and finished. */
    function renderStatic() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.textBaseline = "alphabetic";
      var dw = Math.min(372, W * 0.53), dx = W - dw - 22;
      drawTokenBars(24, 84, Math.max(110, dx - 24 - 76), 1, 1, 1);
      drawDashboard(dx, 50, dw, 296, {
        frame: 1, rev: 1, revAmt: 1, tier: 1, mult: 1, owed: 1, owedAmt: 1
      });
    }

    /* ---- readouts ---------------------------------------------------------- */

    var phase = "";
    function setPhase(name) {
      if (phase === name) return;
      phase = name;
      stepEls.forEach(function (el) {
        el.setAttribute("aria-current", String(el.getAttribute("data-step") === name));
      });
    }
    function stat(key, value) {
      if (out[key]) out[key].textContent = value;
    }
    function blank(keys) {
      for (var i = 0; i < keys.length; i++) stat(keys[i], NOVALUE);
    }

    function readouts(t) {
      if (t < T_ARRIVE) {
        setPhase("ingest");
        blank(["clauses", "chunks", "tokens", "saved", "revenue", "owed"]);
        return;
      }
      if (t < T_READ) {
        setPhase("read");
        stat("clauses", detectedAt(t) + " of " + CLAUSES);
        blank(["chunks", "tokens", "saved", "revenue", "owed"]);
        return;
      }

      stat("clauses", CLAUSES + " of " + CLAUSES);

      if (t < T_STORE) {
        setPhase("store");
        blank(["chunks", "tokens", "saved", "revenue", "owed"]);
        return;
      }
      if (t < T_INDEX) {
        setPhase("index");
        stat("chunks", Math.floor(landedAt(t - T_STORE)) + " of " + CHUNKS);
        blank(["tokens", "saved", "revenue", "owed"]);
        return;
      }

      stat("chunks", String(CHUNKS));

      if (t < T_RETRIEVE) {
        setPhase("retrieve");
        var u = t - T_INDEX;
        stat("tokens", u < 2.6 ? NOVALUE
          : u < 4.4 ? num(TOK_FULL)
          : u < 7.4 ? num(Math.round(TOK_FULL + (TOK_RAG - TOK_FULL) * ease(seg(u, 4.4, 7.4)))) +
                      " of " + num(TOK_FULL)
          : num(TOK_RAG) + " of " + num(TOK_FULL));
        stat("saved", u < 7.5 ? NOVALUE : SAVED_PCT.toFixed(1) + "%");
        blank(["revenue", "owed"]);
        return;
      }

      setPhase("answer");
      stat("tokens", num(TOK_RAG) + " of " + num(TOK_FULL));
      stat("saved", SAVED_PCT.toFixed(1) + "%");
      stat("revenue", t < D_REV ? NOVALUE : money(REVENUE * ease(seg(t, D_REV, D_REV + COUNT_DUR))));
      stat("owed", t < D_OWED ? NOVALUE : money(OWED * ease(seg(t, D_OWED, D_OWED + COUNT_DUR))));
    }

    function setCaption(t) {
      if (!caption) return;
      var text;
      if (t < T_ARRIVE) {
        text = "One contract arrives: a " + PAGES + " page master distribution agreement, " +
               "with the money in clause 3.4.";
      } else if (t < T_READ) {
        text = "A model reads the page top to bottom and outlines the clause regions it " +
               "can name, " + CLAUSES + " of them here. The rebate tiers are the one that matters.";
      } else if (t < T_STORE) {
        text = "The document is filed in the data lake, the system of record every " +
               "downstream job reads from.";
      } else if (t < T_INDEX) {
        text = "The text is split into " + CHUNKS + " passages. Each one is embedded and " +
               "written into the vector search index as its own row.";
      } else if (t < T_RETRIEVE) {
        text = "The agent asks for the rebate terms and gets back only the rows that match: " +
               num(TOK_RAG) + " tokens in the prompt instead of " + num(TOK_FULL) + ", a " +
               SAVED_PCT.toFixed(1) + "% reduction.";
      } else {
        text = CUSTOMER + " has cleared the tier " + TIER_NO + " threshold of " +
               money(TIER_MIN) + ", and the tier " + TIER_NO + " rate applies to all " +
               "eligible revenue once a tier is cleared, so " + money(REVENUE) + " at " +
               (TIER_RATE * 100).toFixed(1) + "% is " + money(OWED) + " owed.";
      }
      caption.innerHTML = text;
    }

    function paint(t) {
      if (!sized && !resize()) return;
      render(t);
      readouts(t);
    }

    /* ---- loop --------------------------------------------------------------- */

    var clock = 0, running = false, paused = false, last = 0, accum = 0, tick = 0;
    var transportReg = null, rate = 1;
    var FRAME_MS = 1000 / 30;

    function frame(now) {
      if (!running) return;
      window.requestAnimationFrame(frame);
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      clock += dt / 1000 * rate;
      if (clock > T_END) { endPass(); return; }

      accum += dt;
      if (accum < FRAME_MS) return;
      accum = 0;

      paint(clock);
      if (++tick % 6 === 0) setCaption(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }

    function start() {
      if (paused) return;
      if (running || prefersReduced() || !sized) return;
      running = true; last = 0; accum = FRAME_MS;
      window.requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    /* The panel opens on the finished dashboard: the rebate is already worked
       out. Watching how it got there is the opt-in. */
    var armed = false;

    function settle() {
      clock = T_HOLD + 0.5;
      renderStatic();
      readouts(clock);
      setCaption(clock);
    }

    /* These panels can boot late, inside a tab that was closed when the
       control bar was wired up, so arming has to refresh the bar too. */
    function arm(on) {
      armed = !!on;
      if (!transportReg) return;
      if (transportReg.onArm) transportReg.onArm(armed);
      if (transportReg.onTick) transportReg.onTick(clock);
    }

    function endPass() {
      paused = true; stop(); settle(); arm(true);
    }

    function runPass() {
      paused = false; arm(false);
      clock = 0; last = 0; accum = FRAME_MS;
      paint(clock); setCaption(clock);
      start();
    }

    /* First paint waits for a real measurement rather than bailing for good. */
    function boot() {
      if (booted || !resize()) return false;
      booted = true;
      settle();
      if (!prefersReduced()) { paused = true; arm(true); }
      return true;
    }

    readColours();
    boot();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      /* offsetParent is null inside a closed tab panel; without this the hidden
         panels all resume animating whenever the browser tab regains focus. */
      document.hidden ? stop() : (root.offsetParent && start());
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!booted) { boot(); return; }
        if (!resize()) return;
        if (prefersReduced()) settle();
        else { paint(clock); setCaption(clock); }
      }, 150);
    });

    new MutationObserver(function () {
      readColours();
      if (!booted) { boot(); return; }
      if (prefersReduced()) settle();
      else paint(clock);
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme", "data-style", "data-print"]
    });


    transportReg = TRANSPORTS["contracts"] = {
      isArmed: function () { return armed; },
      run: runPass,
      disarm: function () { if (armed) arm(false); },
      onArm: null,
      setRate: function (r) { rate = r; },
      getRate: function () { return rate; },
      duration: T_END,
      now: function () { return clock; },
      isPaused: function () { return paused; },
      setPaused: function (v) {
        paused = !!v;
        if (paused) stop(); else { last = 0; accum = FRAME_MS; start(); }
      },
      seek: function (t) {
        clock = t;
        paint(clock);
        setCaption(clock);
      },
      onTick: null
    };

    reduceMotion.addEventListener("change", function () {
      if (prefersReduced()) {
        stop();
        settle();
      } else {
        start();
      }
    });
  }

  /* --- Agents: a deduction case, worked twice ----------------------------- */
  /* A drawn walkthrough, like Contracts. Nothing here computes. One invented
     deduction case is worked twice on the same clock: on top by an analyst
     agent that asks a SQL data agent for the data, checks the case in
     parallel, asks a manager on Teams when it is stuck and writes down what it
     learned; underneath by a person doing the same case through Power BI,
     Excel and a message to the same manager. Then it pulls back to a queue.

     The customer, the case, every price and every elapsed time are invented.
     The elapsed times are a guess at the shape, not a measurement: the agents
     this is drawn from have no measured results yet, and the panel copy says
     so. Keep it that way. No employer's customers, volumes or headcount
     belong on this canvas. */

  function initAgents() {
    var root = document.querySelector("[data-agents]");
    if (!root) return;

    var canvas = root.querySelector(".agents__canvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var caption = root.querySelector("[data-agents-caption]");
    var stepEls = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var out = {};
    root.querySelectorAll("[data-stat]").forEach(function (el) {
      out[el.getAttribute("data-stat")] = el;
    });

    /* ---- the case (invented) --------------------------------------------- */

    var CUSTOMER = "Halden Medical Supply";   // fictional
    var CASE_ID = "D-4471";
    var UNITS = 1000;
    var BILLED = 41.80;
    var CONTRACT_OLD = 38.20;
    var SHORT = (BILLED - CONTRACT_OLD) * UNITS;   // 3,600
    var NOVALUE = "—";

    /* ---- phases, in seconds ---------------------------------------------- */

    // Scene A: one case, two panes.
    var A_ARRIVE = 2.0;
    var A_SQL = 7.6;          // data agent has answered
    var A_TOOLS = 12.8;       // parallel checks back, one mismatch
    var A_CHAT = 20.8;        // manager has answered on Teams
    var A_LEARN = 23.4;       // lesson indexed
    var H_PBI = 9.0;          // person: export downloaded
    var H_XL = 19.0;          // person: mismatch found in the sheet
    var H_ASK = 28.0;         // person: reply arrived
    var H_DONE = 33.0;        // person: sheet updated, next case
    var A_END = 36.0;         // scene A ends, crossfade begins
    // Scene B: the queue.
    var B_START = 37.5;
    var B_END = 57.5;
    var T_END = 59.0;
    var T_SETTLE = T_END;
    var Q_SWITCH = A_END + 0.8;   // the queue is the larger picture from here

    var CHAT = [
      { at: 13.6, who: "agent", text: "Case " + CASE_ID + ": billed $41.80 a unit, the contract says $38.20. Was " +
                                      "Halden moved to a new tier?" },
      { at: 15.8, who: "mgr", text: "Yes, tier 2 from July 1." },
      { at: 17.6, who: "agent", text: "Is that the amendment dated June 28?" },
      { at: 19.4, who: "mgr", text: "That's the one." }
    ];

    var TOOLS = [
      { name: "Contract price check", start: 7.8, dur: 2.9, bad: true,
        ok: "Billed $41.80, contract $38.20" },
      { name: "Customer history, z-score", start: 7.95, dur: 2.2, ok: "Within normal range" },
      { name: "Packet completeness", start: 8.1, dur: 2.6, ok: "All documents present" },
      { name: "Proof of delivery", start: 8.25, dur: 3.3, ok: "Signed, matches invoice" }
    ];

    var KB_LINES = [
      "code 47 means a price dispute",
      "a price row is valid from/to a date",
      "net amount excludes freight"
    ];
    var LESSON = "Halden re-tiered July 1 (amendment of June 28). Use tier 2 price.";
    var SQL_LINES = [
      "SELECT d.invoice, d.amount, c.unit_price",
      "FROM deductions d JOIN contract_price c",
      "  ON c.customer = d.customer AND c.sku = d.sku",
      " AND d.inv_date BETWEEN c.valid_from AND c.valid_to",
      "WHERE d.case_id = 'D-4471'"
    ];

    /* Simulated minutes against animation seconds. Invented, see above. The
       agent's own work is seconds; most of its time is waiting on a person. */
    var AGENT_CLOCK = [[0, 0], [A_ARRIVE, 0.05], [A_SQL, 0.4], [A_TOOLS, 0.9], [13.6, 1.0],
                       [15.8, 9], [17.6, 9.4], [19.4, 13], [A_LEARN, 13.3], [24.6, 13.5]];
    /* The person asks the same manager, who answers just as quickly. The gap
       is the manual work, not a slower manager: keep the waits equal. */
    var HUMAN_CLOCK = [[0, 0], [A_ARRIVE, 6], [H_PBI, 55], [H_XL, 230], [20.2, 232],
                       [26.6, 243.6], [H_ASK, 245.6], [H_DONE, 275]];

    /* ---- canvas plumbing ------------------------------------------------- */

    var W = 0, H = 0, dpr = 1, C = {}, sized = false, booted = false;
    var FADE = 1;                 // scene fade; drawings multiply by it, never replace it

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#7a5c15");
      C.strong = v("--brand-strong", "#5c440c");
      C.soft = v("--brand-soft", "#efe7cc");
      C.ink = v("--ink", "#17141a");
      C.muted = v("--ink-muted", "#464150");
      C.faint = v("--ink-faint", "#5f5a68");
      C.line = v("--line", "#ded7c7");
      C.surface = v("--bg-elevated", "#fffdf8");
      C.sunken = v("--bg-sunken", "#eee8db");
      C.family = getComputedStyle(document.body).fontFamily || "sans-serif";
      C.mono = v("--f-mono", "ui-monospace, Menlo, Consolas, monospace");
    }
    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(122,92,21," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }

    /* Laid out inside a tab that starts closed, so the first measurement can
       be zero. Report failure instead of latching. */
    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      sized = true;
      return true;
    }

    /* ---- small helpers ---------------------------------------------------- */

    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
    function ease(v) { var u = 1 - clamp01(v); return 1 - u * u * u; }
    function lerp(a, b, f) { return a + (b - a) * f; }
    function setFont(px, weight, mono) {
      ctx.font = (weight || 500) + " " + px + "px " + (mono ? C.mono : C.family);
    }
    function fitFont(text, maxW, px, weight, mono) {
      setFont(px, weight, mono);
      while (px > 6.5 && ctx.measureText(text).width > maxW) {
        px -= 0.4;
        setFont(px, weight, mono);
      }
      return px;
    }
    function text(s, x, y, maxW, px, weight, colour, align, mono) {
      ctx.textAlign = align || "left";
      ctx.fillStyle = colour;
      fitFont(s, maxW, px, weight, mono);
      ctx.fillText(s, x, y, Math.max(1, maxW));
    }
    function rrect(x, y, w, h, r) {
      var m = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + m, y);
      ctx.lineTo(x + w - m, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + m);
      ctx.lineTo(x + w, y + h - m);
      ctx.quadraticCurveTo(x + w, y + h, x + w - m, y + h);
      ctx.lineTo(x + m, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - m);
      ctx.lineTo(x, y + m);
      ctx.quadraticCurveTo(x, y, x + m, y);
      ctx.closePath();
    }
    function box(x, y, w, h, fill, stroke) {
      rrect(x, y, w, h, 4);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
    }
    function wrapLines(s, maxW) {
      var words = s.split(" "), lines = [], cur = "";
      for (var i = 0; i < words.length; i++) {
        var test = cur ? cur + " " + words[i] : words[i];
        if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = words[i]; }
        else cur = test;
      }
      if (cur) lines.push(cur);
      return lines;
    }
    function tick(x, y, s, colour) {
      ctx.strokeStyle = colour; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5, y);
      ctx.lineTo(x - s * 0.12, y + s * 0.38);
      ctx.lineTo(x + s * 0.55, y - s * 0.4);
      ctx.stroke();
    }
    /* Status never travels on colour alone: the mismatch is a ring, a bang
       and the word. */
    function flag(x, y, r) {
      ctx.strokeStyle = C.strong; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = C.strong;
      ctx.fillRect(x - 0.8, y - r * 0.55, 1.6, r * 0.7);
      ctx.fillRect(x - 0.8, y + r * 0.3, 1.6, 1.6);
    }
    function interp(keys, t) {
      if (t <= keys[0][0]) return keys[0][1];
      for (var i = 1; i < keys.length; i++) {
        if (t <= keys[i][0]) {
          var a = keys[i - 1], b = keys[i];
          return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
        }
      }
      return keys[keys.length - 1][1];
    }
    function fmtSim(min) {
      if (min < 1) return Math.max(1, Math.round(min * 60)) + " s";
      if (min < 60) return Math.round(min) + " min";
      var h = Math.floor(min / 60), m = Math.round(min - h * 60);
      if (h < 24) return h + " h " + m + " min";
      var d = Math.floor(h / 24);
      return d + " day " + (h - d * 24) + " h";
    }
    function money(v) {
      return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    }
    function arrow(x0, y0, x1, y1, f, colour) {
      if (f <= 0) return;
      var x = lerp(x0, x1, f), y = lerp(y0, y1, f);
      ctx.strokeStyle = colour; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
      var a = Math.atan2(y1 - y0, x1 - x0);
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7 * Math.cos(a - 0.45), y - 7 * Math.sin(a - 0.45));
      ctx.lineTo(x - 7 * Math.cos(a + 0.45), y - 7 * Math.sin(a + 0.45));
      ctx.closePath(); ctx.fill();
    }

    /* ---- layout ----------------------------------------------------------- */

    function panes() {
      var gap = 10, pad = 6;
      var h = (H - pad * 2 - gap) / 2;
      return [
        { x: pad, y: pad, w: W - pad * 2, h: h },
        { x: pad, y: pad + h + gap, w: W - pad * 2, h: h }
      ];
    }
    function inner(p) {
      var compact = p.w < 520;
      var head = compact ? 22 : 26;
      var left = Math.max(compact ? 92 : 130, Math.min(220, p.w * 0.27));
      return {
        compact: compact,
        head: head,
        col: { x: p.x + 10, y: p.y + head + 6, w: left - 10, h: p.h - head - 14 },
        stage: { x: p.x + left + 12, y: p.y + head + 6, w: p.w - left - 22, h: p.h - head - 14 }
      };
    }

    function paneFrame(p, title, sub, elapsed, accent) {
      box(p.x, p.y, p.w, p.h, C.surface, C.line);
      ctx.fillStyle = accent;
      ctx.fillRect(p.x, p.y, 3, p.h);
      var compact = p.w < 520;
      ctx.textBaseline = "middle";
      var hy = p.y + (compact ? 12 : 14);
      text(title, p.x + 12, hy, p.w * 0.5, compact ? 11 : 13, 700, C.ink);
      if (sub && !compact) {
        setFont(13, 700);
        var tw = ctx.measureText(title).width;
        text(sub, p.x + 20 + tw, hy, p.w * 0.5 - tw - 20, 11, 500, C.faint);
      }
      if (elapsed) text(elapsed, p.x + p.w - 12, hy, p.w * 0.45, compact ? 10.5 : 12, 600, C.muted, "right");
      ctx.fillStyle = C.line;
      ctx.fillRect(p.x + 10, p.y + (compact ? 22 : 26), p.w - 20, 1);
      ctx.textBaseline = "alphabetic";
    }

    /* The case card both workers start from. */
    function caseCard(x, y, w, alpha, done) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      var h = 46;
      box(x, y, w, h, C.surface, C.line);
      text("Deduction " + CASE_ID, x + 8, y + 16, w - 16, 11.5, 700, C.ink);
      text("Short-pay " + money(SHORT), x + 8, y + 30, w - 16, 10, 500, C.muted);
      text(CUSTOMER, x + 8, y + 42, w - 16, 9, 500, C.faint);
      if (done) {
        ctx.globalAlpha *= done;
        ctx.save();
        ctx.translate(x + w - 30, y + 24);
        ctx.rotate(-0.12);
        ctx.strokeStyle = C.strong; ctx.lineWidth = 1.4;
        rrect(-26, -9, 52, 18, 3); ctx.stroke();
        text("Resolved", 0, 4, 48, 9.5, 700, C.strong, "center");
        ctx.restore();
      }
      ctx.restore();
      return h;
    }

    function agentNode(x, y, w, status, busy, t) {
      var h = 40;
      box(x, y, w, h, C.soft, C.brand);
      // Activity: three bars that breathe while the agent is working.
      for (var i = 0; i < 3; i++) {
        var a = busy ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 6 + i * 1.3)) : 0.35;
        ctx.fillStyle = rgba(C.brand, a);
        ctx.fillRect(x + 9 + i * 5, y + 13, 3, 14);
      }
      text("Analyst agent", x + 30, y + 17, w - 36, 11, 700, C.ink);
      text(status, x + 30, y + 31, w - 36, 9.5, 500, C.muted);
      return h;
    }
    function personNode(x, y, w, status) {
      var h = 40;
      box(x, y, w, h, C.sunken, C.line);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x + 17, y + 15, 5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 17, y + 31, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      text("Analyst", x + 32, y + 17, w - 38, 11, 700, C.ink);
      text(status, x + 32, y + 31, w - 38, 9.5, 500, C.muted);
      return h;
    }

    /* A titled window, for the apps the person moves between and the chat. */
    function windowBox(s, title, alpha) {
      ctx.save();
      ctx.globalAlpha *= alpha;
      box(s.x, s.y, s.w, s.h, C.surface, C.line);
      ctx.fillStyle = C.sunken;
      rrect(s.x, s.y, s.w, 18, 4); ctx.fill();
      ctx.fillRect(s.x, s.y + 12, s.w, 6);
      ctx.textBaseline = "middle";
      text(title, s.x + 8, s.y + 9.5, s.w - 16, 9.5, 600, C.muted);
      ctx.textBaseline = "alphabetic";
      ctx.restore();
    }

    /* ---- scene A, top: the agent ------------------------------------------- */

    function agentStatus(t, compact) {
      if (compact) {
        return t < A_ARRIVE ? "Case assigned" : t < A_SQL ? "Asking for data"
             : t < A_TOOLS ? "4 calls at once" : t < A_CHAT ? "Asking on Teams"
             : t < A_LEARN ? "Indexing it" : "Case closed";
      }
      if (t < A_ARRIVE) return "Case assigned";
      if (t < A_SQL) return "Asking the SQL data agent";
      if (t < A_TOOLS) return "4 tool calls in parallel";
      if (t < A_CHAT) return "Asking the manager on Teams";
      if (t < A_LEARN) return "Writing down what it learned";
      return "Packet complete, case closed";
    }

    function drawAgentPane(p, t) {
      var L = inner(p), col = L.col, st = L.stage;
      paneFrame(p, "Analyst agent", "tool calls, Teams, a vector index",
                "Elapsed " + fmtSim(interp(AGENT_CLOCK, t)), C.brand);

      var cw = col.w;
      caseCard(col.x, col.y, cw, ease(seg(t, 0, 0.8)), ease(seg(t, A_LEARN + 0.4, A_LEARN + 1.2)));
      var ny = col.y + 54;
      agentNode(col.x, ny, cw, agentStatus(t, L.compact), t > A_ARRIVE && t < A_LEARN + 0.6, t);
      var ax = col.x + cw, ay = ny + 20;

      if (t >= A_ARRIVE && t < A_SQL + 0.4) drawSqlStage(st, t, ax, ay, L.compact,
                                                         1 - seg(t, A_SQL, A_SQL + 0.4));
      if (t >= A_SQL && t < A_TOOLS + 0.4) drawToolStage(st, t, ax, ay, L.compact,
                                                         seg(t, A_SQL, A_SQL + 0.4) * (1 - seg(t, A_TOOLS, A_TOOLS + 0.4)));
      if (t >= A_TOOLS && t < A_CHAT + 0.4) drawChat(st, t, seg(t, A_TOOLS, A_TOOLS + 0.4) *
                                                     (1 - seg(t, A_CHAT, A_CHAT + 0.4)), L.compact);
      if (t >= A_CHAT) drawLearn(st, t, seg(t, A_CHAT, A_CHAT + 0.4), L.compact);
    }

    function drawSqlStage(st, t, ax, ay, compact, alpha) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      var sqlW = Math.min(150, st.w * 0.36);
      var sq = { x: st.x, y: st.y + 4, w: sqlW, h: 36 };
      var kb = { x: st.x + sqlW + 14, y: st.y + 4, w: st.w - sqlW - 14, h: compact ? 40 : 52 };

      // Tool call out to the SQL data agent.
      arrow(ax + 4, ay, sq.x - 2, sq.y + sq.h / 2, ease(seg(t, A_ARRIVE, A_ARRIVE + 0.8)), C.brand);
      ctx.globalAlpha = FADE * alpha * ease(seg(t, A_ARRIVE + 0.4, A_ARRIVE + 1.0));
      box(sq.x, sq.y, sq.w, sq.h, C.soft, C.brand);
      text("SQL data agent", sq.x + 8, sq.y + 15, sq.w - 16, 10.5, 700, C.ink);
      text("knows the schema", sq.x + 8, sq.y + 28, sq.w - 16, 9, 500, C.muted);

      // It reads the knowledge base: what the data means.
      var kA = ease(seg(t, 2.8, 3.4));
      ctx.globalAlpha = FADE * alpha * kA;
      box(kb.x, kb.y, kb.w, kb.h, C.surface, C.line);
      text("Knowledge base: what the data means", kb.x + 8, kb.y + 13, kb.w - 16, 9.5, 700, C.ink);
      var shown = compact ? 2 : 3;
      for (var i = 0; i < shown; i++) {
        var lit = seg(t, 3.0 + i * 0.4, 3.4 + i * 0.4);
        ctx.fillStyle = rgba(C.brand, 0.14 * lit);
        ctx.fillRect(kb.x + 6, kb.y + 18 + i * 11, kb.w - 12, 10);
        text(KB_LINES[i], kb.x + 10, kb.y + 26 + i * 11, kb.w - 20, 8.8, 500, lit > 0.5 ? C.ink : C.faint);
      }
      if (kA > 0) {
        ctx.globalAlpha = FADE * alpha * kA;
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sq.x + sq.w, sq.y + 18); ctx.lineTo(kb.x, sq.y + 18); ctx.stroke();
        ctx.setLineDash([]);
      }

      // The query it writes, typed out.
      var qy = kb.y + kb.h + 8;
      var qh = Math.min(st.y + st.h - qy, compact ? 46 : 72);
      ctx.globalAlpha = FADE * alpha * ease(seg(t, 4.2, 4.6));
      box(st.x, qy, st.w, qh, C.sunken, null);
      var lines = compact ? [SQL_LINES[0], SQL_LINES[4]] : SQL_LINES;
      var total = 0, k;
      for (k = 0; k < lines.length; k++) total += lines[k].length;
      var typed = Math.floor(total * seg(t, 4.3, 6.3));
      var lh = compact ? 10.5 : 12;
      for (k = 0; k < lines.length && typed > 0; k++) {
        var part = lines[k].slice(0, typed);
        typed -= lines[k].length;
        if (qy + 13 + k * lh > qy + qh - 2) break;
        text(part, st.x + 8, qy + 13 + k * lh, st.w - 16, compact ? 8 : 9, 500, C.ink, "left", true);
      }

      // Rows come back to the analyst agent.
      if (t > 6.4) {
        ctx.globalAlpha = FADE * alpha;
        arrow(sq.x + 10, sq.y + sq.h + 2, ax + 8, ay + 10, ease(seg(t, 6.4, 7.2)), C.strong);
        if (t > 7.0) {
          ctx.globalAlpha = FADE * alpha * seg(t, 7.0, 7.3);
          text("4 rows back", lerp(sq.x + 10, ax + 8, 0.5) + 6, lerp(sq.y + sq.h, ay + 10, 0.5) + 14,
               90, 9.5, 600, C.strong);
        }
      }
      ctx.restore();
    }

    function drawToolStage(st, t, ax, ay, compact, alpha) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      text("Parallel tool calls", st.x, st.y + 10, st.w, 10, 700, C.ink);
      var rowH = Math.min(30, (st.h - 18) / TOOLS.length);
      var labelW = compact ? st.w * 0.48 : Math.min(170, st.w * 0.38);
      for (var i = 0; i < TOOLS.length; i++) {
        var tl = TOOLS[i];
        var y = st.y + 18 + i * rowH;
        var f = seg(t, tl.start, tl.start + tl.dur);
        // fan line from the agent
        ctx.strokeStyle = rgba(C.brand, 0.45); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ax + 4, ay); ctx.lineTo(st.x - 2, y + rowH * 0.45); ctx.stroke();
        text(tl.name, st.x, y + rowH * 0.55, labelW - 8, 9.5, 600, C.ink);
        var bx = st.x + labelW, bw = st.w - labelW;
        ctx.fillStyle = C.sunken;
        ctx.fillRect(bx, y + rowH * 0.3, bw, 5);
        ctx.fillStyle = tl.bad && f >= 1 ? C.strong : C.brand;
        ctx.fillRect(bx, y + rowH * 0.3, bw * f, 5);
        if (f >= 1) {
          var res = tl.bad ? "Mismatch: " + tl.ok : tl.ok;
          if (tl.bad) flag(bx + 6, y + rowH * 0.3 + 14, 5);
          else tick(bx + 6, y + rowH * 0.3 + 14, 8, C.brand);
          text(res, bx + 16, y + rowH * 0.3 + 17, bw - 18, 9, tl.bad ? 700 : 500, tl.bad ? C.strong : C.muted);
        }
      }
      ctx.restore();
    }

    function drawChat(st, t, alpha, compact) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      var win = { x: st.x, y: st.y, w: st.w, h: st.h };
      windowBox(win, compact ? "Teams, via Azure Bot Service"
                             : "Microsoft Teams, chat with the associate manager (Azure Bot Service)", 1);
      var y = win.y + 26, maxW = win.w * (compact ? 0.86 : 0.72);
      var fs = compact ? 8.8 : 9.8, lh = fs + 3;
      // Messages scroll up when the window fills.
      var lay = [], i, total = 0;
      setFont(fs, 500);
      for (i = 0; i < CHAT.length; i++) {
        var lines = wrapLines(CHAT[i].text, maxW - 16);
        var hgt = lines.length * lh + 9;
        lay.push({ m: CHAT[i], lines: lines, h: hgt });
      }
      var visible = [];
      for (i = 0; i < lay.length; i++) if (t >= lay[i].m.at) { visible.push(lay[i]); total += lay[i].h + 6; }
      var room = win.h - 34;
      var shift = Math.max(0, total - room);
      ctx.save();
      ctx.beginPath(); ctx.rect(win.x, win.y + 20, win.w, win.h - 22); ctx.clip();
      y -= shift;
      for (i = 0; i < visible.length; i++) {
        var L = visible[i], mine = L.m.who === "agent";
        var a = ease(seg(t, L.m.at, L.m.at + 0.35));
        var bw = 0;
        setFont(fs, 500);
        for (var j = 0; j < L.lines.length; j++) bw = Math.max(bw, ctx.measureText(L.lines[j]).width);
        bw += 16;
        var bx = mine ? win.x + 8 : win.x + win.w - 8 - bw;
        ctx.globalAlpha = FADE * alpha * a;
        box(bx, y, bw, L.h, mine ? C.soft : C.sunken, mine ? rgba(C.brand, 0.6) : C.line);
        for (j = 0; j < L.lines.length; j++) {
          ctx.textAlign = "left"; ctx.fillStyle = C.ink; setFont(fs, 500);
          ctx.fillText(L.lines[j], bx + 8, y + 4 + (j + 1) * lh - 2);
        }
        y += L.h + 6;
      }
      // The manager typing, before each reply.
      for (i = 0; i < CHAT.length; i++) {
        var m = CHAT[i];
        if (m.who === "mgr" && t > m.at - 1.2 && t < m.at) {
          ctx.globalAlpha = FADE * alpha;
          var tx = win.x + win.w - 44, ty = Math.min(y, win.y + win.h - 20);
          box(tx, ty, 36, 16, C.sunken, C.line);
          for (var d = 0; d < 3; d++) {
            ctx.fillStyle = rgba(C.muted, 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 9 - d)));
            ctx.beginPath(); ctx.arc(tx + 10 + d * 8, ty + 8, 2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.restore();
      ctx.restore();
    }

    function drawLearn(st, t, alpha, compact) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      // Left: the lesson card going into the index. Right: the packet checklist.
      var half = compact ? st.w : st.w * 0.52;
      var kb = { x: st.x, y: st.y + 4, w: half - 8, h: compact ? st.h * 0.48 : st.h - 8 };
      box(kb.x, kb.y, kb.w, kb.h, C.surface, C.line);
      text("Vector search index", kb.x + 8, kb.y + 14, kb.w - 16, 10, 700, C.ink);
      for (var r = 0; r < 4; r++) {
        ctx.fillStyle = rgba(C.faint, 0.35);
        ctx.fillRect(kb.x + 8, kb.y + 24 + r * 8, (kb.w - 16) * (0.5 + 0.4 * ((r * 37) % 10) / 10), 3);
      }
      var f = ease(seg(t, A_CHAT + 0.3, A_LEARN));
      var cy = lerp(kb.y + kb.h + 30, kb.y + kb.h - (compact ? 30 : 40), f);
      setFont(9, 600);
      var lines = wrapLines(LESSON, kb.w - 28);
      var ch = lines.length * 11 + 8;
      cy = Math.min(cy, kb.y + kb.h - ch - 4);
      ctx.save();
      ctx.beginPath(); ctx.rect(kb.x, kb.y, kb.w, kb.h); ctx.clip();
      box(kb.x + 8, cy, kb.w - 16, ch, C.soft, C.brand);
      for (var i = 0; i < lines.length; i++) {
        ctx.fillStyle = C.ink; ctx.textAlign = "left"; setFont(9, 600);
        ctx.fillText(lines[i], kb.x + 14, cy + 13 + i * 11);
      }
      ctx.restore();

      if (t > A_LEARN - 0.2) {
        var px = compact ? st.x : st.x + half + 4, py = compact ? kb.y + kb.h + 8 : st.y + 4;
        var pw = compact ? st.w : st.w - half - 4;
        ctx.globalAlpha = FADE * alpha * ease(seg(t, A_LEARN - 0.2, A_LEARN + 0.4));
        text("Deduction packet", px, py + 12, pw, 10, 700, C.ink);
        var items = ["Invoice and contract price", "Customer history", "Proof of delivery",
                     "Tier confirmed by manager"];
        var step = compact ? 12 : 16;
        for (var k = 0; k < items.length; k++) {
          var on = seg(t, A_LEARN + k * 0.2, A_LEARN + 0.3 + k * 0.2);
          if (on > 0) tick(px + 6, py + 25 + k * step, 8, C.brand);
          text(items[k], px + 16, py + 28 + k * step, pw - 16, 9.5, 500, on > 0 ? C.ink : C.faint);
        }
      }
      ctx.restore();
    }

    /* ---- scene A, bottom: the person ----------------------------------------- */

    function personStatus(t, compact) {
      if (compact) {
        return t < A_ARRIVE ? "Case in inbox" : t < H_PBI ? "In Power BI" : t < H_XL ? "In Excel"
             : t < 20.2 ? "Messaging" : t < H_ASK ? "Waiting" : t < H_DONE ? "Updating" : "Next case";
      }
      if (t < A_ARRIVE) return "Case in the inbox";
      if (t < H_PBI) return "Pulling the report in Power BI";
      if (t < H_XL) return "Rebuilding it in Excel";
      if (t < 20.2) return "Messaging the manager";
      if (t < H_ASK) return "Waiting for a reply";
      if (t < H_DONE) return "Updating the sheet";
      return "On to the next case";
    }

    function drawPersonPane(p, t) {
      var L = inner(p), col = L.col, st = L.stage;
      paneFrame(p, "Analyst, by hand", "Power BI, Excel, a message",
                "Elapsed " + fmtSim(interp(HUMAN_CLOCK, t)), C.faint);
      caseCard(col.x, col.y, col.w, ease(seg(t, 0, 0.8)), ease(seg(t, H_DONE - 0.6, H_DONE + 0.2)));
      personNode(col.x, col.y + 54, col.w, personStatus(t, L.compact));

      if (t >= A_ARRIVE && t < H_PBI + 0.4) drawPowerBI(st, t, 1 - seg(t, H_PBI, H_PBI + 0.4), L.compact);
      if (t >= H_PBI) {
        var a = seg(t, H_PBI, H_PBI + 0.4) * (t < H_XL ? 1 : 1 - seg(t, H_XL + 0.6, H_XL + 1.0));
        if (t < H_ASK) drawExcel(st, t, a, L.compact);
      }
      if (t >= H_XL + 0.6 && t < H_ASK + 0.4) drawAsk(st, t, seg(t, H_XL + 0.6, H_XL + 1.0) *
                                                      (1 - seg(t, H_ASK, H_ASK + 0.4)), L.compact);
      if (t >= H_ASK) drawExcel(st, t, seg(t, H_ASK, H_ASK + 0.4), L.compact);
    }

    function drawPowerBI(st, t, alpha, compact) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha * ease(seg(t, A_ARRIVE, A_ARRIVE + 0.5));
      windowBox(st, "Power BI, deductions report", 1);
      var x = st.x + 8, y = st.y + 26;
      var chips = ["Customer: Halden", "Quarter: Q3", "Status: open"];
      var cx = x;
      for (var i = 0; i < chips.length; i++) {
        var on = seg(t, 2.8 + i * 0.9, 3.2 + i * 0.9);
        if (on <= 0) continue;
        setFont(8.8, 600);
        var w = ctx.measureText(chips[i]).width + 12;
        if (cx + w > st.x + st.w - 8) break;
        ctx.globalAlpha = FADE * alpha * on;
        box(cx, y, w, 15, C.sunken, C.line);
        text(chips[i], cx + 6, y + 11, w - 8, 8.8, 600, C.muted);
        cx += w + 6;
      }
      ctx.globalAlpha = FADE * alpha;
      // A report you can look at but not work in.
      var chartH = Math.max(18, st.h - (compact ? 74 : 84));
      var bars = 9, bw = (st.w - 24) / bars;
      for (var b = 0; b < bars; b++) {
        var hgt = chartH * (0.3 + 0.6 * Math.abs(Math.sin(b * 1.7 + 0.4)));
        ctx.fillStyle = rgba(C.faint, 0.45);
        ctx.fillRect(x + b * bw + 2, y + 22 + chartH - hgt, bw - 5, hgt);
      }
      // Export, then a download.
      var ey = y + 28 + chartH;
      if (t > 6.2) {
        ctx.globalAlpha = FADE * alpha * seg(t, 6.2, 6.5);
        box(x, ey, 76, 16, t > 6.6 ? C.soft : C.surface, C.muted);
        text("Export data", x + 8, ey + 11.5, 64, 9, 700, C.ink);
        var d = seg(t, 6.7, 8.8);
        if (d > 0) {
          var dx = x + 86, dw = st.w - 102;
          ctx.fillStyle = C.sunken; ctx.fillRect(dx, ey + 5, dw, 6);
          ctx.fillStyle = C.muted; ctx.fillRect(dx, ey + 5, dw * d, 6);
          if (!compact) text("deductions_export.xlsx", dx, ey - 2, dw, 8.5, 500, C.faint);
        }
      }
      ctx.restore();
    }

    var XL_COLS = ["Invoice", "Amount", "Code", "Contract", "Diff"];
    var XL_ROWS = [
      ["INV-88120", "$41,800", "47", "$38.20", "$3,600"],
      ["INV-88107", "$12,410", "12", "$12.41", "$0"],
      ["INV-88093", "$9,320", "12", "$9.32", "$0"],
      ["INV-88071", "$6,150", "33", "$6.15", "$0"]
    ];

    function drawExcel(st, t, alpha, compact) {
      if (alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      windowBox(st, "Excel, my_recon_v7.xlsx", 1);
      var cols = compact ? [0, 1, 3, 4] : [0, 1, 2, 3, 4];
      var gx = st.x + 6, gy = st.y + 24, gw = st.w - 12;
      var cw = gw / cols.length, rh = Math.min(17, (st.h - 32) / (XL_ROWS.length + 1));
      var c, r;
      for (c = 0; c < cols.length; c++) {
        ctx.fillStyle = C.sunken; ctx.fillRect(gx + c * cw, gy, cw - 1, rh - 1);
        text(XL_COLS[cols[c]], gx + c * cw + 4, gy + rh * 0.7, cw - 8, 8.8, 700, C.muted);
      }
      // Cells arrive one at a time: pasted, then looked up, then differenced.
      var filled = Math.floor(XL_ROWS.length * cols.length * seg(t, 9.4, 16.6));
      var fixed = t >= H_ASK + 0.6;
      for (r = 0; r < XL_ROWS.length; r++) {
        for (c = 0; c < cols.length; c++) {
          var idx = r * cols.length + c;
          var y = gy + (r + 1) * rh;
          ctx.strokeStyle = C.line; ctx.lineWidth = 1;
          ctx.strokeRect(gx + c * cw + 0.5, y + 0.5, cw - 1, rh - 1);
          var isDiff = cols[c] === 4, isPrice = cols[c] === 3;
          var shows = t >= H_ASK || (isDiff ? t > 16.8 + r * 0.25 : idx < filled);
          if (!shows) continue;
          var v = XL_ROWS[r][cols[c]];
          var hot = r === 0 && isDiff && !fixed && t > 17.8;
          if (r === 0 && fixed && isPrice) v = "$41.80";
          if (r === 0 && fixed && isDiff) v = "$0";
          if (hot) {
            ctx.fillStyle = rgba(C.strong, 0.12);
            ctx.fillRect(gx + c * cw + 1, y + 1, cw - 2, rh - 2);
          }
          text(v, gx + c * cw + 4, y + rh * 0.7, cw - (hot ? 18 : 8), 8.8, hot ? 700 : 500,
               hot ? C.strong : C.ink);
          if (hot) flag(gx + c * cw + cw - 9, y + rh / 2, 4.5);
        }
      }
      var noteY = gy + (XL_ROWS.length + 1) * rh + 12;
      if (noteY < st.y + st.h - 2) {
        if (t > 17.8 && !fixed) text("Mismatch on INV-88120: billed $41.80, contract says $38.20",
                                     gx, noteY, gw, 9, 700, C.strong);
        else if (fixed) {
          tick(gx + 4, noteY - 3, 8, C.muted);
          text("Price updated, marked resolved", gx + 14, noteY, gw - 14, 9, 600, C.muted);
        }
      }
      ctx.restore();
    }

    function drawAsk(st, t, alpha, compact) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      windowBox(st, compact ? "Teams" : "Microsoft Teams, chat with the associate manager", 1);
      var fs = compact ? 8.8 : 9.8, lh = fs + 3, maxW = st.w * (compact ? 0.86 : 0.72);
      var y = st.y + 26;
      var msgs = [
        { at: 19.8, mine: true, text: "Hi, is Halden on a new tier? Billing at 41.80, I have 38.20 from the contract." },
        { at: 26.6, mine: false, text: "Yes, re-tiered July 1. The amendment is in the shared drive." }
      ];
      for (var i = 0; i < msgs.length; i++) {
        var m = msgs[i];
        if (t < m.at) continue;
        setFont(fs, 500);
        var lines = wrapLines(m.text, maxW - 16), bw = 0;
        for (var j = 0; j < lines.length; j++) bw = Math.max(bw, ctx.measureText(lines[j]).width);
        bw += 16;
        var h = lines.length * lh + 9;
        var bx = m.mine ? st.x + 8 : st.x + st.w - 8 - bw;
        ctx.globalAlpha = FADE * alpha * ease(seg(t, m.at, m.at + 0.35));
        box(bx, y, bw, h, m.mine ? C.sunken : C.surface, C.line);
        for (j = 0; j < lines.length; j++) {
          ctx.fillStyle = C.ink; ctx.textAlign = "left"; setFont(fs, 500);
          ctx.fillText(lines[j], bx + 8, y + 4 + (j + 1) * lh - 2);
        }
        y += h + 8;
        if (i === 0 && t < msgs[1].at) {
          // The wait is the point: a clock face that keeps going round.
          ctx.globalAlpha = FADE * alpha;
          var cx = st.x + st.w / 2, cyc = Math.min(y + 24, st.y + st.h - 18), r = 12;
          ctx.strokeStyle = C.muted; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(cx - 70, cyc, r, 0, Math.PI * 2); ctx.stroke();
          var ang = (t - 20.2) * 2.2;
          ctx.beginPath(); ctx.moveTo(cx - 70, cyc);
          ctx.lineTo(cx - 70 + Math.cos(ang - Math.PI / 2) * (r - 3), cyc + Math.sin(ang - Math.PI / 2) * (r - 3));
          ctx.stroke();
          ctx.textBaseline = "middle";
          text("Waiting for a reply", cx - 50, cyc,
               st.w / 2 + 40, 9.5, 600, C.muted);
          ctx.textBaseline = "alphabetic";
        }
      }
      ctx.restore();
    }

    /* ---- scene B: the queue ---------------------------------------------------- */

    var Q_CASES = 72;
    var Q_GAP = 0.3;          // seconds between cases reaching the agent
    var Q_STAGES = ["Ask the data", "Check in parallel", "Ask a person", "Indexed", "Closed"];
    var Q_DUR = [1.6, 2.2, 0, 0.6];    // per stage; asking a person varies
    var ANALYSTS = 8;
    var H_CASE = 26;          // drawn seconds per case by hand
    var H_OFFSETS = [0.62, 0.15, 0.83, 0.40, 0.05, 0.71, 0.28, 0.94];
    // Shares of one case by hand, off HUMAN_CLOCK above.
    var H_STAGES = [["Power BI", 0.19], ["Excel", 0.62], ["Waiting on manager", 0.06], ["Update", 0.13]];

    /* Every case waits on the manager, as every case by hand does. The agent
       waits on many at once; each person waits on their one. */
    function askDur(i) { return 2.6 + (i % 5) * 0.3; }
    function qState(i, t) {
      var s = B_START + 0.4 + i * Q_GAP;
      if (t < s) return null;
      var d = [Q_DUR[0], Q_DUR[1], askDur(i), Q_DUR[3]];
      var u = t - s;
      for (var k = 0; k < d.length; k++) {
        if (u < d[k]) return { stage: k, f: u / d[k] };
        u -= d[k];
      }
      return { stage: 4, f: 1 };
    }
    function closedByAgent(t) {
      var n = 0;
      for (var i = 0; i < Q_CASES; i++) { var q = qState(i, t); if (q && q.stage === 4) n++; }
      return n;
    }
    function closedByPeople(t) {
      var n = 0, u = Math.max(0, t - B_START) / H_CASE;
      for (var k = 0; k < ANALYSTS; k++) n += Math.floor(H_OFFSETS[k] + u);
      return n;
    }

    function drawQueue(t, alpha) {
      ctx.save();
      ctx.globalAlpha = FADE * alpha;
      var P = panes(), top = P[0], bot = P[1];
      var compact = top.w < 520;

      // Top: one agent, every case in flight at once.
      paneFrame(top, "One analyst agent, the whole queue", null,
                "Closed " + closedByAgent(t), C.brand);
      var lx = top.x + 12, lw = top.w - 24;
      var colW = lw / Q_STAGES.length;
      var ty = top.y + (compact ? 30 : 36), th = top.h - (compact ? 38 : 44);
      for (var s = 0; s < Q_STAGES.length; s++) {
        ctx.fillStyle = s % 2 ? rgba(C.faint, 0.06) : "transparent";
        ctx.fillRect(lx + s * colW, ty, colW, th);
        text(Q_STAGES[s], lx + s * colW + 4, ty + 11, colW - 8, compact ? 8.2 : 9.5, 600,
             s === 2 ? C.strong : C.muted);
      }
      var tokW = Math.max(6, Math.min(14, colW / 8)), tokH = 6;
      var perRow = Math.max(1, Math.floor((colW - 8) / (tokW + 3)));
      ctx.save();
      ctx.beginPath(); ctx.rect(lx, ty, lw, th); ctx.clip();
      var closedSlot = 0;
      for (var i = 0; i < Q_CASES; i++) {
        var q = qState(i, t);
        if (!q) continue;
        var x, y;
        if (q.stage === 4) {
          var cr = Math.floor(closedSlot / perRow), cc = closedSlot % perRow;
          closedSlot++;
          x = lx + 4 * colW + 4 + cc * (tokW + 3);
          y = ty + 20 + cr * (tokH + 3);
          ctx.fillStyle = rgba(C.brand, 0.85);
          ctx.fillRect(x, y, tokW, tokH);
          continue;
        }
        // In flight: lanes so the parallelism reads as a crowd, not a line.
        var lanes = Math.max(3, Math.floor((th - 26) / (tokH + 6)));
        var lane = (i * 7) % lanes;
        x = lx + q.stage * colW + 4 + q.f * (colW - tokW - 8);
        y = ty + 20 + lane * (tokH + 6);
        if (y + tokH > ty + th) y = ty + th - tokH - 2;
        ctx.fillStyle = q.stage === 2 ? C.strong : C.brand;
        ctx.fillRect(x, y, tokW, tokH);
      }
      ctx.restore();

      ctx.textBaseline = "alphabetic";
      text("Drawn, not measured", top.x + top.w - 12, top.y + top.h - 8, top.w * 0.4,
           compact ? 8.5 : 9.5, 600, C.faint, "right");

      // Bottom: eight people, one case each at a time.
      paneFrame(bot, "Analysts, by hand", null, "Closed " + closedByPeople(t), C.faint);
      var by = bot.y + (compact ? 28 : 34), bh = bot.h - (compact ? 34 : 40);
      var rowH = bh / ANALYSTS;
      var nameW = compact ? 22 : 74;
      var barX = bot.x + 12 + nameW, barW = bot.w - 24 - nameW - (compact ? 4 : 64);
      var u = Math.max(0, t - B_START) / H_CASE;
      for (var k = 0; k < ANALYSTS; k++) {
        var ry = by + k * rowH;
        var p = (H_OFFSETS[k] + u) % 1;
        var label = compact ? String(k + 1) : "Analyst " + (k + 1);
        ctx.textBaseline = "middle";
        text(label, bot.x + 12, ry + rowH / 2, nameW - 6, compact ? 8.5 : 9.5, 600, C.muted);
        var sx = barX, bhh = Math.max(3, Math.min(8, rowH * 0.4));
        var cur = "";
        for (var g = 0; g < H_STAGES.length; g++) {
          var gw = barW * H_STAGES[g][1];
          ctx.fillStyle = g === 2 ? rgba(C.faint, 0.08) : rgba(C.faint, 0.18);
          ctx.fillRect(sx + 1, ry + rowH / 2 - bhh / 2, gw - 2, bhh);
          ctx.strokeStyle = C.faint; ctx.lineWidth = 1;
          if (g === 2) ctx.setLineDash([2, 2]);
          ctx.strokeRect(sx + 1.5, ry + rowH / 2 - bhh / 2 + 0.5, gw - 3, bhh - 1);
          ctx.setLineDash([]);
          var start = sx - barX, end = start + gw;
          if (p * barW >= start && p * barW < end) cur = H_STAGES[g][0];
          sx += gw;
        }
        ctx.fillStyle = C.muted;
        ctx.fillRect(barX, ry + rowH / 2 - bhh / 2, barW * p, bhh);
        if (!compact) text(cur, barX + barW + 8, ry + rowH / 2, 56, 8.5, 500, C.faint);
        ctx.textBaseline = "alphabetic";
      }
      if (!compact && rowH > 14) {
        // stage names above the first row
        var hx = barX;
        for (var h2 = 0; h2 < H_STAGES.length; h2++) {
          var w2 = barW * H_STAGES[h2][1];
          setFont(8.5, 500);
          if (ctx.measureText(H_STAGES[h2][0]).width < w2 - 4) {
            text(H_STAGES[h2][0], hx + 2, by - 1, w2 - 4, 8.5, 500, C.faint);
          }
          hx += w2;
        }
      }
      ctx.restore();
    }

    /* ---- frame ------------------------------------------------------------------- */

    function render(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";
      ctx.textBaseline = "alphabetic";
      ctx.globalAlpha = 1;

      var fadeOut = 1 - seg(t, A_END, A_END + 0.8);
      var fadeIn = seg(t, A_END + 0.6, B_START);
      if (fadeOut > 0) {
        ctx.save();
        FADE = fadeOut;
        ctx.globalAlpha = fadeOut;
        var P = panes();
        var tt = Math.min(t, A_END);
        drawAgentPane(P[0], tt);
        drawPersonPane(P[1], tt);
        ctx.restore();
      }
      FADE = 1;
      if (fadeIn > 0) drawQueue(t, fadeIn);
    }

    /* ---- readouts ------------------------------------------------------------------ */

    var phase = "";
    function setPhase(name) {
      if (phase === name) return;
      phase = name;
      stepEls.forEach(function (el) {
        el.setAttribute("aria-current", String(el.getAttribute("data-step") === name));
      });
    }
    function stat(key, value) { if (out[key]) out[key].textContent = value; }

    function readouts(t) {
      setPhase(t < A_ARRIVE ? "arrive" : t < A_SQL ? "data" : t < A_TOOLS ? "checks"
             : t < A_CHAT ? "ask" : t < Q_SWITCH ? "learn" : "queue");
      var a = Math.min(t, A_END);
      stat("agent", fmtSim(interp(AGENT_CLOCK, a)));
      stat("person", fmtSim(interp(HUMAN_CLOCK, a)));
      var calls = (t >= A_ARRIVE ? 1 : 0);
      for (var i = 0; i < TOOLS.length; i++) if (t >= TOOLS[i].start) calls++;
      stat("calls", String(calls));
      var asked = 0;
      for (var q = 0; q < CHAT.length; q++) if (CHAT[q].who === "agent" && t >= CHAT[q].at) asked++;
      stat("asked", String(asked));
      stat("learned", t >= A_LEARN ? "1" : "0");
      stat("queue", t < B_START ? NOVALUE
        : closedByAgent(t) + " by the agent, " + closedByPeople(t) + " by hand");
    }

    function setCaption(t) {
      if (!caption) return;
      var s;
      if (t < A_ARRIVE) {
        s = "The same deduction lands with both of them: " + CUSTOMER + " short-paid an invoice by " +
            money(SHORT) + ".";
      } else if (t < A_SQL) {
        s = "The agent's first tool call goes to a SQL data agent. It reads the knowledge base on " +
            "what the columns mean, writes the query, and hands back the rows.";
      } else if (t < A_TOOLS) {
        s = "Four checks run at once: the contract price, the customer's history, the packet, " +
            "proof of delivery. The price check comes back wrong.";
      } else if (t < A_CHAT) {
        s = "It cannot settle the price from the data, so it asks the associate manager on Teams " +
            "and waits for the answer like anyone would.";
      } else if (t < H_DONE) {
        s = "What it learned goes into the knowledge base for later cases to look up, the packet " +
            "is complete, and the case closes. Underneath, the same case is still being worked by hand.";
      } else if (t < Q_SWITCH) {
        s = "Both are done with this case. The manager answered both of them just as fast; the " +
            "difference is the time spent pulling and rebuilding the data by hand.";
      } else {
        s = "Then the whole queue. The agent works every open case at once and only waits where a " +
            "person has to answer. Each analyst works one case at a time.";
      }
      caption.textContent = s;
    }

    function paint(t) {
      if (!sized && !resize()) return;
      render(t);
      readouts(t);
    }

    /* ---- loop ------------------------------------------------------------------------ */

    var clock = 0, running = false, paused = false, last = 0, accum = 0, tickN = 0;
    var transportReg = null, rate = 1;
    var FRAME_MS = 1000 / 30;

    function frame(now) {
      if (!running) return;
      window.requestAnimationFrame(frame);
      var dt = last ? Math.min(now - last, 60) : 16;
      last = now;
      clock += dt / 1000 * rate;
      if (clock > T_END) { endPass(); return; }
      accum += dt;
      if (accum < FRAME_MS) return;
      accum = 0;
      paint(clock);
      if (++tickN % 6 === 0) setCaption(clock);
      if (transportReg && transportReg.onTick) transportReg.onTick(clock);
    }

    function start() {
      if (paused) return;
      if (running || prefersReduced() || !sized) return;
      running = true; last = 0; accum = FRAME_MS;
      window.requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    /* The panel opens on the queue: the comparison is the answer. The single
       case that explains it is the run. */
    var armed = false;

    function settle() {
      clock = T_SETTLE;
      paint(clock);
      setCaption(clock);
    }
    function arm(on) {
      armed = !!on;
      if (!transportReg) return;
      if (transportReg.onArm) transportReg.onArm(armed);
      if (transportReg.onTick) transportReg.onTick(clock);
    }
    function endPass() { paused = true; stop(); settle(); arm(true); }
    function runPass() {
      paused = false; arm(false);
      clock = 0; last = 0; accum = FRAME_MS;
      paint(clock); setCaption(clock);
      start();
    }

    function boot() {
      if (booted || !resize()) return false;
      booted = true;
      settle();
      paused = true;
      if (!prefersReduced()) arm(true);
      else if (transportReg && transportReg.onTick) transportReg.onTick(clock);
      return true;
    }

    readColours();
    boot();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(root);
    }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : (root.offsetParent && start());
    });

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!booted) { boot(); return; }
        if (!resize()) return;
        if (prefersReduced()) settle();
        else { paint(clock); setCaption(clock); }
      }, 150);
    });

    new MutationObserver(function () {
      readColours();
      if (!booted) { boot(); return; }
      if (prefersReduced()) settle();
      else paint(clock);
    }).observe(document.documentElement, {
      attributes: true, attributeFilter: ["data-theme", "data-style", "data-print"]
    });

    transportReg = TRANSPORTS["agents"] = {
      isArmed: function () { return armed; },
      run: runPass,
      disarm: function () { if (armed) arm(false); },
      onArm: null,
      setRate: function (r) { rate = r; },
      getRate: function () { return rate; },
      duration: T_END,
      now: function () { return clock; },
      isPaused: function () { return paused; },
      setPaused: function (v) {
        paused = !!v;
        if (paused) stop(); else { last = 0; accum = FRAME_MS; start(); }
      },
      seek: function (t) {
        clock = t;
        paint(clock);
        setCaption(clock);
      },
      onTick: null
    };

    reduceMotion.addEventListener("change", function () {
      if (prefersReduced()) { stop(); settle(); }
      else start();
    });
  }

  /* --- Transport: pause and scrub ---------------------------------------- */
  /* These animations pack a lot into one pass, and some of it goes by in under
     a second. Each system registers its clock here and a control bar drives
     it, so a reader can stop and go back over any beat. */

  var TRANSPORTS = {};

  function initTransport() {
    Array.prototype.slice.call(document.querySelectorAll("[data-transport]")).forEach(function (bar) {
      var name = bar.getAttribute("data-transport");
      var reg = TRANSPORTS[name];
      if (!reg) { bar.hidden = true; return; }

      var back = bar.querySelector("[data-t-back]");
      var fwd = bar.querySelector("[data-t-fwd]");
      var play = bar.querySelector("[data-t-play]");
      var seek = bar.querySelector("[data-t-seek]");
      var time = bar.querySelector("[data-t-time]");
      var speed = bar.querySelector("[data-t-rate]");
      var dragging = false;
      var hasRun = false;

      function fmt(v) { return v.toFixed(1) + "s"; }

      function paint(t) {
        if (seek && !dragging) seek.value = String(Math.round(t / reg.duration * 1000));
        if (time) time.textContent = fmt(t) + " / " + fmt(reg.duration);
        if (play) {
          var p = reg.isPaused();
          play.setAttribute("aria-pressed", String(p));
          play.setAttribute("aria-label", p ? "Play" : "Pause");
          play.classList.toggle("is-paused", p);
        }
      }
      reg.onTick = paint;

      /* The panel rests on its finished figure, so something has to say there
         is a run behind it. A play glyph in a control bar does not; a labelled
         button over the canvas does. Built here rather than in the markup so
         it never appears for a reader whose JS did not load. */
      var runner = null;
      if (reg.run) {
        runner = document.createElement("button");
        runner.className = "runner";
        runner.type = "button";
        runner.innerHTML =
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>' +
          '<span data-runner-label>Watch it run</span>' +
          '<span class="runner__len">' + Math.round(reg.duration) + 's</span>';
        runner.addEventListener("click", function () {
          hasRun = true;
          reg.run();
          paint(reg.now());
        });
        /* In the control bar rather than over the figure: every corner of
           every canvas already has a label in it, and covering the answer to
           advertise the animation defeats the point of resting on the answer.
           It stands in for the play button, which means nothing at rest. */
        bar.insertBefore(runner, bar.firstChild);
      }

      function setArmed(on) {
        if (!runner) return;
        runner.hidden = !on;
        bar.classList.toggle("is-armed", !!on);
        runner.querySelector("[data-runner-label]").textContent =
          hasRun ? "Run it again" : "Watch it run";
      }
      reg.onArm = setArmed;
      setArmed(reg.isArmed ? reg.isArmed() : false);

      if (speed && reg.setRate) {
        speed.value = String(reg.getRate());
        speed.addEventListener("change", function () {
          reg.setRate(parseFloat(speed.value) || 1);
        });
      }

      if (play) {
        play.addEventListener("click", function () {
          /* Sitting on the finished figure, play means run it, not un-pause a
             clock that is already at the end. */
          if (reg.isArmed && reg.isArmed() && reg.run) { hasRun = true; reg.run(); }
          else reg.setPaused(!reg.isPaused());
          paint(reg.now());
        });
      }
      function nudge(d) {
        if (reg.disarm) reg.disarm();
        reg.setPaused(true);
        reg.seek(Math.max(0, Math.min(reg.duration, reg.now() + d)));
        paint(reg.now());
      }
      if (back) back.addEventListener("click", function () { nudge(-1); });
      if (fwd) fwd.addEventListener("click", function () { nudge(1); });

      if (seek) {
        seek.addEventListener("pointerdown", function () {
          dragging = true;
          if (reg.disarm) reg.disarm();
          reg.setPaused(true);
        });
        seek.addEventListener("input", function () {
          reg.seek(seek.value / 1000 * reg.duration);
          paint(reg.now());
        });
        function release() { dragging = false; }
        seek.addEventListener("pointerup", release);
        seek.addEventListener("pointercancel", release);
        seek.addEventListener("blur", release);
      }

      paint(reg.now());
    });
  }

  /* --- GitHub star count ------------------------------------------------- */
  /* The number in the markup is the last one I saw, so the badge is never
     empty or wrong-looking. If the API answers, it wins. If it does not
     (offline, rate-limited, blocked), nothing changes and nothing breaks. */

  function initStars() {
    Array.prototype.slice.call(document.querySelectorAll("[data-gh-stars]")).forEach(function (el) {
      var repo = el.getAttribute("data-gh-stars");
      var out = el.querySelector("[data-gh-stars-count]");
      if (!repo || !out) return;

      fetch("https://api.github.com/repos/" + repo, {
        headers: { Accept: "application/vnd.github+json" }
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d || typeof d.stargazers_count !== "number") return;
          var n = d.stargazers_count;
          out.textContent = n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n);
          el.setAttribute("aria-label", n + " stars on GitHub");
        })
        .catch(function () { /* keep the value already on the page */ });
    });
  }

  /* --- Decision system tabs ---------------------------------------------- */
  /* Each tool keeps its own loop and its own IntersectionObserver, so hiding a
     panel pauses it and showing one resumes it with no wiring here. All this
     has to do is swap panels and tell the newly visible canvas to re-measure,
     since a hidden element reports zero size. */

  function initSystems() {
    /* Two tab boxes now: the live studies, and the drawn walkthroughs down in
       the work section. Each one switches only its own panels. */
    Array.prototype.slice.call(document.querySelectorAll("[data-systems]")).forEach(initTabBox);
  }

  function initTabBox(root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-system]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-system-panel]"));
    if (!tabs.length || !panels.length) return;

    function select(name) {
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-system-panel") !== name;
      });
      tabs.forEach(function (b) {
        var on = b.getAttribute("data-system") === name;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
      });
      window.dispatchEvent(new Event("resize"));
    }

    tabs.forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("data-system")); });
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var i = tabs.indexOf(b);
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        select(next.getAttribute("data-system"));
      });
    });

    /* A link elsewhere on the page that names one of these tabs opens it
       before the browser scrolls, so it never lands on a different study. */
    Array.prototype.slice.call(document.querySelectorAll("a[data-open-tab]")).forEach(function (a) {
      var name = a.getAttribute("data-open-tab");
      var owns = tabs.some(function (b) { return b.getAttribute("data-system") === name; });
      if (owns) a.addEventListener("click", function () { select(name); });
    });
  }

  /* --- Pre-AI / Post-AI --------------------------------------------------- */
  /* The old site, kept verbatim under /pre-ai and shown in a frame. The frame
     is only given a src on first open, so the snapshot costs nothing to anyone
     who never presses the button. */

  function initEra() {
    var group = document.querySelector("[data-era]");
    var viewEl = document.querySelector("[data-era-view]");
    if (!group || !viewEl) return;

    var frame = viewEl.querySelector("[data-era-frame]");
    var btns = Array.prototype.slice.call(group.querySelectorAll("[data-era-set]"));
    var closers = Array.prototype.slice.call(viewEl.querySelectorAll("[data-era-close]"));
    var loaded = false;

    function mark(era) {
      btns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-era-set") === era));
      });
    }

    function show() {
      if (!loaded && frame) { frame.src = "pre-ai/index.html"; loaded = true; }
      viewEl.hidden = false;
      document.body.style.overflow = "hidden";
      mark("pre");
    }
    function hide() {
      viewEl.hidden = true;
      document.body.style.overflow = "";
      mark("post");
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        b.getAttribute("data-era-set") === "pre" ? show() : hide();
      });
    });
    closers.forEach(function (b) { b.addEventListener("click", hide); });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !viewEl.hidden) hide();
    });

    mark("post");
  }

  /* --- Blackboard: the two pictures from the maths degree ---------------- */
  /* The snake lemma is drawn as the chase it actually is. The connecting map
     is not decoration on the diagram, it is the route you walk to build it:
     down into C, back along the surjection to B, across by b, back along the
     injection to A', out to the cokernel. Stroke that path and you have the
     map; the lemma's real content is that it is well defined and that the
     resulting six-term sequence is exact, which a drawing cannot show.
       The Lebesgue panel is the other half of the education. The function has
     two humps on purpose: a level set of it is two intervals, which is the
     case that makes cutting the domain awkward and cutting the range not care.
     Both scenes are drawn from the same layout maths at any width, so nothing
     here has a fixed pixel size. */

  function initBlackboard() {
    var root = document.querySelector("[data-blackboard]");
    if (!root) return;

    var canvas = root.querySelector("[data-bb-canvas]");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");

    var caption = root.querySelector("[data-bb-caption]");
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-bb-tab]"));
    var pauseBtn = root.querySelector("[data-bb-pause]");
    var panel = root.querySelector("#bb-panel");

    var W = 0, H = 0, dpr = 1, C = {};
    var scene = "snake";
    var start = 0, raf = 0, onScreen = false, lastCap = "";
    /* Paused keeps the frame it stopped on, so the reader can hold a stage of
       the chase still and actually read it. Elapsed is carried across the
       pause so resuming continues rather than restarting. */
    var paused = false, heldAt = 0;

    var DUR = { snake: 9000, lebesgue: 10000 };
    var HOLD = 2200;

    function readColours() {
      var cs = getComputedStyle(document.documentElement);
      function v(n, f) { return (cs.getPropertyValue(n) || "").trim() || f; }
      C.brand = v("--brand", "#47515f");
      C.strong = v("--brand-strong", "#2a323c");
      C.ink = v("--ink", "#12161c");
      C.muted = v("--ink-muted", "#59636f");
      C.faint = v("--ink-faint", "#8b96a3");
      C.line = v("--line", "#dfe2e7");
      C.surface = v("--bg-elevated", "#ffffff");
    }

    function rgba(hex, a) {
      hex = (hex || "").replace("#", "");
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex, 16);
      if (isNaN(n)) return "rgba(71,81,95," + a + ")";
      return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")";
    }

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      if (!r.width) return false;
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      return true;
    }

    function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
    function ease(x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
    /* Sub-window of the overall progress, eased: lets each phase be written as
       "from here to here" instead of arithmetic at every call site. */
    function seg(p, a, b) { return ease(clamp((p - a) / (b - a), 0, 1)); }

    function say(text) {
      if (!caption || text === lastCap) return;
      caption.textContent = text;
      lastCap = text;
    }

    /* ---- shared drawing ------------------------------------------------- */

    function arrow(x1, y1, x2, y2, alpha, colour, head) {
      if (alpha <= 0.001) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      if (head !== false) {
        var a = Math.atan2(y2 - y1, x2 - x1);
        var s = Math.max(5, Math.min(7, W / 110));
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42));
        ctx.lineTo(x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42));
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function label(text, x, y, alpha, colour, px, italic) {
      if (alpha <= 0.001) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = colour;
      ctx.font = (italic ? "italic " : "") + px + "px " + (italic
        ? "Georgia, 'Times New Roman', serif"
        : "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    /* ---- scene: snake lemma --------------------------------------------- */

    function drawSnake(p) {
      var padX = Math.max(26, W * 0.055);
      var padY = Math.max(22, H * 0.09);
      var iw = W - 2 * padX;
      var ih = H - 2 * padY;

      var col = [padX + iw * 0.24, padX + iw * 0.5, padX + iw * 0.76];
      var zeroL = padX + iw * 0.015;
      var zeroR = padX + iw * 0.985;
      var row = [padY, padY + ih * 0.34, padY + ih * 0.66, padY + ih];

      var fo = Math.max(11, Math.min(15, W / 42));   // object labels
      var fm = Math.max(9, Math.min(12, W / 54));    // map labels
      /* An inset has to stay under half the distance it sits in. Let it past
         that and the arrow it leaves room for comes out with negative length,
         which on a narrow canvas draws the arrowhead on the wrong end and
         quietly reverses the map. */
      var spanX = col[1] - col[0];
      var spanY = Math.min(row[1] - row[0], row[2] - row[1]);
      var gapX = Math.min(Math.max(20, iw * 0.055), spanX * 0.32);
      var gapY = Math.min(Math.max(13, ih * 0.075), spanY * 0.32);

      var rowsIn = seg(p, 0.00, 0.20);   // the two exact rows
      var vertIn = seg(p, 0.14, 0.30);   // a, b, c
      var kcIn   = seg(p, 0.28, 0.46);   // kernels and cokernels
      var snakeP = seg(p, 0.48, 0.90);   // the chase itself

      /* the two exact rows, and the vertical maps between them */
      [1, 2].forEach(function (r) {
        var y = row[r];
        var prime = r === 2 ? "′" : "";
        arrow(zeroL + 7, y, col[0] - gapX, y, rowsIn, rgba(C.faint, 0.9));
        label("0", zeroL, y, rowsIn, C.faint, fo);
        arrow(col[0] + gapX, y, col[1] - gapX, y, rowsIn, rgba(C.muted, 0.9));
        arrow(col[1] + gapX, y, col[2] - gapX, y, rowsIn, rgba(C.muted, 0.9));
        arrow(col[2] + gapX, y, zeroR - 7, y, rowsIn, rgba(C.faint, 0.9));
        label("0", zeroR, y, rowsIn, C.faint, fo);
        ["A", "B", "C"].forEach(function (nm, i) {
          label(nm + prime, col[i], y, rowsIn, C.ink, fo, true);
        });
      });

      ["a", "b", "c"].forEach(function (nm, i) {
        arrow(col[i], row[1] + gapY, col[i], row[2] - gapY, vertIn, rgba(C.muted, 0.9));
        label(nm, col[i] - Math.max(9, fm * 0.9), (row[1] + row[2]) / 2, vertIn, C.muted, fm, true);
      });

      /* kernels sit above their row, cokernels below theirs */
      ["ker", "coker"].forEach(function (kind) {
        var top = kind === "ker";
        var y = top ? row[0] : row[3];
        var from = top ? row[1] : row[2];
        ["a", "b", "c"].forEach(function (nm, i) {
          label(kind + " " + nm, col[i], y, kcIn, C.muted, fm + 1, true);
          if (top) arrow(col[i], y + gapY, col[i], from - gapY, kcIn, rgba(C.faint, 0.85));
          else arrow(col[i], from + gapY, col[i], y - gapY, kcIn, rgba(C.faint, 0.85));
        });
        var w = Math.min(Math.max(26, iw * 0.07), spanX * 0.32);
        arrow(col[0] + w, y, col[1] - w, y, kcIn, rgba(C.faint, 0.85));
        arrow(col[1] + w, y, col[2] - w, y, kcIn, rgba(C.faint, 0.85));
      });

      /* The chase. Each vertex is a real step in constructing the connecting
         map. The rest of the proof — that it does not depend on the lift, that
         it is a homomorphism, that the six-term sequence is exact — is not in
         the picture, and the caption does not pretend otherwise. */
      var pts = [
        [col[2], row[0] + gapY],       // pick an element of ker c
        [col[2], row[1] - gapY * 0.2], // read it as an element of C
        [col[1], row[1] + gapY * 0.2], // lift along B onto C
        [col[1], row[2] - gapY * 0.2], // push it down by b
        [col[0], row[2] + gapY * 0.2], // it lands in the image of A' in B'
        [col[0], row[3] - gapY]        // project to coker a
      ];

      var len = 0, i;
      for (i = 1; i < pts.length; i++) {
        len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      }

      if (snakeP > 0) {
        ctx.save();
        ctx.lineWidth = Math.max(2.2, W / 340);
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.strokeStyle = C.brand;
        ctx.shadowColor = rgba(C.brand, 0.35);
        ctx.shadowBlur = 10;
        ctx.setLineDash([len, len]);
        ctx.lineDashOffset = len * (1 - snakeP);
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        var r = Math.max(8, iw * 0.022);
        for (i = 1; i < pts.length - 1; i++) {
          ctx.arcTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r);
        }
        ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
        ctx.stroke();
        ctx.restore();
      }

      /* Without a head the path reads as a connection rather than a map, and
         the still frame has no motion to imply which way it runs. */
      if (snakeP > 0.9) {
        var hd = clamp((snakeP - 0.9) / 0.1, 0, 1);
        var tip = pts[pts.length - 1];
        var hs = Math.max(6, Math.min(9, W / 95));
        ctx.save();
        ctx.globalAlpha = hd;
        ctx.fillStyle = C.brand;
        ctx.beginPath();
        ctx.moveTo(tip[0], tip[1]);
        ctx.lineTo(tip[0] - hs * 0.55, tip[1] - hs);
        ctx.lineTo(tip[0] + hs * 0.55, tip[1] - hs);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      var dIn = seg(p, 0.86, 0.97);
      label("δ", (col[1] + col[2]) / 2 + 4, (row[1] + row[2]) / 2 - gapY * 0.9,
            dIn, C.strong, fo + 2, true);

      if (p < 0.2) say("Two exact rows, a map between them at every spot, and every square commutes \u2014 that last part is what makes the rest work.");
      else if (p < 0.46) say("Take kernels upward and cokernels downward. Nothing yet connects the top row to the bottom one.");
      else if (p < 0.88) say("The chase: start in ker c, read it in C, lift along B → C, push down by b, land in the image of A′, project to coker a.");
      else say("That path is δ, and it makes ker a → ker b → ker c → coker a → coker b → coker c exact. The snake lemma.");
    }

    /* ---- scene: Riemann against Lebesgue -------------------------------- */

    /* Two humps, the taller one on the right: a mid superlevel set is two
       disjoint intervals, which is the only reason this comparison says
       anything. The slabs below stack { f >= t } as t rises — the layer cake —
       so the caption must talk about how much domain sits above a level, not
       about which x land inside a band. Those are different sets. */
    function f(x) {
      var g1 = Math.exp(-Math.pow((x - 0.30) / 0.125, 2));
      var g2 = Math.exp(-Math.pow((x - 0.70) / 0.155, 2));
      return 0.60 * g1 + 0.88 * g2;
    }
    var FMAX = 0.96;

    /* Maximal intervals of { x : f(x) >= t }, found by scanning. Cheap, and it
       stays correct if the function above is ever changed. */
    function preimage(t) {
      var N = 520, out = [], open = -1;
      for (var i = 0; i <= N; i++) {
        var x = i / N;
        if (f(x) >= t) { if (open < 0) open = x; }
        else if (open >= 0) { out.push([open, (i - 1) / N]); open = -1; }
      }
      if (open >= 0) out.push([open, 1]);
      return out;
    }

    function drawLebesgue(p, staticMode) {
      var padL = Math.max(30, W * 0.07);
      var padR = Math.max(18, W * 0.04);
      var padT = Math.max(20, H * 0.10);
      var padB = Math.max(34, H * 0.20);
      var pw = W - padL - padR;
      var ph = H - padT - padB;
      var fs = Math.max(9, Math.min(12, W / 56));

      function X(x) { return padL + x * pw; }
      function Y(v) { return padT + ph * (1 - v / FMAX); }

      var riem = seg(p, 0.04, 0.42);
      var fade = seg(p, 0.46, 0.54);          // strips hand over to slabs
      var leb  = seg(p, 0.52, 0.86);
      var mark = seg(p, 0.80, 0.96);          // the highlighted level set

      /* Reduced motion gets one frame, and one frame of only the Lebesgue end
         state would drop half of a panel called "Riemann vs Lebesgue". Keep
         both partitions up, with the strips stepped back so the slabs read. */
      if (staticMode) { riem = 1; fade = 0; leb = 1; mark = 1; }

      /* axes */
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = rgba(C.line, 1);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + ph);
      ctx.lineTo(padL + pw, padT + ph);
      ctx.stroke();
      ctx.restore();

      /* Riemann: cut the domain into strips */
      if (riem > 0 && fade < 1) {
        var N = 30;
        ctx.save();
        ctx.globalAlpha = staticMode ? 0.4 : 1 - fade;
        for (var i = 0; i < N; i++) {
          if (riem < i / N) break;
          var x0 = i / N, x1 = (i + 1) / N;
          var h = f((x0 + x1) / 2);
          ctx.fillStyle = rgba(C.brand, 0.16);
          ctx.strokeStyle = rgba(C.brand, 0.42);
          ctx.lineWidth = 0.7;
          var rx = X(x0), ry = Y(h), rw = X(x1) - X(x0), rh = padT + ph - Y(h);
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeRect(rx, ry, rw, rh);
        }
        ctx.restore();
      }

      /* Lebesgue: cut the range, and measure what maps into each slab */
      if (leb > 0) {
        var M = 11;
        ctx.save();
        ctx.globalAlpha = leb;
        for (var j = 0; j < M; j++) {
          var lo = (j / M) * FMAX, hi = ((j + 1) / M) * FMAX;
          if (leb < j / M) break;
          var bars = preimage(lo);
          ctx.fillStyle = rgba(C.brand, 0.10 + 0.16 * (j / M));
          ctx.strokeStyle = rgba(C.brand, 0.40);
          ctx.lineWidth = 0.7;
          for (var k = 0; k < bars.length; k++) {
            var bx = X(bars[k][0]), bw = X(bars[k][1]) - X(bars[k][0]);
            var by = Y(hi), bh = Y(lo) - Y(hi);
            if (bw <= 0.5) continue;
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeRect(bx, by, bw, bh);
          }
        }
        ctx.restore();
      }

      /* the function itself, always on top */
      ctx.save();
      ctx.strokeStyle = C.strong;
      ctx.lineWidth = Math.max(1.8, W / 420);
      ctx.beginPath();
      for (var s = 0; s <= 300; s++) {
        var xx = s / 300;
        if (s === 0) ctx.moveTo(X(xx), Y(f(xx))); else ctx.lineTo(X(xx), Y(f(xx)));
      }
      ctx.stroke();
      ctx.restore();

      /* one level, and the set that lands above it */
      if (mark > 0) {
        var t = 0.42;
        ctx.save();
        ctx.globalAlpha = mark;
        ctx.strokeStyle = C.strong;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padL, Y(t));
        ctx.lineTo(padL + pw, Y(t));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = C.muted;
        ctx.font = "italic " + fs + "px Georgia, 'Times New Roman', serif";
        ctx.fillText("t", padL - 6, Y(t));

        var iv = preimage(t);
        ctx.strokeStyle = C.brand;
        ctx.lineWidth = Math.max(3, W / 300);
        ctx.lineCap = "round";
        for (var m = 0; m < iv.length; m++) {
          ctx.beginPath();
          ctx.moveTo(X(iv[m][0]), padT + ph + 9);
          ctx.lineTo(X(iv[m][1]), padT + ph + 9);
          ctx.stroke();
        }
        ctx.textAlign = "center";
        ctx.fillStyle = C.strong;
        ctx.font = "italic " + fs + "px Georgia, 'Times New Roman', serif";
        ctx.fillText("{ x : f(x) ≥ t }  —  two intervals, one measure",
                     padL + pw / 2, padT + ph + 25);
        ctx.restore();
      }

      if (staticMode) say("Riemann cuts the domain into vertical strips, one height each. Lebesgue cuts the range into slabs and measures how much of the domain sits above each level. Same area, different partition.");
      else if (p < 0.44) say("Riemann cuts the domain: thin vertical strips, one height each, summed left to right.");
      else if (p < 0.78) say("Lebesgue cuts the range instead. Each slab asks how much of the domain sits above that level.");
      else say("The answer can be two intervals, or worse, and it never mattered — all the method needs is their measure.");
    }

    /* ---- loop ------------------------------------------------------------ */

    function frame(now) {
      raf = 0;
      if (!onScreen) return;
      if (!size()) { raf = requestAnimationFrame(frame); return; }
      readColours();

      if (!start) start = now - heldAt;
      var cycle = DUR[scene] + HOLD;
      var p = clamp(((now - start) % cycle) / DUR[scene], 0, 1);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (scene === "snake") drawSnake(p); else drawLebesgue(p);
      ctx.restore();

      raf = requestAnimationFrame(frame);
    }

    function still() {
      if (!size()) return;
      readColours();
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (scene === "snake") drawSnake(1); else drawLebesgue(1, true);
      ctx.restore();
    }

    function run() {
      if (prefersReduced()) { still(); return; }
      if (paused) return;
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function setPaused(next) {
      paused = next;
      if (paused) {
        heldAt = start ? (performance.now() - start) % (DUR[scene] + HOLD) : 0;
        stop();
      } else {
        start = 0;
        run();
      }
      if (pauseBtn) {
        pauseBtn.setAttribute("aria-pressed", String(paused));
        pauseBtn.textContent = paused ? "Play" : "Pause";
      }
    }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    function select(name) {
      scene = name;
      start = 0;
      heldAt = 0;
      lastCap = "";
      canvas.setAttribute("aria-label", name === "snake"
        ? "Snake lemma diagram. Two exact rows, A to B to C and A-prime to B-prime to C-prime, with vertical maps a, b and c between them. Kernels of a, b and c sit above the first row, cokernels below the second. A highlighted path runs from ker c down into C, back along B, down by b into B-prime, back along A-prime, and out into coker a: this is the connecting map delta."
        : "A curve with two humps. The same area is cut two ways: vertical strips over the domain for Riemann, and horizontal slabs over the range for Lebesgue, with the set of x above one marked level shown on the axis as two separate intervals.");
      tabs.forEach(function (b) {
        var on = b.getAttribute("data-bb-tab") === name;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && panel) panel.setAttribute("aria-labelledby", b.id);
      });
      if (prefersReduced()) still(); else run();
    }

    function syncPauseVisibility() {
      if (pauseBtn) pauseBtn.hidden = prefersReduced();
    }

    tabs.forEach(function (b) {
      b.addEventListener("click", function () { select(b.getAttribute("data-bb-tab")); });
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var i = tabs.indexOf(b);
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        select(next.getAttribute("data-bb-tab"));
      });
    });

    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () { setPaused(!paused); });
    }

    window.addEventListener("resize", function () {
      if (prefersReduced()) still();
    });
    reduceMotion.addEventListener("change", function () {
      stop();
      syncPauseVisibility();
      if (prefersReduced()) still(); else run();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          onScreen = e.isIntersecting;
          if (onScreen) { start = 0; run(); } else stop();
        });
      }, { threshold: 0.2 }).observe(root);
    } else {
      onScreen = true;
      run();
    }

    syncPauseVisibility();
    select("snake");
  }

  /* --- Small bits ------------------------------------------------------- */

  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* --- Boot ------------------------------------------------------------- */

  /* --- Getting the page ready for paper -------------------------------- */

  /* Three things go wrong on the way to a printer, and one flag fixes all
     of them.

     A canvas is a bitmap: it keeps the colours it was painted with. Print
     media swaps every ink token to black on white, but that changes no
     attribute any canvas observes, so a page printed from the dark theme
     put near-white lines on white paper -- measured at 42% of the routing
     diagram's pixels.

     A study whose tab was never opened was never painted at all. The print
     stylesheet reveals those panels, but their modules stop while hidden
     (boot() calls resize(), which returns false on a zero-sized box), so
     they printed blank.

     And the counters animate when they finally become visible, so a band
     revealed at print time could be caught mid-count -- 85% printed as 84%.

     Flipping data-print is enough for the canvases: every module already
     observes it and answers by re-reading the tokens, booting if it never
     booted, and repainting. The counters are snapped directly, since the
     markup carries the true value and nothing should ever print a number
     the author did not write. */
  function initPrintReady() {
    var root = document.documentElement;

    function snapCounters() {
      document.querySelectorAll("[data-count]").forEach(function (el) {
        var n = el.getAttribute("data-count");
        if (n === null) return;
        el.textContent = n + (el.getAttribute("data-suffix") || "");
      });
    }

    function on() { snapCounters(); root.setAttribute("data-print", "1"); }
    function off() { root.removeAttribute("data-print"); }

    window.addEventListener("beforeprint", on);
    window.addEventListener("afterprint", off);

    /* Print-preview paths that never fire beforeprint still flip the media
       query. */
    var mq = window.matchMedia && window.matchMedia("print");
    if (mq && mq.addEventListener) {
      mq.addEventListener("change", function (e) { if (e.matches) on(); else off(); });
    }
  }

  function init() {
    initTheme();
    initScrollChrome();
    initNavToggle();
    initReveal();
    initTimeline();
    initCounters();
    initSpotlight();
    initSectionTracking();
    initRouting();
    initPricing();
    initContracts();
    initForecast();
    initCapacity();
    initAgents();
    initSystems();
    initTransport();
    initEra();
    initBlackboard();
    initYear();
    initStars();
    initPrintReady();

    /* LAST, deliberately. This tells the head-script watchdog that the reveal
       styles now have something to undo them, so it leaves the "js" class
       alone. Set first -- as it was -- it disarmed the watchdog before the
       work it guards had happened, so any throw in the calls above (an
       unavailable 2d context is enough) left .js in place with nothing to
       remove it: the revealed content stayed invisible and the study panels
       stayed shut behind tabs that no longer switched. Set last, a partial
       boot fails the way it is supposed to. */
    document.documentElement.setAttribute("data-booted", "1");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
