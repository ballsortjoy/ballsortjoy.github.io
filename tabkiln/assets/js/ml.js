// Main-thread wrapper around ml-worker.js
import { BASE } from "./core.js";

async function hasWebGPU() {
  try { if (!navigator.gpu) return false; const a = await navigator.gpu.requestAdapter(); if (!a) return false;
    // Software "fallback" adapters (e.g. SwiftShader) are far slower than WebAssembly: skip them.
    if (a.isFallbackAdapter || (a.info && (a.info.isFallbackAdapter || /swiftshader/i.test(a.info.architecture || "")))) return false;
    return true; } catch (e) { return false; }
}

export async function loadModel(modelPath, { onProgress } = {}) {
  const prefer = new URLSearchParams(location.search).get("ep") || ((await hasWebGPU()) ? "webgpu" : "wasm");
  const tryInit = (ep) => new Promise((res, rej) => {
    const w = new Worker(BASE + "assets/js/ml-worker.js", { type: "module" });
    w.onerror = (e) => { e.preventDefault && e.preventDefault(); rej(new Error(e.message || "The AI engine could not start in this browser.")); w.terminate(); };
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === "progress") onProgress && onProgress(m);
      else if (m.type === "ready") res({ w, ep: m.ep });
      else if (m.type === "error") { w.terminate(); rej(new Error(m.message)); }
    };
    w.postMessage({ type: "init", model: new URL(BASE + modelPath, location.href).href, ep, base: new URL(BASE, location.href).href });
  });
  let r;
  try { r = await tryInit(prefer); }
  catch (e) { if (prefer === "webgpu") r = await tryInit("wasm"); else throw e; }
  const { w, ep } = r;
  let seq = 0; const pend = new Map();
  w.onmessage = (e) => {
    const m = e.data; const p = pend.get(m.id); if (!p) return; pend.delete(m.id);
    m.type === "result" ? p.res(m.outputs) : p.rej(new Error(m.message));
  };
  w.onerror = (e) => { e.preventDefault && e.preventDefault(); for (const p of pend.values()) p.rej(new Error("The AI engine stopped. Your device may be out of memory.")); pend.clear(); };
  return {
    ep,
    run(feeds) {
      const id = ++seq; const tr = Object.values(feeds).map((f) => f.data.buffer);
      return new Promise((res, rej) => { pend.set(id, { res, rej }); w.postMessage({ type: "run", id, feeds }, tr); });
    },
    terminate() { w.terminate(); },
  };
}
