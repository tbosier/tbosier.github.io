/* Share an essay: the system share sheet on phones, the clipboard elsewhere.
   The link shared is the canonical one, never the address bar. */
(function () {
  "use strict";
  var btn = document.querySelector("[data-share]");
  var status = document.querySelector("[data-share-status]");
  if (!btn) return;
  var canon = document.querySelector('link[rel="canonical"]');
  var url = canon ? canon.href : location.href;
  var coarse = false;
  try { coarse = matchMedia("(pointer: coarse)").matches; } catch (e) {}

  function say(text) { if (status) status.textContent = text; }

  function copy() {
    var fail = function () { say("copy this link: " + url); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { say("link copied"); }, fail);
    } else {
      fail();
    }
  }

  btn.addEventListener("click", function () {
    if (coarse && navigator.share) {
      /* Closing the share sheet is a choice, not a failure. Anything else
         falls back to the clipboard. */
      navigator.share({ title: document.title, url: url }).catch(function (e) {
        if (!e || e.name !== "AbortError") copy();
      });
      return;
    }
    copy();
  });
})();
