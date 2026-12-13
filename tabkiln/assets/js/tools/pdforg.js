// Merge PDF (page organiser) and Split PDF. mode = "merge" | "split"
import { warm, $, $$, BASE, ICON, dropzone, button, fmtBytes, baseName, toast, zipFiles, downloadBlob, decodeImage, canvasOf, canvasToBlob, notice, errMsg, setDirty, progressPanel, esc, fitScale, friendly } from "../core.js";
import { openPdfjs, openPdfLib, getPdfLib, renderPage, parseRanges, pdfIcon, isEncrypted, LOCKED_MSG } from "../pdfcommon.js";

export async function init(mode) {
  warm(["vendor/pdfjs-legacy/pdf.min.mjs", "vendor/pdfjs-legacy/pdf.worker.min.mjs", "vendor/misc/pdf-lib.min.js", "vendor/misc/jszip.min.js", "assets/js/pdfcommon.js", "vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf", "vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf", "vendor/pdfjs/standard_fonts/FoxitSerif.pfb"]);
  const app = $("#app");
  const isM = mode === "merge";
  app.innerHTML = `
    <nav class="tabs" aria-label="PDF page tools"><a href="${BASE}merge-pdf/" ${isM ? 'aria-current="page"' : ""}>Merge &amp; organise</a><a href="${BASE}split-pdf/" ${!isM ? 'aria-current="page"' : ""}>Split &amp; extract</a></nav>
    <div id="dz"></div>
    <div id="work" class="hidden">
      ${isM ? `
      <div class="toolbar">
        <button class="btn primary" id="go">${ICON.download}<span>Merge &amp; download</span></button>
        <div class="field" style="flex:1;min-width:180px"><input type="text" id="oname" value="merged.pdf" aria-label="Output file name"></div>
        <button class="btn ghost" id="addBtn">${ICON.plus}<span>Add files</span></button>
        <button class="btn ghost" id="sortBtn" title="Sort files by name">A–Z</button>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>` : `
      <div class="settings s3">
        <div class="field"><span class="lbl">Split mode</span>
          <select id="smode"><option value="select">Extract selected pages</option><option value="ranges">Custom ranges</option><option value="every">Every N pages</option><option value="each">Every page as its own PDF</option></select></div>
        <div class="field" id="rangeF"><label for="ranges">Page ranges</label><input type="text" id="ranges" placeholder="e.g. 1-3, 5, 8-10" inputmode="text"><span class="help">Each group becomes a separate PDF.</span></div>
        <div class="field" id="everyF"><label for="every">Pages per file</label><input type="number" id="every" min="1" value="2" inputmode="numeric"></div>
        <div class="field" id="selF"><span class="lbl">Selection</span><div class="row2"><button class="btn sm" id="selAll">Select all</button><button class="btn sm" id="selNone">Select none</button></div><span class="help">Tap pages to select them.</span></div>
      </div>
      <div class="toolbar">
        <button class="btn primary" id="go">${ICON.download}<span>Split &amp; download</span></button>
        <span class="grow muted small" id="plan"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>`}
      <div id="status"></div>
      <div id="sum" class="muted small"></div>
      <div class="preview-grid" id="grid"></div>
    </div>`;
  const tabsCss = $(".tabs"); tabsCss.classList.add("link-tabs");

  const srcs = []; // {name, bytes, kind, doc (pdfjs), lib (pdf-lib, lazy), bmp}
  let pages = []; // {src, i, rot, el, sel}
  const grid = $("#grid");
  const accept = isM ? [".pdf", "application/pdf", "image/jpeg", "image/png", ".jpg", ".jpeg", ".png"] : [".pdf", "application/pdf"];
  const dz = dropzone($("#dz"), { accept, multiple: isM, title: isM ? "Drop PDF files to merge" : "Drop a PDF to split", hint: isM ? "PDF files, plus JPG or PNG images as pages · drag pages to reorder" : "One PDF · choose pages visually or by range", onFiles: add });
  let picker;
  if (isM) {
    const hidden = document.createElement("div"); hidden.className = "hidden"; app.appendChild(hidden);
    picker = dropzone(hidden, { accept, title: "Add", onFiles: add });
    $("#addBtn").addEventListener("click", () => picker.open());
  }

  // Lazy thumbnail rendering
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); drawThumb(en.target._pg); } }), { rootMargin: "300px" });
  let thumbQ = Promise.resolve();
  function drawThumb(pg) {
    thumbQ = thumbQ.then(async () => {
      if (!pg.el.isConnected) return;
      const s = srcs[pg.src]; let c;
      try {
        if (s.kind === "pdf") c = await renderPage(s.doc, pg.i + 1, { maxW: 150 * Math.min(2, devicePixelRatio || 1) });
        else { c = canvasOf(Math.round(150 * s.bmp.width / Math.max(s.bmp.width, s.bmp.height)), Math.round(150 * s.bmp.height / Math.max(s.bmp.width, s.bmp.height))); c.getContext("2d").drawImage(s.bmp, 0, 0, c.width, c.height); }
      } catch (e) { return; }
      const pi = pg.el.querySelector(".pi"); pi.innerHTML = ""; pi.appendChild(c); applyRot(pg);
    });
  }
  function applyRot(pg) { const c = pg.el.querySelector(".pi canvas"); if (c) { c.style.transform = `rotate(${pg.rot}deg)`; c.style.transition = "transform .2s"; const r = pg.rot % 180 !== 0; c.style.maxWidth = r ? "75%" : ""; c.style.maxHeight = r ? "75%" : ""; } }

  async function add(files) {
    if (!isM && srcs.length) clear();
    $("#dz").classList.add("hidden"); $("#work").classList.remove("hidden");
    const pp = progressPanel($("#status"), "Reading files…");
    let k = 0;
    for (const f of files) {
      pp.set(k / files.length, f.name);
      try {
        const bytes = await f.arrayBuffer();
        const isPdf = /\.pdf$/i.test(f.name) || f.type === "application/pdf";
        const s = { name: f.name, bytes, kind: isPdf ? "pdf" : "img", size: f.size };
        if (isPdf) { s.doc = await openPdfjs(bytes); s.n = s.doc.numPages; if (isEncrypted(bytes)) { s.doc.destroy(); throw friendly(LOCKED_MSG); } } // opens without a password but is edit-locked
        else { s.bmp = await decodeImage(f); s.n = 1; }
        const si = srcs.push(s) - 1;
        for (let i = 0; i < s.n; i++) pages.push(makeTile({ src: si, i, rot: 0, sel: !isM }));
      } catch (e) { toast(`${f.name}: ${errMsg(e)}`, "err"); }
      k++;
    }
    pp.remove();
    if (!pages.length) { clear(); return; }
    renderGrid(); setDirty(true);
  }
  function makeTile(pg) {
    const el = document.createElement("div"); el.className = "ptile"; el._pg = pg; pg.el = el;
    const s = srcs[pg.src];
    el.innerHTML = `<span class="num"></span><div class="pi"><span class="spin" style="color:var(--text3)"></span></div><div class="pc"><span class="pn" title="${esc(s.name)}"></span><span class="mini"></span></div>`;
    const mini = el.querySelector(".mini");
    if (isM) {
      el.draggable = true;
      const mk = (ic, t, fn) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = ic; b.title = t; b.setAttribute("aria-label", t); b.addEventListener("click", (e) => { e.stopPropagation(); fn(); }); mini.appendChild(b); };
      mk(ICON.left, "Move left", () => move(pg, -1)); mk(ICON.rotate, "Rotate 90°", () => { pg.rot = (pg.rot + 90) % 360; applyRot(pg); });
      mk(ICON.right, "Move right", () => move(pg, 1)); mk(ICON.trash, "Delete page", () => { pages = pages.filter((p) => p !== pg); el.remove(); if (!pages.length) clear(); else renumber(); });
      el.addEventListener("dragstart", (e) => { dragPg = pg; el.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", ""); } catch (x) {} });
      el.addEventListener("dragend", () => { el.classList.remove("dragging"); $$(".drop-target", grid).forEach((x) => x.classList.remove("drop-target")); dragPg = null; });
      el.addEventListener("dragover", (e) => { if (!dragPg || dragPg === pg) return; e.preventDefault(); el.classList.add("drop-target"); });
      el.addEventListener("dragleave", () => el.classList.remove("drop-target"));
      el.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); el.classList.remove("drop-target"); if (!dragPg || dragPg === pg) return; const from = pages.indexOf(dragPg); pages.splice(from, 1); const to = pages.indexOf(pg); pages.splice(from <= to ? to + 1 : to, 0, dragPg); renderGrid(); });
    } else {
      el.tabIndex = 0; el.setAttribute("role", "checkbox");
      const tog = () => { if ($("#smode").value !== "select") return; pg.sel = !pg.sel; el.classList.toggle("selected", pg.sel); el.setAttribute("aria-checked", pg.sel); plan(); };
      el.addEventListener("click", tog); el.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); tog(); } });
    }
    io.observe(el);
    return pg;
  }
  let dragPg = null;
  function move(pg, d) { const i = pages.indexOf(pg), j = i + d; if (j < 0 || j >= pages.length) return; pages.splice(i, 1); pages.splice(j, 0, pg); renderGrid(); }
  function renderGrid() { pages.forEach((p) => grid.appendChild(p.el)); renumber(); }
  function renumber() {
    pages.forEach((p, k) => { p.el.querySelector(".num").textContent = k + 1; const s = srcs[p.src]; p.el.querySelector(".pn").textContent = isM ? (s.kind === "pdf" ? `${shortName(s.name)} · p${p.i + 1}` : shortName(s.name)) : `Page ${p.i + 1}`; if (!isM) { p.el.classList.toggle("selected", !!p.sel); p.el.setAttribute("aria-checked", !!p.sel); } });
    const used = new Set(pages.map((p) => p.src));
    $("#sum").textContent = `${pages.length} page${pages.length !== 1 ? "s" : ""}${isM ? ` from ${used.size} file${used.size !== 1 ? "s" : ""}` : ` · ${srcs[0] ? fmtBytes(srcs[0].size) : ""}`}`;
    if (!isM) plan();
  }
  const shortName = (n) => (n.length > 16 ? n.slice(0, 13) + "…" : n);

  // ---- split planning
  function groups() {
    const n = pages.length, m = $("#smode").value;
    if (m === "select") { const g = pages.filter((p) => p.sel).map((p) => p.i); if (!g.length) throw new Error("Select at least one page."); return [g]; }
    if (m === "ranges") return parseRanges($("#ranges").value, n);
    if (m === "every") { const k = Math.max(1, Math.floor(+$("#every").value || 1)); const out = []; for (let i = 0; i < n; i += k) out.push(pages.slice(i, i + k).map((p) => p.i)); return out; }
    return pages.map((p) => [p.i]);
  }
  function plan() {
    if (isM) return;
    const m = $("#smode").value;
    $("#rangeF").classList.toggle("hidden", m !== "ranges"); $("#everyF").classList.toggle("hidden", m !== "every"); $("#selF").classList.toggle("hidden", m !== "select");
    grid.classList.toggle("selecting", m === "select");
    try { const g = groups(); $("#plan").textContent = g.length === 1 ? `Creates 1 PDF with ${g[0].length} page${g[0].length > 1 ? "s" : ""}` : `Creates ${g.length} PDFs (${g.slice(0, 4).map((x) => x.length).join(", ")}${g.length > 4 ? ", …" : ""} pages) in a ZIP`; $("#go").disabled = false; }
    catch (e) { $("#plan").textContent = pages.length ? errMsg(e) : ""; $("#go").disabled = true; }
  }
  if (!isM) {
    ["change", "input"].forEach((ev) => ["#smode", "#ranges", "#every"].forEach((s) => $(s).addEventListener(ev, plan)));
    $("#selAll").addEventListener("click", () => { pages.forEach((p) => (p.sel = true)); renumber(); });
    $("#selNone").addEventListener("click", () => { pages.forEach((p) => (p.sel = false)); renumber(); });
  } else {
    $("#sortBtn").addEventListener("click", () => { const coll = new Intl.Collator(undefined, { numeric: true }); pages.sort((a, b) => coll.compare(srcs[a.src].name, srcs[b.src].name) || a.src - b.src || a.i - b.i); renderGrid(); });
  }

  function clear() { srcs.forEach((s) => s.doc && s.doc.destroy()); srcs.splice(0); pages = []; grid.innerHTML = ""; $("#work").classList.add("hidden"); $("#dz").classList.remove("hidden"); setDirty(false); }
  $("#clear").addEventListener("click", clear);

  async function lib(s) { if (!s.lib) s.lib = await openPdfLib(s.bytes); return s.lib; }

  $("#go").addEventListener("click", async () => {
    if (!pages.length) return;
    const go = $("#go"); go.disabled = true;
    const pp = progressPanel($("#status"), isM ? "Merging…" : "Splitting…");
    try {
      const { PDFDocument, degrees } = await getPdfLib();
      if (isM) {
        const out = await PDFDocument.create();
        // Copy pages per source in one call so shared fonts/images are not duplicated.
        const copied = new Map();
        const bySrc = new Map(); pages.forEach((p) => { if (!bySrc.has(p.src)) bySrc.set(p.src, new Set()); bySrc.get(p.src).add(p.i); });
        let k = 0;
        for (const [si, set] of bySrc) {
          const s = srcs[si];
          if (s.kind === "pdf") { const idx = [...set]; const cp = await out.copyPages(await lib(s), idx); idx.forEach((i, j) => copied.set(si + ":" + i, cp[j])); }
          k++; pp.set(k / bySrc.size * 0.6, `Reading ${s.name}`);
        }
        for (const [n, p] of pages.entries()) {
          const s = srcs[p.src];
          if (s.kind === "pdf") {
            const key = p.src + ":" + p.i; let pg = copied.get(key);
            if (pg._used) { pg = (await out.copyPages(await lib(s), [p.i]))[0]; } // same page added twice
            pg._used = true; out.addPage(pg);
            if (p.rot) pg.setRotation(degrees((pg.getRotation().angle + p.rot) % 360));
          } else {
            if (!s.emb) s.emb = await embedImage(out, s);
            const w = s.bmp.width * 0.75, h = s.bmp.height * 0.75; // 96 dpi -> points
            const pg = out.addPage([w, h]); pg.drawImage(s.emb, { x: 0, y: 0, width: w, height: h });
            if (p.rot) pg.setRotation(degrees(p.rot));
          }
          if (n % 10 === 0) pp.set(0.6 + 0.3 * n / pages.length, `Page ${n + 1} of ${pages.length}`);
        }
        out.setProducer("Tabkiln"); out.setCreator("Tabkiln Merge PDF");
        pp.set(0.95, "Saving…");
        const bytes = await out.save();
        let name = ($("#oname").value || "merged").trim().replace(/[\\/:*?"<>|]+/g, "-"); if (!/\.pdf$/i.test(name)) name += ".pdf";
        downloadBlob(new Blob([bytes], { type: "application/pdf" }), name);
        toast(`Merged ${pages.length} pages · ${fmtBytes(bytes.length)}`);
        srcs.forEach((s) => (s.emb = null));
      } else {
        const g = groups(); const s = srcs[0]; const src = await lib(s); const base = baseName(s.name);
        const files = [];
        for (const [k, idx] of g.entries()) {
          const out = await PDFDocument.create(); const cp = await out.copyPages(src, idx); cp.forEach((p) => out.addPage(p));
          out.setProducer("Tabkiln");
          const bytes = await out.save();
          const label = idx.length === 1 ? `page-${idx[0] + 1}` : `pages-${idx[0] + 1}-${idx[idx.length - 1] + 1}`;
          files.push({ name: `${base}-${label}.pdf`, blob: new Blob([bytes], { type: "application/pdf" }) });
          pp.set((k + 1) / g.length, `File ${k + 1} of ${g.length}`);
        }
        if (files.length === 1) downloadBlob(files[0].blob, files[0].name);
        else await zipFiles(files, base + "-split.zip");
        toast(files.length === 1 ? `Saved ${files[0].name}` : `${files.length} PDFs saved in a ZIP`);
      }
    } catch (e) { console.warn(e); toast(errMsg(e), "err"); }
    pp.remove(); go.disabled = false; if (!isM) plan();
  });

  async function embedImage(out, s) {
    // Use original JPEG/PNG bytes when possible (lossless, keeps quality); otherwise re-encode.
    const u8 = new Uint8Array(s.bytes);
    try {
      if (u8[0] === 0xff && u8[1] === 0xd8 && !hasExifRotation(u8)) return await out.embedJpg(u8);
      if (u8[0] === 0x89 && u8[1] === 0x50) return await out.embedPng(u8);
    } catch (e) { /* fall through */ }
    const k = fitScale(s.bmp.width, s.bmp.height); // phones: about 4 MP (the page keeps its full size)
    const c = canvasOf(Math.max(1, Math.round(s.bmp.width * k)), Math.max(1, Math.round(s.bmp.height * k))); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(s.bmp, 0, 0, c.width, c.height);
    try { return await out.embedJpg(new Uint8Array(await (await canvasToBlob(c, "image/jpeg", 0.92)).arrayBuffer())); } finally { c.width = c.height = 0; }
  }
}
// True if a JPEG has an EXIF orientation other than 1 (then we re-encode so the page is upright).
export function hasExifRotation(u8) {
  let i = 2;
  while (i < u8.length - 4 && i < 65536) {
    if (u8[i] !== 0xff) return false;
    const mk = u8[i + 1], len = (u8[i + 2] << 8) | u8[i + 3];
    if (mk === 0xe1 && u8[i + 4] === 0x45 && u8[i + 5] === 0x78) {
      const t = i + 10, le = u8[t] === 0x49; const r16 = (o) => (le ? u8[o] | (u8[o + 1] << 8) : (u8[o] << 8) | u8[o + 1]); const r32 = (o) => (le ? (u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16) | (u8[o + 3] << 24)) >>> 0 : ((u8[o] << 24) | (u8[o + 1] << 16) | (u8[o + 2] << 8) | u8[o + 3]) >>> 0);
      const ifd = t + r32(t + 4), n = r16(ifd);
      for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (r16(e) === 0x112) return r16(e + 8) !== 1; }
      return false;
    }
    if (mk === 0xda) return false;
    i += 2 + len;
  }
  return false;
}
