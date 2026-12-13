// Image Compressor + Image Converter/Resizer (batch). mode = "compress" | "convert"
import { warm, $, ICON, dropzone, fileRow, button, fmtBytes, baseName, toast, zipFiles, downloadBlob, thumbFromBitmap, decodeImage, canEncode, compareView, seg, bindRange, errMsg, setDirty, progressPanel, MOBILE } from "../core.js";
import { processImage } from "../imgpool.js";

const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };
const ACCEPT = ["image/*", ".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".bmp", ".heic"];

export async function init(mode) {
  warm(["vendor/misc/jszip.min.js", "vendor/misc/upng.min.js", "assets/js/img-engine.js"]);
  const app = $("#app");
  const isC = mode === "compress";
  const sup = { webp: await canEncode("image/webp"), avif: await canEncode("image/avif") };
  app.innerHTML = `
    <div id="dz"></div>
    <div id="work" class="hidden">
      <div class="settings s3">
        <div class="field"><span class="lbl">${isC ? "Output format" : "Convert to"}</span>
          <div class="seg" id="fmt">
            ${isC ? `<button data-v="keep" aria-pressed="true">Same</button>` : ""}
            <button data-v="image/jpeg" ${isC ? "" : 'aria-pressed="true"'}>JPG</button>
            <button data-v="image/png">PNG</button>
            ${sup.webp ? `<button data-v="image/webp">WebP</button>` : ""}
            ${sup.avif ? `<button data-v="image/avif">AVIF</button>` : ""}
          </div>
          <span class="help" id="fmtHelp"></span>
        </div>
        <div class="field" id="qField"><label for="q">Quality <output id="qv"></output></label>
          <input type="range" id="q" min="10" max="100" value="${isC ? 72 : 90}">
          <span class="help">${isC ? "70–80 keeps photos looking the same at a fraction of the size." : "Higher = better looking, bigger file."}</span></div>
        <div class="field" id="pngField"><label for="pc">PNG colours <output id="pcv"></output></label>
          <input type="range" id="pc" min="0" max="4" value="${isC ? 2 : 0}" step="1">
          <span class="help">Fewer colours = much smaller PNG (like TinyPNG). "Lossless" keeps every pixel.</span></div>
        <div class="field"><span class="lbl">Resize</span>
          <select id="rmode">
            <option value="none">${isC ? "Keep size" : "Don't resize"}</option>
            <option value="fit" ${isC ? "" : ""}>Fit inside max width / height</option>
            ${isC ? "" : `<option value="exact">Exact width / height</option><option value="percent">By percentage</option>`}
          </select>
          <div class="row2 hidden" id="whRow"><input type="number" id="rw" min="1" max="20000" placeholder="Width px" inputmode="numeric"><input type="number" id="rh" min="1" max="20000" placeholder="Height px" inputmode="numeric"></div>
          <div class="hidden" id="pctRow"><label class="small" for="rp">Scale <output id="rpv"></output></label><input type="range" id="rp" min="5" max="200" value="50"></div>
        </div>
        <div class="field" id="bgField"><label for="bg">Background for transparent areas (JPG)</label>
          <input type="color" id="bg" value="#ffffff" style="height:42px;width:100%;border-radius:10px;border:1px solid var(--line2);background:var(--surface)"></div>
        <div class="field"><span class="lbl">Options</span>
          <label class="check"><input type="checkbox" id="keep" ${isC ? "checked" : ""}> Keep the original if the new file is bigger</label>
          <label class="check"><input type="checkbox" id="auto" checked> Re-run automatically when I change settings</label></div>
      </div>
      <div class="toolbar">
        <button class="btn primary" id="run">${ICON.check}<span>${isC ? "Compress" : "Convert"} all</span></button>
        <button class="btn" id="zip" disabled>${ICON.zip}<span>Download all (ZIP)</span></button>
        <span class="grow"></span>
        <button class="btn ghost danger" id="clear">${ICON.trash}<span>Clear</span></button>
      </div>
      <div id="sum"></div>
      <div id="add"></div>
      <div class="files" id="list"></div>
      <div id="cmpWrap" class="hidden"><div class="panel-h"><span id="cmpTitle">Compare</span><button class="btn sm ghost" id="cmpClose">${ICON.x}<span>Close</span></button></div><div id="cmp"></div></div>
    </div>`;

  const items = [];
  const list = $("#list"), work = $("#work");
  const fmtSeg = seg($("#fmt"), () => { updateVis(); autoRun(); });
  const PC = [0, 256, 128, 64, 32];
  bindRange($("#q"), $("#qv"), (v) => v);
  bindRange($("#pc"), $("#pcv"), (v) => (+v === 0 ? "Lossless" : PC[v]));
  bindRange($("#rp"), $("#rpv"), (v) => v + "%");
  const rmode = $("#rmode");
  function updateVis() {
    const f = fmtSeg.get();
    const anyPng = f === "image/png" || (f === "keep" && items.some((i) => i.file.type === "image/png"));
    const anyLossy = f !== "image/png" && !(f === "keep" && items.length && items.every((i) => i.file.type === "image/png"));
    $("#qField").classList.toggle("hidden", !anyLossy);
    $("#pngField").classList.toggle("hidden", !anyPng);
    $("#bgField").classList.toggle("hidden", f !== "image/jpeg");
    const m = rmode.value;
    $("#whRow").classList.toggle("hidden", !(m === "fit" || m === "exact"));
    $("#pctRow").classList.toggle("hidden", m !== "percent");
    $("#fmtHelp").textContent = { keep: "Each image stays in its own format.", "image/jpeg": "Best for photos. No transparency.", "image/png": "Sharp edges and transparency. Larger for photos.", "image/webp": "Modern format: about 25–35% smaller than JPG.", "image/avif": "Smallest files; slower to create. Newer browsers only." }[f] || "";
  }
  ["change", "input"].forEach((ev) => [rmode, $("#rw"), $("#rh"), $("#rp"), $("#q"), $("#pc"), $("#bg"), $("#keep")].forEach((el) => el.addEventListener(ev === "input" && el.type !== "range" ? "change" : ev, () => { updateVis(); if (ev === "change") autoRun(); })));
  updateVis();

  const dz = dropzone($("#dz"), { accept: ACCEPT, title: isC ? "Drop images to compress" : "Drop images to convert", hint: "JPG, PNG, WebP, AVIF, GIF (first frame), BMP · batch supported · paste with Ctrl+V", onFiles: add });
  const dz2 = dropzone($("#add"), { accept: ACCEPT, title: "Add more images", onFiles: add }); dz2.setCompact(true);

  async function add(files) {
    $("#dz").classList.add("hidden"); work.classList.remove("hidden");
    for (const f of files) {
      const it = { file: f, row: fileRow(list, f), out: null, bmpThumb: null, srcUrl: null };
      items.push(it);
      it.row.actions([button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) })]);
      decodeImage(f).then((b) => { it.dims = [b.width, b.height]; it.row.thumb(thumbFromBitmap(b)); b.close && b.close(); it.row.el.querySelector(".sz").textContent = `${fmtBytes(f.size)} · ${it.dims[0]}×${it.dims[1]}`; })
        .catch((e) => { it.bad = errMsg(e); it.row.status(`<span class="pill err">Can't read</span> <span class="small muted">${it.bad.replace(/[<>&]/g, "")}</span>`); });
    }
    updateVis();
    run();
  }
  function remove(it) { const i = items.indexOf(it); if (i >= 0) items.splice(i, 1); it.row.remove(); if (!items.length) clear(); else summary(); }
  function clear() { items.splice(0); list.innerHTML = ""; $("#sum").innerHTML = ""; work.classList.add("hidden"); $("#dz").classList.remove("hidden"); $("#cmpWrap").classList.add("hidden"); $("#zip").disabled = true; setDirty(false); }
  $("#clear").addEventListener("click", clear);
  $("#run").addEventListener("click", () => run(true));
  $("#cmpClose").addEventListener("click", () => $("#cmpWrap").classList.add("hidden"));
  let timer; function autoRun() { if (!$("#auto").checked || !items.length) return; clearTimeout(timer); timer = setTimeout(() => run(true), 350); }

  function opts(it) {
    const f = fmtSeg.get();
    const r = { mode: rmode.value, width: +$("#rw").value || 0, height: +$("#rh").value || 0, percent: +$("#rp").value };
    return { blob: it.file, format: f, quality: +$("#q").value / 100, resize: r, pngColors: PC[+$("#pc").value], bg: $("#bg").value, keepIfLarger: $("#keep").checked, maxPx: MOBILE ? 36e6 : 120e6 };
  }
  let gen = 0;
  async function run(force) {
    const g = ++gen;
    const todo = items.filter((it) => !it.bad && (force || !it.out));
    if (!todo.length) return;
    $("#run").disabled = true; $("#zip").disabled = true;
    let done = 0;
    const pp = todo.length > 1 ? progressPanel($("#sum"), isC ? "Compressing…" : "Converting…") : null;
    $("#sum").querySelectorAll(".summary").forEach((e) => e.remove());
    await Promise.all(todo.map(async (it) => {
      it.row.status(`<span class="spin" style="width:12px;height:12px;border-width:2px"></span> working`);
      try {
        const r = await processImage(opts(it));
        if (g !== gen) return;
        it.out = r;
        const ext = EXT[r.type] || "img";
        it.outName = baseName(it.file.name) + (isC && !r.kept ? "-min" : "") + "." + ext;
        const diff = 1 - r.blob.size / it.file.size;
        const pill = r.kept ? `<span class="pill warn">kept original</span>` : diff > 0.005 ? `<span class="pill ok">−${Math.round(diff * 100)}%</span>` : `<span class="pill warn">+${Math.round(-diff * 100)}%</span>`;
        it.row.status(`→ <b>${fmtBytes(r.blob.size)}</b> ${pill} · ${ext.toUpperCase()} ${r.width}×${r.height}`);
        it.row.actions([
          button("", { icon: compareIcon(), cls: "sm ghost", title: "Compare before / after", onClick: () => showCompare(it) }),
          button("", { icon: ICON.download, cls: "sm", title: "Download", onClick: () => downloadBlob(r.blob, it.outName) }),
          button("", { icon: ICON.x, cls: "sm ghost", title: "Remove", onClick: () => remove(it) }),
        ]);
      } catch (e) {
        if (g !== gen) return;
        it.out = null; it.row.status(`<span class="pill err">Failed</span> ${errMsg(e)}`);
      }
      done++; pp && pp.set(done / todo.length, `${done} of ${todo.length} images`);
    }));
    if (g !== gen) return;
    pp && pp.remove();
    $("#run").disabled = false;
    summary();
  }
  function summary() {
    const ok = items.filter((i) => i.out);
    $("#zip").disabled = ok.length === 0;
    const s = $("#sum"); s.querySelectorAll(".summary").forEach((e) => e.remove());
    if (!ok.length) return;
    setDirty(true);
    const a = ok.reduce((t, i) => t + i.file.size, 0), b = ok.reduce((t, i) => t + i.out.blob.size, 0);
    const d = document.createElement("div"); d.className = "summary";
    d.innerHTML = `${ICON.check.replace("<svg", '<svg style="width:20px;height:20px;color:var(--ok)"')}<span><strong>${ok.length} image${ok.length > 1 ? "s" : ""} ready.</strong> ${fmtBytes(a)} → ${fmtBytes(b)} ${a > b ? `(saved ${Math.round((1 - b / a) * 100)}%)` : ""}</span>`;
    s.prepend(d);
  }
  $("#zip").addEventListener("click", async () => {
    const ok = items.filter((i) => i.out);
    if (ok.length === 1) return downloadBlob(ok[0].out.blob, ok[0].outName);
    $("#zip").disabled = true;
    try { await zipFiles(ok.map((i) => ({ name: i.outName, blob: i.out.blob })), isC ? "compressed-images.zip" : "converted-images.zip"); toast("ZIP downloaded"); }
    catch (e) { toast(errMsg(e), "err"); }
    $("#zip").disabled = false;
  });
  function showCompare(it) {
    const w = $("#cmpWrap"), c = $("#cmp"); c.innerHTML = "";
    it.srcUrl && URL.revokeObjectURL(it.srcUrl); it.outUrl && URL.revokeObjectURL(it.outUrl);
    it.srcUrl = URL.createObjectURL(it.file); it.outUrl = URL.createObjectURL(it.out.blob);
    compareView(c, it.srcUrl, it.outUrl, { labels: [`Original ${fmtBytes(it.file.size)}`, `New ${fmtBytes(it.out.blob.size)}`] });
    $("#cmpTitle").textContent = it.file.name;
    w.classList.remove("hidden"); w.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}
function compareIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>'; }
