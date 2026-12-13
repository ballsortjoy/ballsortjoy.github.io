// Shared PDF helpers: lazy-load PDF.js and pdf-lib from local vendor files.
import { BASE, loadScript, canvasOf } from "./core.js";
let pdfjsP, pdflibP;
export function getPdfjs() {
  if (!pdfjsP) pdfjsP = import(BASE + "vendor/pdfjs/pdf.min.mjs").then((m) => { m.GlobalWorkerOptions.workerSrc = BASE + "vendor/pdfjs/pdf.worker.min.mjs"; return m; });
  return pdfjsP;
}
export function getPdfLib() {
  if (!pdflibP) pdflibP = loadScript(BASE + "vendor/misc/pdf-lib.min.js").then(() => window.PDFLib);
  return pdflibP;
}
export async function openPdfjs(bytes) {
  const pdfjs = await getPdfjs();
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)), cMapUrl: BASE + "vendor/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: BASE + "vendor/pdfjs/standard_fonts/", isEvalSupported: false });
  try { return await task.promise; }
  catch (e) {
    if (e && e.name === "PasswordException") throw new Error("This PDF is password-protected. Remove the password in your PDF reader first.");
    if (e && (e.name === "InvalidPDFException" || /Invalid PDF/i.test(e.message))) throw new Error("This file is not a valid PDF or it is damaged.");
    throw e;
  }
}
export async function openPdfLib(bytes) {
  const { PDFDocument } = await getPdfLib();
  try { const d = await PDFDocument.load(bytes, { updateMetadata: false }); d.getPageCount(); return d; }
  catch (e) {
    if (/encrypt/i.test(e.message || "")) throw new Error("This PDF is encrypted (protected). Remove the protection in your PDF reader first, then try again.");
    throw new Error("This PDF could not be read. It may be damaged.");
  }
}
// Render a page to a canvas. scale may be a number or {maxW}.
export async function renderPage(doc, n, { scale = 1, maxW = 0, rotate = 0, bg = "#ffffff" } = {}) {
  const page = await doc.getPage(n);
  let vp = page.getViewport({ scale: 1, rotation: (page.rotate + rotate) % 360 });
  const s = maxW ? maxW / vp.width : scale;
  vp = page.getViewport({ scale: s, rotation: (page.rotate + rotate) % 360 });
  const c = canvasOf(Math.max(1, Math.floor(vp.width)), Math.max(1, Math.floor(vp.height)));
  const ctx = c.getContext("2d", { alpha: false });
  ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
  page.cleanup();
  return c;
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
