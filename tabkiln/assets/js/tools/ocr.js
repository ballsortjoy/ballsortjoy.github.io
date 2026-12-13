// Image to Text (OCR) with Tesseract.js, all files served locally.
import { warm, $, BASE, ICON, dropzone, fileRow, button, fmtBytes, baseName, toast, downloadBlob, decodeImage, canvasOf, thumbFromBitmap, notice, errMsg, setDirty, progressPanel, esc, loadScript, MOBILE, friendly } from "../core.js";

const LANGS = [["eng", "English", 10.4], ["spa", "Spanish", 8.0], ["fra", "French", 6.0], ["deu", "German", 6.8], ["por", "Portuguese", 6.4], ["ara", "Arabic", 1.6], ["hin", "Hindi", 1.3], ["urd", "Urdu", 1.0]];
const RTL = new Set(["ara", "urd"]);
const ACCEPT = ["image/*", ".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif", ".avif"];

export async function init() {
  warm(["vendor/tesseract/tesseract.min.js", "vendor/tesseract/worker.min.js"]);
  const app = $("#app");
  const opt = (sel) => LANGS.map(([c, n]) => `<option value="${c}" ${c === sel ? "selected" : ""}>${n}</option>`).join("");
  app.innerHTML = `
    <div class="settings s3" id="setBox">
      <div class="field"><label for="l1">Language</label><select id="l1">${opt("eng")}</select></div>
      <div class="field"><label for="l2">Second language (optional)</label><select id="l2"><option value="">None</option>${opt("")}</select></div>
      <div class="field"><span class="lbl">Options</span>
        <label class="check"><input type="checkbox" id="enh"> Enhance photo (high contrast)</label>
        <label class="check"><input type="checkbox" id="keepLines" checked> Keep line breaks</label></div>
    </div>
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div id="status"></div>
      <div class="toolbar">
        <button class="btn primary" id="copyAll">${ICON.copy}<span>Copy all text</span></button>
        <button class="btn" id="txtAll">${ICON.download}<span>Download TXT</span></button>
        <button class="btn ghost" id="rerun" title="Read again with the current settings">${ICON.rotate}<span>Read again</span></button>
        <span class="grow"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>
      <div class="two wide-l">
        <div><div class="panel-h"><span id="txtTitle">Text</span><span class="muted small" id="conf"></span></div>
          <textarea id="out" class="out-text" rows="16" spellcheck="false" dir="auto" aria-label="Recognised text"></textarea></div>
        <div><div class="panel-h"><span>Image</span><label class="check small"><input type="checkbox" id="boxes" checked> Show word boxes</label></div><div id="ov" class="pv-box"></div>
          <div id="add" style="margin-top:12px"></div><div class="files" id="list"></div></div>
      </div>
    </div>`;
  dropzone($("#dz"), { accept: ACCEPT, title: "Drop images with text", hint: "Screenshots, photos of documents, scans · batch supported · paste with Ctrl+V", onFiles: add });
  notice($("#dz"), `Language data downloads once (about 1–10 MB per language) and is then kept for offline use. Images stay on this device.`, "info");
  const dz2 = dropzone($("#add"), { accept: ACCEPT, title: "Add more images", onFiles: add }); dz2.setCompact(true);

  const items = []; let current = null;
  let worker = null, workerLangs = "", workerP = null, pp = null, curJob = null;
  const langs = () => [$("#l1").value, $("#l2").value].filter((v, i, a) => v && a.indexOf(v) === i).join("+");

  async function getWorker() {
    const want = langs();
    if (worker && workerLangs === want) return worker;
    if (workerP && workerLangs === want) return workerP;
    if (worker) { try { await worker.terminate(); } catch (e) {} worker = null; }
    workerLangs = want;
    workerP = (async () => {
      await loadScript(BASE + "vendor/tesseract/tesseract.min.js");
      const abs = (p) => new URL(BASE + p, location.href).href;
      const w = await window.Tesseract.createWorker(want, 1, {
        workerPath: abs("vendor/tesseract/worker.min.js"), corePath: abs("vendor/tesseract/core/"), langPath: abs("vendor/tesseract/lang/"),
        workerBlobURL: false, gzip: true, cacheMethod: "write",
        logger: (m) => onLog(m),
        errorHandler: (e) => console.warn("ocr", e),
      });
      worker = w; return w;
    })().catch((e) => { workerP = null; workerLangs = ""; throw friendly("The text engine couldn't start in this browser. Check your internet connection and try again.", e && (e.message || e)); });
    return workerP;
  }
  function onLog(m) {
    const st = m.status || "";
    if (curJob && st === "recognizing text") { curJob.row.progress(m.progress); return; }
    if (!pp) return;
    const label = /core/.test(st) ? "Starting the text engine…" : /language|traineddata/.test(st) ? "Loading language data (downloaded once)…" : /initializ/.test(st) ? "Preparing…" : null;
    if (label) pp.set(typeof m.progress === "number" && m.progress > 0 && m.progress < 1 ? m.progress : null, label);
  }

  let queue = Promise.resolve();
  function add(files) {
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    for (const f of files) {
      const it = { file: f, row: fileRow($("#list"), f) };
      it.row.status(`<span class="muted">Waiting…</span>`);
      it.row.actions([button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) })]);
      items.push(it);
      queue = queue.then(() => recog(it));
    }
  }
  function prep(bmp) {
    // Upscale small images (Tesseract likes ~30px tall text) and optionally enhance.
    let s = 1; const mx = Math.max(bmp.width, bmp.height);
    const MAXSIDE = MOBILE ? 3200 : 5000, MAXPX = MOBILE ? 8e6 : 25e6; // phones: smaller working image (memory)
    if (mx < 1200) s = Math.min(3, 1600 / mx); else if (mx > MAXSIDE) s = MAXSIDE / mx;
    s = Math.min(s, Math.sqrt(MAXPX / (bmp.width * bmp.height)));
    const c = canvasOf(Math.round(bmp.width * s), Math.round(bmp.height * s)); const x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, c.width, c.height);
    if ($("#enh").checked) {
      const id = x.getImageData(0, 0, c.width, c.height), d = id.data; const hist = new Uint32Array(256);
      for (let i = 0; i < d.length; i += 4) { const g = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) | 0; d[i] = g; hist[g]++; }
      const n = d.length / 4; let lo = 0, hi = 255, acc = 0; while (acc < n * 0.01 && lo < 254) acc += hist[lo++]; acc = 0; while (acc < n * 0.01 && hi > 1) acc += hist[hi--];
      const k = 255 / Math.max(1, hi - lo);
      for (let i = 0; i < d.length; i += 4) { const v = Math.max(0, Math.min(255, (d[i] - lo) * k)); d[i] = d[i + 1] = d[i + 2] = v; }
      x.putImageData(id, 0, 0);
    }
    return { c, s };
  }
  async function recog(it) {
    if (it.removed) return;
    try {
      it.bmp = it.bmp || (await decodeImage(it.file));
      it.row.thumb(thumbFromBitmap(it.bmp));
      if (!worker || workerLangs !== langs()) { pp = progressPanel($("#status"), "Starting the text engine…"); pp.set(null); }
      let w;
      try { w = await getWorker(); } finally { pp && pp.remove(); pp = null; }
      if (it.removed) return;
      it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> Reading text…`); it.row.progress(0);
      const { c, s } = prep(it.bmp);
      curJob = it; const t0 = performance.now();
      let r;
      try { r = await w.recognize(c, {}, { text: true, blocks: true }); } finally { c.width = c.height = 0; }
      curJob = null; it.row.progress(null);
      const d = r.data;
      it.words = [];
      (d.blocks || []).forEach((b) => (b.paragraphs || []).forEach((p) => (p.lines || []).forEach((l) => (l.words || []).forEach((wd) => it.words.push({ b: wd.bbox, c: wd.confidence, s })))));
      // Rebuild the text from lines, dropping lines the engine is not confident about (photo noise).
      const paras = []; let dropped = 0;
      (d.blocks || []).forEach((b) => (b.paragraphs || []).forEach((p) => {
        const ls = (p.lines || []).filter((l) => { const ok = l.confidence >= (/ara|urd|hin/.test(workerLangs) ? 35 : 55) && /[\p{L}\p{N}]{2,}/u.test(l.text); if (!ok) dropped++; return ok; }).map((l) => l.text.replace(/\s+$/, ""));
        if (ls.length) paras.push(ls.join("\n"));
      }));
      it.text = cleanup(d.blocks ? paras.join("\n\n") : d.text || "");
      it.dropped = dropped;
      it.conf = Math.round(d.confidence || 0); it.secs = (performance.now() - t0) / 1000; it.langs = workerLangs;
      const words = it.text.split(/\s+/).filter(Boolean).length;
      it.conf = words ? Math.round(it.words.filter((x) => x.c >= 35).reduce((a, x) => a + x.c, 0) / Math.max(1, it.words.filter((x) => x.c >= 35).length)) : 0;
      it.row.status(words ? `<span class="pill ${it.conf >= 75 ? "ok" : "warn"}">${it.conf}% sure</span> ${words} words · ${it.secs.toFixed(1)} s` : `<span class="pill warn">No clear text found</span>`);
      it.row.actions([
        button("", { icon: eye(), cls: "sm ghost", title: "Show", onClick: () => show(it) }),
        button("", { icon: ICON.copy, cls: "sm ghost", title: "Copy text", onClick: () => copy(it.text) }),
        button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) }),
      ]);
      setDirty(true);
      if (!current || current === it || items.indexOf(current) < 0) show(it); else allText();
    } catch (e) {
      curJob = null; it.row.progress(null); console.warn("[tabkiln] OCR failed", String(e && e.message).slice(0, 300));
      if (worker && !(e && e.friendly)) { const w0 = worker; worker = null; workerP = null; workerLangs = ""; try { w0.terminate(); } catch (x) {} } // start a fresh engine for the next image
      it.row.status(`<span class="pill err">Failed</span> ${esc(errMsg(e))}`);
    }
  }
  function cleanup(t) {
    t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    if (!$("#keepLines").checked) t = t.split(/\n{2,}/).map((p) => p.replace(/-\n(\p{Ll})/gu, "$1").replace(/\n/g, " ")).join("\n\n");
    return t;
  }
  function show(it) {
    current = it;
    const done = items.filter((i) => i.text != null);
    $("#txtTitle").textContent = done.length > 1 ? `Text · ${it.file.name}` : "Text";
    $("#out").value = it.text || ""; $("#out").dir = RTL.has($("#l1").value) ? "rtl" : "auto";
    $("#conf").textContent = it.text != null ? `${it.conf}% confidence · ${it.langs.split("+").map((c) => LANGS.find((l) => l[0] === c)[1]).join(" + ")}` : "";
    const ov = $("#ov"); ov.innerHTML = "";
    const box = document.createElement("div"); box.className = "ocr-overlay";
    const W = it.bmp.width, H = it.bmp.height, sc = Math.min(1, 1400 / Math.max(W, H));
    const c = canvasOf(Math.round(W * sc), Math.round(H * sc)); c.getContext("2d").drawImage(it.bmp, 0, 0, c.width, c.height);
    c.style.width = "100%"; c.style.height = "auto"; c.style.display = "block"; box.appendChild(c);
    if ($("#boxes").checked && it.words) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("preserveAspectRatio", "none");
      svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
      svg.innerHTML = it.words.map(({ b, c: cf, s }) => `<rect x="${b.x0 / s}" y="${b.y0 / s}" width="${(b.x1 - b.x0) / s}" height="${(b.y1 - b.y0) / s}" fill="${cf >= 70 ? "rgba(0,168,132,.14)" : "rgba(232,84,30,.16)"}" stroke="${cf >= 70 ? "#00a884" : "#e8541e"}" stroke-width="${Math.max(1, W / 600)}" rx="${Math.max(1, W / 500)}"/>`).join("");
      box.appendChild(svg);
    }
    ov.appendChild(box);
  }
  $("#boxes").addEventListener("change", () => current && show(current));
  function allText() { return items.filter((i) => i.text).map((i) => (items.filter((x) => x.text).length > 1 ? `=== ${i.file.name} ===\n` : "") + i.text).join("\n\n"); }
  async function copy(t) {
    if (!t) return toast("There is no text to copy yet.", "err");
    try { await navigator.clipboard.writeText(t); toast("Text copied"); }
    catch (e) { const o = $("#out"); o.value = t; o.select(); document.execCommand && document.execCommand("copy"); toast("Text selected — press Ctrl+C to copy"); }
  }
  $("#out").addEventListener("input", () => { if (current) current.text = $("#out").value; });
  $("#copyAll").addEventListener("click", () => copy(allText()));
  $("#txtAll").addEventListener("click", () => {
    const t = allText(); if (!t) return toast("There is no text to save yet.", "err");
    const ok = items.filter((i) => i.text);
    downloadBlob(new Blob(["\ufeff" + t.replace(/\n/g, "\r\n")], { type: "text/plain;charset=utf-8" }), ok.length === 1 ? baseName(ok[0].file.name) + ".txt" : "extracted-text.txt");
  });
  $("#rerun").addEventListener("click", () => { items.forEach((it) => { it.text = null; it.row.status(`<span class="muted">Waiting…</span>`); queue = queue.then(() => recog(it)); }); });
  function remove(it) { it.removed = true; items.splice(items.indexOf(it), 1); it.row.remove(); if (current === it) { current = null; $("#out").value = ""; $("#ov").innerHTML = ""; const n = items.find((i) => i.text != null); n && show(n); } if (!items.length) clear(); }
  function clear() { items.forEach((i) => (i.removed = true)); items.splice(0); $("#list").innerHTML = ""; $("#out").value = ""; $("#ov").innerHTML = ""; $("#conf").textContent = ""; current = null; $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); setDirty(false); }
  $("#clear").addEventListener("click", clear);
  ["l1", "l2"].forEach((id) => $("#" + id).addEventListener("change", () => { if (items.length) toast("Press \u201cRead again\u201d to use the new language."); }));
}
function eye() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'; }
