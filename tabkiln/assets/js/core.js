// Tabkiln core: shared UI + helpers. Everything runs locally in the browser.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const BASE = document.documentElement.dataset.base || "/";

const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  upload: P('<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M20 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3"/>'),
  download: P('<path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M20 16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3"/>'),
  zip: P('<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z"/><path d="M10 7h1M10 10h1M10 13h1M10 16v2h2v-2Z"/>'),
  x: P('<path d="M18 6 6 18M6 6l12 12"/>'),
  trash: P('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'),
  rotate: P('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
  left: P('<path d="m15 18-6-6 6-6"/>'), right: P('<path d="m9 18 6-6-6-6"/>'),
  copy: P('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  file: P('<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z"/>'),
  shield: P('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
  info: P('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
  alert: P('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>'),
  play: P('<path d="m6 4 14 8-14 8Z"/>'), pause: P('<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>'),
  plus: P('<path d="M12 5v14M5 12h14"/>'), check: P('<path d="M20 6 9 17l-5-5"/>'),
  music: P('<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'),
  video: P('<rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/>'),
};

/* ---------- Theme + menu ---------- */
function initChrome() {
  const t = $("#themeBtn");
  if (t) t.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("tk-theme", next); } catch (e) {}
  });
  const m = $("#menuBtn"), menu = $("#menu");
  if (m && menu) m.addEventListener("click", () => { const o = menu.classList.toggle("open"); m.setAttribute("aria-expanded", o); });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register(BASE + "sw.js").catch(() => {});
  }
}
initChrome();

/* ---------- Formatting ---------- */
export function fmtBytes(n) {
  if (!isFinite(n)) return "-";
  const u = ["B", "KB", "MB", "GB"]; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return (i === 0 ? n : n.toFixed(n >= 100 ? 0 : n >= 10 ? 1 : 2)) + " " + u[i];
}
export function fmtTime(s) {
  if (!isFinite(s)) return "0:00";
  const m = Math.floor(s / 60), ss = s - m * 60;
  return m + ":" + (ss < 10 ? "0" : "") + ss.toFixed(1);
}
export const baseName = (n) => n.replace(/\.[^.]+$/, "");
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

/* ---------- Toast ---------- */
export function toast(msg, kind = "") {
  let host = $(".toast-host");
  if (!host) { host = document.createElement("div"); host.className = "toast-host"; host.setAttribute("role", "status"); document.body.appendChild(host); }
  const el = document.createElement("div"); el.className = "toast " + kind; el.textContent = msg; host.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; setTimeout(() => el.remove(), 320); }, kind === "err" ? 5200 : 2800);
}

/* ---------- Dropzone ---------- */
// accept: array of mime prefixes/types or extensions (".pdf"); returns {el, setCompact, open}
export function dropzone(host, { accept = [], multiple = true, title = "Drop files here", hint = "", onFiles, maxSize = 0 }) {
  const el = document.createElement("div");
  el.className = "drop"; el.tabIndex = 0; el.setAttribute("role", "button");
  el.innerHTML = `<div class="di">${ICON.upload}</div><strong>${esc(title)}</strong><span class="muted small">or <u>choose ${multiple ? "files" : "a file"}</u></span>${hint ? `<span class="hint">${esc(hint)}</span>` : ""}
    <input type="file" ${multiple ? "multiple" : ""} accept="${accept.join(",")}" aria-label="${esc(title)}">`;
  const input = el.querySelector("input");
  const take = (list) => {
    let files = [...list];
    const bad = [], big = [];
    files = files.filter((f) => {
      if (accept.length && !matches(f, accept)) { bad.push(f.name); return false; }
      if (maxSize && f.size > maxSize) { big.push(f.name); return false; }
      return true;
    });
    if (bad.length) toast(`Skipped ${bad.length} file${bad.length > 1 ? "s" : ""} with the wrong type: ${bad.slice(0, 2).join(", ")}${bad.length > 2 ? "…" : ""}`, "err");
    if (big.length) toast(`Skipped ${big.length} file${big.length > 1 ? "s" : ""} over ${fmtBytes(maxSize)}`, "err");
    if (!multiple) files = files.slice(0, 1);
    if (files.length) onFiles(files);
  };
  input.addEventListener("change", () => { take(input.files); input.value = ""; });
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
  ["dragenter", "dragover"].forEach((t) => el.addEventListener(t, (e) => { e.preventDefault(); el.classList.add("over"); }));
  ["dragleave", "drop"].forEach((t) => el.addEventListener(t, (e) => { e.preventDefault(); el.classList.remove("over"); }));
  el.addEventListener("drop", (e) => take(e.dataTransfer.files));
  host.appendChild(el);
  // Paste support for images
  if (accept.some((a) => a.startsWith("image"))) {
    document.addEventListener("paste", (e) => {
      if (el.closest(".hidden") || !document.body.contains(el)) return;
      const fs = [...(e.clipboardData?.files || [])];
      if (fs.length) take(fs);
    });
  }
  return {
    el, open: () => input.click(),
    setCompact(on, label) { el.classList.toggle("compact", on); if (label) el.querySelector("strong").textContent = label; },
  };
}
function matches(f, accept) {
  const n = f.name.toLowerCase(), t = (f.type || "").toLowerCase();
  return accept.some((a) => {
    a = a.toLowerCase();
    if (a.startsWith(".")) return n.endsWith(a);
    if (a.endsWith("/*")) return t.startsWith(a.slice(0, -1));
    return t === a;
  });
}

/* ---------- Progress ---------- */
export function progressPanel(host, title = "Working…") {
  const el = document.createElement("div");
  el.className = "progress-panel";
  el.innerHTML = `<div class="pt"><span class="pl">${esc(title)}</span><span class="pp">0%</span></div><div class="bar"><i></i></div><div class="ps"></div>`;
  host.appendChild(el);
  const api = {
    el,
    set(frac, sub) {
      const bar = el.querySelector(".bar");
      if (frac == null) { bar.classList.add("indet"); el.querySelector(".pp").textContent = ""; }
      else { bar.classList.remove("indet"); const p = Math.max(0, Math.min(1, frac)); el.querySelector("i").style.width = (p * 100).toFixed(1) + "%"; el.querySelector(".pp").textContent = Math.round(p * 100) + "%"; }
      if (sub != null) el.querySelector(".ps").textContent = sub;
    },
    title(t) { el.querySelector(".pl").textContent = t; },
    remove() { el.remove(); },
  };
  return api;
}

/* ---------- Downloads ---------- */
export function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
let jszipP;
export async function zipFiles(items, zipName = "tabkiln-files.zip", onProgress) {
  if (!jszipP) jszipP = loadScript(BASE + "vendor/misc/jszip.min.js").then(() => window.JSZip);
  const JSZip = await jszipP;
  const z = new JSZip(); const used = new Set();
  for (const it of items) {
    let n = it.name, k = 1;
    while (used.has(n)) { n = it.name.replace(/(\.[^.]+)?$/, `-${++k}$1`); }
    used.add(n); z.file(n, it.blob);
  }
  const blob = await z.generateAsync({ type: "blob", compression: "STORE" }, (m) => onProgress && onProgress(m.percent / 100));
  downloadBlob(blob, zipName);
}
const scripts = {};
export function loadScript(src) {
  if (!scripts[src]) scripts[src] = new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Could not load " + src)); document.head.appendChild(s);
  });
  return scripts[src];
}

/* ---------- File list rows ---------- */
export function fileRow(host, file, { thumb = null, icon = ICON.file } = {}) {
  const el = document.createElement("div");
  el.className = "file";
  el.innerHTML = `<div class="th">${icon}</div><div class="meta"><div class="name" title="${esc(file.name)}">${esc(file.name)}</div><div class="sub"><span class="sz">${fmtBytes(file.size)}</span><span class="st"></span></div><div class="bar hidden"><i></i></div></div><div class="acts"></div>`;
  host.appendChild(el);
  if (thumb) setThumb(el, thumb);
  return {
    el,
    status(html) { el.querySelector(".st").innerHTML = html; },
    progress(f) { const b = el.querySelector(".bar"); if (f == null) { b.classList.add("hidden"); return; } b.classList.remove("hidden"); b.querySelector("i").style.width = (f * 100).toFixed(1) + "%"; },
    actions(nodes) { const a = el.querySelector(".acts"); a.innerHTML = ""; nodes.forEach((n) => a.appendChild(n)); },
    thumb(src) { setThumb(el, src); },
    remove() { el.remove(); },
  };
}
function setThumb(el, src) {
  const th = el.querySelector(".th"); th.innerHTML = "";
  if (src instanceof HTMLCanvasElement) th.appendChild(src);
  else { const i = new Image(); i.alt = ""; i.decoding = "async"; i.src = src; th.appendChild(i); }
}
export function button(label, { icon = "", cls = "", title = "", onClick } = {}) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "btn " + cls; b.innerHTML = icon + (label ? `<span>${esc(label)}</span>` : "");
  if (title) { b.title = title; b.setAttribute("aria-label", title); }
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

/* ---------- Images ---------- */
export async function decodeImage(file) {
  // Returns an ImageBitmap honoring EXIF orientation.
  try { return await createImageBitmap(file, { imageOrientation: "from-image" }); }
  catch (e) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      return await createImageBitmap(img);
    } catch (e2) { throw new Error("This image could not be read. It may be damaged or in a format your browser does not support."); }
    finally { URL.revokeObjectURL(url); }
  }
}
export function canvasOf(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
export function canvasToBlob(c, type, q) {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Your browser could not create a " + type + " file."))), type, q));
}
export function thumbFromBitmap(bmp, size = 112) {
  const s = Math.min(1, size / Math.max(bmp.width, bmp.height));
  const c = canvasOf(Math.max(1, Math.round(bmp.width * s)), Math.max(1, Math.round(bmp.height * s)));
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}
const fmtSupport = {};
export async function canEncode(type) {
  if (type in fmtSupport) return fmtSupport[type];
  const c = canvasOf(2, 2);
  const b = await new Promise((r) => c.toBlob(r, type, 0.8));
  return (fmtSupport[type] = !!(b && b.type === type));
}

/* ---------- Before/after compare ---------- */
export function compareView(host, beforeSrc, afterSrc, { labels = ["Before", "After"] } = {}) {
  const el = document.createElement("div");
  el.className = "compare";
  el.innerHTML = `<img alt="Before" src="${beforeSrc}"><div class="after"><img alt="After" src="${afterSrc}"></div><div class="handle"></div><span class="lab l">${esc(labels[0])}</span><span class="lab r">${esc(labels[1])}</span>`;
  host.appendChild(el);
  const set = (x) => {
    const r = el.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (x - r.left) / r.width));
    el.querySelector(".after").style.clipPath = `inset(0 0 0 ${p * 100}%)`; el.querySelector(".handle").style.left = p * 100 + "%";
  };
  let down = false;
  el.addEventListener("pointerdown", (e) => { down = true; el.setPointerCapture(e.pointerId); set(e.clientX); });
  el.addEventListener("pointermove", (e) => { if (down) set(e.clientX); });
  el.addEventListener("pointerup", () => (down = false));
  el.tabIndex = 0; el.setAttribute("aria-label", "Before and after comparison. Use left and right arrow keys.");
  let kp = 0.5;
  el.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    kp = Math.max(0, Math.min(1, kp + (e.key === "ArrowLeft" ? -0.05 : 0.05)));
    const r = el.getBoundingClientRect(); set(r.left + kp * r.width); e.preventDefault();
  });
  return el;
}

/* ---------- Segmented control ---------- */
export function seg(el, onChange) {
  const btns = $$("button", el);
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-pressed", x === b)); onChange && onChange(b.dataset.v);
  }));
  return { get: () => (btns.find((b) => b.getAttribute("aria-pressed") === "true") || btns[0]).dataset.v,
    set: (v) => btns.forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === v)) };
}
export function tabs(el, onChange) {
  const btns = $$("button", el);
  btns.forEach((b) => b.addEventListener("click", () => {
    btns.forEach((x) => x.setAttribute("aria-selected", x === b)); onChange(b.dataset.v);
  }));
}
export function bindRange(input, out, fmt = (v) => v) {
  const u = () => (out.textContent = fmt(input.value)); input.addEventListener("input", u); u();
}
export function notice(host, html, kind = "") {
  const el = document.createElement("div"); el.className = "notice " + kind;
  el.innerHTML = (kind === "info" ? ICON.info : ICON.alert) + `<div>${html}</div>`; host.appendChild(el); return el;
}
export function errMsg(e) { return (e && (e.message || String(e))) || "Something went wrong."; }

/* Warn before leaving with unsaved results */
let dirty = false;
export function setDirty(v) { dirty = v; }
window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

/* Prefetch a tool's small engine files when idle so it also works offline after the first visit. */
export function warm(paths) {
  if (!("serviceWorker" in navigator) || navigator.connection?.saveData) return;
  const go = () => paths.forEach((p) => fetch(BASE + p, { priority: "low" }).catch(() => {}));
  addEventListener("load", () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 4000 }) : setTimeout(go, 2000)), { once: true });
  if (document.readyState === "complete") setTimeout(go, 1500);
}
