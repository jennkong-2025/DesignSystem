/*
 * Component search for the home page.
 * Reads every page listed in js/site-shell.js and builds a small index from each component's
 * name, description, and its "Use for" / "Not for" guidance, so plain-language needs
 * ("collect a date of birth") match the component that covers them.
 * Runs entirely in the browser: no server or API.
 */
(function () {
  "use strict";

  var input = document.getElementById("component-search");
  var results = document.getElementById("component-search-results");
  var status = document.getElementById("component-search-status");
  if (!input || !results || !window.SITE_PAGES) return;

  // Words that carry no meaning for matching.
  var STOP = ("a an the and or but of to for in on at by with from as is are be been being it its this that these those " +
    "i me my we our you your they them their he she his her what which who whom how when where why can could should " +
    "would will want wants need needs needed looking look like let lets show shows use using used do does so some any " +
    "something thing things way ways component components want help please into onto about just").split(" ");
  var stop = {};
  STOP.forEach(function (w) { stop[w] = true; });

  // Everyday words mapped to the words the guidance uses.
  var SYNONYMS = {
    birthday: ["date", "birth"], dob: ["date", "birth"], bday: ["date", "birth"], born: ["date", "birth"],
    pick: ["choose", "select"], choose: ["select", "pick"], select: ["choose"], selection: ["choose", "select"],
    multiple: ["any", "number", "several", "more"], several: ["any", "number", "multiple"], many: ["any", "number", "multiple"],
    single: ["one", "exactly"], one: ["single", "exactly"],
    popup: ["modal", "toast", "menu", "sheet"], pop: ["modal", "toast", "menu"], dialog: ["modal"], overlay: ["modal", "sheet"],
    notify: ["notification", "toast", "banner"], notification: ["toast", "banner", "badge"], alert: ["banner", "error", "toast"],
    message: ["banner", "toast", "messaging", "chat"], warning: ["banner", "error"], error: ["banner", "validation", "invalid"],
    success: ["confirm", "toast", "confirmation"], confirm: ["confirmation", "toast", "modal"], saved: ["confirm", "toast"],
    type: ["enter", "text", "field"], typing: ["enter", "text"], write: ["enter", "text", "notes"], input: ["field", "enter"],
    form: ["field", "forms", "input"], note: ["notes", "text", "area"], notes: ["text", "area", "multi", "line"], paragraph: ["multi", "line", "text", "area"],
    long: ["multi", "longer", "long"], comment: ["notes", "text", "area"], feedback: ["rating", "notes"],
    phone: ["phone", "number"], mobile: ["phone"], cell: ["phone"], sms: ["text", "code", "verification"], otp: ["code", "verification"],
    code: ["verification", "passcode"], verify: ["verification", "code"], login: ["sign", "verification"], password: ["password"],
    calendar: ["date", "calendar"], appointment: ["visit", "booking", "time"], book: ["booking", "visit"], schedule: ["booking", "visit", "time", "date"],
    time: ["time", "slot"], slot: ["time"], date: ["date"], day: ["date", "days"],
    rate: ["rating", "stars"], rating: ["stars", "rate"], review: ["rating", "stars"], stars: ["rating"],
    range: ["slider", "range"], scale: ["slider", "range", "likert"], amount: ["value", "range"],
    search: ["find", "search"], find: ["search", "finding"], filter: ["filter", "narrow"], sort: ["filter"],
    toggle: ["on", "off", "checkbox", "switch"], opt: ["opting", "checkbox"], agree: ["confirm", "checkbox", "statement"], consent: ["checkbox", "statement"],
    button: ["action", "button"], click: ["action", "button", "select"], action: ["action", "button"], cta: ["action", "button"],
    link: ["link", "text"], navigate: ["navigation", "nav", "link"], navigation: ["nav", "tab", "menu"], menu: ["menu", "nav"], tabs: ["tab"],
    profile: ["avatar", "person"], photo: ["avatar", "image"], picture: ["avatar", "image"], person: ["avatar", "member"], user: ["member", "avatar"],
    icon: ["icon", "glyph"], image: ["illustration", "image"], logo: ["logo", "brand"], brand: ["logo"],
    loading: ["progress", "spinner", "loading"], progress: ["timeline", "status", "progress"], steps: ["timeline", "step", "multi"], status: ["status", "badge"],
    list: ["list", "items"], expand: ["accordion", "collapse", "more"], collapse: ["accordion"], faq: ["accordion"],
    chat: ["messaging", "message", "conversation"], reply: ["reply", "response"], attach: ["attachment"], upload: ["attachment", "file"], file: ["attachment"],
    card: ["card"], payment: ["payment", "card", "credit"], pay: ["payment"], credit: ["payment", "card"], billing: ["payment"],
    color: ["color", "tokens"], colour: ["color", "tokens"], divider: ["separate", "divider"], separate: ["divider"],
    count: ["badge", "notification", "count"], unread: ["badge", "notification"], dropdown: ["dropdown"], picker: ["dropdown", "calendar", "select"],
    country: ["phone", "prefix"], state: ["dropdown", "state"], pharmacy: ["dropdown", "pharmacy"], dependent: ["dropdown", "menu", "filter"]
  };

  function stem(w) {
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 4 && /es$/.test(w) && !/(ses|ues)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(text) {
    return (text || "").toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9]+/).filter(function (w) { return w && !stop[w]; });
  }
  function terms(text) { return words(text).map(stem); }
  function bag(text) {
    var b = {};
    terms(text).forEach(function (t) { b[t] = true; });
    return b;
  }

  var index = null, loading = null;

  function textOf(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }

  function entryFrom(page, el, id, fallbackTitle) {
    var head = el.querySelector(".sub-head") || el.querySelector(".section-head") || el;
    var h = head.querySelector("h4, h3");
    var titleEl = h ? h.cloneNode(true) : null;
    if (titleEl) titleEl.querySelectorAll(".wip-tag").forEach(function (n) { n.remove(); });
    var title = titleEl ? textOf(titleEl) : fallbackTitle;
    var desc = textOf(head.querySelector("p"));
    var use = [].map.call(el.querySelectorAll(".guide-card.use li"), textOf);
    var avoid = [].map.call(el.querySelectorAll(".guide-card.avoid li"), textOf);
    return {
      title: title || fallbackTitle, page: page.title, href: page.file + (id ? "#" + id : ""), desc: desc, use: use, avoid: avoid,
      tTitle: bag(title + " " + (fallbackTitle || "")), tPage: bag(page.title), tDesc: bag(desc),
      tUse: use.map(bag), tAvoid: bag(avoid.join(" ")),
      // "Not for" bullets that point elsewhere, such as "Long lists of options (use Dropdown)"
      redirects: avoid.map(function (a) {
        var m = a.match(/\(use ([^)]+)\)/i);
        return m ? { bag: bag(a.replace(m[0], "")), targets: m[1].split(/\s+or\s+|,\s*/i).map(function (t) { return t.trim().toLowerCase(); }) } : null;
      }).filter(Boolean)
    };
  }

  function build() {
    if (loading) return loading;
    loading = Promise.all(window.SITE_PAGES.map(function (page) {
      return fetch(page.file).then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var list = [];
        var section = doc.getElementById(page.id);
        if (section) {
          var cat = entryFrom(page, section, "", page.title);
          cat.isCategory = true;
          cat.use = []; cat.tUse = [];
          list.push(cat);
        }
        page.subs.forEach(function (s) {
          var el = doc.getElementById(s[0]);
          if (el) list.push(entryFrom(page, el, s[0], s[1]));
        });
        return list;
      }).catch(function () { return []; });
    })).then(function (lists) {
      index = [].concat.apply([], lists);
      return index;
    });
    return loading;
  }

  function score(entry, qTerms, qExpanded) {
    var s = 0, hits = 0, best = -1, bestScore = 0;
    qTerms.forEach(function (t, i) {
      var group = qExpanded[i];
      var hit = false;
      group.forEach(function (g, gi) {
        var w = gi === 0 ? 1 : 0.6; // the member's own word counts more than a synonym
        if (entry.tTitle[g]) { s += 6 * w; hit = true; }
        if (entry.tPage[g]) { s += 2 * w; hit = true; }
        if (entry.tDesc[g]) { s += 1.5 * w; hit = true; }
        if (entry.tAvoid[g] && !entry.tTitle[g]) s -= 1.2 * w;
      });
      if (hit) hits++;
    });
    entry.tUse.forEach(function (b, bi) {
      var bs = 0;
      qExpanded.forEach(function (group) {
        for (var gi = 0; gi < group.length; gi++) { if (b[group[gi]]) { bs += gi === 0 ? 2.5 : 1.5; break; } }
      });
      if (bs > bestScore) { bestScore = bs; best = bi; }
    });
    s += bestScore * 1.4;
    if (bestScore) hits++;
    if (entry.isCategory) s *= 0.75;
    return { score: s * (0.5 + 0.5 * Math.min(1, hits / Math.max(1, qTerms.length))), reason: best };
  }

  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function mark(text, groups) {
    var flat = {};
    groups.forEach(function (g) { g.forEach(function (t) { flat[t] = true; }); });
    return esc(text).replace(/[A-Za-z0-9’']+/g, function (w) {
      var t = stem(w.toLowerCase().replace(/[’']/g, ""));
      return flat[t] && !stop[w.toLowerCase()] ? "<mark>" + w + "</mark>" : w;
    });
  }

  function search(q) {
    var raw = words(q);
    var qTerms = raw.map(stem);
    var qExpanded = raw.map(function (w, i) {
      var g = [qTerms[i]];
      (SYNONYMS[w] || SYNONYMS[qTerms[i]] || []).forEach(function (x) { x = stem(x); if (g.indexOf(x) < 0) g.push(x); });
      return g;
    });
    if (!qTerms.length) return { list: [], groups: [] };
    var scored = index.map(function (e) { var r = score(e, qTerms, qExpanded); return { e: e, s: r.score, reason: r.reason }; });
    // When the query matches a "Not for … (use X)" bullet, the member is describing X.
    var boost = {};
    index.forEach(function (e) {
      e.redirects.forEach(function (rd) {
        var n = 0; // count the member's own words only, so synonyms can't stack up a false match
        qTerms.forEach(function (t) { if (rd.bag[t]) n++; });
        if (n >= Math.max(2, Math.ceil(qTerms.length * 0.5))) rd.targets.forEach(function (t) { boost[t] = Math.max(boost[t] || 0, n * 2.5); });
      });
    });
    scored.forEach(function (r) { var b = boost[r.e.title.toLowerCase()]; if (b) r.s += b; });
    scored = scored.filter(function (r) { return r.s > 2; }).sort(function (a, b) { return b.s - a.s; });
    // One result per name (a category and its main component can share one), and keep the list short.
    var seen = {}, top = [];
    scored.forEach(function (r) {
      var key = r.e.title.toLowerCase();
      if (seen[key] || top.length >= 5) return;
      if (top.length && r.s < top[0].s * 0.3) return; // drop weak matches far below the best one
      seen[key] = true; top.push(r);
    });
    return { list: top, groups: qExpanded };
  }

  var clear = document.getElementById("component-search-clear");
  function render(q) {
    if (clear) clear.hidden = !q;
    if (!q.trim()) { results.innerHTML = ""; results.hidden = true; status.textContent = ""; return; }
    var r = search(q);
    results.hidden = false;
    if (!r.list.length) {
      results.innerHTML = '<p class="search-empty">No close matches. Try describing what the member needs to do, such as “choose a time for a visit”, or browse the categories below.</p>';
      status.textContent = "No matching components.";
      return;
    }
    results.innerHTML = '<ol class="search-results">' + r.list.map(function (item, i) {
      var e = item.e;
      var why = item.reason >= 0 ? '<p class="search-why"><span>Use for:</span> ' + mark(e.use[item.reason], r.groups) + "</p>" : "";
      return '<li><a class="search-result" href="' + e.href + '"' + (i === 0 ? ' data-first=""' : "") + ">" +
        '<span class="search-meta">' + esc(e.isCategory ? "Category" : e.page) + "</span>" +
        "<strong>" + esc(e.title) + "</strong>" +
        (e.desc ? '<p class="search-desc">' + mark(e.desc, r.groups) + "</p>" : "") + why + "</a></li>";
    }).join("") + "</ol>";
    status.textContent = r.list.length + (r.list.length === 1 ? " suggested component." : " suggested components.");
  }

  var timer;
  function run() {
    var q = input.value;
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (index) { render(q); return; }
      status.textContent = "Loading components…";
      build().then(function () { render(input.value); });
    }, 120);
  }

  input.addEventListener("input", run);
  input.addEventListener("focus", build, { once: true });
  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      var first = results.querySelector("[data-first]");
      if (first) location.href = first.getAttribute("href");
    }
    if (event.key === "Escape") { input.value = ""; render(""); }
  });
  if (clear) clear.addEventListener("click", function () { input.value = ""; render(""); input.focus(); });
  document.querySelectorAll("[data-search-example]").forEach(function (b) {
    b.addEventListener("click", function () { input.value = b.textContent; input.focus(); run(); });
  });
  var form = input.closest("form");
  if (form) form.addEventListener("submit", function (e) { e.preventDefault(); });

  // Warm the index once the page is idle so the first search is instant.
  (window.requestIdleCallback || function (f) { setTimeout(f, 800); })(function () { build(); });
})();
