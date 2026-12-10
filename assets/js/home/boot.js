/* Run the carrier and draw the home page: the default history on load, a
   random one on "Draw another history", and a redraw at the new width after
   a resize or a change to reduced motion. The drawing itself is
   assets/js/home/sequence.js.

   The page's name and links are static markup in index.html, so they show
   before the engine runs and stay if a script fails to load or throws. */
(function () {
  "use strict";
  var host = document.querySelector("[data-host]");
  if (!host) return;
  var fallback = host.innerHTML;

  function fail(e) {
    if (window.console && e) console.error(e);
    host.innerHTML = fallback;
    /* The lede says the numbers were just computed; here they were not. */
    var p = host.querySelector(".sh-lede");
    if (!p) { p = document.createElement("p"); host.appendChild(p); }
    p.className = "sh-lede sh-fail";
    p.textContent = "This page draws an invented trucking carrier, computed in the browser, and it did not load in this one.";
  }

  if (!window.System || !window.Mocks || !Mocks.shown) { fail(); return; }
  var design = Mocks.shown, seed = System.DEFAULT_SEED, run = null, good = null, busy = false;

  /* Redraws replace the markup; put focus back on the same control so a
     keyboard user is not dropped to the top. Several controls share a label
     ("Run again"), so the key also counts which one it is. */
  var FOCUSABLE = "a, button, summary, input, select, [tabindex]";
  function baseKey(el) { return [el.tagName, el.getAttribute("href") || "", el.textContent.trim()].join("|"); }
  function focusKey(el) {
    var k = baseKey(el), n = 0;
    Array.prototype.some.call(host.querySelectorAll(FOCUSABLE), function (o) {
      if (o === el) return true;
      if (baseKey(o) === k) n++;
      return false;
    });
    return k + "|" + n;
  }

  /* where: the focused control's key and screen position, if the caller took
     them before changing it. */
  function render(where) {
    var active = document.activeElement && host.contains(document.activeElement) ? document.activeElement : null;
    var had = where ? where.had : active ? focusKey(active) : "";
    var top = where ? where.top : active ? active.getBoundingClientRect().top : 0;
    if (typeof design.stop === "function") {
      try { design.stop(host); } catch (e) { if (window.console) console.error(e); }
    }
    /* Hold the height while the markup is replaced, so the scroll position
       is not clamped to a momentarily short page. */
    host.style.minHeight = host.offsetHeight + "px";
    try {
      if (!run) run = System.run(seed);
      design.draw(host, run);
      good = run;
    } catch (e) {
      if (window.console) console.error(e);
      /* A drawing that threw partway may have started frames and observers. */
      try { design.stop(host); } catch (e2) { if (window.console) console.error(e2); }
      /* A new history that fails goes back to the last one that drew. */
      var drawn = false;
      if (good && good !== run) {
        run = good;
        try { design.draw(host, run); drawn = true; } catch (e3) {
          try { design.stop(host); } catch (e4) { if (window.console) console.error(e4); }
        }
      }
      host.style.minHeight = "";
      if (!drawn) { fail(e); return; }
    }
    host.style.minHeight = "";
    if (had) {
      var again = Array.prototype.find.call(host.querySelectorAll(FOCUSABLE), function (el) { return focusKey(el) === had; });
      /* A control the new drawing hides (replay under reduced motion) hands
         focus to its section. */
      if (again && !again.getClientRects().length) {
        again = again.closest("section");
        if (again && !again.hasAttribute("tabindex")) again.setAttribute("tabindex", "-1");
      }
      if (again) {
        again.focus({ preventScroll: true });
        /* Keep the control where the reader last saw it. */
        window.scrollBy(0, again.getBoundingClientRect().top - top);
      }
    }
  }

  host.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-redraw]");
    if (!b || busy) return;
    var a = new Uint32Array(1);
    crypto.getRandomValues(a);
    seed = a[0] % 2000000000;
    run = null;
    /* The engine takes a moment; say so first, and let that paint. */
    busy = true;
    var where = document.activeElement === b ? { had: focusKey(b), top: b.getBoundingClientRect().top } : null;
    b.textContent = "Drawing a new history";
    b.setAttribute("aria-busy", "true");
    requestAnimationFrame(function () {
      setTimeout(function () { busy = false; render(where); }, 0);
    });
  });

  /* sequence.js asks for this when reduced motion is switched on or off. */
  host.addEventListener("sh-motion", function (e) { e.preventDefault(); render(); });

  var t = 0, lastW = window.innerWidth;
  window.addEventListener("resize", function () {
    clearTimeout(t);
    t = setTimeout(function () {
      /* Phones fire resize when the address bar hides; redraw only on a real width change. */
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      render();
    }, 200);
  });

  /* Let the static name and links paint first; the engine takes a moment. */
  if (document.visibilityState === "hidden" || !window.requestAnimationFrame) setTimeout(render, 0);
  else requestAnimationFrame(function () { setTimeout(render, 0); });
})();
