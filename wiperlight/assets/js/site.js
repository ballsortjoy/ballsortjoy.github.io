// Wiperlight site: nav, "Watch the drive", lazy 3D garage.
(function () {
  "use strict";
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("solid", window.scrollY > 40); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Watch the drive: scroll to the clip and play it (muted, so autoplay is allowed)
  var watchBtn = document.getElementById("watchBtn"), drive = document.getElementById("driveVideo");
  watchBtn.addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("watch").scrollIntoView({ behavior: "smooth", block: "start" });
    drive.preload = "auto";
    var p = drive.play(); if (p && p.catch) p.catch(function () { });
  });
  // play the clip when it scrolls into view, pause when it leaves
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { drive.preload = "auto"; var p = drive.play(); if (p && p.catch) p.catch(function () { }); }
        else if (!drive.paused) drive.pause();
      });
    }, { threshold: 0.45 }).observe(drive);
  }
  // pause hero video when off screen (saves battery); respect reduced motion
  var hero = document.getElementById("heroVideo");
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { hero.removeAttribute("autoplay"); hero.pause(); }
  else if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { var p = hero.play(); if (p && p.catch) p.catch(function () { }); } else hero.pause(); }); }).observe(hero);
  }

  // ---------- 3D garage (loaded only when it comes near the screen) ----------
  var host = document.getElementById("viewer"), tabs = [].slice.call(document.querySelectorAll(".car-tabs button")),
    sws = [].slice.call(document.querySelectorAll(".sw")), spinBtn = document.getElementById("spinAll"),
    loadingEl = document.getElementById("viewerLoading"), hintEl = document.getElementById("viewerHint"),
    nameEl = document.getElementById("carName"), moodEl = document.getElementById("carMood"), descEl = document.getElementById("carDesc");
  var V = null, mod = null, started = false;
  var ui = {
    loading: function (on) { loadingEl.hidden = !on; },
    ready: function () { host.classList.add("ready"); },
    fail: function (err) { console.warn("3D viewer unavailable:", err && err.message ? err.message : err); document.getElementById("viewerFallback").hidden = false; loadingEl.hidden = true; host.classList.remove("ready"); },
    hint: function (on) { hintEl.classList.toggle("gone", !on); },
    spinAll: function (on) { spinBtn.setAttribute("aria-pressed", on ? "true" : "false"); spinBtn.querySelector("span").textContent = on ? "Stop spinning" : "Spin all cars"; },
    car: function (i) {
      tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i ? "true" : "false"); });
      if (mod) { nameEl.textContent = mod.CARS[i].name; moodEl.textContent = mod.CARS[i].mood; descEl.textContent = mod.CARS[i].desc; sws[0].style.setProperty("--c", mod.CARS[i].swatch); sws[0].dataset.paint = mod.CARS[i].def; ui.paint(V ? V.paintOf(i) : ""); }
    },
    paint: function (hex) { sws.forEach(function (s) { var on = s.dataset.paint === (hex || ""); s.classList.toggle("on", on); s.setAttribute("aria-pressed", on ? "true" : "false"); }); }
  };
  function boot() {
    if (started) return; started = true; ui.loading(true);
    import("./viewer.js").then(function (m) {
      mod = m; V = m.start(host, ui); window.__viewer = V;
      if (!V) return;
    }).catch(function (err) { ui.fail(err); });
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); boot(); } }, { rootMargin: "300px 0px" });
    io.observe(host);
  } else boot();

  tabs.forEach(function (t, i) { t.addEventListener("click", function () { if (!V) { boot(); return; } V.setSpinAll(false); V.show(i); }); });
  sws.forEach(function (s) { s.addEventListener("click", function () { if (V) V.paint(s.dataset.paint); }); });
  spinBtn.addEventListener("click", function () { if (V) V.toggleSpinAll(); else boot(); });

  // ---------- music mini player (never autoplays) ----------
  var TR = [
    { f: "road1-cherry-blossom", road: "Cherry Blossom", title: "Morning Sky", by: "Centurion_of_war" },
    { f: "road2-desert-sunset", road: "Desert Sunset", title: "Sand Castles", by: "Juhani Junkala" },
    { f: "road3-aurora-night", road: "Aurora Night", title: "Heavenly Loop", by: "isaiah658" },
    { f: "road4-autumn-forest", road: "Autumn Forest", title: "A Place I Call Home", by: "Juhani Junkala" },
    { f: "road5-rainy-city", road: "Rainy City", title: "Calm Ambient 1", by: "cynicmusic" },
    { f: "road6-coastal-morning", road: "Coastal Morning", title: "Peaceful Days", by: "Juhani Junkala" }
  ];
  var au = document.getElementById("audio"), pl = document.getElementById("player"), playB = document.getElementById("pPlay"),
    roadEl = document.getElementById("pRoad"), titleEl = document.getElementById("pTitle"), timeEl = document.getElementById("pTime"),
    seek = document.getElementById("pSeek"), wave = document.getElementById("pWave"), list = document.getElementById("pTracks");
  var cur = 0, actx = null, an = null, freq = null, seeking = false;
  TR.forEach(function (t, i) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="t">' + t.road + '<span class="c">“' + t.title + '” — ' + t.by + ' · CC0</span></span>';
    b.addEventListener("click", function () { if (i === cur && !au.paused) { au.pause(); return; } load(i); playNow(); });
    li.appendChild(b); list.appendChild(li);
  });
  var fmt = function (x) { x = Math.max(0, Math.floor(x || 0)); return Math.floor(x / 60) + ":" + ("0" + (x % 60)).slice(-2); };
  function load(i) {
    cur = (i + TR.length) % TR.length; var t = TR[cur];
    au.src = "assets/audio/" + t.f + ".mp3"; roadEl.textContent = t.road; titleEl.textContent = "“" + t.title + "” · " + t.by;
    [].forEach.call(list.querySelectorAll("button"), function (b, k) { b.setAttribute("aria-current", k === cur ? "true" : "false"); });
    seek.value = 0; timeEl.textContent = "0:00 / 0:50";
  }
  function playNow() {
    try {
      if (!actx) { var AC = window.AudioContext || window.webkitAudioContext; if (AC) { actx = new AC(); var src = actx.createMediaElementSource(au); an = actx.createAnalyser(); an.fftSize = 128; an.smoothingTimeConstant = .8; src.connect(an); an.connect(actx.destination); freq = new Uint8Array(an.frequencyBinCount); } }
      if (actx && actx.state === "suspended") actx.resume();
    } catch (e) { an = null; }
    var p = au.play(); if (p && p.catch) p.catch(function () { });
  }
  playB.addEventListener("click", function () { if (!au.src) load(cur); if (au.paused) playNow(); else au.pause(); });
  document.getElementById("pPrev").addEventListener("click", function () { var was = !au.paused; load(cur - 1); if (was) playNow(); });
  document.getElementById("pNext").addEventListener("click", function () { var was = !au.paused; load(cur + 1); if (was) playNow(); });
  au.addEventListener("play", function () { pl.classList.add("playing"); playB.setAttribute("aria-label", "Pause"); });
  au.addEventListener("pause", function () { pl.classList.remove("playing"); playB.setAttribute("aria-label", "Play"); });
  au.addEventListener("ended", function () { load(cur + 1); playNow(); });
  au.addEventListener("timeupdate", function () { if (!seeking && au.duration) seek.value = Math.round(au.currentTime / au.duration * 1000); timeEl.textContent = fmt(au.currentTime) + " / " + fmt(au.duration || 50); });
  seek.addEventListener("input", function () { seeking = true; if (au.duration) au.currentTime = seek.value / 1000 * au.duration; });
  seek.addEventListener("change", function () { seeking = false; });
  load(0);
  // waveform bars: live analyser while playing, calm idle shape when paused
  var wctx = wave.getContext("2d"), N = 48, lv = new Array(N).fill(0);
  function drawWave(ts) {
    var dpr = Math.min(2, window.devicePixelRatio || 1), w = wave.clientWidth, h = wave.clientHeight;
    if (wave.width !== Math.round(w * dpr)) { wave.width = Math.round(w * dpr); wave.height = Math.round(h * dpr); }
    wctx.setTransform(dpr, 0, 0, dpr, 0, 0); wctx.clearRect(0, 0, w, h);
    var playing = !au.paused, prog = au.duration ? au.currentTime / au.duration : 0;
    if (an && playing) an.getByteFrequencyData(freq);
    var gap = 3, bw = (w - gap * (N - 1)) / N;
    for (var i = 0; i < N; i++) {
      var target;
      if (an && playing) { var m = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2), bin = 1 + Math.floor(Math.pow(m, 1.6) * (freq.length * 0.55)); target = Math.min(1, freq[bin] / 255 * (1.05 + m * 1.6)) * (0.55 + 0.45 * Math.sin(ts / 500 + i * .45) * .5 + .225); }
      else target = playing ? .3 + .25 * Math.sin(ts / 260 + i * .7) : .14 + .1 * Math.sin(i * .55) + .06 * Math.sin(i * 1.7);
      lv[i] += (target - lv[i]) * .18;
      var bh = Math.max(3, lv[i] * h * .95), x = i * (bw + gap);
      wctx.fillStyle = (i / N) <= prog ? "#f6b443" : "rgba(239,233,220,.28)";
      wctx.beginPath(); if (wctx.roundRect) wctx.roundRect(x, (h - bh) / 2, bw, bh, 2); else wctx.rect(x, (h - bh) / 2, bw, bh); wctx.fill();
    }
    requestAnimationFrame(drawWave);
  }
  requestAnimationFrame(drawWave);
})();
