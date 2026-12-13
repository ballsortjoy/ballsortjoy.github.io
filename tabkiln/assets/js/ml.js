// Main-thread wrapper around ml-worker.js
// Picks WebGPU or WebAssembly, falls back to WebAssembly when WebGPU misbehaves, and remembers that choice.
import { BASE } from "./core.js";

const BAD_KEY = "webgpu-bad";
const qs = new URLSearchParams(location.search);
export const isMobile = !!(navigator.userAgentData && navigator.userAgentData.mobile) || /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent);

function store(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

// Returns { ok, weak }. "weak" means: use WebGPU only after a tiny self-test run passes.
async function gpuInfo() {
  try {
    if (!navigator.gpu) return { ok: false };
    const a = await navigator.gpu.requestAdapter(); if (!a) return { ok: false };
    // Software "fallback" adapters (e.g. SwiftShader) are far slower than WebAssembly: skip them.
    if (a.isFallbackAdapter || (a.info && (a.info.isFallbackAdapter || /swiftshader/i.test(a.info.architecture || "")))) return { ok: false };
    const L = a.limits || {};
    const lowLimits = (L.maxStorageBufferBindingSize || 0) < 256 * 1024 * 1024 || (L.maxBufferSize || 0) < 256 * 1024 * 1024;
    const mobileGpu = !!(a.info && /arm|mali|qualcomm|adreno|imagination|powervr/i.test((a.info.vendor || "") + " " + (a.info.architecture || "")));
    return { ok: true, weak: isMobile || lowLimits || mobileGpu };
  } catch (e) { return { ok: false }; }
}

/** Friendly, short error for users. Full detail goes to the console only. */
export function mlError(e, kind = "run") {
  if (e && e.friendly) return e;
  const raw = String((e && (e.detail || e.message)) || e || "");
  console.warn("[tabkiln] AI engine error:", raw.slice(0, 500));
  let msg;
  if (kind === "load" && /download|fetch|network|\(\d{3}\)/i.test(raw)) msg = "The AI model couldn't be downloaded. Check your internet connection and try again.";
  else if (kind === "load") msg = "The AI engine couldn't start in this browser. Try updating your browser, or use a computer.";
  else msg = "This photo couldn't be processed on this device. Try a smaller photo.";
  const err = new Error(msg); err.friendly = true; err.detail = raw.slice(0, 500);
  return err;
}

export async function loadModel(modelPath, { onProgress, onFallback } = {}) {
  const fail = qs.get("gpufail") || ""; // testing only: simulate a WebGPU failure ("selftest" | "create" | "run")
  const forced = fail ? "" : qs.get("ep") === "webgpu" || qs.get("ep") === "wasm" ? qs.get("ep") : "";

  let prefer = "wasm", selftest = false;
  if (forced) { prefer = forced; selftest = forced === "webgpu" && qs.has("selftest"); }
  else if (fail || qs.get("ep") === "webgpu") { prefer = "webgpu"; selftest = qs.has("selftest") || fail === "selftest"; } // testing: force the WebGPU path
  else if (stored(BAD_KEY) !== "1") {
    const g = await gpuInfo();
    if (g.ok) { prefer = "webgpu"; selftest = g.weak; }
  }
  const tryInit = (ep) => new Promise((res, rej) => {
    const w = new Worker(BASE + "assets/js/ml-worker.js" + new URL(import.meta.url).search, { type: "module" }) /* same ?v= cache key as this file */;
    w.onerror = (e) => { e.preventDefault && e.preventDefault(); rej(new Error(e.message || "The AI engine could not start in this browser.")); w.terminate(); };
    w.onmessage = (e) => {
      const m = e.data;
      if (m.type === "progress") onProgress && onProgress(m);
      else if (m.type === "ready") res({ w, ep: m.ep, fellBack: m.fellBack, why: m.why });
      else if (m.type === "error") { w.terminate(); rej(new Error(m.message)); }
    };
    w.postMessage({ type: "init", model: new URL(BASE + modelPath, location.href).href, ep, selftest, fail, base: new URL(BASE, location.href).href });
  });
  let r;
  try { r = await tryInit(prefer); }
  catch (e) {
    if (prefer !== "webgpu") throw mlError(e, "load");
    console.warn("[tabkiln] WebGPU engine failed to start, retrying with WebAssembly.", String(e && e.message).slice(0, 300));
    if (!forced) store(BAD_KEY, "1");
    try { r = await tryInit("wasm"); } catch (e2) { throw mlError(e2, "load"); }
  }
  if (r.fellBack && !forced) store(BAD_KEY, "1");
  const { w } = r;
  const model = { ep: r.ep };
  console.info("[tabkiln] AI engine:", r.ep, r.why ? "(fell back: " + r.why + ")" : "");
  let seq = 0; const pend = new Map();
  w.onmessage = (e) => {
    const m = e.data;
    if (m.type === "fallback") { model.ep = "wasm"; if (!forced) store(BAD_KEY, "1"); onFallback && onFallback(m.why); return; }
    const p = pend.get(m.id); if (!p) return; pend.delete(m.id);
    if (m.type === "result") { if (m.ep) model.ep = m.ep; p.res(m.outputs); } else p.rej(mlError(new Error(m.message)));
  };
  w.onerror = (e) => { e.preventDefault && e.preventDefault(); for (const p of pend.values()) p.rej(mlError(new Error("AI worker stopped: " + (e.message || "possibly out of memory")))); pend.clear(); };
  model.run = (feeds) => {
    const id = ++seq; const tr = Object.values(feeds).map((f) => f.data.buffer);
    return new Promise((res, rej) => { pend.set(id, { res, rej }); w.postMessage({ type: "run", id, feeds }, tr); });
  };
  model.terminate = () => w.terminate();
  return model;
}
