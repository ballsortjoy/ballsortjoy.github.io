(function () {
  "use strict";
  var ROOT = document.body.getAttribute("data-root") || "";
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  // ---- theme
  var tb = $("theme");
  if (tb) tb.addEventListener("click", function () {
    var t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t; try { localStorage.setItem("jj-theme", t); } catch (e) {}
  });

  // ---- search index (loaded lazily)
  var IDX = null, loading = null;
  function loadIdx() {
    if (IDX) return Promise.resolve(IDX);
    if (!loading) loading = fetch(ROOT + "data/search.json").then(function (r) { return r.json(); }).then(function (j) {
      IDX = j.g.map(function (g) { return { t: g[0], s: g[1], c: j.c[g[2]], i: g[3], k: (g[0] + " " + j.c[g[2]] + " " + g[4]).toLowerCase(), tl: g[0].toLowerCase() }; });
      return IDX;
    });
    return loading;
  }
  function find(q, max) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var words = q.split(/\s+/), out = [];
    for (var n = 0; n < IDX.length; n++) {
      var g = IDX[n], ok = true;
      for (var w = 0; w < words.length; w++) if (g.k.indexOf(words[w]) < 0) { ok = false; break; }
      if (!ok) continue;
      var sc = g.tl === q ? 0 : g.tl.indexOf(q) === 0 ? 1 : g.tl.indexOf(q) > 0 ? 2 : 3;
      out.push([sc, n, g]);
    }
    out.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    return out.slice(0, max || 1e9).map(function (x) { return x[2]; });
  }
  function cardHTML(g) {
    return '<a class="card" href="' + ROOT + "g/" + g.s + '/"><img src="' + esc(g.i) + '" alt="' + esc(g.t) + '" width="256" height="192" loading="lazy" decoding="async"><span class="t">' + esc(g.t) + "</span></a>";
  }

  var q = $("q"), sugg = $("sugg"), sel = -1;
  function go(v) { v = (v || q.value).trim(); if (v) location.href = ROOT + "search/?q=" + encodeURIComponent(v); }
  if (q) {
    q.addEventListener("focus", loadIdx);
    q.addEventListener("input", function () {
      var v = q.value; sel = -1;
      if (!v.trim()) { sugg.hidden = true; return; }
      loadIdx().then(function () {
        var r = find(v, 7);
        if (!r.length) { sugg.innerHTML = '<a href="#" onclick="return false"><span>No games found</span></a>'; }
        else sugg.innerHTML = r.map(function (g) { return '<a href="' + ROOT + "g/" + g.s + '/"><img src="' + esc(g.i) + '" alt=""><span>' + esc(g.t) + "<small>" + esc(g.c) + "</small></span></a>"; }).join("");
        sugg.hidden = false;
      });
    });
    q.addEventListener("keydown", function (e) {
      var items = sugg.querySelectorAll("a");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); if (!items.length) return;
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach(function (a, i) { a.classList.toggle("on", i === sel); });
      } else if (e.key === "Enter") {
        e.preventDefault(); if (sel >= 0 && items[sel]) location.href = items[sel].href; else go();
      } else if (e.key === "Escape") sugg.hidden = true;
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".search")) sugg.hidden = true; });
    $("qgo").addEventListener("click", function () { go(); });
  }

  // ---- search page
  if (document.body.classList.contains("page-search")) {
    var term = new URLSearchParams(location.search).get("q") || "";
    if (q) q.value = term;
    if (term) loadIdx().then(function () {
      var r = find(term);
      $("sh").textContent = 'Results for "' + term + '"';
      $("sinfo").textContent = r.length ? r.length + " games found" + (r.length > 300 ? " (showing the first 300 - add another word to narrow it down)" : "") : "No games found. Try a shorter word, e.g. car, puzzle, ball.";
      $("results").innerHTML = r.slice(0, 300).map(cardHTML).join("");
      document.title = term + " games - Search | JoltJoy";
    });
  }

  // ---- game page
  var player = $("player");
  if (player) {
    // game frames are never machine-translated; remember the real title before any page translation
    player.classList.add("notranslate"); player.setAttribute("translate", "no");
    var h1el = document.querySelector(".pbar h1"), gameTitle = h1el ? h1el.textContent : document.title;
    var btn = $("playbtn");
    var start = function () {
      if (player.querySelector("iframe")) return;
      var f = document.createElement("iframe");
      f.src = player.getAttribute("data-src");
      f.title = gameTitle;
      f.allow = "autoplay; fullscreen; gamepad; gyroscope; accelerometer";
      f.setAttribute("allowfullscreen", "");
      f.setAttribute("scrolling", "no");
      player.appendChild(f);
      $("cover").remove();
      var rec = store("jj-recent") || [];
      var me = { s: location.pathname.replace(/\/$/, "").split("/").pop(), t: f.title, i: player.querySelector("img") ? "" : "" };
      var im = document.querySelector('meta[property="og:image"]'); me.i = im ? im.content : "";
      rec = [me].concat(rec.filter(function (x) { return x.s !== me.s; })).slice(0, 12);
      store("jj-recent", rec);
    };
    btn.addEventListener("click", start);
    $("fs").addEventListener("click", function () {
      start();
      var el = player, rq = el.requestFullscreen || el.webkitRequestFullscreen;
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      else if (rq) rq.call(el);
    });
  }


  // ---- Translate button: any language, machine translation by Google, loaded ONLY after the visitor asks.
  // 1) Google Translate website element (translates this page in place; choice kept in the googtrans cookie).
  // 2) If it does not load within a few seconds (blocked, legacy service gone), a link opens the page through
  //    translate.google.com instead. No new URLs on this site are created either way.
  var trb = $("tr");
  if (trb) {
    var SRC = (document.documentElement.lang || "en").split("-")[0];
    var TRL = [["af","Afrikaans"],["sq","Shqip"],["ar","العربية"],["bn","বাংলা"],["bg","Български"],["ca","Català"],["zh-CN","中文(简体)"],["zh-TW","中文(繁體)"],
      ["hr","Hrvatski"],["cs","Čeština"],["da","Dansk"],["nl","Nederlands"],["en","English"],["et","Eesti"],["fil","Filipino"],["fi","Suomi"],["fr","Français"],
      ["de","Deutsch"],["el","Ελληνικά"],["gu","ગુજરાતી"],["ha","Hausa"],["he","עברית"],["hi","हिन्दी"],["hu","Magyar"],["id","Bahasa Indonesia"],["it","Italiano"],
      ["ja","日本語"],["kn","ಕನ್ನಡ"],["kk","Қазақ"],["ko","한국어"],["lv","Latviešu"],["lt","Lietuvių"],["ms","Bahasa Melayu"],["ml","മലയാളം"],["mr","मराठी"],
      ["ne","नेपाली"],["no","Norsk"],["fa","فارسی"],["pl","Polski"],["pt","Português"],["pa","ਪੰਜਾਬੀ"],["ro","Română"],["ru","Русский"],["sr","Српски"],
      ["sk","Slovenčina"],["sl","Slovenščina"],["es","Español"],["sw","Kiswahili"],["sv","Svenska"],["ta","தமிழ்"],["te","తెలుగు"],["th","ไทย"],["tr","Türkçe"],
      ["uk","Українська"],["ur","اردو"],["uz","Oʻzbek"],["vi","Tiếng Việt"],["yo","Yorùbá"],["zu","isiZulu"]];
    var menu = null, gtState = 0; // 0 not loaded, 1 loading, 2 ready, 3 failed
    var d = trb.dataset;
    function gtCookie() { var m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]+)/); return m ? decodeURIComponent(m[1]) : ""; }
    function setCookie(v) {
      var host = location.hostname, exp = v ? "" : ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
      document.cookie = "googtrans=" + v + ";path=/" + exp;
      if (host.indexOf(".") > 0) document.cookie = "googtrans=" + v + ";path=/;domain=" + host + exp;
    }
    function proxyURL(tl) { return "https://translate.google.com/translate?sl=" + SRC + "&tl=" + encodeURIComponent(tl) + "&u=" + encodeURIComponent(location.href); }
    function translated() { var c = document.documentElement.className; return /translated-(ltr|rtl)/.test(c); }
    function loadGT(tl, onFail) {
      if (gtState !== 0) return;
      var done = false, fail = function () { if (done) return; done = true; if (onFail) onFail(); };
      gtState = 1;
      var box = document.createElement("div"); box.id = "gt-el"; box.hidden = true; document.body.appendChild(box);
      window.jjGTInit = function () {
        try { new google.translate.TranslateElement({ pageLanguage: SRC, autoDisplay: false }, "gt-el"); gtState = 2; }
        catch (e) { gtState = 3; fail(); }
      };
      var s = document.createElement("script");
      s.src = "https://translate.google.com/translate_a/element.js?cb=jjGTInit"; s.async = true;
      s.onerror = function () { gtState = 3; fail(); };
      document.head.appendChild(s);
      setTimeout(function () { if (gtState !== 2 || (tl && !translated())) { if (gtState !== 2) gtState = 3; fail(); } }, 6000);
    }
    function closeMenu() { if (menu) { menu.hidden = true; trb.setAttribute("aria-expanded", "false"); } }
    function pick(tl, label) {
      var status = menu.querySelector(".tr-status");
      if (tl === SRC) { setCookie(""); location.reload(); return; }
      setCookie("/" + SRC + "/" + tl);
      status.innerHTML = esc(d.trWait || "…");
      var failed = function () {
        if (translated()) { status.innerHTML = ""; closeMenu(); return; }
        setCookie("");
        status.innerHTML = '<a class="tr-open" href="' + esc(proxyURL(tl)) + '" target="_blank" rel="noopener nofollow">' + esc((d.trOpen || "Open translated page") + " (" + label + ")") + "</a>";
      };
      if (gtState === 2) {
        var sel = document.querySelector("select.goog-te-combo");
        if (sel) { sel.value = tl; sel.dispatchEvent(new Event("change")); }
        setTimeout(function () { if (translated()) { status.innerHTML = ""; closeMenu(); } else failed(); }, 4000);
      } else if (gtState === 3) failed();
      else loadGT(tl, failed);
      if (gtState !== 3) {
        var t0 = Date.now(), iv = setInterval(function () {
          if (translated()) { clearInterval(iv); status.innerHTML = ""; closeMenu(); }
          else if (Date.now() - t0 > 7000) clearInterval(iv);
        }, 300);
      }
    }
    function buildMenu() {
      menu = document.createElement("div");
      menu.hidden = true;
      menu.className = "trmenu notranslate"; menu.setAttribute("translate", "no"); menu.setAttribute("role", "dialog");
      menu.setAttribute("aria-label", d.trTitle || "Translate");
      var cur = (gtCookie().split("/")[2] || "");
      var list = TRL.filter(function (x) { return x[0] !== SRC; }).map(function (x) {
        return '<button type="button" data-tl="' + x[0] + '"' + (x[0] === cur ? ' class="on"' : "") + ">" + esc(x[1]) + "</button>";
      }).join("");
      menu.innerHTML = '<div class="tr-head"><b>' + esc(d.trTitle || "Translate") + '</b><button type="button" class="tr-x" aria-label="Close">&times;</button></div>' +
        '<p class="tr-note">' + esc(d.trNote || "") + "</p>" +
        (cur ? '<button type="button" class="tr-orig" data-tl="' + SRC + '">' + esc(d.trOrig || "Original") + "</button>" : "") +
        '<div class="tr-status" aria-live="polite"></div><div class="tr-list">' + list + "</div>";
      trb.parentNode.appendChild(menu);
      menu.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b) return;
        if (b.classList.contains("tr-x")) { closeMenu(); return; }
        if (b.dataset.tl) pick(b.dataset.tl, b.textContent);
      });
    }
    trb.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!menu) buildMenu();
      menu.hidden = !menu.hidden;
      trb.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    });
    document.addEventListener("click", function (e) { if (menu && !menu.hidden && !e.target.closest(".trmenu") && e.target !== trb) closeMenu(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    // a visitor who already chose a language keeps it on the next page (only then is Google's script loaded)
    var c0 = gtCookie().split("/")[2];
    if (c0 && c0 !== SRC) loadGT(null, function () { setCookie(""); });
  }

  // ---- "Report a problem" links: the support address is stored reversed + base64 and turned into a mailto: link only on tap
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-rm]");
    if (!a) return;
    e.preventDefault();
    try {
      var m = atob(a.getAttribute("data-rm")).split("").reverse().join("");
      location.href = "mailto:" + m + "?subject=" + encodeURIComponent(a.getAttribute("data-rs") || "") +
        "&body=" + encodeURIComponent(a.getAttribute("data-rb") || "");
    } catch (err) {}
  });

  // ---- header menu (<details>, works without JS): close it on an outside tap or Escape
  var mn = $("menu");
  if (mn) {
    document.addEventListener("click", function (e) { if (mn.open && !mn.contains(e.target)) mn.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mn.open) mn.open = false; });
  }

  // ---- home banner: pause its animations while it is scrolled out of view (saves battery/CPU on phones)
  var bn = document.querySelector(".bn-joltjoy");
  if (bn && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { bn.classList.toggle("bn-off", !es[0].isIntersecting); }).observe(bn);
  }

  // ---- home: continue playing
  var rs = $("recent-strip");
  if (rs) {
    var rec = store("jj-recent") || [];
    if (rec.length) { rs.innerHTML = rec.map(cardHTML).join(""); $("recent").hidden = false; }
  }
})();
