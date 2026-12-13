// Background Remover: IS-Net (DIS) general-use model, run locally with ONNX Runtime Web in a worker.
import { warm, $, ICON, dropzone, fileRow, button, fmtBytes, fmtTime, baseName, toast, zipFiles, downloadBlob, thumbFromBitmap, decodeImage, canvasOf, canvasToBlob, compareView, seg, notice, errMsg, setDirty, progressPanel, canEncode } from "../core.js";
import { loadModel, isMobile } from "../ml.js";

const S = 1024; // model input size
const MAX_PX = isMobile ? 16e6 : 40e6; // cap output (phones have less memory); the model itself always sees 1024×1024 and the mask is scaled up
const ACCEPT = ["image/*", ".jpg", ".jpeg", ".png", ".webp", ".avif", ".bmp", ".heic"];
const FILTER_OK = (() => { try { const c = canvasOf(4, 1), x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 4, 1); x.fillStyle = "#fff"; x.fillRect(2, 0, 2, 1); x.filter = "blur(1px)"; x.drawImage(c, 0, 0); return x.filter === "blur(1px)" && x.getImageData(1, 0, 1, 1).data[0] > 10; } catch (e) { return false; } })();

export async function init() {
  warm(["vendor/misc/jszip.min.js", "assets/js/ml-worker.js", "assets/js/ml.js"]);
  const app = $("#app");
  const webp = await canEncode("image/webp");
  app.innerHTML = `
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="settings s3">
        <div class="field"><span class="lbl">Background</span>
          <div class="seg" id="bgm"><button data-v="none" aria-pressed="true">Transparent</button><button data-v="color">Colour</button>${FILTER_OK ? `<button data-v="blur">Blur</button>` : ""}</div>
          <div class="row2" id="colRow" hidden>
            <div class="swatches" id="sw">${["#ffffff", "#000000", "#f2f2f2", "#e8541e", "#2f6fec", "#00a884", "#ffd54f", "#f8bbd0"].map((c) => `<button type="button" data-c="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join("")}</div>
            <input type="color" id="col" value="#ffffff" aria-label="Custom colour">
          </div>
        </div>
        <div class="field"><span class="lbl">Edges</span>
          <div class="seg" id="edge"><button data-v="sharp">Crisp</button><button data-v="natural" aria-pressed="true">Natural</button><button data-v="soft">Soft</button></div>
          <span class="help">Natural suits most photos. Soft blends hair and fur. Crisp suits products.</span></div>
        <div class="field"><span class="lbl">Save as</span>
          <div class="seg" id="fmt"><button data-v="image/png" aria-pressed="true">PNG</button>${webp ? `<button data-v="image/webp">WebP</button>` : ""}<button data-v="image/jpeg">JPG</button></div>
          <span class="help" id="fmtHelp">PNG keeps transparency at full quality.</span></div>
      </div>
      <div id="status"></div>
      <div class="toolbar">
        <button class="btn primary" id="zip" disabled>${ICON.zip}<span>Download all (ZIP)</span></button>
        <span class="grow"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>
      <div class="two">
        <div><div class="panel-h"><span id="pvTitle">Preview</span><span class="muted small">Drag to compare</span></div><div id="pv" class="pv-box"></div></div>
        <div><div class="panel-h"><span>Images</span></div><div id="add"></div><div class="files" id="list"></div></div>
      </div>
    </div>`;
  const info = notice($("#dz"), `The AI model (about 47 MB) downloads once, then works offline. Your photos stay on this device.`, "info");
  dropzone($("#dz"), { accept: ACCEPT, title: "Drop photos to remove the background", hint: "JPG, PNG, WebP · people, products, pets, cars · batch supported · paste with Ctrl+V", onFiles: add });
  $("#dz").appendChild(info);
  const dz2 = dropzone($("#add"), { accept: ACCEPT, title: "Add more photos", onFiles: add }); dz2.setCompact(true);

  const items = []; let current = null;
  const bgm = seg($("#bgm"), () => { $("#colRow").hidden = bgm.get() !== "color"; if (bgm.get() !== "none" && fmt.get() === "image/png") {} fmtHelp(); recompose(); });
  const edge = seg($("#edge"), () => recompose());
  const fmt = seg($("#fmt"), () => { fmtHelp(); recompose(); });
  function fmtHelp() {
    const f = fmt.get(), b = bgm.get();
    $("#fmtHelp").textContent = f === "image/jpeg" ? (b === "none" ? "JPG has no transparency, so a white background is used." : "Smallest files for photos.") : f === "image/webp" ? "Smaller than PNG and keeps transparency." : "PNG keeps transparency at full quality.";
  }
  $("#sw").addEventListener("click", (e) => { const c = e.target.dataset.c; if (c) { $("#col").value = c; recompose(); } });
  $("#col").addEventListener("input", () => recompose());

  let model = null, modelP = null;
  async function getModel() {
    if (model) return model;
    if (!modelP) {
      const pp = progressPanel($("#status"), "Loading the AI model…");
      const t0 = performance.now();
      modelP = loadModel("models/isnet-general-w8.onnx", {
        onProgress: (m) => m.phase === "compile" ? pp.set(null, "Preparing the AI engine…") : pp.set(m.loaded / m.total, `${fmtBytes(m.loaded)} of ${fmtBytes(m.total)} · downloaded once, then cached`),
        onFallback: () => console.info("[tabkiln] background remover switched to WebAssembly"),
      }).then((m) => { pp.remove(); model = m; console.info("bg model ready", m.ep, Math.round(performance.now() - t0) + "ms"); return m; })
        .catch((e) => { pp.remove(); modelP = null; throw e; });
    }
    return modelP;
  }

  let queue = Promise.resolve();
  function add(files) {
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    for (const f of files) {
      const it = { file: f, row: fileRow($("#list"), f) };
      items.push(it);
      it.row.status(`<span class="muted">Waiting…</span>`);
      it.row.actions([button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) })]);
      queue = queue.then(() => processItem(it));
    }
  }
  async function processItem(it) {
    if (it.removed) return;
    try {
      it.bmp = await decodeImage(it.file);
      it.row.thumb(thumbFromBitmap(it.bmp));
      const m = await getModel();
      if (it.removed) return;
      it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> Finding the subject…`);
      it.row.progress(null);
      const t0 = performance.now();
      const ticker = setInterval(() => it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> Finding the subject… ${fmtTime((performance.now() - t0) / 1000).replace(/\.\d$/, "")}`), 1000);
      try { it.mask = await predict(m, it.bmp); } finally { clearInterval(ticker); }
      it.secs = (performance.now() - t0) / 1000;
      await compose(it);
      if (!current || current === it || !current.out) show(it);
    } catch (e) {
      console.warn(e);
      it.row.status(`<span class="pill err">Failed</span> ${errMsg(e)}`);
      if (!model) toast(errMsg(e), "err");
    }
    updateZip();
  }

  async function predict(m, bmp) {
    const c = canvasOf(S, S), x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high"; x.drawImage(bmp, 0, 0, S, S);
    const d = x.getImageData(0, 0, S, S).data;
    const n = S * S, inp = new Float32Array(3 * n);
    for (let i = 0, j = 0; i < n; i++, j += 4) { inp[i] = d[j] / 255 - 0.5; inp[i + n] = d[j + 1] / 255 - 0.5; inp[i + 2 * n] = d[j + 2] / 255 - 0.5; }
    const out = await m.run({ input_image: { data: inp, dims: [1, 3, S, S] } });
    const o = Object.values(out)[0].data;
    let mn = Infinity, mx = -Infinity;
    for (let i = 0; i < n; i++) { const v = o[i]; if (v < mn) mn = v; if (v > mx) mx = v; }
    const k = mx - mn > 1e-6 ? 255 / (mx - mn) : 0;
    const mask = new Uint8ClampedArray(n);
    for (let i = 0; i < n; i++) mask[i] = (o[i] - mn) * k;
    return mask;
  }

  function maskCanvas(mask, mode) {
    const c = canvasOf(S, S), x = c.getContext("2d");
    const id = x.createImageData(S, S), d = id.data;
    const lo = mode === "sharp" ? 0.38 * 255 : 0, hi = mode === "sharp" ? 0.62 * 255 : 255, k = 255 / (hi - lo);
    for (let i = 0, j = 3; i < mask.length; i++, j += 4) d[j] = (mask[i] - lo) * k;
    x.putImageData(id, 0, 0);
    return c;
  }

  async function compose(it) {
    let W = it.bmp.width, H = it.bmp.height;
    if (W * H > MAX_PX) { const s = Math.sqrt(MAX_PX / (W * H)); W = Math.round(W * s); H = Math.round(H * s); }
    const mode = edge.get(), bg = bgm.get(), type = fmt.get();
    const mc = maskCanvas(it.mask, mode);
    const cut = canvasOf(W, H), cx = cut.getContext("2d");
    cx.imageSmoothingQuality = "high";
    cx.drawImage(it.bmp, 0, 0, W, H);
    cx.globalCompositeOperation = "destination-in";
    if (mode === "soft" && FILTER_OK) cx.filter = `blur(${Math.max(1, Math.round(Math.max(W, H) / 900))}px)`;
    cx.drawImage(mc, 0, 0, W, H);
    cx.filter = "none"; cx.globalCompositeOperation = "source-over";
    let out = cut;
    const solid = bg === "color" || (type === "image/jpeg" && bg === "none");
    if (solid || bg === "blur") {
      out = canvasOf(W, H); const ox = out.getContext("2d");
      if (solid) { ox.fillStyle = bg === "color" ? $("#col").value : "#ffffff"; ox.fillRect(0, 0, W, H); }
      else {
        const r = Math.max(6, Math.round(Math.max(W, H) / 60));
        ox.filter = `blur(${r}px)`; ox.drawImage(it.bmp, -r * 2, -r * 2, W + r * 4, H + r * 4); ox.filter = "none";
      }
      ox.drawImage(cut, 0, 0);
    }
    const blob = await canvasToBlob(out, type, type === "image/png" ? undefined : 0.92);
    it.out = blob; it.W = W; it.H = H;
    it.outName = baseName(it.file.name) + (bg === "none" ? "-no-bg" : "-new-bg") + "." + { "image/png": "png", "image/webp": "webp", "image/jpeg": "jpg" }[type];
    it.row.thumb(thumbFromBitmap(out));
    it.row.status(`<span class="pill ok">Done</span> ${W}×${H} · ${fmtBytes(blob.size)}${it.secs ? ` · ${it.secs.toFixed(1)} s` : ""}`);
    it.row.actions([
      button("", { icon: eyeIcon(), cls: "sm ghost", title: "Preview", onClick: () => show(it) }),
      button("", { icon: ICON.download, cls: "sm", title: "Download", onClick: () => downloadBlob(it.out, it.outName) }),
      button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) }),
    ]);
    setDirty(true);
  }

  function show(it) {
    current = it;
    const pv = $("#pv"); pv.innerHTML = "";
    if (!it.out) return;
    it.srcUrl = it.srcUrl || URL.createObjectURL(it.file);
    it.outUrl && URL.revokeObjectURL(it.outUrl); it.outUrl = URL.createObjectURL(it.out);
    compareView(pv, it.srcUrl, it.outUrl, { labels: ["Original", "Result"] });
    $("#pvTitle").textContent = it.file.name;
    const dl = button("Download " + it.outName.split(".").pop().toUpperCase(), { icon: ICON.download, cls: "primary", onClick: () => downloadBlob(it.out, it.outName) });
    dl.style.marginTop = "12px"; dl.style.width = "100%"; pv.appendChild(dl);
  }

  let rt; let gen = 0;
  function recompose() {
    clearTimeout(rt);
    rt = setTimeout(async () => {
      const g = ++gen;
      for (const it of items.filter((i) => i.mask && !i.removed)) { if (g !== gen) return; try { await compose(it); } catch (e) { it.row.status(`<span class="pill err">Failed</span> ${errMsg(e)}`); } }
      if (current && current.out) show(current);
      updateZip();
    }, 200);
  }
  function updateZip() { $("#zip").disabled = !items.some((i) => i.out && !i.removed); }
  function remove(it) {
    it.removed = true; const i = items.indexOf(it); if (i >= 0) items.splice(i, 1); it.row.remove();
    if (current === it) { current = null; $("#pv").innerHTML = ""; const n = items.find((x) => x.out); n && show(n); }
    if (!items.length) clear(); updateZip();
  }
  function clear() {
    items.forEach((i) => (i.removed = true)); items.splice(0); $("#list").innerHTML = ""; $("#pv").innerHTML = ""; current = null;
    $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); setDirty(false); updateZip();
  }
  $("#clear").addEventListener("click", clear);
  $("#zip").addEventListener("click", async () => {
    const ok = items.filter((i) => i.out);
    if (ok.length === 1) return downloadBlob(ok[0].out, ok[0].outName);
    $("#zip").disabled = true;
    try { await zipFiles(ok.map((i) => ({ name: i.outName, blob: i.out })), "background-removed.zip"); toast("ZIP downloaded"); } catch (e) { toast(errMsg(e), "err"); }
    updateZip();
  });
}
function eyeIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'; }
