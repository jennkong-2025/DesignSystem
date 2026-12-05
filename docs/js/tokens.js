/*
 * Tokens pages: search and style/variant toggles for the Icons and Illustrations libraries.
 */
(function () {
  "use strict";

  function setPressed(buttons, active) {
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === active)); });
  }

  // Shared search: hides tiles whose name (and keyword tags) don't match, then empty groups.
  function wireSearch(lib, noun) {
    var input = lib.querySelector("[data-lib-search]");
    var status = lib.querySelector("[data-lib-status]");
    var empty = lib.querySelector(".lib-empty");
    var tiles = [].slice.call(lib.querySelectorAll("[data-name]"));
    function run() {
      var q = input.value.toLowerCase().trim();
      var shown = 0;
      tiles.forEach(function (t) {
        var hay = t.getAttribute("data-name") + " " + (t.getAttribute("data-tags") || "");
        var hit = !q || hay.indexOf(q) !== -1;
        t.hidden = !hit;
        if (hit) shown++;
      });
      lib.querySelectorAll("[data-lib-sub]").forEach(function (s) {
        s.hidden = !s.querySelector("[data-name]:not([hidden])");
      });
      lib.querySelectorAll("[data-lib-group]").forEach(function (g) {
        g.hidden = !g.querySelector("[data-name]:not([hidden])");
      });
      empty.hidden = shown > 0;
      status.textContent = q ? shown + " " + noun + (shown === 1 ? "" : "s") + " shown" : "";
    }
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; run(); } });
  }

  var iconLib = document.querySelector("[data-icon-lib]");
  if (iconLib) {
    wireSearch(iconLib, "icon");
    var styleButtons = [].slice.call(iconLib.querySelectorAll("[data-icon-style]"));
    styleButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        var style = b.getAttribute("data-icon-style");
        setPressed(styleButtons, b);
        iconLib.querySelectorAll("img[data-icon]").forEach(function (img) {
          var tile = img.closest("[data-name]");
          var use = style === "bold" && tile.hasAttribute("data-no-bold") ? "regular" : style === "regular" && tile.hasAttribute("data-no-regular") ? "bold" : style;
          img.src = "assets/images/icons/" + use + "/" + img.getAttribute("data-icon") + ".svg";
        });
      });
    });
  }

  var illusLib = document.querySelector("[data-illus-lib]");
  if (illusLib) {
    wireSearch(illusLib, "illustration");
    var variantButtons = [].slice.call(illusLib.querySelectorAll("[data-illus-variant]"));
    variantButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-illus-variant");
        setPressed(variantButtons, b);
        illusLib.setAttribute("data-variant", v);
        illusLib.querySelectorAll("img[data-illus]").forEach(function (img) {
          img.src = "assets/images/illustrations/" + v + "/" + img.getAttribute("data-illus") + ".svg";
        });
      });
    });
  }
})();
