/* Pulse Generation UG — site behaviour.
   Downloads and tutorials are read from /content.json, so adding an app version
   or a video never needs a code change. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  // Translated pages (built by i18n_build.py) carry PG_I18N = { English text: translation } for text this script writes.
  var I18N = window.PG_I18N || null;
  function t(s) { return (I18N && I18N[s]) || s; }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {}
    return null;
  }

  /* ================= ICONS ================= */
  var I = {
    android: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.86 3.22a11.4 11.4 0 0 0-9.84 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.4-.6 3.1-1.5z"/></svg>',
    windows: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.1 10.4 4v7.2H3zm8.3-1.2L21 2.5v8.7h-9.7zM3 12.1h7.4v7.2L3 18.2zm8.3 0H21v8.8l-9.7-1.4z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.1-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    page: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
    hash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'
  };

  /* ================= APP CATALOGUE ================= */
  var APPS = {
    "PulseConnect": {
      slug: "pulseconnect", icon: "/site/img/pulseconnect-icon-192.png",
      subtitle: "Chat, groups, calls, services and market in one app",
      category: "Communication", color: "ico-teal"
    },
    "PulseHMIS": {
      slug: "pulsehmis", icon: "/site/img/pulsehmis-icon-192.webp",
      subtitle: "Hospital management that works with no internet",
      category: "Health & Medical", color: "ico-teal"
    },
    "EduPulse": {
      slug: "edupulse", icon: "/site/img/edupulse-icon.svg",
      subtitle: "School, college & university administration, offline-first",
      category: "Education", color: "ico-indigo"
    },
    "PulseRemit Pro": {
      slug: "pulseremit-pro", icon: "/site/img/pulseremit-icon-192.webp",
      subtitle: "Branch banking, SACCO & money transfer",
      category: "Finance", color: "ico-teal"
    },
    "Lwasa Ludo": {
      slug: "lwasa-ludo", icon: "/site/img/ludo-icon-192.webp",
      subtitle: "The classic board game in 3D, with Luganda commentary",
      category: "Board game", color: "ico-blue"
    },
    "PulseProperty Pro": {
      slug: "pulseproperty", icon: "/site/img/pulseproperty-icon-192.webp",
      subtitle: "Property, rent & estate management, offline-first",
      category: "Business", color: "ico-teal"
    },
    "PulseStock": {
      slug: "pulsestock", icon: "/site/img/pulsestock-icon-192.webp",
      subtitle: "Pharmacy, supermarket & inventory, offline-first",
      category: "Business", color: "ico-blue"
    }
  };
  var RELEASES_URL = "https://github.com/pulsegenerationug/pulsegeneration/releases/latest";

  /* Used until /content.json loads, and if it ever fails to. Keep in step with content.json. */
  var FALLBACK = {
    tutorials: [
      { title: "PulseHMIS full tutorial", video: "https://youtu.be/0zYYHmW_cd0", product: "PulseHMIS", description: "A complete walkthrough of hospital software that works with no internet, from reception to pharmacy." },
      { title: "PulseHMIS video tutorial 1", video: "https://youtu.be/ql-2STHf8xc", product: "PulseHMIS", description: "Watch PulseHMIS in action." },
      { title: "PulseHMIS video tutorial 2", video: "https://youtu.be/N5Jh59oMvws", product: "PulseHMIS", description: "Watch PulseHMIS in action." },
      { title: "Lwasa Ludo", video: "https://youtu.be/qHFgzQnEiSc", product: "Lwasa Ludo", description: "The classic board game in 3D, with Luganda commentary." }
    ],
    downloads: [
      { app: "PulseHMIS", platform: "Android", version: "2.3.1", size: "74 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseHMIS-2.3.1.apk" },
      { app: "PulseHMIS", platform: "Windows", version: "2.3.1", size: "16 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseHMIS-Setup-2.3.1.exe" },
      { app: "PulseHMIS", platform: "Mac", version: "2.3.1", size: "26 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseHMIS-2.3.1-Mac.zip" },
      { app: "EduPulse", platform: "Android", version: "1.5.1", size: "81 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/EduPulse-1.5.1.apk" },
      { app: "EduPulse", platform: "Windows", version: "1.5.1", size: "18 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/EduPulse_Setup_1.5.1.exe" },
      { app: "EduPulse", platform: "Mac", version: "1.5.1", size: "30 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/EduPulse-1.5.1-Mac.zip" },
      { app: "PulseRemit Pro", platform: "Android", version: "1.3.1", size: "87 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseRemitPro-1.3.1.apk" },
      { app: "PulseRemit Pro", platform: "Windows", version: "1.3.1", size: "15 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseRemitProSetup-1.3.1.exe" },
      { app: "PulseRemit Pro", platform: "Mac", version: "1.3.1", size: "26 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseRemitPro-1.3.1-Mac.zip" },
      { app: "PulseProperty Pro", platform: "Android", version: "1.0.2", size: "117 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulsePropertyPro-1.0.2.apk" },
      { app: "PulseProperty Pro", platform: "Windows", version: "1.0.2", size: "15 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulsePropertyProSetup-1.0.2.exe" },
      { app: "PulseProperty Pro", platform: "Mac", version: "1.0.2", size: "25 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulsePropertyPro-1.0.2-Mac.zip" },
      { app: "PulseStock", platform: "Android", version: "1.0.2", size: "117 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseStock-1.0.2.apk" },
      { app: "PulseStock", platform: "Windows", version: "1.0.2", size: "15 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseStockSetup-1.0.2.exe" },
      { app: "PulseStock", platform: "Mac", version: "1.0.2", size: "25 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/PulseStock-1.0.2-Mac.zip" },
      { app: "Lwasa Ludo", platform: "Android", version: "2.1.1", size: "64 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/LwasaLudo-2.1.1.apk" },
      { app: "Lwasa Ludo", platform: "Windows", version: "2.1.1", size: "13 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/LwasaLudoSetup-2.1.1.exe" },
      { app: "Lwasa Ludo", platform: "Mac", version: "2.1.1", size: "23 MB", url: "https://github.com/pulsegenerationug/pulsegeneration/releases/download/v2026.10.11/LwasaLudo-2.1.1-Mac.zip" }
    ]
  };

  function ytId(v) {
    var t = String(v || "").trim();
    if (/^[\w-]{11}$/.test(t)) return t;
    var m = t.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function normalise(data) {
    data = data || {};
    var seen = {};
    var tutorials = (Array.isArray(data.tutorials) ? data.tutorials : []).map(function (t) {
      var id = ytId(t && (t.video || t.youtubeId));
      if (!id || !t.title || seen[id]) return null;
      seen[id] = 1;
      return { id: id, title: String(t.title), product: String(t.product || ""), description: String(t.description || "") };
    }).filter(Boolean);
    var downloads = (Array.isArray(data.downloads) ? data.downloads : []).map(function (d) {
      if (!d || !d.app || !d.platform || !/^https:\/\//i.test(d.url || "")) return null;
      var file = "";
      try { file = decodeURIComponent(String(d.url).split("?")[0].split("/").pop()); } catch (e) {}
      return { app: String(d.app), platform: String(d.platform), version: d.version ? String(d.version) : "", size: d.size ? String(d.size) : "", url: String(d.url), file: d.filename || file };
    }).filter(Boolean);
    var safeUrl = function (u) { u = String(u || "").trim(); return /^https:\/\//i.test(u) || /^\/[^\/]/.test(u) ? u : ""; };
    var n = data.notice && data.notice.text ? { text: String(data.notice.text), link: safeUrl(data.notice.link), linkText: String(data.notice.linkText || "Learn more"), tone: /^(info|ok|warn)$/.test(data.notice.tone) ? data.notice.tone : "info" } : null;
    var news = (Array.isArray(data.news) ? data.news : []).map(function (x) {
      if (!x || !x.title) return null;
      return { title: String(x.title), date: String(x.date || ""), body: String(x.body || ""), product: String(x.product || ""), link: safeUrl(x.link), linkText: String(x.linkText || "Read more") };
    }).filter(Boolean);
    var stories = (Array.isArray(data.stories) ? data.stories : []).map(function (x) {
      if (!x || !x.quote || !x.org) return null;
      return { org: String(x.org), place: String(x.place || ""), product: String(x.product || ""), quote: String(x.quote), person: String(x.person || ""),
        role: String(x.role || ""), result: String(x.result || ""), photo: safeUrl(x.photo), link: safeUrl(x.link) };
    }).filter(Boolean);
    var stats = (Array.isArray(data.stats) ? data.stats : []).map(function (x) {
      return x && x.value != null && x.label ? { value: String(x.value), label: String(x.label) } : null;
    }).filter(Boolean).slice(0, 4);
    return { tutorials: tutorials, downloads: downloads, notice: n, news: news, stories: stories, stats: stats };
  }
  var CONTENT = normalise(FALLBACK);
  var contentListeners = [];
  function onContent(fn) { contentListeners.push(fn); fn(CONTENT); }
  fetch("/content.json", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (json) {
      if (!json) return;
      var n = normalise(json);
      if (n.downloads.length) CONTENT.downloads = n.downloads;
      if (n.tutorials.length) CONTENT.tutorials = n.tutorials;
      CONTENT.notice = n.notice;
      CONTENT.news = n.news;
      CONTENT.stories = n.stories;
      CONTENT.stats = n.stats;
      contentListeners.forEach(function (fn) { fn(CONTENT); });
    })
    .catch(function () {});

  /* ================= OWNER NOTICE + NEWS (content.json, edited from the Owner Console) ================= */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function renderNotice(c) {
    var old = document.getElementById("site-notice");
    if (old) old.remove();
    var n = c.notice;
    if (!n) return;
    var key = "pg-notice-" + n.text.length + "-" + n.text.slice(0, 40);
    try { if (sessionStorage.getItem(key)) return; } catch (e) {}
    var bar = el("div", "site-notice " + n.tone);
    bar.id = "site-notice";
    bar.setAttribute("role", "status");
    var t = el("span", "site-notice-text", n.text);
    bar.appendChild(t);
    if (n.link) { var a = el("a", "", n.linkText); a.href = n.link; if (/^https:/.test(n.link)) { a.target = "_blank"; a.rel = "noopener"; } t.appendChild(document.createTextNode(" ")); t.appendChild(a); }
    var x = el("button", "site-notice-close", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Dismiss notice");
    x.onclick = function () { bar.remove(); try { sessionStorage.setItem(key, "1"); } catch (e) {} };
    bar.appendChild(x);
    var nav = document.querySelector("header.nav");
    if (nav && nav.parentNode) nav.parentNode.insertBefore(bar, nav.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);
  }
  function renderNews(c) {
    document.querySelectorAll("[data-news]").forEach(function (box) {
      var section = box.closest("section");
      box.textContent = "";
      if (!c.news || !c.news.length) { if (section) section.hidden = true; return; }
      if (section) section.hidden = false;
      c.news.forEach(function (x) {
        var card = el("article", "news-card");
        var meta = [x.product, x.date].filter(Boolean).join(" · ");
        if (meta) card.appendChild(el("div", "news-meta", meta));
        card.appendChild(el("h3", "news-title", x.title));
        x.body.split(/\n{2,}/).forEach(function (p) { if (p.trim()) card.appendChild(el("p", "news-body", p.trim())); });
        if (x.link) { var a = el("a", "btn btn-tinted btn-sm", x.linkText); a.href = x.link; if (/^https:/.test(x.link)) { a.target = "_blank"; a.rel = "noopener"; } card.appendChild(a); }
        box.appendChild(card);
      });
    });
  }
  /* Customer stories + usage numbers: real ones only, so everything stays hidden until content.json has them */
  function renderStories(c) {
    var stories = c.stories || [], stats = c.stats || [];
    $$("[data-needs='stories']").forEach(function (a) { a.hidden = !stories.length; });
    $$("[data-stats]").forEach(function (box) {
      box.textContent = "";
      stats.forEach(function (x) { var d = el("div", "stat"); d.appendChild(el("strong", "", x.value)); d.appendChild(el("span", "", x.label)); box.appendChild(d); });
      box.hidden = !stats.length;
    });
    $$("[data-stories]").forEach(function (box) {
      var want = box.getAttribute("data-stories");
      var list = stories.filter(function (x) { return !want || x.product === want; });
      if (!box.hasAttribute("data-stories-all")) list = list.slice(0, 3);
      box.textContent = "";
      list.forEach(function (x) {
        var card = el("figure", "story-card");
        card.setAttribute("data-product", x.product);
        if (x.result) card.appendChild(el("p", "story-result", x.result));
        var q = el("blockquote", "story-quote"); q.appendChild(el("p", "", "\u201C" + x.quote.replace(/^[\u201C"]|[\u201D"]$/g, "") + "\u201D")); card.appendChild(q);
        var cap = el("figcaption", "story-by");
        if (x.photo) { var img = el("img"); img.src = x.photo; img.alt = ""; img.loading = "lazy"; img.width = 44; img.height = 44; cap.appendChild(img); }
        var who = el("span");
        who.appendChild(el("b", "", x.person || x.org));
        who.appendChild(el("small", "", [x.role, x.person ? x.org : "", x.place].filter(Boolean).join(" \u00B7 ")));
        cap.appendChild(who);
        card.appendChild(cap);
        if (x.product) card.appendChild(el("span", "story-tag", x.product));
        if (x.link) { var a = el("a", "link-arrow", "Read the full story"); a.href = x.link; card.appendChild(a); }
        box.appendChild(card);
      });
      var section = box.closest("[data-stories-section]");
      if (section) section.hidden = !list.length && !(section.querySelector("[data-stats]") && stats.length);
    });
    $$("[data-stories-empty]").forEach(function (e) { e.hidden = !!stories.length; });
    $$("[data-stories-filter-wrap]").forEach(function (e) { e.hidden = stories.length < 4; });
  }
  function startOwnerContent() { onContent(function (c) { renderNotice(c); renderNews(c); renderStories(c); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startOwnerContent); else startOwnerContent();

  /* ================= PLATFORM ================= */
  var ua = navigator.userAgent || "";
  var PLATFORM = /Android/i.test(ua) ? "android"
    : /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ios"
    : /Windows/i.test(ua) ? "windows"
    : /Macintosh|Mac OS X/i.test(ua) ? "mac"
    : /Linux|CrOS/i.test(ua) ? "linux" : "other";
  root.setAttribute("data-platform", PLATFORM);
  function pickFor(list) {
    if (PLATFORM === "android") return list.filter(function (d) { return /android/i.test(d.platform); })[0];
    if (PLATFORM === "windows") return list.filter(function (d) { return /windows/i.test(d.platform); })[0];
    if (PLATFORM === "mac") return list.filter(function (d) { return /mac/i.test(d.platform); })[0];
    return null;
  }

  /* ================= THEME ================= */
  var mql = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    var pref = store("pg_theme");
    if (pref === "light" || pref === "dark") root.setAttribute("data-theme", pref); else root.removeAttribute("data-theme");
    var mode = pref === "light" || pref === "dark" ? pref : (mql.matches ? "dark" : "light");
    if (document.body && document.body.classList.contains("ludo-page")) mode = "dark";
    root.setAttribute("data-theme-mode", mode);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#000000" : "#F2F2F7");
  }
  applyTheme();
  if (mql.addEventListener) mql.addEventListener("change", applyTheme);
  $$("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var cur = root.getAttribute("data-theme-mode");
      store("pg_theme", cur === "dark" ? "light" : "dark");
      applyTheme();
      toast(cur === "dark" ? "Light appearance" : "Dark appearance", "info");
    });
  });

  /* ================= NAV ================= */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight the nav/tab item for the section in view (home page sections, or product-page subnav).
  var spyLinks = $$('.nav-links a[href^="/#"], .nav-links a[href^="#"], .tabbar a[href^="/#"], .tabbar a[href^="#"], .subnav nav a[href^="#"]');
  var spyIds = {};
  spyLinks.forEach(function (a) {
    var id = a.getAttribute("href").split("#")[1];
    if (id && document.getElementById(id)) (spyIds[id] = spyIds[id] || []).push(a);
  });
  if (Object.keys(spyIds).length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spyLinks.forEach(function (a) { if (!a.hasAttribute("data-keep-active")) a.classList.remove("active"); });
        (spyIds[e.target.id] || []).forEach(function (a) { a.classList.add("active"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(spyIds).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  /* ================= REVEAL + COUNTERS ================= */
  if ("IntersectionObserver" in window && !reduceMotion) {
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); rev.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    $$(".reveal, .reveal-scale").forEach(function (el) { rev.observe(el); });
  } else {
    $$(".reveal, .reveal-scale").forEach(function (el) { el.classList.add("in"); });
  }
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var dec = (el.getAttribute("data-count").split(".")[1] || "").length;
    var pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "";
    if (reduceMotion) { el.textContent = pre + target.toLocaleString(undefined, { minimumFractionDigits: dec }) + suf; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = pre + (target * e).toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); co.unobserve(e.target); } });
    }, { threshold: .4 });
    $$("[data-count]").forEach(function (el) { co.observe(el); });
  }

  /* Pointer tilt on hero devices */
  $$("[data-tilt]").forEach(function (stage) {
    if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    var items = $$("[data-depth]", stage);
    stage.addEventListener("pointermove", function (ev) {
      var r = stage.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
      items.forEach(function (it) {
        var d = parseFloat(it.getAttribute("data-depth"));
        it.style.transform = (it.classList.contains("laptop") ? "translateX(-50%) " : "") +
          "rotateY(" + (x * d * 10) + "deg) rotateX(" + (-y * d * 8) + "deg) translate3d(" + (x * d * 18) + "px," + (y * d * 14) + "px,0)";
      });
    });
    stage.addEventListener("pointerleave", function () {
      items.forEach(function (it) { it.style.transform = ""; });
    });
  });

  /* ================= SEGMENTED CONTROLS ================= */
  function segmented(el, onChange) {
    var btns = $$("button", el);
    var thumb = $(".thumb", el);
    if (!thumb) { thumb = document.createElement("span"); thumb.className = "thumb"; el.insertBefore(thumb, el.firstChild); }
    function place(btn) {
      thumb.style.width = btn.offsetWidth + "px";
      thumb.style.transform = "translateX(" + (btn.offsetLeft - 3) + "px)";
    }
    function select(btn, silent) {
      btns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      place(btn);
      if (!silent && onChange) onChange(btn.getAttribute("data-value"), btn);
    }
    el.setAttribute("role", "tablist");
    btns.forEach(function (b) {
      b.setAttribute("role", "tab");
      b.addEventListener("click", function () { select(b); });
    });
    var initial = btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0] || btns[0];
    select(initial, true);
    window.addEventListener("resize", function () {
      var cur = btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0];
      if (cur) place(cur);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { select(initial, true); });
    var api = { select: function (v) { var b = btns.filter(function (x) { return x.getAttribute("data-value") === v; })[0]; if (b) select(b); } };
    el._seg = api;
    return api;
  }
  $$(".segmented[data-static]").forEach(function (el) { segmented(el); });

  /* ================= SHEETS ================= */
  var sheetEl, backdropEl, lastFocus;
  function closeSheet() {
    if (!sheetEl) return;
    document.body.classList.remove("sheet-open");
    var s = sheetEl, b = backdropEl;
    sheetEl = backdropEl = null;
    setTimeout(function () { s.remove(); b.remove(); document.body.classList.remove("lock"); }, 420);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function openSheet(opts) {
    if (sheetEl) { sheetEl.remove(); backdropEl.remove(); }
    lastFocus = document.activeElement;
    backdropEl = document.createElement("div");
    backdropEl.className = "sheet-backdrop";
    sheetEl = document.createElement("div");
    sheetEl.className = "sheet" + (opts.small ? " small" : "");
    sheetEl.setAttribute("role", "dialog");
    sheetEl.setAttribute("aria-modal", "true");
    sheetEl.setAttribute("aria-label", opts.title || "Dialog");
    sheetEl.innerHTML = '<div class="sheet-grabber"></div><div class="sheet-head"><div style="flex:1;min-width:0"><h2>' + esc(opts.title) + '</h2>' +
      (opts.sub ? '<p>' + esc(opts.sub) + '</p>' : '') + '</div><button class="sheet-close" type="button" aria-label="Close">' + I.close + '</button></div><div class="sheet-body"></div>';
    $(".sheet-body", sheetEl).innerHTML = opts.html;
    document.body.appendChild(backdropEl);
    document.body.appendChild(sheetEl);
    document.body.classList.add("lock");
    backdropEl.addEventListener("click", closeSheet);
    $(".sheet-close", sheetEl).addEventListener("click", closeSheet);
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("sheet-open"); }); });
    setTimeout(function () { var c = $(".sheet-close", sheetEl || document); if (c) c.focus(); }, 60);

    // Swipe the sheet down to dismiss, as on iOS.
    var grab = $(".sheet-grabber", sheetEl), head = $(".sheet-head", sheetEl), y0 = null, dy = 0, s = sheetEl;
    [grab, head].forEach(function (h) {
      h.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; s.style.transition = "none"; }, { passive: true });
      h.addEventListener("touchmove", function (e) {
        if (y0 == null) return;
        dy = Math.max(0, e.touches[0].clientY - y0);
        s.style.transform = "translate(-50%," + dy + "px)";
      }, { passive: true });
      h.addEventListener("touchend", function () {
        s.style.transition = ""; s.style.transform = "";
        if (dy > 110) closeSheet();
        y0 = null; dy = 0;
      });
    });
    return sheetEl;
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (spotOpen) closeSpot(); else closeSheet(); }
    if (e.key === "Tab" && sheetEl) {
      var f = $$('a[href], button, input, select, textarea, iframe, [tabindex]:not([tabindex="-1"])', sheetEl);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ================= TOASTS ================= */
  var toastRegion = $(".toast-region");
  if (!toastRegion) {
    toastRegion = document.createElement("div");
    toastRegion.className = "toast-region";
    toastRegion.setAttribute("aria-live", "polite");
    document.body.appendChild(toastRegion);
  }
  function toast(msg, kind) {
    var el = document.createElement("div");
    el.className = "toast";
    var bg = kind === "info" ? "var(--blue)" : kind === "warn" ? "var(--orange)" : "var(--green)";
    el.innerHTML = '<span class="t-ico" style="background:' + bg + '">' + (kind === "info" ? I.info : kind === "warn" ? I.warn : I.check) + '</span><span></span>';
    el.lastChild.textContent = msg;
    toastRegion.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("show"); }); });
    setTimeout(function () { el.classList.remove("show"); setTimeout(function () { el.remove(); }, 400); }, 3200);
  }

  /* ================= DOWNLOADS ================= */
  function installSteps(d) {
    var android = /android/i.test(d.platform);
    if (/mac/i.test(d.platform)) {
      return '<ol class="steps">' + ["Wait for <b>" + esc(d.file) + "</b> to finish downloading, then double-click it to unzip.", "Drag <b>" + esc(d.app) + "</b> into your <b>Applications</b> folder.", "The first time only: <b>right-click the app → Open → Open</b>.", "If macOS still refuses, open <b>System Settings → Privacy &amp; Security</b> and click <b>Open Anyway</b>."].map(function (s) { return "<li><span>" + s + "</span></li>"; }).join("") + "</ol>" +
        '<div class="callout mt-16">' + I.warn + "<span>Early Mac release for macOS 12 or newer (Apple silicon and Intel). It is not yet notarised by Apple, so macOS asks once before opening it. The Mac App Store version follows.</span></div>";
    }
    var steps = android
      ? ["Wait for <b>" + esc(d.file) + "</b> to finish downloading.", "Open it from your notifications or the <b>Downloads</b> folder.", "If Android asks, allow <b>Install unknown apps</b> for your browser or file manager.", "Tap <b>Install</b>, then open " + esc(d.app) + "."]
      : ["Wait for <b>" + esc(d.file) + "</b> to finish downloading.", "Open the installer from your <b>Downloads</b> folder.", "If SmartScreen appears, choose <b>More info → Run anyway</b>.", "Follow the setup steps, then open " + esc(d.app) + " from the Start menu or desktop."];
    var note = android
      ? "Android shows an “unknown sources” prompt for any app installed outside the Play Store. This is expected."
      : "Windows SmartScreen can warn about new publishers. The installer comes straight from our official GitHub release.";
    return '<ol class="steps">' + steps.map(function (s) { return "<li><span>" + s + "</span></li>"; }).join("") + "</ol>" +
      '<div class="callout mt-16">' + I.warn + "<span>" + note + "</span></div>";
  }
  // Meta Pixel events (no-op when the pixel is blocked)
  function px(ev, params) { try { if (window.fbq) window.fbq("track", ev, params || {}); } catch (_) {} }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (a) px("Contact", { content_name: "WhatsApp", page: location.pathname });
  });
  function onDownloadClick(d) {
    px("ViewContent", { content_name: d.app + " " + d.platform, content_category: "Download" });
    try { if (window.fbq) window.fbq("trackCustom", "Download", { content_name: d.app, platform: d.platform }); } catch (_) {}
    toast("Downloading " + d.app + " for " + d.platform + "…");
    var ua = navigator.userAgent || "";
    track("web_track_download", {
      p_app: d.app, p_platform: d.platform, p_version: d.version || null, p_page: location.pathname,
      p_referrer: document.referrer || null, p_lang: navigator.language || null,
      p_device: /android/i.test(ua) ? "android" : /iphone|ipad/i.test(ua) ? "ios" : /windows/i.test(ua) ? "windows" : /mac os/i.test(ua) ? "mac" : /linux/i.test(ua) ? "linux" : "other"
    });
    var app = APPS[d.app] || {};
    openSheet({
      title: "Installing " + d.app,
      sub: d.platform + (d.version ? " · v" + d.version : "") + (d.size ? " · " + d.size : ""),
      small: true,
      html: '<div class="callout ok" style="margin-bottom:18px">' + I.check + "<span>Your download has started. If it didn’t, <a href=\"" + esc(d.url) + "\">tap here to try again</a>.</span></div>" +
        installSteps(d) +
        (app.slug ? '<div class="mt-24 wrap-gap"><a class="btn btn-tinted btn-sm" href="/' + app.slug + '/#videos">' + I.play + "Watch tutorials</a>" +
          '<a class="btn btn-gray btn-sm" href="/#contact">' + I.chat + "Get help</a></div>" : "")
    });
  }
  function dlButton(d, recommended) {
    var android = /android/i.test(d.platform);
    var mac = /mac/i.test(d.platform);
    var kind = android ? "APK" : /windows/i.test(d.platform) ? "Installer (.exe)" : mac ? "App (.zip)" : "Download";
    return '<a class="dl-btn' + (recommended ? " recommended" : "") + '" href="' + esc(d.url) + '" rel="noopener" data-dl="' + esc(d.app + "|" + d.platform) + '" aria-label="Download ' + esc(d.app) + " for " + esc(d.platform) + (d.size ? ", " + esc(d.size) : "") + '">' +
      (recommended ? '<span class="rec">For this device</span>' : "") +
      '<span class="os ' + (android ? "android" : mac ? "apple" : "windows") + '">' + (android ? I.android : mac ? I.apple : I.windows) + "</span>" +
      '<span class="txt"><b>' + esc(d.platform) + "</b><small>" + esc(kind) + (d.size ? " · " + esc(d.size) : "") + (d.version ? " · v" + esc(d.version) : "") + "</small></span>" +
      '<span class="arrow">' + I.download + "</span></a>";
  }
  function appCard(name, list) {
    var app = APPS[name] || { subtitle: "", icon: "/brand/pulse-logo-192.png" };
    var rec = pickFor(list);
    var version = list[0] && list[0].version;
    var platforms = list.map(function (d) { return d.platform; }).join(" & ");
    return '<article class="dl-app">' +
      '<img class="app-icon" src="' + esc(app.icon) + '" alt="" width="96" height="96" loading="lazy">' +
      "<div>" +
      '<div class="dl-head"><h3>' + esc(name) + "</h3>" + (version ? '<span class="pill blue">v' + esc(version) + "</span>" : "") + '<span class="pill green">' + I.check + "Free download</span></div>" +
      '<p class="dl-sub">' + esc(app.subtitle) + "</p>" +
      '<div class="dl-buttons">' + list.map(function (d) { return dlButton(d, rec === d); }).join("") + "</div>" +
      '<div class="dl-meta"><span>' + I.shield + "Official GitHub release</span><span>" + I.box + esc(platforms) + "</span>" +
      (app.slug ? '<span><a href="/' + app.slug + '/">' + "Learn more about " + esc(name) + " ›</a></span>" : "") + "</div>" +
      "</div></article>";
  }
  function renderDownloads(container, filter) {
    var groups = {}, order = [];
    CONTENT.downloads.forEach(function (d) {
      if (filter && filter !== "all" && d.app !== filter) return;
      if (!groups[d.app]) { groups[d.app] = []; order.push(d.app); }
      groups[d.app].push(d);
    });
    container.innerHTML = order.length
      ? order.map(function (a) { return appCard(a, groups[a]); }).join("")
      : '<p class="center muted">Downloads are being prepared. Check the <a href="' + RELEASES_URL + '">GitHub release</a>.</p>';
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-dl]");
    if (!a) return;
    var key = a.getAttribute("data-dl").split("|");
    var d = CONTENT.downloads.filter(function (x) { return x.app === key[0] && x.platform === key[1]; })[0];
    if (d) setTimeout(function () { onDownloadClick(d); }, 60);
  });

  $$("[data-downloads]").forEach(function (box) {
    var filter = box.getAttribute("data-downloads");
    var seg = box.parentNode.querySelector("[data-downloads-filter]");
    var current = filter;
    if (seg) segmented(seg, function (v) { current = v; renderDownloads(box, current); });
    onContent(function () { renderDownloads(box, current); });
  });

  // "Download" on a product card opens the downloads list filtered to that app.
  $$("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function () {
      var seg = $("[data-downloads-filter]");
      if (seg && seg._seg) seg._seg.select(a.getAttribute("data-pick"));
    });
  });

  // Smart one-tap buttons: "Download for Windows" on a PC, "Download for Android" on a phone.
  $$("[data-smart-dl]").forEach(function (btn) {
    var appName = btn.getAttribute("data-smart-dl");
    var label = $(".label", btn);
    onContent(function () {
      var list = CONTENT.downloads.filter(function (d) { return d.app === appName; });
      var d = pickFor(list);
      if (d) {
        btn.href = d.url;
        btn.setAttribute("data-dl", d.app + "|" + d.platform);
        btn.setAttribute("rel", "noopener");
        if (label) label.textContent = "Download for " + d.platform;
        var ico = $(".os-ico", btn);
        if (ico) ico.innerHTML = /android/i.test(d.platform) ? I.android : /mac/i.test(d.platform) ? I.apple : I.windows;
      } else {
        btn.removeAttribute("data-dl");
        if (label) label.textContent = PLATFORM === "ios" ? "Get it for Android, Windows or Mac" : "Download";
      }
    });
  });
  // Version / size labels filled from content.json
  onContent(function () {
    $$("[data-app-version]").forEach(function (el) {
      var d = CONTENT.downloads.filter(function (x) { return x.app === el.getAttribute("data-app-version"); })[0];
      if (d && d.version) el.textContent = d.version;
    });
    $$("[data-app-size]").forEach(function (el) {
      var parts = el.getAttribute("data-app-size").split("|");
      var d = CONTENT.downloads.filter(function (x) { return x.app === parts[0] && x.platform === parts[1]; })[0];
      if (d && d.size) el.textContent = d.size;
    });
  });

  /* ================= VIDEOS ================= */
  function videoCard(t, featured) {
    var thumb = "https://i.ytimg.com/vi/" + t.id + "/" + (featured ? "maxresdefault" : "hqdefault") + ".jpg";
    return '<button type="button" class="video-card' + (featured ? " video-featured" : "") + '" data-video="' + esc(t.id) + '" aria-label="Play ' + esc(t.title) + '">' +
      '<div class="thumb"><img src="' + thumb + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + t.id + '/hqdefault.jpg\'"><span class="play">' + I.play + "</span></div>" +
      '<div class="v-body">' + (t.product ? '<span class="pill ' + (t.product === "PulseHMIS" ? "teal" : t.product === "EduPulse" ? "indigo" : "blue") + '" style="align-self:flex-start">' + esc(t.product) + "</span>" : "") +
      "<h3>" + esc(t.title) + "</h3>" + (t.description ? "<p>" + esc(t.description) + "</p>" : "") +
      (featured ? '<span class="btn btn-sm" style="align-self:flex-start;margin-top:8px">' + I.play + "Watch now</span>" : "") +
      "</div></button>";
  }
  function renderVideos(box, filter) {
    var list = CONTENT.tutorials.filter(function (t) { return !filter || filter === "all" || t.product === filter || t.product === "Pulse Generation"; });
    if (filter && filter !== "all") list.sort(function (x, y) { return (x.product === filter ? 0 : 1) - (y.product === filter ? 0 : 1); });
    var max = parseInt(box.getAttribute("data-max") || "0", 10);
    if (max) list = list.slice(0, max);
    if (!list.length) {
      box.innerHTML = '<div class="video-empty"><p class="headline" style="color:var(--label)">Tutorials are on the way</p><p class="mt-8">New walkthroughs land on our YouTube channel first.</p>' +
        '<a class="btn btn-tinted btn-sm mt-16" href="https://www.youtube.com/@pulsegeneration_ug" target="_blank" rel="noopener">Visit YouTube</a></div>';
      return;
    }
    var feature = box.hasAttribute("data-feature");
    box.innerHTML = list.map(function (t, i) { return videoCard(t, feature && i === 0); }).join("");
  }
  $$("[data-videos]").forEach(function (box) {
    var current = box.getAttribute("data-videos");
    var seg = box.parentNode.querySelector("[data-videos-filter]");
    if (seg) segmented(seg, function (v) { current = v; renderVideos(box, current); });
    onContent(function () { renderVideos(box, current); });
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-video]");
    if (!b) return;
    var id = b.getAttribute("data-video");
    var t = CONTENT.tutorials.filter(function (x) { return x.id === id; })[0] || { title: "Video", product: "" };
    openSheet({
      title: t.title, sub: t.product,
      html: '<div class="sheet-video"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + esc(t.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' +
        '<div class="flex mt-16" style="flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><p class="body-2" style="flex:1;min-width:220px">' + esc(t.description) + '</p>' +
        '<a class="btn btn-gray btn-sm" href="https://youtu.be/' + esc(id) + '" target="_blank" rel="noopener">Open on YouTube</a></div>'
    });
  });

  /* ================= SPOTLIGHT SEARCH ================= */
  var PAGES = [
    { t: "Home", s: "Pulse Generation UG", u: "/", k: "home start company" },
    { t: "PulseHMIS", s: "Hospital management system", u: "/pulsehmis/", k: "hospital clinic hmis medical patient doctor lab pharmacy cashier reception injection", img: APPS.PulseHMIS.icon },
    { t: "PulseHMIS pricing", s: "From 50,000 UGX / month · 30 days free", u: "/pulsehmis/#pricing", k: "price subscription trial cost license" },
    { t: "PulseHMIS LAN sync", s: "Host and client, no internet", u: "/pulsehmis/#sync", k: "network wifi host client sync offline" },
    { t: "PulseHMIS interactive guide", s: "Getting started walkthrough", u: "/tutorial.html", k: "guide tutorial getting started" },
    { t: "EduPulse", s: "School administration system", u: "/edupulse/", k: "school college university students teachers fees report card attendance exams payroll education", img: APPS.EduPulse.icon },
    { t: "EduPulse report cards", s: "Automatic grading & report cards", u: "/edupulse/#academics", k: "marks grades report card exam results" },
    { t: "EduPulse fees & finance", s: "Fees, receipts, expenses, payroll", u: "/edupulse/#finance", k: "fees receipts payments salary payroll expenses money" },
    { t: "PulseRemit Pro", s: "Branch banking, SACCO & money transfer", u: "/pulseremit-pro/", k: "bank banking sacco microfinance savings deposit withdraw loan balance account money transfer remittance payout branch", img: APPS["PulseRemit Pro"].icon },
    { t: "PulseRemit Pro loans", s: "Loan products, schedules, repayments", u: "/pulseremit-pro/#loans", k: "loan credit repayment schedule interest guarantor sacco" },
    { t: "PulseRemit Pro pricing", s: "One licence per bank", u: "/pulseremit-pro/#pricing", k: "price subscription licence trial cost" },
    { t: "Lwasa Ludo", s: "3D board game in Luganda", u: "/lwasa-ludo/", k: "game ludo board dice play multiplayer luganda", img: APPS["Lwasa Ludo"].icon },
    { t: "PulseProperty Pro", s: "Property & rent management", u: "/pulseproperty/", k: "property rent landlord tenant lease estate agent real estate apartments", img: APPS["PulseProperty Pro"].icon },
    { t: "PulseStock", s: "Pharmacy, supermarket & inventory", u: "/pulsestock/", k: "pharmacy shop supermarket pos till stock inventory expiry drugs medicine wholesale", img: APPS["PulseStock"].icon },
    { t: "Lwasa Ludo privacy policy", s: "What the game collects", u: "/lwasa-ludo/privacy-policy.html", k: "privacy data policy" },
    { t: "All downloads", s: "Android APK & Windows installers", u: "/#downloads", k: "download apk exe install windows android get" },
    { t: "Video tutorials", s: "Learn by watching", u: "/#tutorials", k: "video youtube tutorial watch learn" },
    { t: "About the founder", s: "Lwasa George", u: "/#about", k: "founder lwasa george about company team" },
    { t: "Help & FAQ", s: "Questions, answered", u: "/#faq", k: "help faq questions support" },
    { t: "Contact us", s: "WhatsApp, phone, email", u: "/#contact", k: "contact whatsapp phone email call message demo support" },
    { t: "WhatsApp", s: "+256 700 677 555", u: "https://wa.me/256700677555", k: "whatsapp chat message", ext: 1 },
    { t: "Pricing", s: "Every app, every plan", u: "/pricing/", k: "price prices cost licence license subscription plan monthly yearly lifetime pay mobile money quote" },
    { t: "Book a demo", s: "Free 30-minute demo", u: "/demo/", k: "demo demonstration presentation meeting trial sales quote" },
    { t: "Security & your data", s: "Where your data lives", u: "/security/", k: "security data privacy backup encryption password cloud safe" },
    { t: "Help Center", s: "Guides, videos and answers", u: "/help/", k: "help support guide how manual faq" },
    { t: "What's new", s: "Changelog of every release", u: "/changelog/", k: "changelog release notes update version new" },
    { t: "About the company", s: "Pulse Generation UG", u: "/company/", k: "company about team founder press partner reseller logo" },
    { t: "Customer stories", s: "Organisations using Pulse", u: "/customers/", k: "customers stories testimonials case study reviews clients" },
    { t: "Privacy", s: "Website privacy notice", u: "/privacy/", k: "privacy data" },
    { t: "Terms", s: "Terms of use", u: "/terms/", k: "terms legal" }
  ];
  var spotOpen = false, spotEls = null, spotSel = 0, spotItems = [];
  function spotIndex() {
    // translated pages search by the visitor's own words as well as the English keywords
    var items = PAGES.map(function (p) { return { group: "Pages", t: t(p.t), s: t(p.s), u: p.u, k: p.k + (I18N ? " " + t(p.t) + " " + t(p.s) : ""), img: p.img, ico: p.ext ? I.chat : I.page, c: "ico-gray", ext: p.ext }; });
    CONTENT.downloads.forEach(function (d) {
      items.push({ group: "Downloads", t: d.app + " for " + d.platform, s: (d.version ? "v" + d.version + " · " : "") + (d.size || "") + " · " + d.file, u: d.url, k: "download get install " + d.app + " " + d.platform + " apk exe", ico: /android/i.test(d.platform) ? I.android : I.windows, c: /android/i.test(d.platform) ? "ico-green" : "ico-blue", dl: d.app + "|" + d.platform });
    });
    CONTENT.tutorials.forEach(function (t) {
      items.push({ group: "Videos", t: t.title, s: t.product + " · video", video: t.id, k: "video watch tutorial " + t.product, ico: I.play, c: "ico-red" });
    });
    $$("details.disc summary").forEach(function (s) {
      var d = s.parentNode;
      if (!d.id) d.id = "q-" + Math.random().toString(36).slice(2, 8);
      var q = s.cloneNode(true); $$(".tag, .plus", q).forEach(function (x) { x.remove(); });
      items.push({ group: "Answers on this page", t: q.textContent.replace(/\s+/g, " ").trim(), s: "FAQ", u: "#" + d.id, k: (d.textContent || "").toLowerCase(), ico: I.help, c: "ico-orange", faq: 1 });
    });
    $$("main section[id] h2").forEach(function (h) {
      var sec = h.closest("section[id]");
      items.push({ group: "On this page", t: h.textContent.replace(/\s+/g, " ").trim(), s: "Jump to section", u: "#" + sec.id, k: sec.id, ico: I.hash, c: "ico-indigo" });
    });
    return items;
  }
  function spotScore(item, q) {
    if (!q) return item.group === "Pages" || item.group === "Downloads" ? 1 : 0;
    var hay = (item.t + " " + item.s + " " + (item.k || "")).toLowerCase();
    var words = q.toLowerCase().split(/\s+/).filter(Boolean), score = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (item.t.toLowerCase().indexOf(w) === 0) score += 6;
      else if (item.t.toLowerCase().indexOf(w) > -1) score += 4;
      else if (hay.indexOf(w) > -1) score += 1;
      else return 0;
    }
    return score;
  }
  function renderSpot() {
    var q = spotEls.input.value.trim();
    var all = spotIndex().map(function (it) { return { it: it, sc: spotScore(it, q) }; }).filter(function (x) { return x.sc > 0; });
    all.sort(function (a, b) { return b.sc - a.sc; });
    var groups = {}, order = [];
    all.slice(0, 40).forEach(function (x) { if (!groups[x.it.group]) { groups[x.it.group] = []; order.push(x.it.group); } if (groups[x.it.group].length < 8) groups[x.it.group].push(x.it); });
    spotItems = [];
    var html = order.map(function (g) {
      return '<div class="spot-group">' + esc(g) + "</div>" + groups[g].map(function (it) {
        var idx = spotItems.push(it) - 1;
        return '<button type="button" class="spot-item" data-i="' + idx + '"><span class="s-ico ' + (it.img ? "" : it.c) + '">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : it.ico) + "</span><span><b>" + esc(it.t) + "</b><small>" + esc(it.s) + "</small></span></button>";
      }).join("");
    }).join("");
    spotEls.results.innerHTML = html || '<div class="spot-empty">No results for “' + esc(q) + '”.<br>Try “download”, “fees” or “WhatsApp”.</div>';
    spotSel = 0; markSel();
  }
  function markSel() {
    $$(".spot-item", spotEls.results).forEach(function (b, i) { b.classList.toggle("sel", i === spotSel); if (i === spotSel) b.scrollIntoView({ block: "nearest" }); });
  }
  function runSpot(it) {
    closeSpot();
    if (!it) return;
    if (it.video) { var fake = document.createElement("button"); fake.setAttribute("data-video", it.video); document.body.appendChild(fake); fake.click(); fake.remove(); return; }
    if (it.dl) { var d = CONTENT.downloads.filter(function (x) { return x.app + "|" + x.platform === it.dl; })[0]; if (d) { window.location.href = d.url; onDownloadClick(d); } return; }
    if (it.ext) { window.open(it.u, "_blank", "noopener"); return; }
    if (it.u.charAt(0) === "#") {
      var el = document.querySelector(it.u);
      if (el) { if (it.faq) el.open = true; el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); history.replaceState(null, "", it.u); }
      return;
    }
    var m = it.u.match(/^([^?#]*)(.*)$/);
    window.location.href = langUrl(LANG, m[1]) + m[2];
  }
  function openSpot() {
    if (spotOpen) return;
    spotOpen = true;
    lastFocus = document.activeElement;
    var bd = document.createElement("div"); bd.className = "spot-backdrop";
    var box = document.createElement("div"); box.className = "spotlight"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Search");
    box.innerHTML = '<div class="spot-input">' + I.search + '<input type="search" placeholder="Search apps, downloads, videos, help…" aria-label="Search the site" autocomplete="off" spellcheck="false"><kbd>esc</kbd></div><div class="spot-results" role="listbox"></div>';
    document.body.appendChild(bd); document.body.appendChild(box);
    spotEls = { bd: bd, box: box, input: $("input", box), results: $(".spot-results", box) };
    bd.addEventListener("click", closeSpot);
    spotEls.input.addEventListener("input", renderSpot);
    spotEls.input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); spotSel = Math.min(spotItems.length - 1, spotSel + 1); markSel(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); spotSel = Math.max(0, spotSel - 1); markSel(); }
      else if (e.key === "Enter") { e.preventDefault(); runSpot(spotItems[spotSel]); }
    });
    spotEls.results.addEventListener("click", function (e) { var b = e.target.closest(".spot-item"); if (b) runSpot(spotItems[+b.getAttribute("data-i")]); });
    spotEls.results.addEventListener("mousemove", function (e) { var b = e.target.closest(".spot-item"); if (b && +b.getAttribute("data-i") !== spotSel) { spotSel = +b.getAttribute("data-i"); markSel(); } });
    renderSpot();
    document.body.classList.add("lock");
    requestAnimationFrame(function () { requestAnimationFrame(function () { document.body.classList.add("spot-open"); spotEls.input.focus(); }); });
  }
  function closeSpot() {
    if (!spotOpen) return;
    spotOpen = false;
    document.body.classList.remove("spot-open");
    var els = spotEls; spotEls = null;
    setTimeout(function () { els.bd.remove(); els.box.remove(); if (!sheetEl) document.body.classList.remove("lock"); }, 300);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$("[data-search-open]").forEach(function (b) { b.addEventListener("click", openSpot); });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); spotOpen ? closeSpot() : openSpot(); }
    else if (e.key === "/" && !spotOpen && tag !== "input" && tag !== "textarea" && tag !== "select") { e.preventDefault(); openSpot(); }
  });
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || ua);
  $$("[data-kbd]").forEach(function (k) { k.textContent = isMac ? "⌘K" : "Ctrl K"; });

  /* ================= FAQ ================= */
  $$("[data-faq]").forEach(function (wrap) {
    var input = $("input", wrap.parentNode.querySelector(".faq-search") || wrap);
    var items = $$("details", wrap), empty = $(".faq-empty", wrap);
    var seg = wrap.parentNode.querySelector("[data-faq-filter]"), cat = "all";
    function apply() {
      var q = input ? input.value.trim().toLowerCase() : "", shown = 0;
      items.forEach(function (d) {
        var ok = (cat === "all" || d.getAttribute("data-cat") === cat) && (!q || d.textContent.toLowerCase().indexOf(q) > -1);
        d.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      if (empty) empty.style.display = shown ? "none" : "block";
    }
    if (input) input.addEventListener("input", apply);
    if (seg) segmented(seg, function (v) { cat = v; apply(); });
    // One open at a time feels calmer.
    items.forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; }); });
    });
  });
  if (location.hash && /^#q-/.test(location.hash)) { var qd = $(location.hash); if (qd) qd.open = true; }

  /* ================= COPY / SHARE ================= */
  document.addEventListener("click", function (e) {
    var c = e.target.closest && e.target.closest("[data-copy]");
    if (c) {
      e.preventDefault();
      var text = c.getAttribute("data-copy");
      var done = function () { toast("Copied " + text); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () {}); else done();
      return;
    }
    var s = e.target.closest && e.target.closest("[data-share]");
    if (s) {
      e.preventDefault();
      var data = { title: document.title, url: location.href.split("#")[0] };
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(function () { toast("Link copied"); });
    }
  });

  /* ================= PULSE HUB (contact, support tickets, stats) ================= */
  // One Supabase project for every Pulse product. The public key can only call
  // the web_* functions: send a message, read YOUR OWN conversation with its
  // private link, and count downloads / page views. Nobody can list messages.
  var HUB_URL = "https://nouvrneiwiwamcxmvizj.supabase.co";
  var HUB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5vdXZybmVpd2l3YW1jeG12aXpqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMzAzMTEsImV4cCI6MjEwNjcwNjMxMX0.oCKDzxWhPdWhvFaZHz-DSdJKKlKt8YMpytPg87CN1g0";
  // Signed-in visitor (Pulse account, see /account/): Supabase keeps the session here.
  function hubSession() {
    try {
      var s = JSON.parse(localStorage.getItem("sb-nouvrneiwiwamcxmvizj-auth-token") || "null");
      if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 30000)) return s;
    } catch (e) {}
    return null;
  }
  function hub(fn, args, keepalive) {
    var ses = hubSession();
    return fetch(HUB_URL + "/rest/v1/rpc/" + fn, {
      method: "POST",
      keepalive: !!keepalive,
      headers: { "Content-Type": "application/json", apikey: HUB_KEY, Authorization: "Bearer " + (ses ? ses.access_token : HUB_KEY) },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) {
          var m = (j && (j.message || j.hint)) || t || ("HTTP " + r.status);
          if (/Could not find the function|schema cache/i.test(m)) m = "This service is being set up. Please try again soon, or reach us on WhatsApp.";
          throw new Error(String(m).replace(/^[A-Z_]{4,}:\s*/, ""));
        }
        return j;
      });
    });
  }
  function track(fn, args) { try { if (navigator.doNotTrack === "1") return; hub(fn, args, true).catch(function () {}); } catch (e) {} }
  var TICKETS_KEY = "pg_tickets";
  function myTickets() { try { return JSON.parse(localStorage.getItem(TICKETS_KEY) || "[]"); } catch (e) { return []; } }
  function saveTicket(t) {
    try {
      var list = myTickets().filter(function (x) { return x.t !== t.t; });
      list.unshift(t);
      localStorage.setItem(TICKETS_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (e) {}
  }
  function ticketUrl(t) { return location.origin + "/support/?t=" + encodeURIComponent(t); }
  // page views (counted per page per day, no cookies, no personal data)
  track("web_track_view", { p_page: location.pathname });

  // account button in the menu: shows the signed-in visitor's initial
  (function () {
    var ses = hubSession();
    $$("[data-account-link]").forEach(function (a) {
      if (!ses || !ses.user) return;
      var meta = ses.user.user_metadata || {};
      var letter = ((meta.full_name || ses.user.email || "?").trim()[0] || "?").toUpperCase();
      a.classList.add("signed-in");
      a.setAttribute("aria-label", "My account (" + (ses.user.email || "") + ")");
      a.innerHTML = '<span class="acct-dot">' + esc(letter) + "</span>";
    });
  })();

  // newsletter (footer)
  $$("[data-newsletter]").forEach(function (form) {
    var st = $(".form-status", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { st.textContent = "Please enter a valid email."; st.className = "form-status err"; return; }
      var b = $("button", form); b.disabled = true;
      hub("web_subscribe", { p_email: email, p_name: null, p_interests: [], p_source: location.pathname }).then(function () {
        px("Subscribe", { content_name: "Newsletter" });
        st.textContent = "Thank you! You'll get our release news and tips."; st.className = "form-status ok";
        form.email.value = "";
      }).catch(function (err) { st.textContent = err.message; st.className = "form-status err"; })
        .then(function () { b.disabled = false; });
    });
  });

  // Product choices are carried in data-product instead of ?product= URLs.
  // This keeps every demo/contact link on its clean, canonical landing page.
  $$("a[data-product]").forEach(function (a) {
    a.addEventListener("click", function () {
      try { sessionStorage.setItem("pg_product", a.getAttribute("data-product") || ""); } catch (e) {}
    });
  });

  $$("[data-contact-form]").forEach(function (form) {
    var status = $(".form-status", form);
    var kind = form.getAttribute("data-kind-default") || "message";
    var seg = $("[data-kind]", form);
    var demoOnly = $$("[data-demo-only]", form);
    function syncKind() { demoOnly.forEach(function (el) { el.style.display = kind === "demo" ? "" : "none"; }); }
    if (seg) segmented(seg, function (v) { kind = v; syncKind(); });
    syncKind();
    // Keep reading ?product= for old bookmarked links; new links use data-product.
    var pre = new URLSearchParams(location.search).get("product");
    if (!pre) { try { pre = sessionStorage.getItem("pg_product"); } catch (e) {} }
    if (pre && form.product) form.product.value = pre;
    var ses = hubSession();
    if (ses && ses.user) {
      var meta = ses.user.user_metadata || {};
      if (form.name && !form.name.value) form.name.value = meta.full_name || "";
      if (form.email && !form.email.value) form.email.value = ses.user.email || "";
      if (form.organization && !form.organization.value) form.organization.value = meta.organization || "";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.website && form.website.value) return; // bot trap
      var f = form;
      var name = f.name.value.trim(), email = f.email.value.trim(), message = f.message.value.trim();
      status.className = "form-status";
      if (!name || !email || !message) { status.textContent = "Please add your name, email and a message."; status.classList.add("err"); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { status.textContent = "That email address doesn’t look right."; status.classList.add("err"); return; }
      var product = f.product ? f.product.value : "";
      var btn = $('button[type="submit"]', f);
      btn.disabled = true; btn.style.opacity = .6;
      status.textContent = "Sending…";
      var row = {
        name: name, email: email, message: message,
        subject: (f.subject && f.subject.value.trim()) || (kind === "demo" ? "Demo request" : null),
        phone: (f.phone && f.phone.value.trim()) || null,
        organization: (f.organization && f.organization.value.trim()) || null,
        country: (f.country && f.country.value.trim()) || null,
        product: product || null, kind: kind, consent: true,
        details: kind === "demo" ? ["preferred_contact", "deployment_size", "demo_format", "preferred_date", "preferred_time"].reduce(function (o, k) {
          if (f[k] && f[k].value) o[k] = f[k].value; return o;
        }, {}) : {}
      };
      row.page = location.pathname;
      row.lang = navigator.language || null;
      hub("web_contact_submit", { p: row }).then(function (res) {
        px("Lead", { content_name: product || row.kind || "Contact form" });
        var link = res && res.ticket ? ticketUrl(res.ticket) : null;
        if (res && res.ticket) saveTicket({ t: res.ticket, subject: row.subject || (product ? product : "Message"), at: new Date().toISOString() });
        status.innerHTML = "Thank you, " + esc(name.split(" ")[0]) + ". Your message is in. We’ll reply soon." +
          (link ? ' <a href="' + esc(link) + '">Follow the conversation and see our reply here</a> (keep this link; it is private to you).' : "");
        status.classList.add("ok");
        toast(kind === "demo" ? "Demo request sent" : "Message sent");
        f.reset(); if (pre && f.product) f.product.value = pre;
      }).catch(function (err) {
        var wa = "https://wa.me/256700677555?text=" + encodeURIComponent("Hello Pulse Generation, I'm " + name + " (" + email + ").\n" + (product ? "About: " + product + "\n" : "") + message);
        status.innerHTML = (/too many/i.test(err.message) ? "You’ve sent several messages in a short time. " : "We couldn’t send that just now. ") +
          'Please <a href="' + wa + '" target="_blank" rel="noopener">send it on WhatsApp</a> or <a href="mailto:pulsegenerationug@gmail.com?subject=' + encodeURIComponent(product || "Website message") + "&body=" + encodeURIComponent(message) + '">email us</a>.';
        status.classList.add("err");
      }).then(function () { btn.disabled = false; btn.style.opacity = ""; });
    });
  });

  /* ================= SUPPORT: your private conversation ================= */
  $$("[data-support]").forEach(function (box) {
    var t = new URLSearchParams(location.search).get("t");
    function fmt(iso) { try { return new Date(iso).toLocaleString(); } catch (e) { return iso || ""; } }
    function bubble(mine, who, text, at) {
      return '<div class="sup-msg' + (mine ? " mine" : "") + '"><div class="sup-meta">' + esc(who) + " · " + esc(fmt(at)) + "</div><div>" +
        esc(text).replace(/\n/g, "<br>") + "</div></div>";
    }
    function list() {
      var mine = myTickets();
      box.innerHTML = mine.length
        ? '<h3>Your conversations on this device</h3><div class="sup-list">' + mine.map(function (x) {
            return '<a class="sup-item" href="/support/?t=' + encodeURIComponent(x.t) + '"><b>' + esc(x.subject || "Message") + "</b><span>" + esc(fmt(x.at)) + "</span></a>";
          }).join("") + "</div>"
        : '<p class="muted">You have no conversations on this device yet. <a href="/#contact">Send us a message</a> and your private conversation link appears here.</p>';
    }
    function show() {
      box.innerHTML = '<p class="muted">Loading your conversation…</p>';
      hub("web_ticket_view", { p_ticket: t }).then(function (v) {
        saveTicket({ t: t, subject: v.subject || v.product || "Message", at: v.created_at });
        var html = '<div class="sup-head"><h3>' + esc(v.subject || v.product || "Your message") + '</h3><span class="pill ' +
          (v.status === "REPLIED" ? "green" : v.status === "CLOSED" ? "" : "blue") + '">' +
          esc(v.status === "REPLIED" ? "We replied" : v.status === "CLOSED" ? "Closed" : "Waiting for our reply") + "</span></div>" +
          '<div class="sup-thread">' + bubble(true, v.name, v.message, v.created_at) +
          (v.replies || []).map(function (r) { return bubble(r.author === "VISITOR", r.author === "VISITOR" ? v.name : "Pulse Generation UG", r.body, r.created_at); }).join("") + "</div>";
        if (v.status !== "CLOSED") {
          html += '<form class="sup-reply" data-sup-reply><textarea name="body" rows="3" maxlength="5000" placeholder="Write a reply…" required></textarea>' +
            '<button class="btn btn-filled" type="submit">' + I.chat + "Send reply</button></form>";
        }
        html += '<p class="muted mt-16">Keep this page\u2019s link private: anyone with it can read this conversation.</p>';
        box.innerHTML = html;
        var f = $("[data-sup-reply]", box);
        if (f) f.addEventListener("submit", function (e) {
          e.preventDefault();
          var body = f.body.value.trim();
          if (!body) return;
          var b = $("button", f); b.disabled = true;
          hub("web_ticket_reply", { p_ticket: t, p_body: body }).then(function () { toast("Reply sent"); show(); })
            .catch(function (err) { toast(err.message); b.disabled = false; });
        });
      }).catch(function (err) {
        box.innerHTML = '<div class="callout">' + I.warn + "<span>" + esc(err.message) + '</span></div><div class="mt-24"></div>';
        var keep = box.innerHTML; list(); box.innerHTML = keep + box.innerHTML;
      });
    }
    if (t) show(); else list();
  });

  /* ================= PULSEHMIS: patient journey ================= */
  $$("[data-journey]").forEach(function (box) {
    var STAGES = [
      { n: "Reception", t: "Register once. Route instantly.", d: "New or returning patients are registered in one form: name, age, gender, phone, allergies and payment method. Cash, Insurance or Credit is locked in here and carried to every department automatically.", tags: ["Patient search", "Insurance companies", "Allergy capture", "Visit routing"], rows: [["Patient", "Nakato Sarah · 34 F"], ["Payment", "Insurance (company)"], ["Allergies", "Penicillin"], ["Next", "Doctor’s office →"]] },
      { n: "Doctor", t: "Vitals, diagnosis, prescriptions.", d: "Capture vitals with automatic BMI, record complaints and diagnoses, order lab tests and prescribe. PulseHMIS calculates the billable quantity from strength, frequency and duration, and shows the maths.", tags: ["Auto BMI", "Allergy banner", "Lab orders", "THEN CONTINUE WITH…"], rows: [["Temp / Pulse", "37.8 °C · 88 bpm"], ["BMI", "23.5 · healthy"], ["Diagnosis", "Malaria (suspected)"], ["Lab", "Malaria RDT, FBC"]] },
      { n: "Laboratory", t: "Results in the right format.", d: "Text, numeric with reference ranges, paragraphs or full parameter tables with age- and gender-specific ranges. Abnormal values are flagged, and technicians can add a follow-up test on the spot.", tags: ["Reference ranges", "Abnormal flags", "Add test", "Lab counter payments"], rows: [["Malaria RDT", "Positive ⚑"], ["Haemoglobin", "11.2 g/dL"], ["WBC", "7.4 ×10⁹/L"], ["Status", "Back to doctor →"]] },
      { n: "Cashier", t: "Every shilling accounted for.", d: "Consultation, lab and pharmacy totals in one bill, with discounts, partial payments and a full payment history. Lab fees already paid at the counter are deducted, so nobody is charged twice.", tags: ["Installments", "Credit on file", "Over-payment check", "Branded receipts"], rows: [["Consultation", "UGX 20,000"], ["Laboratory", "UGX 15,000"], ["Pharmacy", "UGX 25,000"], ["Paid · Balance", "UGX 60,000 · 0"]] },
      { n: "Pharmacy", t: "Dispense exactly what was prescribed.", d: "The full prescription in chained order, with per-medicine dispensed toggles for partial dispensing and compact labels for a thermal printer. The bill status is visible at a glance.", tags: ["Per-item dispensing", "Prescription labels", "Balance visibility", "Send back to cashier"], rows: [["Artemether-Lumefantrine", "Dispensed ✓"], ["Paracetamol 500 mg", "Dispensed ✓"], ["Label", "Printed"], ["Bill", "Settled"]] },
      { n: "Injection", t: "Every dose, every shift.", d: "A medication administration record for each injectable course: doses planned, given and remaining. Each dose is logged with a time of day, and a 10 Rights safety checklist runs every session.", tags: ["Dose tracking", "Morning/Evening labels", "10 Rights checklist", "Shift handover"], rows: [["Artesunate IV", "Dose 2 of 3"], ["Last given", "Morning · 08:14"], ["Next", "Evening"], ["Checklist", "10/10 ✓"]] }
    ];
    var btns = $$(".journey button", box), panel = $("[data-jpanel]", box), bar = $(".j-progress i", box);
    var prev = $("[data-jprev]", box), next = $("[data-jnext]", box), auto = $("[data-jauto]", box);
    var idx = 0, timer = null;
    function show(i) {
      idx = (i + STAGES.length) % STAGES.length;
      var s = STAGES[idx];
      btns.forEach(function (b, k) { b.classList.toggle("active", k === idx); b.classList.toggle("done", k < idx); b.setAttribute("aria-selected", k === idx); });
      bar.style.width = ((idx + 1) / STAGES.length * 100) + "%";
      panel.innerHTML = '<div class="j-panel"><div><span class="pill teal">Station ' + (idx + 1) + " of 6 · " + s.n + "</span><h3 class=\"mt-16\">" + s.t + "</h3><p>" + s.d + '</p><div class="tags">' + s.tags.map(function (t) { return '<span class="pill">' + t + "</span>"; }).join("") + "</div></div>" +
        '<div class="j-screen">' + s.rows.map(function (r) { return '<div class="line"><span>' + r[0] + "</span><b>" + r[1] + "</b></div>"; }).join("") + "</div></div>";
    }
    function play() { stop(); timer = setInterval(function () { show(idx + 1); }, 4200); if (auto) auto.checked = true; }
    function stop() { clearInterval(timer); timer = null; }
    btns.forEach(function (b, k) { b.addEventListener("click", function () { stop(); if (auto) auto.checked = false; show(k); }); });
    if (prev) prev.addEventListener("click", function () { stop(); if (auto) auto.checked = false; show(idx - 1); });
    if (next) next.addEventListener("click", function () { stop(); if (auto) auto.checked = false; show(idx + 1); });
    if (auto) auto.addEventListener("change", function () { auto.checked ? play() : stop(); });
    show(0);
    if (!reduceMotion && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting && auto && auto.checked && !timer) play(); else if (!e.isIntersecting) stop(); }); }, { threshold: .3 }).observe(box);
    }
  });

  /* ================= PULSEHMIS: BMI ================= */
  $$("[data-bmi]").forEach(function (box) {
    var w = $("[name=w]", box), h = $("[name=h]", box), out = $("[data-bmi-out]", box), lab = $("[data-bmi-label]", box), wl = $("[data-w]", box), hl = $("[data-h]", box);
    function calc() {
      var bmi = +w.value / Math.pow(+h.value / 100, 2);
      out.textContent = bmi.toFixed(1); wl.textContent = w.value; hl.textContent = h.value;
      var c = bmi < 18.5 ? ["Underweight", "orange"] : bmi < 25 ? ["Healthy range", "green"] : bmi < 30 ? ["Overweight", "orange"] : ["Obese range", "red"];
      lab.textContent = c[0]; lab.className = "pill " + c[1];
    }
    w.addEventListener("input", calc); h.addEventListener("input", calc); calc();
  });

  /* ================= EDUPULSE: report card ================= */
  $$("[data-reportcard]").forEach(function (box) {
    var scale = [[80, "A", "Excellent"], [70, "B", "Very good"], [60, "C", "Good"], [50, "D", "Satisfactory"], [40, "E", "Fair"], [0, "F", "Needs improvement"]];
    function grade(t) { for (var i = 0; i < scale.length; i++) if (t >= scale[i][0]) return scale[i]; return scale[scale.length - 1]; }
    function calc() {
      var totals = [];
      $$("tbody tr", box).forEach(function (tr) {
        var ins = $$("input", tr);
        ins.forEach(function (inp) { var max = +inp.max; if (+inp.value > max) inp.value = max; if (+inp.value < 0) inp.value = 0; });
        var total = (+ins[0].value || 0) + (+ins[1].value || 0);
        var g = grade(total);
        $("[data-total]", tr).textContent = total;
        var ge = $("[data-grade]", tr); ge.textContent = g[1]; ge.className = "grade g-" + g[1];
        $("[data-remark]", tr).textContent = g[2];
        totals.push(total);
      });
      var sum = totals.reduce(function (a, b) { return a + b; }, 0), avg = sum / totals.length;
      $("[data-rc-total]", box).textContent = sum + " / " + totals.length * 100;
      $("[data-rc-avg]", box).textContent = avg.toFixed(1) + "%";
      var g = grade(avg);
      var ge = $("[data-rc-grade]", box); ge.textContent = g[1]; ge.className = "grade g-" + g[1];
      $("[data-rc-comment]", box).textContent = g[2];
    }
    box.addEventListener("input", calc); calc();
  });

  /* ================= EDUPULSE: attendance ================= */
  $$("[data-attendance]").forEach(function (box) {
    var order = ["PRESENT", "ABSENT", "LATE", "EXCUSED", "SICK"];
    var list = $(".attn", box), ring = $(".ring", box), pct = $("[data-attn-pct]", box), sumEl = $("[data-attn-sum]", box);
    function update() {
      var sts = $$(".st", list).map(function (s) { return s.textContent; });
      var present = sts.filter(function (s) { return s === "PRESENT" || s === "LATE"; }).length;
      var p = Math.round(present / sts.length * 100);
      ring.style.setProperty("--p", p);
      ring.style.setProperty("--ring-c", p >= 80 ? "var(--green)" : p >= 60 ? "var(--orange)" : "var(--red)");
      pct.textContent = p + "%";
      var counts = {}; sts.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; });
      sumEl.innerHTML = order.filter(function (o) { return counts[o]; }).map(function (o) { return '<span class="pill st-' + o + '">' + counts[o] + " " + o.toLowerCase() + "</span>"; }).join("");
    }
    list.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var st = $(".st", b), i = (order.indexOf(st.textContent) + 1) % order.length;
      st.textContent = order[i]; st.className = "st st-" + order[i];
      update();
    });
    var all = $("[data-attn-all]", box);
    if (all) all.addEventListener("click", function () { $$(".st", list).forEach(function (s) { s.textContent = "PRESENT"; s.className = "st st-PRESENT"; }); update(); toast("All marked present"); });
    var save = $("[data-attn-save]", box);
    if (save) save.addEventListener("click", function () { toast("Attendance saved, offline"); });
    update();
  });

  /* ================= EDUPULSE: fee account ================= */
  $$("[data-fees]").forEach(function (box) {
    var slider = $("input[type=range]", box), total = +box.getAttribute("data-total");
    var paidEl = $("[data-paid]", box), balEl = $("[data-bal]", box), ring = $(".ring", box), pct = $("[data-fee-pct]", box), rec = $("[data-rec]", box);
    function fmt(n) { return n.toLocaleString("en-UG"); }
    function upd() {
      var paid = +slider.value, p = Math.round(paid / total * 100);
      paidEl.textContent = fmt(paid); balEl.textContent = fmt(total - paid);
      ring.style.setProperty("--p", p); ring.style.setProperty("--ring-c", p >= 100 ? "var(--green)" : "var(--edu)");
      pct.textContent = p + "%";
      rec.textContent = "REC-2026-" + String(1 + Math.round(paid / 50000)).padStart(6, "0");
    }
    slider.addEventListener("input", upd); upd();
  });

  /* ================= EDUPULSE: letterhead ================= */
  $$("[data-letterhead-ctl]").forEach(function (seg) {
    var lh = document.getElementById(seg.getAttribute("data-letterhead-ctl"));
    segmented(seg, function (v) { lh.setAttribute("data-layout", v); });
  });

  /* ================= LUDO: dice ================= */
  $$("[data-dice]").forEach(function (box) {
    var dice = $(".dice", box), word = $(".callout-word", box), btn = $("button", box), hist = $("[data-dice-hist]", box);
    // Rotation that brings each face to the front.
    var faces = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
    var words = { 1: "Emu!", 2: "Bbiri!", 3: "Ssatu!", 4: "Nnya!", 5: "Ttaano!", 6: "Mukaga!" };
    var spins = 0, rolling = false, sixes = 0;
    btn.addEventListener("click", function () {
      if (rolling) return;
      rolling = true; btn.disabled = true;
      var n = 1 + Math.floor(Math.random() * 6);
      spins += 2;
      var f = faces[n];
      dice.style.transform = "rotateX(" + (f[0] - 360 * spins) + "deg) rotateY(" + (f[1] + 360 * spins) + "deg)";
      word.classList.remove("pop"); word.textContent = "";
      setTimeout(function () {
        word.textContent = words[n];
        word.style.color = n === 6 ? "var(--yellow)" : "";
        void word.offsetWidth; word.classList.add("pop");
        sixes = n === 6 ? sixes + 1 : 0;
        if (hist) {
          var chip = document.createElement("span");
          chip.className = "pill" + (n === 6 ? " orange" : "");
          chip.textContent = n;
          hist.insertBefore(chip, hist.firstChild);
          while (hist.children.length > 8) hist.removeChild(hist.lastChild);
        }
        if (n === 6) toast(sixes > 1 ? "Another six! Roll again." : "Mukaga! A six lets a token out. Roll again.", "info");
        rolling = false; btn.disabled = false;
      }, reduceMotion ? 50 : 1300);
    });
  });

  /* ================= LUDO: quick chat ================= */
  $$("[data-quickchat]").forEach(function (box) {
    var area = $(".bubbles", box);
    var replies = ["Good luck!", "Nice move!", "Almost!", "Well played!", "😂", "👏", "Oops!"];
    function add(text, me) {
      var b = document.createElement("div"); b.className = "bubble" + (me ? " me" : ""); b.textContent = text;
      area.appendChild(b);
      while (area.children.length > 5) area.removeChild(area.firstChild);
    }
    $$(".quickchat button", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        add(btn.textContent, true);
        setTimeout(function () { add(replies[Math.floor(Math.random() * replies.length)], false); }, 700);
      });
    });
  });

  /* ================= CUSTOMERS PAGE FILTER ================= */
  $$("[data-stories-filter]").forEach(function (seg) {
    segmented(seg, function (v) {
      $$("[data-stories-all] .story-card").forEach(function (c) { c.hidden = !!v && c.getAttribute("data-product") !== v; });
    });
  });

  /* ================= PRODUCTS MENU ================= */
  $$("[data-products-menu]").forEach(function (menu) {
    var btn = $(".pm-btn", menu), panel = $(".pm-panel", menu), timer = null;
    function set(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      menu.classList.toggle("open", open);
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    if (matchMedia("(hover: hover)").matches) {
      menu.addEventListener("mouseenter", function () { clearTimeout(timer); set(true); });
      menu.addEventListener("mouseleave", function () { timer = setTimeout(function () { set(false); }, 180); });
    }
    document.addEventListener("click", function (e) { if (!menu.contains(e.target)) set(false); });
    menu.addEventListener("keydown", function (e) {
      var items = $$("a", panel), i = items.indexOf(document.activeElement);
      if (e.key === "Escape") { set(false); btn.focus(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); set(true); (items[i + 1] || items[0]).focus(); }
      else if (e.key === "ArrowUp" && !panel.hidden) { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
    });
    menu.addEventListener("focusout", function (e) { if (!menu.contains(e.relatedTarget)) set(false); });
  });

  /* ================= COOKIE CONSENT (analytics + Meta Pixel load only after "Accept") ================= */
  function consent() { try { return localStorage.getItem("pg_consent"); } catch (e) { return null; } }
  function cookieBanner() {
    if ($(".cookie-bar")) return;
    var bar = el("div", "cookie-bar glass");
    bar.setAttribute("role", "dialog");
    bar.setAttribute("aria-label", "Cookie choices");
    var p = el("p", "", "We'd like to use cookies to count visits and measure our adverts (Google Analytics and Meta). Nothing loads unless you accept. ");
    var more = el("a", "", "Privacy notice"); more.href = "/privacy/"; p.appendChild(more);
    bar.appendChild(p);
    var row = el("div", "cookie-actions");
    var no = el("button", "btn btn-sm btn-gray", "Decline"), yes = el("button", "btn btn-sm", "Accept");
    no.type = yes.type = "button";
    function choose(v) {
      try { localStorage.setItem("pg_consent", v); } catch (e) {}
      bar.remove();
      if (v === "yes" && window.pgLoadTracking) window.pgLoadTracking();
      if (v === "no" && window.pgTrackingOn) location.reload(); // unload trackers that were already running
    }
    no.onclick = function () { choose("no"); };
    yes.onclick = function () { choose("yes"); };
    row.appendChild(no); row.appendChild(yes); bar.appendChild(row);
    document.body.appendChild(bar);
  }
  if (!consent()) cookieBanner();
  $$("[data-cookie-settings]").forEach(function (b) { b.addEventListener("click", cookieBanner); });

  /* ================= STATUS PAGE ================= */
  $$("[data-status]").forEach(function (list) {
    // Public "anon" keys, the same ones shipped inside the apps; /auth/v1/health only says whether the service is up.
    var HUB2_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNyYWR3bnNsbGV6dHVwcnpta2JtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTE1Njk2NTIsImV4cCI6MjEwNzE0NTY1Mn0.xD5vsXojzc4lkiUH24AQPYh9R6gbcDD3-YihtuyW0mg";
    var checks = {
      web: function () { return Promise.resolve(); },
      hub1: function () { return fetch(HUB_URL + "/auth/v1/health", { headers: { apikey: HUB_KEY }, cache: "no-store" }); },
      hub2: function () { return fetch("https://cradwnslleztuprzmkbm.supabase.co/auth/v1/health", { headers: { apikey: HUB2_KEY }, cache: "no-store" }); },
      downloads: function () { return fetch("https://api.github.com/repos/pulsegenerationug/pulsegeneration/releases/latest", { cache: "no-store" }); }
    };
    var overall = $("[data-status-overall]"), when = $("[data-status-time]");
    function run() {
      var rows = $$("[data-check]", list), bad = 0, done = 0;
      rows.forEach(function (row) {
        var t0 = performance.now(), txt = $(".status-text", row);
        var timeout = new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, 10000); });
        Promise.race([checks[row.getAttribute("data-check")](), timeout]).then(function (r) {
          if (r && !r.ok) throw new Error(r.status);
          row.className = "status-row tile ok"; txt.textContent = t("Working") + " · " + Math.round(performance.now() - t0) + " ms";
        }).catch(function () {
          bad++; row.className = "status-row tile down"; txt.textContent = t("Not responding");
        }).then(function () {
          if (++done < rows.length) return;
          overall.className = "status-overall tile " + (bad ? "down" : "ok");
          $("b", overall).textContent = t(bad ? "Some services are having problems" : "All services are working");
          when.textContent = t("Last checked") + " " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + ".";
        });
      });
    }
    run();
    setInterval(function () { if (!document.hidden) run(); }, 60000);
  });

  /* ================= LANGUAGES ================= */
  var LANGS = { en: "English", fr: "Français", sw: "Kiswahili", zh: "中文", ar: "العربية", es: "Español", pt: "Português",
    de: "Deutsch", it: "Italiano", ru: "Русский", tr: "Türkçe", id: "Bahasa Indonesia", hi: "हिन्दी" };
  var LANG = document.documentElement.lang || "en";
  var LANG_PATHS = window.PG_LANG_PATHS || ["/", "/pulsehmis/", "/pulselmis/", "/edupulse/", "/pulseremit-pro/", "/pulsestock/", "/pulseproperty/",
    "/lwasa-ludo/", "/pricing/", "/demo/", "/customers/", "/security/", "/company/", "/help/", "/status/", "/support/", "/account/"];
  function basePath(path) { var m = path.match(/^\/([a-z]{2})(\/.*)$/); return m && LANGS[m[1]] ? m[2] : path; }
  function langUrl(lang, path) {
    var b = basePath(path);
    if (lang === "en" || LANG_PATHS.indexOf(b) < 0) return b;
    return "/" + lang + b;
  }
  $$("[data-lang-menu]").forEach(function (menu) {
    var btn = $("button", menu), list = $(".lang-list", menu);
    Object.keys(LANGS).forEach(function (code) {
      var a = el("a", "", LANGS[code]);
      a.href = langUrl(code, location.pathname) + location.search + location.hash;
      a.lang = code; a.hreflang = code;
      if (code === LANG) a.setAttribute("aria-current", "true");
      a.addEventListener("click", function () { try { localStorage.setItem("pg_lang", code); } catch (e) {} });
      list.appendChild(a);
    });
    function set(open) { btn.setAttribute("aria-expanded", open ? "true" : "false"); list.hidden = !open; }
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(list.hidden); });
    document.addEventListener("click", function (e) { if (!menu.contains(e.target)) set(false); });
    menu.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
  });
  // On the English site, offer the visitor's own language once (never redirect: search engines and shared links stay predictable).
  (function () {
    if (LANG !== "en" || LANG_PATHS.indexOf(location.pathname) < 0) return;
    var saved = null; try { saved = localStorage.getItem("pg_lang"); } catch (e) {}
    if (saved) return;
    var want = (navigator.languages || [navigator.language || ""]).map(function (l) { return String(l).slice(0, 2).toLowerCase(); })
      .filter(function (l) { return LANGS[l]; })[0];
    if (!want || want === "en") return;
    var OFFER = { fr: "Voir ce site en français", sw: "Tazama tovuti hii kwa Kiswahili", zh: "以中文查看本网站", ar: "اعرض هذا الموقع بالعربية",
      es: "Ver este sitio en español", pt: "Ver este site em português", de: "Diese Website auf Deutsch ansehen", it: "Visualizza questo sito in italiano",
      ru: "Открыть сайт на русском", tr: "Bu siteyi Türkçe görüntüle", id: "Lihat situs ini dalam Bahasa Indonesia", hi: "यह साइट हिन्दी में देखें" };
    var bar = el("div", "lang-offer glass"); bar.lang = want;
    var go = el("a", "btn btn-sm", OFFER[want]); go.href = langUrl(want, location.pathname);
    go.addEventListener("click", function () { try { localStorage.setItem("pg_lang", want); } catch (e) {} });
    var x = el("button", "lang-offer-x", "×"); x.type = "button"; x.setAttribute("aria-label", "Close");
    x.onclick = function () { bar.remove(); try { localStorage.setItem("pg_lang", "en"); } catch (e) {} };
    bar.appendChild(go); bar.appendChild(x); document.body.appendChild(bar);
  })();
  // Translate text and links that this script adds after the page has loaded.
  if (I18N) {
    var ATTR = ["placeholder", "aria-label", "title"];
    var fix = function (node) {
      if (node.nodeType === 3) {
        var raw = node.nodeValue, key = raw.trim();
        if (key && I18N[key]) node.nodeValue = raw.replace(key, I18N[key]);
        return;
      }
      if (node.nodeType !== 1 || /^(SCRIPT|STYLE|svg)$/.test(node.nodeName)) return;
      ATTR.forEach(function (a) { var v = node.getAttribute(a); if (v && I18N[v.trim()]) node.setAttribute(a, I18N[v.trim()]); });
      if (node.nodeName === "A") {
        var h = node.getAttribute("href");
        if (h && h.charAt(0) === "/" && h.charAt(1) !== "/" && !node.hasAttribute("hreflang")) {
          var parts = h.match(/^([^?#]*)(.*)$/);
          if (basePath(parts[1]) === parts[1] && LANG_PATHS.indexOf(parts[1]) >= 0) node.setAttribute("href", "/" + LANG + parts[1] + parts[2]);
        }
      }
      for (var c = node.firstChild; c; c = c.nextSibling) fix(c);
    };
    fix(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === "characterData") fix(m.target);
        else m.addedNodes.forEach(fix);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ================= MISC ================= */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  if (PLATFORM === "ios") {
    $$("[data-apple-note]").forEach(function (el) { el.hidden = false; });
  }
  window.PG = { openSheet: openSheet, toast: toast, openSearch: openSpot };
})();
