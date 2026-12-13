// Module worker: builds a GIF from RGBA frames with gifenc (MIT).
// in: {type:"frame", data:ArrayBuffer, w, h, delay} | {type:"finish", repeat}  out: {type:"done", bytes} | {type:"error"}
let enc = null, mod = null, repeat = 0, count = 0;
let chain = Promise.resolve();
self.onmessage = (e) => { const m = e.data; chain = chain.then(() => handle(m)); };
async function handle(m) {
  try {
    if (!mod) mod = await import(m.base + "vendor/misc/gifenc.esm.js");
    if (m.type === "start") { enc = mod.GIFEncoder(); repeat = m.repeat; count = 0; return; }
    if (m.type === "frame") {
      const px = new Uint8ClampedArray(m.data);
      const pal = mod.quantize(px, 256, { format: "rgb565" });
      const idx = mod.applyPalette(px, pal, "rgb565");
      enc.writeFrame(idx, m.w, m.h, { palette: pal, delay: m.delay, repeat: count === 0 ? repeat : undefined });
      count++;
      postMessage({ type: "written", count });
      return;
    }
    if (m.type === "finish") { enc.finish(); const b = enc.bytes(); postMessage({ type: "done", bytes: b }, [b.buffer]); }
  } catch (err) { postMessage({ type: "error", message: (err && err.message) || String(err) }); }
}
