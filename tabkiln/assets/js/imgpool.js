// Worker pool for the image engine, with main-thread fallback.
import { BASE, loadScript } from "./core.js";
let pool = null, fallback = null, seq = 0;
const waiting = new Map();
function makePool() {
  if (typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") return null;
  try {
    const n = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
    const ws = [];
    for (let i = 0; i < n; i++) {
      const w = new Worker(BASE + "assets/js/img-engine.js");
      w.busy = 0;
      w.onmessage = (e) => { const p = waiting.get(e.data.id); waiting.delete(e.data.id); w.busy--; e.data.ok ? p.res(e.data.r) : p.rej(new Error(e.data.error)); };
      w.onerror = (e) => { e.preventDefault(); };
      ws.push(w);
    }
    return ws;
  } catch (e) { return null; }
}
export async function processImage(opts) {
  if (pool === null) pool = makePool() || false;
  if (pool) {
    const w = pool.reduce((a, b) => (b.busy < a.busy ? b : a));
    const id = ++seq; w.busy++;
    return new Promise((res, rej) => { waiting.set(id, { res, rej }); w.postMessage({ id, opts }); });
  }
  if (!fallback) fallback = Promise.all([loadScript(BASE + "vendor/misc/upng.min.js"), loadScript(BASE + "assets/js/img-engine.js")]).then(() => self.TKImg);
  const eng = await fallback;
  return eng.process(opts);
}
export const poolSize = () => (pool ? pool.length : 1);
