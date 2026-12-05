/*
 * Shared site shell for the component pages: header, sidebar, footer, and previous/next links.
 * Edit this one file to change navigation on every page.
 *
 * To add a page: copy an existing category page, change its <body data-page="..."> and content,
 * then add an entry to PAGES below (file, title, and its subsection ids and labels).
 */
(function () {
  "use strict";

  var PAGES = [
    { id: "atoms", file: "atoms.html", title: "Atoms", subs: [["icon-container", "Icon container"], ["divider", "Divider"], ["illustration-container", "Illustration container"]] },
    { id: "avatar", file: "avatar.html", title: "Avatar", subs: [["avatar-types", "Avatar"], ["dot-mark", "Dot"]] },
    { id: "badges", file: "badges.html", title: "Badges", subs: [["badge-verified", "Badge Verified"], ["badge-notification", "Badge Notification"]] },
    { id: "buttons", file: "buttons.html", title: "Buttons", subs: [["button", "Button"], ["button-groups", "Button group"], ["button-stack", "Button stack"], ["icon-buttons", "Icon button"], ["text-links", "Text link"], ["menu-button", "Menu button"], ["segmented-control", "Segmented control"]] },
    { id: "feedback", file: "banners.html", title: "Banners", subs: [["page-banners", "Page banner"], ["inline-banners", "Inline banner"], ["toasts", "Toast"], ["banner-guidance", "Which banner to use"]] },
    { id: "forms", file: "forms.html", title: "Inputs & forms", subs: [["form-info", "Form info"], ["text-field", "Text field"], ["text-area", "Text Area"], ["dropdown", "Dropdown"], ["dropdown-menu", "Dropdown menu"], ["search-field", "Search Field"], ["date-input", "Date Input"], ["calendar", "Calendar"], ["phone-input", "Phone Input"], ["radio-button", "Radio Button"], ["checkbox", "Checkbox"], ["slider", "Slider"], ["star-rating", "Star rating"], ["sms-verification", "SMS Verification"], ["payment", "Payment"]] },
    { id: "cards", file: "cards.html", title: "Cards", subs: [["card-base", "Card Base"], ["get-care-card", "Get Care Card"], ["action-center-card", "Action Center Card"], ["status-card", "Status Card"], ["service-card", "Service Card"], ["preview-card", "Preview Card"], ["confirmation-card", "Confirmation Card"]] },
    { id: "chips", file: "chips.html", title: "Chips", subs: [["chip-static", "Chip Static"], ["chip-static-row", "Chip Static Row"], ["chip-interactive", "Chip Interactive"], ["chip-appointment", "Chip Appointment"]] },
    { id: "lists", file: "lists.html", title: "Lists", subs: [["list-items", "List item"], ["list-group", "List Group"], ["accordions", "Accordion"], ["timelines", "Timeline"], ["promo-bullets", "Promo bullets"], ["detail-lists", "Detail List"]] },
    { id: "navigation", file: "navigation.html", title: "Navigation", subs: [["bottom-tab-bar", "Bottom tab bar"], ["top-nav", "Top Nav"], ["secondary-nav", "Secondary nav"], ["profile-header", "Profile Header"], ["page-tab", "Page Tab"], ["footer-nav", "Footer"]] },
    { id: "messaging", file: "messaging.html", title: "Messaging", subs: [["timestamp", "Timestamp"], ["system-message", "System Message"], ["chat-input", "Chat input"], ["jump-to-latest", "Jump to Latest"], ["response", "Response"], ["attachments", "Attachments"], ["follow-up-prompts", "Follow-up prompts"], ["quick-reply", "Quick Reply"], ["multi-select-reply", "Multi-select Reply"], ["disclaimer", "Disclaimer"]] },
    { id: "patterns", file: "patterns.html", title: "Patterns", subs: [] },
    { id: "tokens", file: "tokens.html", title: "Tokens", subs: [] }
  ];

  // Tokens has its own sidebar: the index (tokens.html) plus one page per foundation.
  var TOKEN_PAGES = [
    { id: "tokens-typography", file: "tokens-typography.html", title: "Typography", subs: [["type-gallery", "Gallery"], ["type-scale", "Type scale"]] },
    { id: "tokens-colors", file: "tokens-colors.html", title: "Colors", subs: [["color-structure", "Three-layered structure"], ["color-primitives", "Primitives"], ["color-semantic", "Semantic"], ["color-combinations", "Accessible combinations"], ["color-gradients", "Gradients"]] },
    { id: "tokens-elevation", file: "tokens-elevation.html", title: "Elevation", subs: [["elevation-levels", "Levels"]] },
    { id: "tokens-spacing", file: "tokens-spacing.html", title: "Spacing", subs: [["spacing-scale", "Spacing scale"], ["spacing-usage", "Usage guidelines"]] },
    { id: "tokens-illustrations", file: "tokens-illustrations.html", title: "Illustrations", subs: [["illustration-style", "Color and style"], ["illustration-library", "Library"]] },
    { id: "tokens-icons", file: "tokens-icons.html", title: "Icons", subs: [["icon-guidelines", "Guidelines"], ["icon-how-to", "Using icons in Figma"], ["icon-library", "Library"]] }
  ];

  // Brand Assets has its own sidebar too; the header link opens its first page.
  var BRAND_PAGES = [
    { id: "logos", file: "logos.html", title: "Logos", subs: [["brand-logo", "Brand logo"], ["brand-logo-mark", "Brand logo mark"], ["logo-example-usage", "Logo example usage"]] },
    { id: "doctor-profile-images", file: "doctor-profile-images.html", title: "Doctor profile images", subs: [["doctor-image-guidelines", "Guidelines"], ["doctor-image-library", "Library"]] }
  ];

  // Header links: [label, href, page id that marks it current]
  var TOP_LINKS = [
    ["Components", "index.html", "home"],
    ["Brand Assets", "logos.html", "brand"],
    ["Patterns", "patterns.html", "patterns"],
    ["Tokens", "tokens.html", "tokens"]
  ];

  var current = document.body.getAttribute("data-page") || "home";
  if (current === "tokens" && /^#color-/.test(location.hash)) { location.replace("tokens-colors.html" + location.hash); return; }

  // Old single-page links (index.html#buttons, index.html#checkbox) go to the page that now holds them.
  if (current === "home" && location.hash) {
    var target = location.hash.slice(1);
    var owner = PAGES.find(function (p) {
      return p.id === target || p.subs.some(function (s) { return s[0] === target; });
    });
    if (owner) { location.replace(owner.file + (owner.id === target ? "" : "#" + target)); return; }
  }
  var isTokensPage = current === "tokens" || TOKEN_PAGES.some(function (p) { return p.id === current; });
  var isBrandPage = BRAND_PAGES.some(function (p) { return p.id === current; });
  var isComponentPage = current !== "home" && current !== "patterns" && !isTokensPage && !isBrandPage;
  // Which sidebar this page gets: its pages, heading link, and labels.
  var SECTION = isTokensPage ? { pages: TOKEN_PAGES, title: "Tokens", href: "tokens.html", index: "tokens", label: "Tokens index", filter: "Filter tokens pages", empty: "No tokens pages match." }
    : isBrandPage ? { pages: BRAND_PAGES, title: "Brand Assets", href: "logos.html", index: null, label: "Brand Assets index", filter: "Filter brand assets", empty: "No brand assets match." }
    : null;

  function esc(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function header() {
    var links = TOP_LINKS.map(function (l) {
      var on = l[2] === current || (l[2] === "home" && isComponentPage) || (l[2] === "tokens" && isTokensPage) || (l[2] === "brand" && isBrandPage);
      return '<a href="' + l[1] + '"' + (on ? ' aria-current="page"' : "") + ">" + esc(l[0]) + "</a>";
    }).join("");
    return '<header class="topbar" data-od-id="top-navigation"><div class="topbar-inner">' +
      '<div class="brand-group"><a class="brand" href="index.html" data-od-id="brand-lockup"><img src="assets/images/02da3584e4.svg" alt="Included Health"><span>Anatomy Design System</span></a>' +
      '<a class="source-link header-figma" href="https://www.figma.com/design/VT79VSlhYlpl0g2JS9vLKt/Anatomy--IH-Design-System?m=auto" target="_blank" rel="noopener" aria-label="Open the Anatomy Figma file (opens in a new tab)" title="Open the Anatomy Figma file" data-od-id="header-figma-link"><img src="assets/images/figma-logo.webp" alt=""></a></div>' +
      '<nav class="top-links" id="top-links" aria-label="Primary">' + links +
      '<a class="nav-page-link" href="foundations.html" data-od-id="nav-foundations-link">Foundations</a></nav>' +
      '<button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="top-links">Menu</button>' +
      "</div></header>";
  }

  // Pages reached from the header instead of the sidebar.
  var HEADER_ONLY = { patterns: true, tokens: true };

  function sidebar() {
    var list = SECTION ? SECTION.pages : PAGES.filter(function (p) { return !HEADER_ONLY[p.id]; });
    var heading = SECTION ? '<a href="' + SECTION.href + '"' + (current === SECTION.index ? ' aria-current="page"' : "") + ">" + SECTION.title + "</a>" : '<a href="index.html">Components</a>';
    var groups = list.map(function (p) {
      var here = p.id === current;
      var base = here ? "" : p.file;
      var row = '<div class="nav-group-row"><a href="' + p.file + '"' + (here ? ' aria-current="page"' : "") + ">" + esc(p.title) + "</a>";
      var subs = "";
      if (p.subs.length) {
        row += '<button class="nav-toggle" type="button" aria-expanded="' + here + '" aria-controls="nav-subs-' + p.id + '">' +
          '<span class="nav-chevron" aria-hidden="true"></span><span class="visually-hidden">Toggle ' + esc(p.title) + " subsections</span></button>";
        subs = '<div class="nav-subs" id="nav-subs-' + p.id + '"' + (here ? "" : " hidden") + ">" + p.subs.map(function (s) {
          return '<a class="sub" href="' + base + "#" + s[0] + '">' + esc(s[1]) + "</a>";
        }).join("") + "</div>";
      }
      return '<div class="nav-group' + (here ? " is-current" : "") + '" data-nav-group="' + p.id + '">' + row + "</div>" + subs + "</div>";
    }).join("");
    var search = '<div class="side-search" role="search">' +
      '<label class="visually-hidden" for="side-search-input">' + (SECTION ? SECTION.filter : "Filter components") + "</label>" +
      '<div class="field search-field"><div class="control control-row">' +
      '<img src="assets/images/7c43e4b52b.svg" alt="">' +
      '<input id="side-search-input" type="search" autocomplete="off" placeholder="Search" aria-controls="side-nav-list">' +
      '<button class="clear-btn" id="side-search-clear" type="button" aria-label="Clear search" hidden></button>' +
      "</div></div>" +
      '<p class="visually-hidden" id="side-search-status" role="status" aria-live="polite"></p></div>';
    return '<aside class="side-nav" aria-label="' + (SECTION ? SECTION.label : "Component index") + '" data-od-id="component-index">' + search + "<p>" + heading + "</p>" +
      '<div class="side-nav-scroll" id="side-nav-list" data-od-id="component-index-scroll">' + groups +
      '<p class="side-search-empty" hidden>' + (SECTION ? SECTION.empty : "No components match.") + "</p></div></aside>";
  }

  function pager() {
    var seq = isTokensPage ? [{ id: "tokens", file: "tokens.html", title: "Tokens overview" }].concat(TOKEN_PAGES) : isBrandPage ? BRAND_PAGES : PAGES;
    var i = seq.findIndex(function (p) { return p.id === current; });
    if (i < 0) return "";
    var prev = seq[i - 1], next = seq[i + 1];
    return '<nav class="page-pager" aria-label="Previous and next pages">' +
      (prev ? '<a class="prev" href="' + prev.file + '"><span>Previous</span>' + esc(prev.title) + "</a>" : "<span></span>") +
      (next ? '<a class="next" href="' + next.file + '"><span>Next</span>' + esc(next.title) + "</a>" : "<span></span>") +
      "</nav>";
  }

  function footer() {
    return '<footer data-od-id="footer"><div class="footer-inner"><img src="assets/images/02da3584e4.svg" alt="Included Health">' +
      "<p>Anatomy · Components and templates reference</p></div></footer>";
  }

  function fill(id, html) {
    var slot = document.getElementById(id);
    if (slot) slot.outerHTML = html;
  }

  // Header and sidebar render as soon as this script runs (it sits right after their slots),
  // so the page never paints without navigation.
  fill("site-header", header());
  fill("site-sidebar", sidebar());
  sidebarSearch();

  // Sidebar filter: a page title match keeps the whole group; a subsection match opens the group
  // and shows only the matching subsections. Clearing the field restores each group's open state.
  function sidebarSearch() {
    var input = document.getElementById("side-search-input");
    if (!input) return;
    var clear = document.getElementById("side-search-clear");
    var status = document.getElementById("side-search-status");
    var empty = document.querySelector(".side-search-empty");
    var groups = [].slice.call(document.querySelectorAll(".side-nav [data-nav-group]"));
    var saved = null;
    function norm(t) { return t.toLowerCase().replace(/\s+/g, " ").trim(); }
    function panelOf(g) {
      var t = g.querySelector(".nav-toggle");
      return t ? { toggle: t, panel: document.getElementById(t.getAttribute("aria-controls")) } : null;
    }
    function setOpen(g, open) {
      var p = panelOf(g);
      if (!p || !p.panel) return;
      p.toggle.setAttribute("aria-expanded", String(open));
      p.panel.hidden = !open;
    }
    function run() {
      var q = norm(input.value);
      clear.hidden = !q;
      if (q && !saved) saved = groups.map(function (g) { var p = panelOf(g); return p && p.panel ? !p.panel.hidden : false; });
      var shown = 0;
      groups.forEach(function (g, i) {
        var title = norm(g.querySelector(".nav-group-row a").textContent);
        var subs = [].slice.call(g.querySelectorAll("a.sub"));
        if (!q) {
          g.hidden = false;
          subs.forEach(function (a) { a.hidden = false; });
          if (saved) setOpen(g, saved[i]);
          return;
        }
        var titleHit = title.indexOf(q) !== -1;
        var subHits = 0;
        subs.forEach(function (a) {
          var hit = norm(a.textContent).indexOf(q) !== -1;
          a.hidden = !(titleHit || hit);
          if (hit) subHits++;
        });
        g.hidden = !(titleHit || subHits);
        if (subHits) setOpen(g, true);
        if (!g.hidden) shown++;
      });
      if (!q) saved = null;
      empty.hidden = !q || shown > 0;
      status.textContent = q ? (shown ? shown + (shown === 1 ? " category" : " categories") + " shown" : "No components match") : "";
    }
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) { if (e.key === "Escape" && input.value) { input.value = ""; run(); } });
    clear.addEventListener("click", function () { input.value = ""; run(); input.focus(); });
  }

  function finish() {
    var main = document.getElementById("main");
    if (main && current !== "home") main.insertAdjacentHTML("beforeend", pager());
    fill("site-footer", footer());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", finish);
  else finish();

  window.SITE_PAGES = PAGES;
})();
