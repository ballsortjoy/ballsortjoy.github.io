// Shared PDF helpers: lazy-load PDF.js and pdf-lib from local vendor files.
import { BASE, loadScript, canvasOf, fitScale, friendly } from "./core.js";
let pdfjsP, pdflibP;
export function getPdfjs() {
  if (!pdfjsP) pdfjsP = import(BASE + "vendor/pdfjs-legacy/pdf.min.mjs").then((m) => { m.GlobalWorkerOptions.workerSrc = BASE + "vendor/pdfjs-legacy/pdf.worker.min.mjs"; return m; });
  return pdfjsP;
}
export function getPdfLib() {
  if (!pdflibP) pdflibP = loadScript(BASE + "vendor/misc/pdf-lib.min.js").then(() => window.PDFLib);
  return pdflibP;
}
export async function openPdfjs(bytes) {
  const pdfjs = await getPdfjs();
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), cMapUrl: BASE + "vendor/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: BASE + "vendor/pdfjs/standard_fonts/", isEvalSupported: false });
  let timer;
  const slow = new Promise((_, rej) => { timer = setTimeout(() => rej(friendly("Opening this PDF took too long on this device. Try a smaller PDF, or close other apps and try again.", "pdf.js open timeout")), 90000); });
  try { return await Promise.race([task.promise, slow]); }
  catch (e) {
    if (e && e.name === "PasswordException") throw new Error("This PDF is password-protected. Remove the password in your PDF reader first.");
    if (e && (e.name === "InvalidPDFException" || /Invalid PDF/i.test(e.message))) throw new Error("This file is not a valid PDF or it is damaged.");
    if (e && e.friendly) { task.destroy && task.destroy(); throw e; }
    throw friendly("This PDF couldn't be opened on this device. It may be damaged, or too large for this phone's memory.", e && e.message);
  } finally { clearTimeout(timer); }
}
export const LOCKED_MSG = "This PDF is locked against editing. Open it, use Print → Save as PDF to make an unlocked copy, then add that copy.";
/** True if the PDF is encrypted (password or owner restrictions). Looks only at the start and end of the file, where the trailer lives. */
export function isEncrypted(bytes) {
  const u = new Uint8Array(bytes), n = 65536, td = new TextDecoder("latin1");
  const s = td.decode(u.subarray(0, Math.min(n, u.length))) + td.decode(u.subarray(Math.max(0, u.length - n)));
  return /\/Encrypt\b/.test(s);
}
export async function openPdfLib(bytes) {
  const { PDFDocument } = await getPdfLib();
  try { const d = await PDFDocument.load(bytes, { updateMetadata: false }); d.getPageCount(); return d; }
  catch (e) {
    if (/encrypt/i.test(e.message || "")) throw friendly(LOCKED_MSG);
    throw new Error("This PDF could not be read. It may be damaged.");
  }
}
// Render a page to a canvas. scale may be a number or {maxW}. The size is capped to the device's canvas budget
// (about 4 MP on phones); if rendering still fails (usually memory), it retries once at half the size.
export async function renderPage(doc, n, { scale = 1, maxW = 0, rotate = 0, bg = "#ffffff" } = {}) {
  const page = await doc.getPage(n);
  try {
    let vp = page.getViewport({ scale: 1, rotation: (page.rotate + rotate) % 360 });
    let s = maxW ? maxW / vp.width : scale;
    s *= fitScale(vp.width * s, vp.height * s);
    for (let attempt = 0; attempt < 2; attempt++) {
      const v = page.getViewport({ scale: s, rotation: (page.rotate + rotate) % 360 });
      const c = canvasOf(Math.max(1, Math.floor(v.width)), Math.max(1, Math.floor(v.height)));
      try {
        const ctx = c.getContext("2d", { alpha: false });
        if (!ctx) throw new Error("canvas context unavailable (" + c.width + "x" + c.height + ")");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: ctx, viewport: v, canvas: c }).promise;
        return c;
      } catch (e) {
        c.width = c.height = 0;
        if (attempt || /password|Invalid PDF/i.test(String(e && e.message))) throw friendly(`Page ${n} couldn't be processed on this device. Try a lower resolution or a smaller PDF.`, e && e.message);
        console.warn("[tabkiln] page render failed, retrying smaller", n, String(e && e.message).slice(0, 200));
        s /= 2;
      }
    }
  } finally { page.cleanup(); }
}
// Parse "1-3, 5, 9-12" into groups of 0-based indices. Throws a friendly error.
export function parseRanges(str, count) {
  const groups = [];
  for (const part of str.split(/[,;]+/).map((s) => s.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)\s*(?:[-–]\s*(\d+|end)?)?$/i);
    if (!m) throw new Error(`"${part}" is not a valid page range. Use a format like 1-3, 5, 8-10.`);
    const a = +m[1], b = m[2] === undefined ? (part.includes("-") || part.includes("–") ? count : a) : /end/i.test(m[2]) ? count : +m[2];
    if (a < 1 || b < 1 || a > count || b > count) throw new Error(`Page ${Math.max(a, b)} does not exist. This PDF has ${count} page${count > 1 ? "s" : ""}.`);
    const g = []; if (a <= b) for (let i = a; i <= b; i++) g.push(i - 1); else for (let i = a; i >= b; i--) g.push(i - 1);
    groups.push(g);
  }
  if (!groups.length) throw new Error("Type at least one page range, for example 1-3.");
  return groups;
}
export const pdfIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z"/></svg>';
