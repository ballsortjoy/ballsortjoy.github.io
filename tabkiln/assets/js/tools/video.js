// Video to MP3 / Video to GIF with a shared trim timeline. mode = "mp3" | "gif"
import { warm, $, BASE, ICON, dropzone, button, fmtBytes, fmtTime, baseName, toast, downloadBlob, canvasOf, seg, bindRange, notice, errMsg, setDirty, progressPanel, esc, asset, MOBILE, friendly } from "../core.js";

const ACCEPT = ["video/*", ".mp4", ".m4v", ".mov", ".webm", ".mkv", ".ogv", ".avi", ".3gp"];
const MAX_GIF_S = 30;

export async function init(mode) {
  warm(["vendor/misc/lamejs.iife.js", "vendor/misc/gifenc.esm.js", "assets/js/mp3-worker.js", "assets/js/gif-worker.js"]);
  const isG = mode === "gif";
  const app = $("#app");
  app.innerHTML = `
    <nav class="tabs" aria-label="Video tools"><a href="${BASE}video-to-mp3/" ${!isG ? 'aria-current="page"' : ""}>Video to MP3</a><a href="${BASE}video-to-gif/" ${isG ? 'aria-current="page"' : ""}>Video to GIF</a></nav>
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="file" id="finfo"></div>
      <div class="two wide-l">
        <div>
          <div class="vid-box"><video id="vid" playsinline preload="auto" muted></video></div>
          <div class="trim" id="trim" aria-label="Trim range"><canvas id="tl"></canvas><div class="sel" id="tsel"></div><div class="hd" id="h0" role="slider" tabindex="0" aria-label="Start"></div><div class="hd" id="h1" role="slider" tabindex="0" aria-label="End"></div><div class="ph" id="ph"></div></div>
          <div class="trim-row">
            <button class="btn sm" id="play">${ICON.play}<span>Preview</span></button>
            <label class="tfield">Start <input type="number" id="ts" step="0.1" min="0" inputmode="decimal"></label>
            <label class="tfield">End <input type="number" id="te" step="0.1" min="0" inputmode="decimal"></label>
            <span class="muted small" id="tlen"></span>
          </div>
        </div>
        <div>
          <div class="settings" style="grid-template-columns:1fr">
            ${isG ? `
            <div class="field"><label for="gw">Width</label><select id="gw"><option value="240">240 px</option><option value="320">320 px</option><option value="480" selected>480 px</option><option value="640">640 px</option><option value="800">800 px</option></select></div>
            <div class="field"><label for="fps">Frame rate <output id="fpsv"></output></label><input type="range" id="fps" min="5" max="25" value="12"></div>
            <div class="field"><span class="lbl">Speed</span><div class="seg" id="spd"><button data-v="0.5">0.5×</button><button data-v="1" aria-pressed="true">1×</button><button data-v="1.5">1.5×</button><button data-v="2">2×</button></div></div>
            <div class="field"><span class="lbl">Loop</span><div class="seg" id="loop"><button data-v="0" aria-pressed="true">Forever</button><button data-v="1">Once</button></div></div>
            <span class="help" id="est"></span>` : `
            <div class="field"><span class="lbl">Format</span><div class="seg" id="fmt"><button data-v="128">MP3 128</button><button data-v="192" aria-pressed="true">MP3 192</button><button data-v="320">MP3 320</button><button data-v="wav">WAV</button></div><span class="help" id="fmtHelp"></span></div>
            <div class="field"><span class="lbl">Audio options</span>
              <label class="check"><input type="checkbox" id="fade"> Fade in and out (1 s)</label>
              <label class="check"><input type="checkbox" id="norm"> Normalise volume</label>
              <label class="check"><input type="checkbox" id="mono"> Mono (half the size)</label></div>
            <span class="help" id="est"></span>`}
          </div>
          <div class="toolbar">
            <button class="btn primary" id="go" disabled>${isG ? ICON.video : ICON.music}<span>${isG ? "Create GIF" : "Convert to audio"}</span></button>
            <button class="btn ghost danger" id="clear">${ICON.trash}<span>New file</span></button>
          </div>
          <div id="status"></div>
          <div id="result"></div>
        </div>
      </div>
    </div>`;
  dropzone($("#dz"), { accept: ACCEPT, multiple: false, title: isG ? "Drop a video to make a GIF" : "Drop a video to extract the audio", hint: "MP4, WebM, MOV and other formats your browser can play · your own files only", onFiles: (f) => load(f[0]) });
  notice($("#dz"), `Works with video files on your device. It does not download from YouTube or other sites.`, "info");

  const vid = $("#vid");
  let file = null, url = null, dur = 0, t0 = 0, t1 = 0, audio = null, resultUrl = null;
  const fmt = !isG && seg($("#fmt"), () => est());
  const spd = isG && seg($("#spd"), () => est());
  const loop = isG && seg($("#loop"));
  if (isG) bindRange($("#fps"), $("#fpsv"), (v) => v + " fps");
  ["#gw", "#fps", "#mono"].forEach((s) => { const el = $(s); el && el.addEventListener("input", est); });

  async function load(f) {
    reset();
    file = f; url = URL.createObjectURL(f);
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    $("#finfo").innerHTML = `<div class="th">${ICON.video}</div><div class="meta"><div class="name" title="${esc(f.name)}">${esc(f.name)}</div><div class="sub"><span>${fmtBytes(f.size)}</span><span id="vmeta">Reading…</span></div></div><div class="acts"></div>`;
    const pp = progressPanel($("#status"), "Opening video…"); pp.set(null);
    try {
      await new Promise((res, rej) => {
        const to = setTimeout(() => rej(new Error("This video could not be opened. Your browser may not support its format.")), 20000);
        vid.onloadedmetadata = () => { clearTimeout(to); res(); };
        vid.onerror = () => { clearTimeout(to); rej(new Error("This file can't be played by your browser. Try an MP4 (H.264) or WebM file.")); };
        vid.src = url;
      });
      dur = vid.duration;
      if (!isFinite(dur) || dur <= 0) { // some WebM files report Infinity until scanned
        vid.currentTime = 1e7; await new Promise((r) => (vid.onseeked = r)); dur = vid.duration; vid.currentTime = 0;
        if (!isFinite(dur) || dur <= 0) throw new Error("The length of this video could not be read.");
      }
      if (isG && !vid.videoWidth) throw new Error("This file has no picture track, so a GIF can't be made from it.");
      $("#vmeta").textContent = `${fmtTime(dur).replace(/\.\d$/, "")}${vid.videoWidth ? ` · ${vid.videoWidth}×${vid.videoHeight}` : " · audio only"}`;
      t0 = 0; t1 = isG ? Math.min(dur, 5) : dur;
      layout(); setDirty(true);
      if (isG) { pp.remove(); $("#go").disabled = false; drawFilmstrip(); }
      else {
        pp.title("Reading the audio track…");
        if (f.size > 1.5e9) throw new Error("This file is too big to process in the browser (over 1.5 GB). Trim it on your device first.");
        // Decoded audio needs ~350 KB per second (stereo float); phones run out of memory on long files.
        if (MOBILE && (dur > 40 * 60 || f.size > 400e6)) throw friendly("This video is too long for this phone's memory (over 40 minutes or 400 MB). Trim it first, or use a computer.");
        if (typeof OfflineAudioContext === "undefined" && typeof webkitOfflineAudioContext === "undefined") throw friendly("This browser can't read audio. Please update Chrome and try again.");
        const buf = await f.arrayBuffer();
        const OAC = self.OfflineAudioContext || self.webkitOfflineAudioContext; const ctx = new OAC(2, 1, 44100);
        try { audio = await ctx.decodeAudioData(buf); }
        catch (e) { console.warn("[tabkiln] decodeAudioData", String(e && e.message).slice(0, 200)); throw new Error("No audio could be read from this video. It may have no sound track, or use an audio format your browser can't decode."); }
        pp.remove(); $("#go").disabled = false;
        drawWave();
      }
      est();
    } catch (e) { pp.remove(); toast(errMsg(e), "err"); $("#status").innerHTML = ""; notice($("#status"), esc(errMsg(e)), "err"); $("#go").disabled = true; }
  }
  function reset() {
    vid.pause(); vid.removeAttribute("src"); vid.load(); url && URL.revokeObjectURL(url); resultUrl && URL.revokeObjectURL(resultUrl);
    file = url = audio = resultUrl = null; dur = 0; $("#status").innerHTML = ""; $("#result").innerHTML = ""; $("#go").disabled = true;
    const c = $("#tl"); c.getContext("2d").clearRect(0, 0, c.width, c.height);
  }
  $("#clear").addEventListener("click", () => { reset(); setDirty(false); $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); });

  // ---- timeline
  const trim = $("#trim");
  function layout() {
    const p0 = (t0 / dur) * 100, p1 = (t1 / dur) * 100;
    $("#h0").style.left = p0 + "%"; $("#h1").style.left = p1 + "%";
    $("#tsel").style.left = p0 + "%"; $("#tsel").style.width = p1 - p0 + "%";
    $("#ts").value = t0.toFixed(1); $("#te").value = t1.toFixed(1); $("#ts").max = $("#te").max = dur.toFixed(1);
    $("#h0").setAttribute("aria-valuenow", t0.toFixed(1)); $("#h1").setAttribute("aria-valuenow", t1.toFixed(1));
    $("#tlen").textContent = `Selected ${fmtTime(t1 - t0)} of ${fmtTime(dur)}`;
    est();
  }
  function setRange(a, b, which) {
    const minLen = 0.2;
    a = Math.max(0, Math.min(a, dur)); b = Math.max(0, Math.min(b, dur));
    if (b - a < minLen) { if (which === 0) a = Math.max(0, b - minLen); else b = Math.min(dur, a + minLen); }
    if (isG && b - a > MAX_GIF_S) { if (which === 0) b = a + MAX_GIF_S; else a = b - MAX_GIF_S; }
    t0 = a; t1 = b; layout();
  }
  function drag(h, which) {
    h.addEventListener("pointerdown", (e) => {
      e.preventDefault(); h.setPointerCapture(e.pointerId);
      const mv = (ev) => { const r = trim.getBoundingClientRect(); const t = ((ev.clientX - r.left) / r.width) * dur; which ? setRange(t0, t, 1) : setRange(t, t1, 0); vid.currentTime = which ? t1 : t0; };
      const up = () => { h.removeEventListener("pointermove", mv); h.removeEventListener("pointerup", up); };
      h.addEventListener("pointermove", mv); h.addEventListener("pointerup", up);
    });
    h.addEventListener("keydown", (e) => { const d = e.key === "ArrowLeft" ? -0.1 : e.key === "ArrowRight" ? 0.1 : 0; if (!d) return; e.preventDefault(); which ? setRange(t0, t1 + d, 1) : setRange(t0 + d, t1, 0); });
  }
  drag($("#h0"), 0); drag($("#h1"), 1);
  trim.addEventListener("pointerdown", (e) => { if (e.target.classList.contains("hd") || !dur) return; const r = trim.getBoundingClientRect(); vid.currentTime = ((e.clientX - r.left) / r.width) * dur; });
  $("#ts").addEventListener("change", () => setRange(+$("#ts").value || 0, t1, 0));
  $("#te").addEventListener("change", () => setRange(t0, +$("#te").value || dur, 1));
  vid.addEventListener("timeupdate", () => { $("#ph").style.left = (vid.currentTime / dur) * 100 + "%"; if (previewing && vid.currentTime >= t1) stopPreview(); });
  let previewing = false;
  function stopPreview() { previewing = false; vid.pause(); $("#play").innerHTML = ICON.play + "<span>Preview</span>"; }
  $("#play").addEventListener("click", async () => {
    if (previewing) return stopPreview();
    vid.muted = false; vid.currentTime = t0; previewing = true; $("#play").innerHTML = ICON.pause + "<span>Stop</span>";
    try { await vid.play(); } catch (e) { stopPreview(); }
  });
  function canvasSize() { const c = $("#tl"), r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * (devicePixelRatio || 1))); c.height = Math.max(1, Math.round(r.height * (devicePixelRatio || 1))); return c; }
  function drawWave() {
    if (!audio) return;
    const c = canvasSize(), x = c.getContext("2d"), W = c.width, H = c.height;
    const d = audio.getChannelData(0), d2 = audio.numberOfChannels > 1 ? audio.getChannelData(1) : null, step = Math.max(1, Math.floor(d.length / W));
    x.clearRect(0, 0, W, H); x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text3") || "#999";
    let peak = 0.01; const cols = new Float32Array(W);
    for (let i = 0; i < W; i++) { let m = 0; const s = i * step; for (let k = 0; k < step; k += 4) { const v = Math.abs(d[s + k] || 0) + (d2 ? Math.abs(d2[s + k] || 0) : 0); if (v > m) m = v; } cols[i] = m; if (m > peak) peak = m; }
    for (let i = 0; i < W; i++) { const h = Math.max(1, (cols[i] / peak) * (H * 0.86)); x.fillRect(i, (H - h) / 2, 1, h); }
  }
  async function drawFilmstrip() {
    const c = canvasSize(), x = c.getContext("2d"); const H = c.height, fw = Math.round(H * (vid.videoWidth / vid.videoHeight)); const n = Math.ceil(c.width / fw);
    const v2 = document.createElement("video"); v2.muted = true; v2.preload = "auto"; v2.src = url;
    try {
      await new Promise((r, j) => { v2.onloadeddata = r; v2.onerror = j; });
      for (let i = 0; i < n; i++) { if (v2.src !== url) return; v2.currentTime = Math.min(dur - 0.05, ((i + 0.5) / n) * dur); await new Promise((r) => (v2.onseeked = r)); x.drawImage(v2, i * fw, 0, fw, H); }
    } catch (e) { /* filmstrip is decorative */ }
    v2.removeAttribute("src"); v2.load();
  }
  window.addEventListener("resize", () => { if (!dur) return; isG ? drawFilmstrip() : drawWave(); });

  function est() {
    if (!dur) return;
    const len = t1 - t0;
    if (isG) {
      const fps = +$("#fps").value, sp = +spd.get(), frames = Math.max(1, Math.round((len / sp) * fps));
      const w = +$("#gw").value, h = Math.round((w * vid.videoHeight) / vid.videoWidth / 2) * 2;
      const kb = (w * h * frames * 0.55) / 1024; // rough heuristic for natural video
      $("#est").textContent = `${frames} frames · ${w}×${h} · about ${kb > 1024 ? (kb / 1024).toFixed(1) + " MB" : Math.round(kb) + " KB"} (estimate)`;
    } else {
      const f = fmt.get(), ch = $("#mono").checked ? 1 : Math.min(2, audio ? audio.numberOfChannels : 2);
      const bytes = f === "wav" ? len * 44100 * 2 * ch : (len * +f * 1000) / 8;
      $("#fmtHelp").textContent = { 128: "Compact. Good for speech and podcasts.", 192: "Balanced default for music.", 320: "Highest MP3 quality.", wav: "Lossless and uncompressed. Best for editing." }[f];
      $("#est").textContent = `Output: about ${fmtBytes(bytes)} for ${fmtTime(len)}`;
    }
  }

  $("#go").addEventListener("click", () => (isG ? makeGif() : makeAudio()));

  async function makeAudio() {
    if (!audio) return;
    $("#go").disabled = true; $("#result").innerHTML = "";
    const pp = progressPanel($("#status"), "Encoding audio…");
    try {
      const rate = audio.sampleRate, a = Math.floor(t0 * rate), b = Math.min(audio.length, Math.ceil(t1 * rate)), n = b - a;
      const mono = $("#mono").checked || audio.numberOfChannels === 1;
      let chans;
      if (mono) { const m = new Float32Array(n); const nc = audio.numberOfChannels; for (let c = 0; c < nc; c++) { const d = audio.getChannelData(c); for (let i = 0; i < n; i++) m[i] += d[a + i] / nc; } chans = [m]; }
      else chans = [audio.getChannelData(0).slice(a, b), audio.getChannelData(1).slice(a, b)];
      if ($("#norm").checked) { let pk = 0; for (const ch of chans) for (let i = 0; i < n; i++) { const v = Math.abs(ch[i]); if (v > pk) pk = v; } if (pk > 0.001) { const g = Math.min(20, 0.98 / pk); for (const ch of chans) for (let i = 0; i < n; i++) ch[i] *= g; } }
      if ($("#fade").checked) { const fl = Math.min(rate, Math.floor(n / 3)); for (const ch of chans) for (let i = 0; i < fl; i++) { const g = i / fl; ch[i] *= g; ch[n - 1 - i] *= g; } }
      const f = fmt.get();
      const t = performance.now();
      const blob = await new Promise((res, rej) => {
        const w = new Worker(asset("assets/js/mp3-worker.js"));
        w.onmessage = (e) => { if (e.data.progress != null) pp.set(e.data.progress, `${Math.round(e.data.progress * 100)}% encoded`); else { w.terminate(); e.data.error ? rej(new Error(e.data.error)) : res(e.data.blob); } };
        w.onerror = (e) => { e.preventDefault(); w.terminate(); rej(new Error("The audio encoder stopped. Your device may be out of memory.")); };
        w.postMessage({ chans, rate, kbps: f === "wav" ? 0 : +f, fmt: f === "wav" ? "wav" : "mp3" }, chans.map((c) => c.buffer));
      });
      const name = baseName(file.name) + (t0 > 0.05 || t1 < dur - 0.05 ? `-${fmtTime(t0).replace(":", "m").replace(".", "s")}` : "") + (f === "wav" ? ".wav" : ".mp3");
      showResult(blob, name, `${f === "wav" ? "WAV" : "MP3 " + f + " kbps"} · ${fmtTime(t1 - t0)} · ${fmtBytes(blob.size)} · ${((performance.now() - t) / 1000).toFixed(1)} s`, "audio");
    } catch (e) { console.warn(e); toast(errMsg(e), "err"); }
    pp.remove(); $("#go").disabled = false;
  }

  async function makeGif() {
    $("#go").disabled = true; $("#result").innerHTML = ""; stopPreview();
    const pp = progressPanel($("#status"), "Capturing frames…");
    const gw = new Worker(asset("assets/js/gif-worker.js"), { type: "module" });
    try {
      const fps = +$("#fps").value, sp = +spd.get(), w = +$("#gw").value, h = Math.round((w * vid.videoHeight) / vid.videoWidth / 2) * 2;
      const step = sp / fps, delay = 1000 / fps, frames = Math.max(1, Math.round((t1 - t0) / step));
      const c = canvasOf(w, h), x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high";
      const base = new URL(BASE, location.href).href;
      let written = 0, sent = 0, doneRes, errRej;
      const finished = new Promise((r, j) => { doneRes = r; errRej = j; });
      gw.onmessage = (e) => { const m = e.data; if (m.type === "written") { written = m.count; pp.set(0.5 + 0.5 * (written / frames), `Encoding frame ${written} of ${frames}`); } else if (m.type === "done") doneRes(m.bytes); else if (m.type === "error") errRej(new Error(m.message)); };
      gw.onerror = (e) => { e.preventDefault(); errRej(new Error("The GIF encoder stopped. Try a smaller width or a shorter clip.")); };
      gw.postMessage({ type: "start", base, repeat: +loop.get() === 1 ? -1 : 0 });
      const send = (n) => { x.drawImage(v, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; const endMs = Math.round(((sent + n) * delay) / 10) * 10, dl = Math.max(10, endMs - accMs); accMs += dl; gw.postMessage({ type: "frame", base, data: d.buffer, w, h, delay: dl }, [d.buffer]); sent += n; };
      let accMs = 0;
      const v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.playsInline = true; v.src = url;
      await new Promise((r, j) => { v.onloadeddata = r; v.onerror = () => j(new Error("The video could not be read for frames.")); });
      const t = performance.now();
      const seekTo = (tt) => new Promise((r) => { const done = () => { v.removeEventListener("seeked", done); r(); }; v.addEventListener("seeked", done); v.currentTime = tt; setTimeout(done, 3000); });
      await seekTo(t0);
      if ("requestVideoFrameCallback" in v) {
        // Real-time capture: play the clip once and grab the frame nearest each target time.
        await new Promise((res, rej) => {
          let k = 0; // next target index
          const onFrame = (now, meta) => {
            const mt = meta.mediaTime;
            if (mt >= t0 + k * step - step / 2 && k < frames) {
              let n = 1; while (k + n < frames && mt >= t0 + (k + n) * step - step / 2) n++;
              send(n); k += n;
              pp.set(0.5 * (k / frames), `Capturing frame ${k} of ${frames}`);
            }
            if (k >= frames || mt >= t1 || v.ended) { v.pause(); res(k); return; }
            v.requestVideoFrameCallback(onFrame);
          };
          v.requestVideoFrameCallback(onFrame);
          v.onended = () => setTimeout(() => res(k), 50);
          v.playbackRate = sp; v.play().catch(rej);
        });
        if (sent < frames) send(frames - sent); // hold the last frame for any remaining time
      } else {
        for (let i = 0; i < frames; i++) { await seekTo(Math.min(dur - 0.001, t0 + i * step)); send(1); pp.set(0.5 * ((i + 1) / frames), `Capturing frame ${i + 1} of ${frames}`); }
      }
      v.pause(); v.removeAttribute("src"); v.load();
      pp.title("Encoding GIF…");
      gw.postMessage({ type: "finish", base });
      const bytes = await finished;
      const blob = new Blob([bytes], { type: "image/gif" });
      showResult(blob, baseName(file.name) + ".gif", `${w}×${h} · ${written} frames · ${fps} fps${sp !== 1 ? " · " + sp + "× speed" : ""} · ${fmtBytes(blob.size)} · ${((performance.now() - t) / 1000).toFixed(1)} s`, "gif");
    } catch (e) { console.warn(e); toast(errMsg(e), "err"); }
    gw.terminate(); pp.remove(); $("#go").disabled = false;
  }

  function showResult(blob, name, info, kind) {
    resultUrl && URL.revokeObjectURL(resultUrl); resultUrl = URL.createObjectURL(blob);
    const r = $("#result"); r.innerHTML = "";
    const box = document.createElement("div"); box.className = "result-card";
    box.innerHTML = `<div class="summary">${ICON.check.replace("<svg", '<svg style="width:20px;height:20px;color:var(--ok)"')}<span><strong>${esc(name)}</strong><br><span class="muted small">${esc(info)}</span></span></div>` +
      (kind === "gif" ? `<div class="result-img"><img src="${resultUrl}" alt="GIF preview"></div>` : `<audio controls src="${resultUrl}" style="width:100%;margin:10px 0"></audio>`);
    const b = button("Download " + (kind === "gif" ? "GIF" : name.split(".").pop().toUpperCase()), { icon: ICON.download, cls: "primary", onClick: () => downloadBlob(blob, name) });
    b.style.width = "100%"; b.style.marginTop = "10px"; box.appendChild(b); r.appendChild(box);
    r.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}
