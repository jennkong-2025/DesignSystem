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
    { id: "chips", file: "chips.html", title: "Chips", subs: [["chip-static", "Chip Static"], ["chip-interactive", "Chip Interactive"], ["chip-appointment", "Chip Appointment"], ["chip-static-row", "Chip Static Row"]] },
    { id: "lists", file: "lists.html", title: "Lists", subs: [["list-items", "List item"], ["list-group", "List Group"], ["accordions", "Accordion"], ["timelines", "Timeline"], ["promo-bullets", "Promo bullets"], ["detail-lists", "Detail List"]] },
    { id: "navigation", file: "navigation.html", title: "Navigation", subs: [["bottom-tab-bar", "Bottom tab bar"], ["nav-drawer", "Nav Drawer (web)"], ["top-nav", "Top Nav"], ["secondary-nav", "Secondary nav"], ["modal-nav", "Modal Nav"], ["profile-header", "Profile Header"], ["page-tab", "Page Tab"], ["footer-nav", "Footer"]] },
    { id: "messaging", file: "messaging.html", title: "Messaging", subs: [["timestamp", "Timestamp"], ["system-message", "System Message"], ["chat-input", "Chat input"], ["jump-to-latest", "Jump to Latest"], ["response", "Response"], ["attachments", "Attachments"], ["follow-up-prompts", "Follow-up prompts"], ["quick-reply", "Quick Reply"], ["multi-select-reply", "Multi-select Reply"], ["disclaimer", "Disclaimer"]] },
    { id: "logos", file: "logos.html", title: "Logos", subs: [["brand-logo", "Brand logo"], ["brand-logo-mark", "Brand logo mark"], ["logo-example-usage", "Logo example usage"]] },
    { id: "patterns", file: "patterns.html", title: "Patterns", subs: [] },
    { id: "tokens", file: "tokens.html", title: "Tokens", subs: [["color-primitives", "Primitives"], ["color-semantic", "Semantic"]] }
  ];

  // Header links: [label, href, page id that marks it current]
  var TOP_LINKS = [
    ["Components", "index.html", "home"],
    ["Logos", "logos.html", "logos"],
    ["Patterns", "patterns.html", "patterns"],
    ["Tokens", "tokens.html", "tokens"]
  ];

  var current = document.body.getAttribute("data-page") || "home";

  // Old single-page links (index.html#buttons, index.html#checkbox) go to the page that now holds them.
  if (current === "home" && location.hash) {
    var target = location.hash.slice(1);
    var owner = PAGES.find(function (p) {
      return p.id === target || p.subs.some(function (s) { return s[0] === target; });
    });
    if (owner) { location.replace(owner.file + (owner.id === target ? "" : "#" + target)); return; }
  }
  var isComponentPage = current !== "home" && current !== "logos" && current !== "patterns" && current !== "tokens";

  function esc(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function header() {
    var links = TOP_LINKS.map(function (l) {
      var on = l[2] === current || (l[2] === "home" && isComponentPage);
      return '<a href="' + l[1] + '"' + (on ? ' aria-current="page"' : "") + ">" + esc(l[0]) + "</a>";
    }).join("");
    return '<header class="topbar" data-od-id="top-navigation"><div class="topbar-inner">' +
      '<a class="brand" href="index.html" data-od-id="brand-lockup"><img src="assets/images/02da3584e4.svg" alt="Included Health"><span>Anatomy Design System</span></a>' +
      '<nav class="top-links" id="top-links" aria-label="Primary">' + links +
      '<a class="nav-page-link" href="foundations.html" data-od-id="nav-foundations-link">Foundations</a></nav>' +
      '<button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="top-links">Menu</button>' +
      "</div></header>";
  }

  // Pages reached from the header instead of the sidebar.
  var HEADER_ONLY = { logos: true, patterns: true, tokens: true };

  function sidebar() {
    var groups = PAGES.filter(function (p) { return !HEADER_ONLY[p.id]; }).map(function (p) {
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
    return '<aside class="side-nav" aria-label="Component index" data-od-id="component-index"><p><a href="index.html">Components</a></p>' +
      '<div class="side-nav-scroll" data-od-id="component-index-scroll">' + groups + "</div></aside>";
  }

  function pager() {
    var i = PAGES.findIndex(function (p) { return p.id === current; });
    if (i < 0) return "";
    var prev = PAGES[i - 1], next = PAGES[i + 1];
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

  function finish() {
    var main = document.getElementById("main");
    if (main && current !== "home") main.insertAdjacentHTML("beforeend", pager());
    fill("site-footer", footer());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", finish);
  else finish();

  window.SITE_PAGES = PAGES;
})();
