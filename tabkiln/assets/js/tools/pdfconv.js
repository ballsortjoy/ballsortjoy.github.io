// Compress PDF, PDF to JPG/PNG, JPG to PDF. mode = "compress" | "toimg" | "topdf"
import { warm, $, $$, ICON, dropzone, fileRow, button, fmtBytes, baseName, toast, zipFiles, downloadBlob, decodeImage, canvasOf, canvasToBlob, seg, bindRange, notice, errMsg, setDirty, progressPanel, esc, thumbFromBitmap, MOBILE, MAX_CANVAS_PX, fitScale } from "../core.js";
import { openPdfjs, getPdfLib, renderPage, pdfIcon } from "../pdfcommon.js";
import { hasExifRotation } from "./pdforg.js";

export async function init(mode) {
  warm(["vendor/pdfjs-legacy/pdf.min.mjs", "vendor/pdfjs-legacy/pdf.worker.min.mjs", "vendor/misc/pdf-lib.min.js", "vendor/misc/jszip.min.js", "assets/js/pdfcommon.js", "vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf", "vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf", "vendor/pdfjs/standard_fonts/FoxitSerif.pfb", "assets/js/tools/pdforg.js"]);
  if (mode === "compress") return compressUI();
  if (mode === "toimg") return toImgUI();
  return toPdfUI();
}

/* ======================= Compress PDF ======================= */
function compressUI() {
  const app = $("#app");
  app.innerHTML = `
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="settings s3">
        <div class="field"><span class="lbl">Mode</span>
          <div class="seg" id="cm"><button data-v="keep" aria-pressed="true">Keep text</button><button data-v="max">Maximum</button></div>
          <span class="help" id="cmHelp"></span></div>
        <div class="field"><label for="q">Image quality <output id="qv"></output></label><input type="range" id="q" min="20" max="95" value="60"><span class="help">Lower = smaller file. 50–70 is a good balance.</span></div>
        <div class="field" id="resF"><label for="res">Image resolution</label>
          <select id="res"></select><span class="help" id="resHelp"></span></div>
      </div>
      <div class="toolbar">
        <button class="btn primary" id="run">${ICON.check}<span>Compress</span></button>
        <button class="btn" id="zip" disabled>${ICON.zip}<span>Download all (ZIP)</span></button>
        <span class="grow"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>
      <div id="sum"></div><div id="add"></div>
      <div class="files" id="list"></div>
    </div>`;
  const items = [];
  const cm = seg($("#cm"), () => opts());
  bindRange($("#q"), $("#qv"));
  function opts() {
    const keep = cm.get() === "keep";
    $("#cmHelp").textContent = keep ? "Text stays sharp and selectable. Only photos inside the PDF are recompressed." : "Every page becomes an optimised image. Biggest savings for scans; text is no longer selectable.";
    const cur = $("#res").value;
    $("#res").innerHTML = keep ? `<option value="1200">Small (max 1200 px)</option><option value="1800" selected>Medium (max 1800 px)</option><option value="2600">High (max 2600 px)</option><option value="0">Keep original size</option>`
      : `<option value="96">96 DPI (screen)</option><option value="120" selected>120 DPI (balanced)</option><option value="150">150 DPI (clear)</option><option value="200">200 DPI (print)</option>`;
    if ([...$("#res").options].some((o) => o.value === cur)) $("#res").value = cur;
    $("#resHelp").textContent = keep ? "Photos larger than this are scaled down." : "Pages are rendered at this resolution.";
  }
  opts();
  dropzone($("#dz"), { accept: [".pdf", "application/pdf"], title: "Drop PDF files to compress", hint: "One or many PDFs · files never leave your device", onFiles: add });
  const dz2 = dropzone($("#add"), { accept: [".pdf", "application/pdf"], title: "Add more PDFs", onFiles: add }); dz2.setCompact(true);
  function add(files) {
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    for (const f of files) {
      const it = { file: f, row: fileRow($("#list"), f, { icon: pdfIcon }) };
      it.row.actions([button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) })]);
      items.push(it);
    }
    run();
  }
  function remove(it) { it.removed = true; items.splice(items.indexOf(it), 1); it.row.remove(); if (!items.length) clear(); upd(); }
  function clear() { items.splice(0); $("#list").innerHTML = ""; $("#sum").innerHTML = ""; $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); setDirty(false); upd(); }
  $("#clear").addEventListener("click", clear);
  $("#run").addEventListener("click", () => run(true));
  let busy = false;
  async function run(force) {
    if (busy) return; busy = true; $("#run").disabled = true;
    const o = { mode: cm.get(), q: +$("#q").value / 100, res: +$("#res").value };
    for (const it of items.filter((i) => force || !i.out)) {
      if (it.removed) continue;
      it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> working`);
      it.row.progress(0);
      try {
        const pr = (f, t) => { it.row.progress(f); t && it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> ${t}`); };
        let r;
        if (o.mode === "keep") {
          try { r = await compressKeep(it.file, o, pr); }
          catch (e) {
            if (!e.locked) throw e;
            // Encrypted: a password PDF fails in pdf.js with a clear message; an edit-locked one can still be redrawn (Maximum mode).
            r = await compressMax(it.file, { ...o, res: ({ 1200: 110, 1800: 150, 2600: 200 })[o.res] || 200 }, pr); r.note = "locked PDF, so Maximum mode was used (text no longer selectable)";
          }
        } else r = await compressMax(it.file, o, pr);
        it.out = r.blob; it.outName = baseName(it.file.name) + "-compressed.pdf";
        const d = 1 - r.blob.size / it.file.size;
        it.row.status(r.kept ? `<span class="pill warn">Already optimised</span> ${r.note || "No smaller version possible in this mode."}` : `→ <b>${fmtBytes(r.blob.size)}</b> <span class="pill ok">−${Math.round(d * 100)}%</span>${r.note ? " · " + esc(r.note) : ""}`);
        it.row.actions([button("", { icon: ICON.download, cls: "sm", title: "Download", onClick: () => downloadBlob(it.out, it.outName) }), button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) })]);
      } catch (e) { console.warn(e); it.out = null; it.row.status(`<span class="pill err">Failed</span> ${esc(errMsg(e))}`); }
      it.row.progress(null);
    }
    busy = false; $("#run").disabled = false; upd();
  }
  function upd() {
    const ok = items.filter((i) => i.out); $("#zip").disabled = !ok.length;
    $("#sum").innerHTML = "";
    if (!ok.length) return; setDirty(true);
    const a = ok.reduce((t, i) => t + i.file.size, 0), b = ok.reduce((t, i) => t + i.out.size, 0);
    $("#sum").innerHTML = `<div class="summary">${ICON.check.replace("<svg", '<svg style="width:20px;height:20px;color:var(--ok)"')}<span><strong>${ok.length} PDF${ok.length > 1 ? "s" : ""} ready.</strong> ${fmtBytes(a)} → ${fmtBytes(b)}${a > b ? ` (saved ${Math.round((1 - b / a) * 100)}%)` : ""}</span></div>`;
  }
  $("#zip").addEventListener("click", async () => {
    const ok = items.filter((i) => i.out); if (ok.length === 1) return downloadBlob(ok[0].out, ok[0].outName);
    try { await zipFiles(ok.map((i) => ({ name: i.outName, blob: i.out })), "compressed-pdfs.zip"); } catch (e) { toast(errMsg(e), "err"); }
  });
}

async function inflate(u8) {
  const ds = new DecompressionStream("deflate");
  const out = new Response(new Blob([u8]).stream().pipeThrough(ds));
  return new Uint8Array(await out.arrayBuffer());
}
function unpredict(data, w, colors, predictor) {
  if (!predictor || predictor < 10) return data;
  const bpp = colors, row = w * colors, H = Math.floor(data.length / (row + 1));
  const out = new Uint8Array(row * H);
  for (let y = 0; y < H; y++) {
    const ft = data[y * (row + 1)], src = y * (row + 1) + 1, dst = y * row, up = dst - row;
    for (let x = 0; x < row; x++) {
      const a = x >= bpp ? out[dst + x - bpp] : 0, b = y > 0 ? out[up + x] : 0, c = x >= bpp && y > 0 ? out[up + x - bpp] : 0, v = data[src + x];
      let p;
      switch (ft) { case 0: p = 0; break; case 1: p = a; break; case 2: p = b; break; case 3: p = (a + b) >> 1; break; case 4: { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; break; } default: throw new Error("bad predictor"); }
      out[dst + x] = (v + p) & 255;
    }
  }
  return out;
}

async function compressKeep(file, o, prog) {
  const { PDFDocument, PDFName, PDFRawStream, PDFNumber, PDFArray, PDFDict, PDFRef } = await getPdfLib();
  const bytes = new Uint8Array(await file.arrayBuffer());
  let doc;
  try { doc = await PDFDocument.load(bytes, { updateMetadata: false }); if (!doc.getPageCount()) throw new Error("no pages"); }
  catch (e) { if (/encrypt/i.test(e.message)) { const x = new Error("locked"); x.locked = true; throw x; } throw new Error("This file is not a valid PDF or it is damaged."); }
  const ctx = doc.context;
  const N = (s) => PDFName.of(s);
  const imgs = [];
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    try {
    const d = obj.dict;
    if (d.get(N("Subtype")) !== N("Image")) continue;
    let filter = d.get(N("Filter")); if (filter instanceof PDFArray) filter = filter.size() === 1 ? filter.get(0) : null;
    if (filter !== N("DCTDecode") && filter !== N("FlateDecode")) continue;
    if (d.get(N("ImageMask")) || d.get(N("Decode")) || d.get(N("SMaskInData"))) continue;
    const bpc = d.get(N("BitsPerComponent")); if (!bpc || bpc.asNumber() !== 8) continue;
    let cs = d.get(N("ColorSpace")); if (cs instanceof PDFRef) cs = ctx.lookup(cs);
    let comps = 0;
    if (cs === N("DeviceRGB") || cs === N("CalRGB")) comps = 3; else if (cs === N("DeviceGray") || cs === N("CalGray")) comps = 1;
    else if (cs instanceof PDFArray && cs.get(0) === N("ICCBased")) { const st = ctx.lookup(cs.get(1)); const n = st && st.dict.get(N("N")); comps = n ? n.asNumber() : 0; }
    if (comps !== 1 && comps !== 3) continue; // skip CMYK, Indexed, Lab etc.
    const w = d.get(N("Width")).asNumber(), h = d.get(N("Height")).asNumber();
    if (w * h < 40000) continue; // tiny images are not worth it
    imgs.push({ ref, obj, filter: filter === N("DCTDecode") ? "dct" : "flate", w, h, comps, cs });
    } catch (e) { /* unusual image dictionary: leave it untouched */ }
  }
  let changed = 0, saved = 0;
  for (const [k, im] of imgs.entries()) {
    prog(k / Math.max(1, imgs.length) * 0.9, `image ${k + 1} of ${imgs.length}`);
    try {
      let src;
      // Target size first (from the PDF's own Width/Height), so phones never decode a huge scan at full size.
      let W = im.w, H = im.h;
      if (o.res && Math.max(W, H) > o.res) { const s = o.res / Math.max(W, H); W = Math.round(W * s); H = Math.round(H * s); }
      { const k = fitScale(W, H); W = Math.max(1, Math.round(W * k)); H = Math.max(1, Math.round(H * k)); }
      if (im.filter === "dct") {
        const blob = new Blob([im.obj.contents], { type: "image/jpeg" });
        try { src = await createImageBitmap(blob, { resizeWidth: W, resizeHeight: H, resizeQuality: "high" }); }
        catch (e) { src = await createImageBitmap(blob); }
      }
      else {
        const dp = im.obj.dict.get(N("DecodeParms"));
        const pred = dp instanceof PDFDict && dp.get(N("Predictor")) ? dp.get(N("Predictor")).asNumber() : 1;
        if (pred > 1 && pred < 10) continue;
        if (im.w * im.h > (MOBILE ? 12e6 : 60e6)) continue; // raw pixels would need too much memory on this device
        const raw = unpredict(await inflate(im.obj.contents), im.w, im.comps, pred);
        if (raw.length < im.w * im.h * im.comps) continue;
        const idata = new ImageData(im.w, im.h); const D = idata.data;
        for (let i = 0, j = 0, n = im.w * im.h; i < n; i++, j += im.comps) { const r = raw[j]; D[i * 4] = r; D[i * 4 + 1] = im.comps === 3 ? raw[j + 1] : r; D[i * 4 + 2] = im.comps === 3 ? raw[j + 2] : r; D[i * 4 + 3] = 255; }
        src = await createImageBitmap(idata);
      }
      const c = canvasOf(W, H), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, W, H); src.close && src.close();
      let jb;
      try { jb = new Uint8Array(await (await canvasToBlob(c, "image/jpeg", o.q)).arrayBuffer()); } finally { c.width = c.height = 0; }
      if (jb.length >= im.obj.contents.length * 0.92) continue;
      const nd = im.obj.dict.clone(ctx);
      nd.set(N("Filter"), N("DCTDecode")); nd.delete(N("DecodeParms")); nd.set(N("Width"), PDFNumber.of(W)); nd.set(N("Height"), PDFNumber.of(H));
      if (im.comps === 3 && !(im.cs instanceof PDFArray)) nd.set(N("ColorSpace"), N("DeviceRGB"));
      if (im.comps === 1 || im.cs instanceof PDFArray) nd.set(N("ColorSpace"), N("DeviceRGB")); // canvas JPEGs are always RGB
      ctx.assign(im.ref, PDFRawStream.of(nd, jb));
      saved += im.obj.contents.length - jb.length; changed++;
    } catch (e) { console.warn("[tabkiln] skip image", String(e && e.message).slice(0, 200)); }
  }
  prog(0.95, "saving");
  const out = await doc.save({ useObjectStreams: true });
  if (out.length >= bytes.length) return { blob: file, kept: true, note: imgs.length ? "The photos inside are already well compressed. Try Maximum mode." : "This PDF has no photos to compress. Try Maximum mode for scanned pages." };
  return { blob: new Blob([out], { type: "application/pdf" }), note: changed ? `${changed} image${changed > 1 ? "s" : ""} recompressed` : "structure optimised" };
}

async function compressMax(file, o, prog) {
  const { PDFDocument } = await getPdfLib();
  const bytes = await file.arrayBuffer();
  const src = await openPdfjs(bytes);
  const out = await PDFDocument.create();
  try {
    for (let n = 1; n <= src.numPages; n++) {
      prog((n - 1) / src.numPages, `page ${n} of ${src.numPages}`);
      const page = await src.getPage(n);
      const vp1 = page.getViewport({ scale: 1 });
      let s = o.res / 72; const maxSide = 5000; if (Math.max(vp1.width, vp1.height) * s > maxSide) s = maxSide / Math.max(vp1.width, vp1.height);
      const c = await renderPage(src, n, { scale: s }); // capped to ~4 MP per page on phones, one page at a time
      let jb;
      try { jb = new Uint8Array(await (await canvasToBlob(c, "image/jpeg", o.q)).arrayBuffer()); } finally { c.width = c.height = 0; }
      page.cleanup();
      const img = await out.embedJpg(jb);
      const pg = out.addPage([vp1.width, vp1.height]);
      pg.drawImage(img, { x: 0, y: 0, width: vp1.width, height: vp1.height });
    }
  } finally { src.destroy(); }
  out.setProducer("Tabkiln");
  const b = await out.save({ useObjectStreams: true });
  if (b.length >= bytes.byteLength) return { blob: file, kept: true, note: "A smaller version was not possible at these settings. Try a lower quality or resolution." };
  return { blob: new Blob([b], { type: "application/pdf" }), note: "text no longer selectable" };
}

/* ======================= PDF to JPG ======================= */
function toImgUI() {
  const app = $("#app");
  app.innerHTML = `
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="settings s3">
        <div class="field"><span class="lbl">Image format</span><div class="seg" id="fmt"><button data-v="image/jpeg" aria-pressed="true">JPG</button><button data-v="image/png">PNG</button></div></div>
        <div class="field"><label for="dpi">Resolution</label><select id="dpi"><option value="72">72 DPI · small</option><option value="150" selected>150 DPI · screens</option><option value="200">200 DPI · sharp</option><option value="300">300 DPI · print</option></select><span class="help" id="pxHelp"></span></div>
        <div class="field" id="qF"><label for="q">JPG quality <output id="qv"></output></label><input type="range" id="q" min="40" max="100" value="88"></div>
      </div>
      <div class="toolbar">
        <button class="btn primary" id="run">${ICON.check}<span>Convert</span></button>
        <button class="btn" id="zip" disabled>${ICON.zip}<span>Download all (ZIP)</span></button>
        <button class="btn sm ghost" id="selAll">Select all</button><button class="btn sm ghost" id="selNone">Select none</button>
        <span class="grow muted small" id="sum"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>
      <div id="status"></div>
      <div class="preview-grid selecting" id="grid"></div>
    </div>`;
  const fmt = seg($("#fmt"), () => { $("#qF").classList.toggle("hidden", fmt.get() !== "image/jpeg"); invalidate(); });
  bindRange($("#q"), $("#qv"));
  let doc = null, name = "", tiles = [], firstVp = null;
  dropzone($("#dz"), { accept: [".pdf", "application/pdf"], multiple: false, title: "Drop a PDF to convert to images", hint: "Every page becomes a JPG or PNG · choose resolution and pages", onFiles: (f) => load(f[0]) });
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); thumbQ = thumbQ.then(() => thumb(e.target._t)); } }), { rootMargin: "300px" });
  let thumbQ = Promise.resolve();
  async function thumb(t) { if (!doc || !t.el.isConnected || t.out) return; try { const c = await renderPage(doc, t.n, { maxW: 150 * Math.min(2, devicePixelRatio || 1) }); const pi = t.el.querySelector(".pi"); if (!t.out) { pi.innerHTML = ""; pi.appendChild(c); } } catch (e) {} }
  async function load(f) {
    clear();
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    const pp = progressPanel($("#status"), "Opening PDF…"); pp.set(null);
    try {
      doc = await openPdfjs(await f.arrayBuffer()); name = baseName(f.name);
      const p1 = await doc.getPage(1); firstVp = p1.getViewport({ scale: 1 });
      for (let n = 1; n <= doc.numPages; n++) {
        const el = document.createElement("div"); el.className = "ptile selected"; el.tabIndex = 0; el.setAttribute("role", "checkbox"); el.setAttribute("aria-checked", "true");
        el.innerHTML = `<span class="num">${n}</span><div class="pi"><span class="spin" style="color:var(--text3)"></span></div><div class="pc"><span class="pn">Page ${n}</span><span class="mini"></span></div>`;
        const t = { n, el, sel: true }; el._t = t; tiles.push(t);
        const tog = (e) => { if (e.target.closest("button")) return; t.sel = !t.sel; el.classList.toggle("selected", t.sel); el.setAttribute("aria-checked", t.sel); sum(); };
        el.addEventListener("click", tog); el.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tog(e); } });
        $("#grid").appendChild(el); io.observe(el);
      }
      setDirty(true); sum();
    } catch (e) { toast(errMsg(e), "err"); clear(); }
    pp.remove();
  }
  function sum() {
    const k = tiles.filter((t) => t.sel).length;
    $("#sum").textContent = `${k} of ${tiles.length} pages selected`;
    $("#run").disabled = !k;
    if (firstVp) { let s = +$("#dpi").value / 72; const k = fitScale(firstVp.width * s, firstVp.height * s, MAX_CANVAS_PX, MOBILE ? 4096 : 12000); s *= k; $("#pxHelp").textContent = `Page 1 → ${Math.round(firstVp.width * s)} × ${Math.round(firstVp.height * s)} px${k < 1 ? " (limited for this device's memory)" : ""}`; }
  }
  $("#dpi").addEventListener("change", () => { sum(); invalidate(); }); $("#q").addEventListener("change", invalidate);
  function invalidate() { tiles.forEach((t) => (t.out = null)); $("#zip").disabled = true; tiles.forEach((t) => t.el.querySelector(".mini").innerHTML = ""); }
  $("#selAll").addEventListener("click", () => { tiles.forEach((t) => { t.sel = true; t.el.classList.add("selected"); }); sum(); });
  $("#selNone").addEventListener("click", () => { tiles.forEach((t) => { t.sel = false; t.el.classList.remove("selected"); }); sum(); });
  function clear() { doc && doc.destroy(); doc = null; tiles = []; $("#grid").innerHTML = ""; $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); $("#zip").disabled = true; setDirty(false); }
  $("#clear").addEventListener("click", clear);
  const ext = () => (fmt.get() === "image/png" ? "png" : "jpg");
  $("#run").addEventListener("click", async () => {
    const sel = tiles.filter((t) => t.sel); if (!sel.length) return;
    $("#run").disabled = true;
    const pp = progressPanel($("#status"), "Converting pages…");
    const dpi = +$("#dpi").value, type = fmt.get(), q = +$("#q").value / 100, pad = String(tiles.length).length;
    try {
      for (const [k, t] of sel.entries()) {
        pp.set(k / sel.length, `Page ${t.n} (${k + 1} of ${sel.length})`);
        const page = await doc.getPage(t.n); const vp = page.getViewport({ scale: 1 });
        let s = dpi / 72; s *= fitScale(vp.width * s, vp.height * s, MAX_CANVAS_PX, MOBILE ? 4096 : 12000); // phones: about 4 MP per page
        const c = await renderPage(doc, t.n, { scale: s });
        t.out = await canvasToBlob(c, type, type === "image/jpeg" ? q : undefined);
        t.name = `${name}-page-${String(t.n).padStart(Math.max(2, pad), "0")}.${ext()}`;
        t.dims = `${c.width}×${c.height}`;
        const pi = t.el.querySelector(".pi"); pi.innerHTML = ""; pi.appendChild(thumbFromBitmap(c, 300)); c.width = c.height = 0;
        t.el.querySelector(".pn").textContent = `${t.n} · ${fmtBytes(t.out.size)}`;
        const b = document.createElement("button"); b.type = "button"; b.innerHTML = ICON.download; b.title = "Download page " + t.n; b.setAttribute("aria-label", b.title);
        b.addEventListener("click", () => downloadBlob(t.out, t.name)); const mini = t.el.querySelector(".mini"); mini.innerHTML = ""; mini.appendChild(b);
      }
      const tot = sel.reduce((a, t) => a + t.out.size, 0);
      toast(`${sel.length} image${sel.length > 1 ? "s" : ""} ready · ${fmtBytes(tot)}`);
      $("#zip").disabled = false;
    } catch (e) { console.warn(e); toast(errMsg(e), "err"); }
    pp.remove(); $("#run").disabled = false;
  });
  $("#zip").addEventListener("click", async () => {
    const ok = tiles.filter((t) => t.sel && t.out); if (!ok.length) return;
    if (ok.length === 1) return downloadBlob(ok[0].out, ok[0].name);
    $("#zip").disabled = true;
    try { await zipFiles(ok.map((t) => ({ name: t.name, blob: t.out })), `${name}-images.zip`); toast("ZIP downloaded"); } catch (e) { toast(errMsg(e), "err"); }
    $("#zip").disabled = false;
  });
}

/* ======================= JPG to PDF ======================= */
function toPdfUI() {
  const app = $("#app");
  app.innerHTML = `
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="settings s3">
        <div class="field"><label for="ps">Page size</label><select id="ps"><option value="fit">Fit to image</option><option value="a4" selected>A4 (210 × 297 mm)</option><option value="letter">US Letter (8.5 × 11 in)</option></select></div>
        <div class="field"><span class="lbl">Orientation</span><div class="seg" id="or"><button data-v="auto" aria-pressed="true">Auto</button><button data-v="p">Portrait</button><button data-v="l">Landscape</button></div></div>
        <div class="field"><label for="mg">Margin</label><select id="mg"><option value="0">None</option><option value="18" selected>Small</option><option value="40">Wide</option></select></div>
        <div class="field"><label for="q">Image quality <output id="qv"></output></label><input type="range" id="q" min="40" max="100" value="100"><span class="help">100 keeps your original photos untouched. Lower makes a smaller PDF.</span></div>
      </div>
      <div class="toolbar">
        <button class="btn primary" id="go">${ICON.download}<span>Create PDF</span></button>
        <div class="field" style="flex:1;min-width:160px"><input type="text" id="oname" value="images.pdf" aria-label="Output file name"></div>
        <button class="btn ghost" id="sortBtn">A–Z</button>
        <span class="muted small" id="sum"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>
      <div id="status"></div><div id="add"></div>
      <div class="preview-grid" id="grid"></div>
    </div>`;
  const orient = seg($("#or"));
  bindRange($("#q"), $("#qv"));
  let items = [];
  const ACC = ["image/*", ".jpg", ".jpeg", ".png", ".webp", ".avif", ".bmp", ".gif", ".heic"];
  dropzone($("#dz"), { accept: ACC, title: "Drop images to make a PDF", hint: "JPG, PNG, WebP and more · drag to reorder · paste with Ctrl+V", onFiles: add });
  const dz2 = dropzone($("#add"), { accept: ACC, title: "Add more images", onFiles: add }); dz2.setCompact(true);
  let dragIt = null;
  async function add(files) {
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    for (const f of files) {
      try {
        const bmp = await decodeImage(f);
        const it = { file: f, bmp, rot: 0, bw: bmp.width, bh: bmp.height };
        const el = document.createElement("div"); el.className = "ptile"; el.draggable = true; it.el = el;
        el.innerHTML = `<span class="num"></span><div class="pi"></div><div class="pc"><span class="pn" title="${esc(f.name)}">${esc(f.name.length > 14 ? f.name.slice(0, 12) + "…" : f.name)}</span><span class="mini"></span></div>`;
        el.querySelector(".pi").appendChild(thumbFromBitmap(bmp, 300));
        if (MOBILE) { bmp.close && bmp.close(); it.bmp = null; } // phones: keep only the thumbnail in memory; decode again when building the PDF
        const mini = el.querySelector(".mini");
        const mk = (ic, t, fn) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = ic; b.title = t; b.setAttribute("aria-label", t); b.addEventListener("click", fn); mini.appendChild(b); };
        mk(ICON.left, "Move left", () => mv(it, -1)); mk(ICON.rotate, "Rotate 90°", () => { it.rot = (it.rot + 90) % 360; const c = el.querySelector(".pi canvas"); c.style.transform = `rotate(${it.rot}deg)`; c.style.transition = "transform .2s"; });
        mk(ICON.right, "Move right", () => mv(it, 1)); mk(ICON.trash, "Remove", () => { items = items.filter((x) => x !== it); el.remove(); if (!items.length) clear(); else render(); });
        el.addEventListener("dragstart", (e) => { dragIt = it; el.classList.add("dragging"); try { e.dataTransfer.setData("text/plain", ""); } catch (x) {} });
        el.addEventListener("dragend", () => { el.classList.remove("dragging"); dragIt = null; $$(".drop-target").forEach((x) => x.classList.remove("drop-target")); });
        el.addEventListener("dragover", (e) => { if (dragIt && dragIt !== it) { e.preventDefault(); el.classList.add("drop-target"); } });
        el.addEventListener("dragleave", () => el.classList.remove("drop-target"));
        el.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); el.classList.remove("drop-target"); if (!dragIt || dragIt === it) return; const a = items.indexOf(dragIt); items.splice(a, 1); const b = items.indexOf(it); items.splice(a <= b ? b + 1 : b, 0, dragIt); render(); });
        items.push(it);
      } catch (e) { toast(`${f.name}: ${errMsg(e)}`, "err"); }
    }
    if (!items.length) return clear();
    render(); setDirty(true);
  }
  function mv(it, d) { const i = items.indexOf(it), j = i + d; if (j < 0 || j >= items.length) return; items.splice(i, 1); items.splice(j, 0, it); render(); }
  function render() { items.forEach((it, k) => { $("#grid").appendChild(it.el); it.el.querySelector(".num").textContent = k + 1; }); $("#sum").textContent = `${items.length} page${items.length !== 1 ? "s" : ""}`; }
  $("#sortBtn").addEventListener("click", () => { const c = new Intl.Collator(undefined, { numeric: true }); items.sort((a, b) => c.compare(a.file.name, b.file.name)); render(); });
  function clear() { items = []; $("#grid").innerHTML = ""; $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); setDirty(false); }
  $("#clear").addEventListener("click", clear);
  $("#go").addEventListener("click", async () => {
    if (!items.length) return;
    $("#go").disabled = true;
    const pp = progressPanel($("#status"), "Creating PDF…");
    try {
      const { PDFDocument, degrees } = await getPdfLib();
      const out = await PDFDocument.create();
      const ps = $("#ps").value, mg = +$("#mg").value, q = +$("#q").value / 100, o = orient.get();
      const SIZES = { a4: [595.28, 841.89], letter: [612, 792] };
      for (const [k, it] of items.entries()) {
        pp.set(k / items.length, `Page ${k + 1} of ${items.length}`);
        // Upright pixel source (rotation baked in for exactness)
        const rot = it.rot; const bw = it.bw, bh = it.bh;
        const iw = rot % 180 ? bh : bw, ih = rot % 180 ? bw : bh;
        let img;
        const u8 = new Uint8Array(await it.file.arrayBuffer());
        const isJpg = u8[0] === 0xff && u8[1] === 0xd8, isPng = u8[0] === 0x89 && u8[1] === 0x50;
        if (q >= 1 && !rot && isJpg && !hasExifRotation(u8)) img = await out.embedJpg(u8);
        else if (q >= 1 && !rot && isPng) img = await out.embedPng(u8);
        else {
          const bmp = it.bmp || await decodeImage(it.file);
          const k = fitScale(iw, ih), cw = Math.max(1, Math.round(iw * k)), ch = Math.max(1, Math.round(ih * k)); // phones: about 4 MP
          const c = canvasOf(cw, ch), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cw, ch);
          x.imageSmoothingQuality = "high"; x.translate(cw / 2, ch / 2); x.rotate(rot * Math.PI / 180); x.drawImage(bmp, -bw * k / 2, -bh * k / 2, bw * k, bh * k);
          if (!it.bmp) bmp.close && bmp.close();
          try { img = await out.embedJpg(new Uint8Array(await (await canvasToBlob(c, "image/jpeg", Math.min(0.95, q))).arrayBuffer())); } finally { c.width = c.height = 0; }
        }
        let pw, ph;
        if (ps === "fit") { pw = iw * 0.75 + mg * 2; ph = ih * 0.75 + mg * 2; }
        else { [pw, ph] = SIZES[ps]; const land = o === "l" || (o === "auto" && iw > ih); if (land) [pw, ph] = [ph, pw]; }
        const page = out.addPage([pw, ph]);
        const aw = pw - mg * 2, ah = ph - mg * 2, s = ps === "fit" ? 0.75 : Math.min(aw / iw, ah / ih);
        const dw = iw * s, dh = ih * s;
        page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
      }
      out.setProducer("Tabkiln"); out.setCreator("Tabkiln JPG to PDF");
      pp.set(0.97, "Saving…");
      const b = await out.save();
      let nm = ($("#oname").value || "images").trim().replace(/[\\/:*?"<>|]+/g, "-"); if (!/\.pdf$/i.test(nm)) nm += ".pdf";
      downloadBlob(new Blob([b], { type: "application/pdf" }), nm);
      toast(`PDF created · ${items.length} pages · ${fmtBytes(b.length)}`);
    } catch (e) { console.warn(e); toast(errMsg(e), "err"); }
    pp.remove(); $("#go").disabled = false;
  });
}
