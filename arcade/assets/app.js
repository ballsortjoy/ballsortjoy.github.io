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
    var btn = $("playbtn");
    var start = function () {
      if (player.querySelector("iframe")) return;
      var f = document.createElement("iframe");
      f.src = player.getAttribute("data-src");
      f.title = document.querySelector(".pbar h1").textContent;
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

  // ---- home: continue playing
  var rs = $("recent-strip");
  if (rs) {
    var rec = store("jj-recent") || [];
    if (rec.length) { rs.innerHTML = rec.map(cardHTML).join(""); $("recent").hidden = false; }
  }
})();
