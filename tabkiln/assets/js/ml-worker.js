// Module worker that runs ONNX models with ONNX Runtime Web, off the main thread.
// Messages in:  {type:"init", model, ep:"webgpu"|"wasm", base}  {type:"run", id, feeds:{name:{data,dims}}}
// Messages out: {type:"progress", loaded, total}  {type:"ready", ep, fellBack, why}  {type:"fallback", why}  {type:"result", id, outputs}  {type:"error", id?, message}
// If WebGPU fails (at the self-test, when the session is created, or at a run), the worker switches to WebAssembly and retries.
let ort = null, session = null, epUsed = "", modelBytes = null, failGpu = "";
// Tiny Conv+Relu+ReduceMean model (input all ones -> about 2.2). Used to check that WebGPU really computes on this device.
const SELFTEST = "CAg65QQKJQoBeAoBVwoBQhIBYyIEQ29udioRCgRwYWRzQAFAAUABQAGgAQcKDAoBYxIBciIEUmVsdQojCgFyEgF5IgpSZWR1Y2VNZWFuKg8KCGtlZXBkaW1zGACgAQISAXQqwAMIBAgDCAMIAxABQgFXSrADzczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9zczMPc3MzD3NzMw9KhkIBBABQgFCShAAAAAAAAAAAAAAAAAAAAAAWhsKAXgSFgoUCAESEAoCCAEKAggDCgIIEAoCCBBiCwoBeRIGCgQIARIAQgQKABAN";

async function fetchWithProgress(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("Could not download the AI model (" + r.status + ").");
  const total = +r.headers.get("content-length") || 0;
  if (!r.body || !total) { const b = await r.arrayBuffer(); postMessage({ type: "progress", loaded: b.byteLength, total: b.byteLength }); return b; }
  const reader = r.body.getReader();
  const buf = new Uint8Array(total); let off = 0, last = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (off + value.length > buf.length) { // content-length was wrong (e.g. compressed); fall back to growable
      const nb = new Uint8Array(Math.max(buf.length * 2, off + value.length)); nb.set(buf.subarray(0, off)); return finishGrow(nb, off, value, reader, total);
    }
    buf.set(value, off); off += value.length;
    const now = Date.now(); if (now - last > 100) { last = now; postMessage({ type: "progress", loaded: off, total }); }
  }
  postMessage({ type: "progress", loaded: off, total: off });
  return buf.buffer.slice(0, off);
}
async function finishGrow(buf, off, value, reader, total) {
  buf.set(value, off); off += value.length;
  for (;;) {
    const { done, value: v } = await reader.read(); if (done) break;
    if (off + v.length > buf.length) { const nb = new Uint8Array((off + v.length) * 2); nb.set(buf.subarray(0, off)); buf = nb; }
    buf.set(v, off); off += v.length; postMessage({ type: "progress", loaded: off, total: Math.max(total, off) });
  }
  return buf.buffer.slice(0, off);
}

const short = (e) => String((e && e.message) || e).slice(0, 300);

async function selfTest() {
  const bin = Uint8Array.from(atob(SELFTEST), (c) => c.charCodeAt(0));
  const s = await ort.InferenceSession.create(bin, { executionProviders: ["webgpu"] });
  try {
    if (failGpu === "selftest") throw new Error("simulated WebGPU self-test failure");
    const r = await s.run({ x: new ort.Tensor("float32", new Float32Array(3 * 16 * 16).fill(1), [1, 3, 16, 16]) });
    const t = r[s.outputNames[0]];
    const v = (t.location && t.location !== "cpu" ? await t.getData() : t.data)[0];
    if (!(v > 1.5 && v < 2.7)) throw new Error("WebGPU self-test gave a wrong result: " + v);
  } finally { s.release && (await s.release().catch(() => {})); }
}

async function createWasm(bytes) {
  session = await ort.InferenceSession.create(bytes, { graphOptimizationLevel: "all", executionProviders: ["wasm"] });
  epUsed = "wasm"; modelBytes = null;
}

async function init({ model, ep, base, selftest, fail }) {
  failGpu = fail || "";
  let want = ep === "webgpu" ? "webgpu" : "wasm", why = "";
  if (!ort) {
    ort = await import(base + "vendor/ort/" + (want === "webgpu" ? "ort.webgpu.min.mjs" : "ort.wasm.min.mjs"));
    ort.env.wasm.wasmPaths = base + "vendor/ort/";
    ort.env.wasm.numThreads = 1;
    ort.env.logLevel = "error";
  }
  if (want === "webgpu" && selftest) {
    try { await selfTest(); } catch (e) { why = "selftest: " + short(e); console.warn("[tabkiln] WebGPU self-test failed, using WebAssembly.", why); want = "wasm"; }
  }
  const bytes = await fetchWithProgress(model);
  postMessage({ type: "progress", loaded: 1, total: 1, phase: "compile" });
  if (want === "webgpu") {
    try {
      if (failGpu === "create") throw new Error("simulated WebGPU create failure");
      session = await ort.InferenceSession.create(bytes, { graphOptimizationLevel: "all", executionProviders: ["webgpu"] });
      epUsed = "webgpu"; modelBytes = bytes; // kept so we can rebuild on WebAssembly if a run fails
    } catch (e) {
      why = "create: " + short(e); console.warn("[tabkiln] WebGPU session failed, using WebAssembly.", why);
      try { session && session.release && (await session.release()); } catch (_) {}
      await createWasm(bytes);
    }
  } else await createWasm(bytes);
  return { ep: epUsed, fellBack: !!why, why };
}

function feedsOf(feeds) {
  const f = {};
  for (const [k, v] of Object.entries(feeds)) f[k] = new ort.Tensor("float32", v.data, v.dims);
  return f;
}

async function run({ id, feeds }) {
  let res;
  try {
    if (epUsed === "webgpu" && failGpu === "run") throw new Error("failed to call OrtRun(). simulated WebGPU run failure");
    res = await session.run(feedsOf(feeds));
  } catch (e) {
    if (epUsed !== "webgpu" || !modelBytes) throw e;
    const why = "run: " + short(e);
    console.warn("[tabkiln] WebGPU run failed, switching to WebAssembly and retrying.", why);
    postMessage({ type: "fallback", why });
    try { await session.release(); } catch (_) {}
    await createWasm(modelBytes);
    res = await session.run(feedsOf(feeds)); // feeds were not consumed by the failed run
  }
  const out = {}, tr = [];
  for (const k of session.outputNames) {
    const t = res[k];
    const data = t.location && t.location !== "cpu" ? await t.getData() : t.data;
    const copy = new Float32Array(data); out[k] = { data: copy, dims: t.dims }; tr.push(copy.buffer);
    t.dispose && t.dispose();
  }
  postMessage({ type: "result", id, outputs: out, ep: epUsed }, tr);
}

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") postMessage({ type: "ready", ...(await init(m)) });
    else if (m.type === "run") await run(m);
  } catch (err) {
    postMessage({ type: "error", id: m.id, message: short(err) });
  }
};
