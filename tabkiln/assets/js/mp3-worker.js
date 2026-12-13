// Classic worker: encodes PCM to MP3 with lamejs (LGPL-3.0, loaded unmodified) or to WAV.
// in: {chans:[Float32Array...], rate, kbps, fmt:"mp3"|"wav"}  out: {progress} | {blob} | {error}
self.onmessage = (e) => {
  const { chans, rate, kbps, fmt } = e.data;
  try {
    if (fmt === "wav") { postMessage({ blob: wav(chans, rate) }); return; }
    importScripts("../../vendor/misc/lamejs.iife.js");
    const nc = Math.min(2, chans.length);
    const enc = new lamejs.Mp3Encoder(nc, rate, kbps);
    const N = chans[0].length, block = 1152 * 20;
    const L = new Int16Array(block), R = new Int16Array(block);
    const parts = []; let last = 0;
    for (let i = 0; i < N; i += block) {
      const n = Math.min(block, N - i);
      const l = chans[0], r = nc > 1 ? chans[1] : null;
      for (let k = 0; k < n; k++) {
        let v = l[i + k]; v = v < -1 ? -1 : v > 1 ? 1 : v; L[k] = v < 0 ? v * 32768 : v * 32767;
        if (r) { let w = r[i + k]; w = w < -1 ? -1 : w > 1 ? 1 : w; R[k] = w < 0 ? w * 32768 : w * 32767; }
      }
      const buf = r ? enc.encodeBuffer(L.subarray(0, n), R.subarray(0, n)) : enc.encodeBuffer(L.subarray(0, n));
      if (buf.length) parts.push(new Uint8Array(buf));
      const now = Date.now(); if (now - last > 150) { last = now; postMessage({ progress: i / N }); }
    }
    const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end));
    postMessage({ blob: new Blob(parts, { type: "audio/mpeg" }) });
  } catch (err) { postMessage({ error: (err && err.message) || String(err) }); }
};
function wav(chans, rate) {
  const nc = Math.min(2, chans.length), N = chans[0].length;
  const buf = new ArrayBuffer(44 + N * nc * 2), v = new DataView(buf);
  const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  s(0, "RIFF"); v.setUint32(4, 36 + N * nc * 2, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, nc, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * nc * 2, true); v.setUint16(32, nc * 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, N * nc * 2, true);
  let o = 44;
  for (let i = 0; i < N; i++) for (let c = 0; c < nc; c++) { let x = chans[c][i]; x = x < -1 ? -1 : x > 1 ? 1 : x; v.setInt16(o, x < 0 ? x * 32768 : x * 32767, true); o += 2; }
  return new Blob([buf], { type: "audio/wav" });
}
