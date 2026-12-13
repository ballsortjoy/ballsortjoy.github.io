// Worker pool for the image engine, with main-thread fallback.
// Phones get one worker (memory). If a worker crashes (often out of memory), its jobs are retried on the main thread.
import { BASE, asset, loadScript, LOWMEM } from "./core.js";
let pool = null, fallback = null, seq = 0;
const waiting = new Map();
function makePool() {
  if (typeof OffscreenCanvas === "undefined" || typeof Worker === "undefined") return null;
  try { const t = new OffscreenCanvas(1, 1); if (!t.getContext("2d") || !t.convertToBlob) return null; } catch (e) { return null; }
  try {
    const n = LOWMEM ? 1 : Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1));
    const ws = [];
    for (let i = 0; i < n; i++) {
      const w = new Worker(asset("assets/js/img-engine.js"));
      w.busy = 0; w.jobs = new Set();
      w.onmessage = (e) => { const p = waiting.get(e.data.id); if (!p) return; waiting.delete(e.data.id); w.jobs.delete(e.data.id); w.busy--; e.data.ok ? p.res(e.data.r) : p.rej(new Error(e.data.error)); };
      w.onerror = (e) => {
        e.preventDefault && e.preventDefault();
        console.warn("[tabkiln] image worker stopped; retrying on the main thread.", e.message || "");
        w.dead = true; try { w.terminate(); } catch (_) {}
        for (const id of w.jobs) { const p = waiting.get(id); waiting.delete(id); if (p) mainThread(p.opts).then(p.res, p.rej); }
        w.jobs.clear();
      };
      ws.push(w);
    }
    return ws;
  } catch (e) { return null; }
}
let mainQ = Promise.resolve();
function mainThread(opts) { const r = mainQ.then(() => mainThread1(opts)); mainQ = r.catch(() => {}); return r; } // one at a time: memory
async function mainThread1(opts) {
  if (!fallback) fallback = Promise.all([loadScript(BASE + "vendor/misc/upng.min.js"), loadScript(asset("assets/js/img-engine.js"))]).then(() => self.TKImg).catch((e) => { fallback = null; throw e; });
  const eng = await fallback;
  return eng.process(opts);
}
export async function processImage(opts) {
  if (pool === null) pool = makePool() || false;
  const live = pool ? pool.filter((w) => !w.dead) : [];
  if (live.length) {
    const w = live.reduce((a, b) => (b.busy < a.busy ? b : a));
    const id = ++seq; w.busy++; w.jobs.add(id);
    return new Promise((res, rej) => { waiting.set(id, { res, rej, opts }); w.postMessage({ id, opts }); });
  }
  return mainThread(opts);
}
export const poolSize = () => (pool ? pool.filter((w) => !w.dead).length || 1 : 1);
