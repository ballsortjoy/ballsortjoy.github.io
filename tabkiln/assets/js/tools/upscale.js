// AI Image Upscaler: Real-ESRGAN general x4v3 (BSD-3-Clause), tiled, run locally with ONNX Runtime Web.
import { warm, $, ICON, dropzone, fileRow, button, fmtBytes, fmtTime, baseName, toast, zipFiles, downloadBlob, thumbFromBitmap, decodeImage, canvasOf, canvasToBlob, compareView, seg, notice, errMsg, setDirty, progressPanel, canEncode, esc } from "../core.js";
import { loadModel } from "../ml.js";

const ACCEPT = ["image/*", ".jpg", ".jpeg", ".png", ".webp", ".avif", ".bmp", ".heic"];
const MOBILE = matchMedia("(pointer:coarse)").matches && Math.min(screen.width, screen.height) < 820;
const MAX_OUT = MOBILE ? 16e6 : 64e6; // output pixel cap
const PAD = 10; // tile overlap (input pixels) on each side

export async function init() {
  warm(["vendor/misc/jszip.min.js", "assets/js/ml-worker.js", "assets/js/ml.js"]);
  const app = $("#app");
  const webp = await canEncode("image/webp");
  app.innerHTML = `
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="settings s3">
        <div class="field"><span class="lbl">Scale</span><div class="seg" id="sc"><button data-v="2">2×</button><button data-v="4" aria-pressed="true">4×</button></div><span class="help" id="scHelp"></span></div>
        <div class="field"><span class="lbl">Save as</span><div class="seg" id="fmt"><button data-v="image/png" aria-pressed="true">PNG</button><button data-v="image/jpeg">JPG</button>${webp ? `<button data-v="image/webp">WebP</button>` : ""}</div><span class="help">PNG is lossless. JPG and WebP are much smaller.</span></div>
        <div class="field"><span class="lbl">Start</span><button class="btn primary" id="go">${upIcon()}<span>Upscale</span></button><span class="help" id="engine"></span></div>
      </div>
      <div id="status"></div>
      <div class="toolbar"><button class="btn" id="zip" disabled>${ICON.zip}<span>Download all (ZIP)</span></button><span class="grow"></span><button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button></div>
      <div class="two wide-l">
        <div><div class="panel-h"><span id="pvTitle">Preview</span><span class="muted small">Left: normal enlargement · Right: AI</span></div><div id="pv" class="pv-box"></div></div>
        <div><div class="panel-h"><span>Images</span></div><div id="add"></div><div class="files" id="list"></div></div>
      </div>
    </div>`;
  dropzone($("#dz"), { accept: ACCEPT, title: "Drop images to upscale", hint: "Best for small or soft photos, logos and screenshots · JPG, PNG, WebP", onFiles: add });
  notice($("#dz"), `The AI model (about 5 MB) downloads once, then works offline. Images stay on this device.`, "info");
  const dz2 = dropzone($("#add"), { accept: ACCEPT, title: "Add more images", onFiles: add }); dz2.setCompact(true);
  const sc = seg($("#sc"), () => items.forEach(info));
  const fmt = seg($("#fmt"), () => items.filter((i) => i.canvas).forEach((i) => encode(i)));
  const items = []; let current = null, running = false;

  function add(files) {
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    for (const f of files) {
      const it = { file: f, row: fileRow($("#list"), f) };
      items.push(it);
      it.row.actions([button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) })]);
      decodeImage(f).then((b) => { it.bmp = b; it.row.thumb(thumbFromBitmap(b)); info(it); }).catch((e) => { it.bad = true; it.row.status(`<span class="pill err">Can't read</span> ${esc(errMsg(e))}`); });
    }
    setDirty(true);
  }
  function outDims(it, s) { return [it.bmp.width * s, it.bmp.height * s]; }
  function info(it) {
    if (!it.bmp || it.canvas && it.scale === +sc.get()) return;
    const s = +sc.get(), [W, H] = outDims(it, s);
    it.tooBig = W * H > MAX_OUT;
    it.row.el.querySelector(".sz").textContent = `${fmtBytes(it.file.size)} · ${it.bmp.width}×${it.bmp.height}`;
    it.row.status(it.tooBig ? `<span class="pill err">Too large</span> ${W}×${H} would exceed ${Math.round(MAX_OUT / 1e6)} MP${s === 4 ? " — try 2×" : ""}` : `<span class="muted">→ ${W}×${H}</span>`);
    $("#scHelp").textContent = items.length === 1 && it.bmp ? `${it.bmp.width}×${it.bmp.height} → ${W}×${H} px` : "4× gives the most detail; 2× is faster to save.";
  }

  let model = null;
  async function getModel() {
    if (model) return model;
    const pp = progressPanel($("#status"), "Loading the AI model…");
    try {
      model = await loadModel("models/realesr-general-x4v3.onnx", { onProgress: (m) => (m.phase === "compile" ? pp.set(null, "Preparing the AI engine…") : pp.set(m.loaded / m.total, `${fmtBytes(m.loaded)} of ${fmtBytes(m.total)} · downloaded once`)), onFallback: () => { $("#engine").textContent = "Using your processor (WebAssembly)."; } });
      $("#engine").textContent = model.ep === "webgpu" ? "Using your graphics chip (WebGPU)." : "Using your processor (WebAssembly). A computer with WebGPU is faster.";
      return model;
    } finally { pp.remove(); }
  }

  $("#go").addEventListener("click", async () => {
    if (running) return;
    const todo = items.filter((i) => i.bmp && !i.bad && !i.tooBig && !(i.canvas && i.scale === +sc.get()));
    if (!todo.length) { toast(items.some((i) => i.tooBig) ? "These images are too large for this scale. Choose 2× or a smaller image." : "Add an image first, or change the scale to run again."); return; }
    running = true; $("#go").disabled = true;
    try {
      const m = await getModel();
      for (const it of todo) { if (it.removed) continue; await upscale(m, it); }
    } catch (e) { console.warn(e); toast(errMsg(e), "err"); }
    running = false; $("#go").disabled = false; updZip();
  });

  async function upscale(m, it) {
    const s = +sc.get(), bmp = it.bmp, w = bmp.width, h = bmp.height;
    const T = m.ep === "webgpu" ? 256 : 192; // input tile size, fixed so the engine can reuse its plan
    const core = T - PAD * 2;
    const src = canvasOf(w, h), sx = src.getContext("2d", { willReadFrequently: true }); sx.drawImage(bmp, 0, 0);
    const sd = sx.getImageData(0, 0, w, h).data;
    let hasAlpha = false; for (let i = 3; i < sd.length; i += 4 * 7) if (sd[i] < 250) { hasAlpha = true; break; }
    if (hasAlpha) bleed(sd, w, h);
    const [W, H] = outDims(it, s);
    const out = canvasOf(W, H), ox = out.getContext("2d"); ox.imageSmoothingQuality = "high";
    const tileC = canvasOf(core * 4, core * 4), tx = tileC.getContext("2d");
    const nx = Math.ceil(w / core), ny = Math.ceil(h / core), total = nx * ny;
    const inp = new Float32Array(3 * T * T), n = T * T;
    const t0 = performance.now(); let done = 0;
    it.row.progress(0);
    for (let ty = 0; ty < ny; ty++) for (let tx0 = 0; tx0 < nx; tx0++) {
      if (it.removed) return;
      const cx = tx0 * core, cy = ty * core; // core origin in input
      const ox0 = cx - PAD, oy0 = cy - PAD;
      for (let y = 0; y < T; y++) {
        const yy = Math.min(h - 1, Math.max(0, oy0 + y));
        for (let x = 0; x < T; x++) {
          const xx = Math.min(w - 1, Math.max(0, ox0 + x)), si = (yy * w + xx) * 4, di = y * T + x;
          inp[di] = sd[si] / 255; inp[di + n] = sd[si + 1] / 255; inp[di + 2 * n] = sd[si + 2] / 255;
        }
      }
      const res = await m.run({ input: { data: inp.slice(), dims: [1, 3, T, T] } });
      const o = Object.values(res)[0].data, OT = T * 4, on = OT * OT;
      const cw = Math.min(core, w - cx), ch = Math.min(core, h - cy);
      const id = tx.createImageData(cw * 4, ch * 4), d = id.data;
      for (let y = 0; y < ch * 4; y++) {
        const row = (y + PAD * 4) * OT + PAD * 4;
        for (let x = 0; x < cw * 4; x++) {
          const k = row + x, j = (y * cw * 4 + x) * 4;
          d[j] = o[k] * 255 + 0.5; d[j + 1] = o[k + on] * 255 + 0.5; d[j + 2] = o[k + 2 * on] * 255 + 0.5; d[j + 3] = 255;
        }
      }
      if (s === 4) ox.putImageData(id, cx * 4, cy * 4);
      else { tx.putImageData(id, 0, 0); ox.drawImage(tileC, 0, 0, cw * 4, ch * 4, cx * s, cy * s, cw * s, ch * s); }
      done++;
      const el = (performance.now() - t0) / 1000, eta = (el / done) * (total - done);
      it.row.progress(done / total);
      it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> Tile ${done} of ${total}${done > 1 ? ` · about ${fmtTime(eta).replace(/\.\d$/, "")} left` : ""}`);
    }
    if (hasAlpha) { // carry transparency over with a smooth enlargement of the original alpha
      ox.globalCompositeOperation = "destination-in"; ox.drawImage(src, 0, 0, W, H); ox.globalCompositeOperation = "source-over";
    }
    it.canvas = out; it.scale = s; it.secs = (performance.now() - t0) / 1000;
    it.row.progress(null);
    await encode(it);
    if (!current || current === it || !current.out) show(it);
  }
  async function encode(it) {
    const type = fmt.get();
    let c = it.canvas;
    if (type === "image/jpeg") { const f = canvasOf(c.width, c.height), x = f.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, f.width, f.height); x.drawImage(c, 0, 0); c = f; }
    it.out = await canvasToBlob(c, type, type === "image/png" ? undefined : 0.92);
    it.outName = `${baseName(it.file.name)}-${it.scale}x.${{ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[type]}`;
    it.row.status(`<span class="pill ok">Done</span> ${it.canvas.width}×${it.canvas.height} · ${fmtBytes(it.out.size)} · ${it.secs.toFixed(1)} s`);
    it.row.actions([
      button("", { icon: eye(), cls: "sm ghost", title: "Preview", onClick: () => show(it) }),
      button("", { icon: ICON.download, cls: "sm", title: "Download", onClick: () => downloadBlob(it.out, it.outName) }),
      button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) }),
    ]);
    if (current === it) show(it);
    updZip();
  }
  function show(it) {
    current = it; const pv = $("#pv"); pv.innerHTML = "";
    if (!it.canvas) return;
    // Crop a detail area so the difference is visible at screen size
    const W = it.canvas.width, H = it.canvas.height, cw = Math.min(W, 1200), chh = Math.min(H, Math.round(1200 * H / W) || H);
    const cx = Math.round((W - cw) / 2), cy = Math.round((H - chh) / 2);
    const a = canvasOf(cw, chh), ax = a.getContext("2d"); ax.imageSmoothingQuality = "high";
    ax.drawImage(it.bmp, cx / it.scale, cy / it.scale, cw / it.scale, chh / it.scale, 0, 0, cw, chh);
    const b = canvasOf(cw, chh); b.getContext("2d").drawImage(it.canvas, cx, cy, cw, chh, 0, 0, cw, chh);
    Promise.all([canvasToBlob(a, "image/jpeg", 0.92), canvasToBlob(b, "image/jpeg", 0.92)]).then(([ba, bb]) => {
      if (current !== it) return;
      it.u1 && URL.revokeObjectURL(it.u1); it.u2 && URL.revokeObjectURL(it.u2);
      it.u1 = URL.createObjectURL(ba); it.u2 = URL.createObjectURL(bb);
      compareView(pv, it.u1, it.u2, { labels: ["Normal resize", `AI ${it.scale}×`] });
      $("#pvTitle").textContent = (W > cw || H > chh ? "Detail · " : "") + it.file.name;
      const dl = button("Download " + it.outName.split(".").pop().toUpperCase() + ` (${W}×${H})`, { icon: ICON.download, cls: "primary", onClick: () => downloadBlob(it.out, it.outName) });
      dl.style.marginTop = "12px"; dl.style.width = "100%"; pv.appendChild(dl);
    });
  }
  function updZip() { $("#zip").disabled = !items.some((i) => i.out); }
  function remove(it) { it.removed = true; items.splice(items.indexOf(it), 1); it.row.remove(); if (current === it) { current = null; $("#pv").innerHTML = ""; } if (!items.length) clear(); updZip(); }
  function clear() { items.forEach((i) => (i.removed = true)); items.splice(0); $("#list").innerHTML = ""; $("#pv").innerHTML = ""; current = null; $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); setDirty(false); updZip(); }
  $("#clear").addEventListener("click", clear);
  $("#zip").addEventListener("click", async () => {
    const ok = items.filter((i) => i.out); if (ok.length === 1) return downloadBlob(ok[0].out, ok[0].outName);
    try { await zipFiles(ok.map((i) => ({ name: i.outName, blob: i.out })), "upscaled-images.zip"); toast("ZIP downloaded"); } catch (e) { toast(errMsg(e), "err"); }
  });
}
// Fill the colour of transparent pixels from their neighbours so the AI doesn't draw dark halos at edges.
function bleed(d, w, h) {
  const n = w * h, known = new Uint8Array(n);
  let sr = 0, sg = 0, sb = 0, sc = 0;
  for (let i = 0; i < n; i++) if (d[i * 4 + 3] > 200) { known[i] = 1; sr += d[i * 4]; sg += d[i * 4 + 1]; sb += d[i * 4 + 2]; sc++; }
  for (let pass = 0; pass < 8; pass++) {
    const add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (known[i]) continue;
      let r = 0, g = 0, b = 0, c = 0;
      if (x > 0 && known[i - 1]) { r += d[i * 4 - 4]; g += d[i * 4 - 3]; b += d[i * 4 - 2]; c++; }
      if (x < w - 1 && known[i + 1]) { r += d[i * 4 + 4]; g += d[i * 4 + 5]; b += d[i * 4 + 6]; c++; }
      if (y > 0 && known[i - w]) { const k = (i - w) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; c++; }
      if (y < h - 1 && known[i + w]) { const k = (i + w) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; c++; }
      if (c) add.push(i, r / c, g / c, b / c);
    }
    if (!add.length) break;
    for (let k = 0; k < add.length; k += 4) { const i = add[k]; d[i * 4] = add[k + 1]; d[i * 4 + 1] = add[k + 2]; d[i * 4 + 2] = add[k + 3]; known[i] = 1; }
  }
  if (sc) { const r = sr / sc, g = sg / sc, b = sb / sc; for (let i = 0; i < n; i++) if (!known[i]) { d[i * 4] = r; d[i * 4 + 1] = g; d[i * 4 + 2] = b; } }
}
function upIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="m21 3-7 7"/><rect x="3" y="12" width="9" height="9" rx="2"/></svg>'; }
function eye() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'; }
