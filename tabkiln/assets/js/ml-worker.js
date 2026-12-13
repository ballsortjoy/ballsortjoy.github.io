// Module worker that runs ONNX models with ONNX Runtime Web, off the main thread.
// Messages in:  {type:"init", model, ep:"webgpu"|"wasm", base}  {type:"run", id, feeds:{name:{data,dims}}}
// Messages out: {type:"progress", loaded, total}  {type:"ready", ep}  {type:"result", id, outputs}  {type:"error", id?, message}
let ort = null, session = null, epUsed = "";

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

async function init({ model, ep, base }) {
  const want = ep === "webgpu" ? "webgpu" : "wasm";
  if (!ort) {
    ort = await import(base + "vendor/ort/" + (want === "webgpu" ? "ort.webgpu.min.mjs" : "ort.wasm.min.mjs"));
    ort.env.wasm.wasmPaths = base + "vendor/ort/";
    ort.env.wasm.numThreads = 1;
    ort.env.logLevel = "error";
  }
  const bytes = await fetchWithProgress(model);
  postMessage({ type: "progress", loaded: 1, total: 1, phase: "compile" });
  const opts = { graphOptimizationLevel: "all" };
  if (want === "webgpu") {
    try { session = await ort.InferenceSession.create(bytes, { ...opts, executionProviders: ["webgpu"] }); epUsed = "webgpu"; }
    catch (e) { session = await ort.InferenceSession.create(bytes, { ...opts, executionProviders: ["wasm"] }); epUsed = "wasm"; }
  } else { session = await ort.InferenceSession.create(bytes, { ...opts, executionProviders: ["wasm"] }); epUsed = "wasm"; }
  return epUsed;
}

async function run({ id, feeds }) {
  const f = {};
  for (const [k, v] of Object.entries(feeds)) f[k] = new ort.Tensor("float32", v.data, v.dims);
  const res = await session.run(f);
  const out = {}, tr = [];
  for (const k of session.outputNames) {
    const t = res[k];
    const data = t.location && t.location !== "cpu" ? await t.getData() : t.data;
    const copy = new Float32Array(data); out[k] = { data: copy, dims: t.dims }; tr.push(copy.buffer);
    t.dispose && t.dispose();
  }
  postMessage({ type: "result", id, outputs: out }, tr);
}

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") postMessage({ type: "ready", ep: await init(m) });
    else if (m.type === "run") await run(m);
  } catch (err) {
    postMessage({ type: "error", id: m.id, message: (err && err.message) || String(err) });
  }
};
