/* Tabkiln image engine. Classic script: runs inside a Web Worker (with OffscreenCanvas)
   or on the main thread as a fallback. Defines self.TKImg.process(opts). */
(function (G) {
  var hasOff = typeof OffscreenCanvas !== "undefined";
  function mk(w, h) {
    if (hasOff) return new OffscreenCanvas(w, h);
    var c = document.createElement("canvas"); c.width = w; c.height = h; return c;
  }
  function toBlob(c, type, q) {
    if (c.convertToBlob) return c.convertToBlob({ type: type, quality: q });
    return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error("encode failed")); }, type, q); });
  }
  // High-quality downscale: halve repeatedly, then final draw.
  function drawScaled(src, sw, sh, tw, th, bg) {
    var cur = src, cw = sw, ch = sh;
    while (cw / 2 >= tw * 1.0001 && ch / 2 >= th * 1.0001 && cw > 2 && ch > 2) {
      var nw = Math.max(tw, Math.round(cw / 2)), nh = Math.max(th, Math.round(ch / 2));
      var t = mk(nw, nh), x = t.getContext("2d");
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high";
      x.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh);
      if (cur !== src) { cur.width = 0; cur.height = 0; } // free the previous step now (helps phones)
      cur = t; cw = nw; ch = nh;
    }
    var out = mk(tw, th), o = out.getContext("2d");
    if (bg) { o.fillStyle = bg; o.fillRect(0, 0, tw, th); }
    o.imageSmoothingEnabled = true; o.imageSmoothingQuality = "high";
    o.drawImage(cur, 0, 0, cw, ch, 0, 0, tw, th);
    if (cur !== src) { cur.width = 0; cur.height = 0; }
    return out;
  }
  function targetSize(w, h, r) {
    if (!r || r.mode === "none") return [w, h];
    if (r.mode === "percent") { var p = Math.max(1, Math.min(400, r.percent || 100)) / 100; return [Math.max(1, Math.round(w * p)), Math.max(1, Math.round(h * p))]; }
    var W = r.width > 0 ? r.width : 0, H = r.height > 0 ? r.height : 0;
    if (r.mode === "exact") {
      if (W && H) return [Math.round(W), Math.round(H)];
      if (W) return [Math.round(W), Math.max(1, Math.round(h * W / w))];
      if (H) return [Math.max(1, Math.round(w * H / h)), Math.round(H)];
      return [w, h];
    }
    // fit: shrink only, keep ratio, within W x H
    var s = 1;
    if (W) s = Math.min(s, W / w);
    if (H) s = Math.min(s, H / h);
    return [Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s))];
  }
  async function process(o) {
    var bmp;
    try { bmp = await createImageBitmap(o.blob, { imageOrientation: "from-image" }); }
    catch (e) { throw new Error(/heic|heif/i.test(o.blob.type || "") || /\.(heic|heif)$/i.test(o.blob.name || "") ? "HEIC photos can't be opened in this browser. Save or share the photo as JPG first." : "This image could not be read. It may be damaged, too large for this device, or in a format your browser does not support."); }
    var w = bmp.width, h = bmp.height;
    var ts = targetSize(w, h, o.resize);
    if (o.maxPx && ts[0] * ts[1] > o.maxPx) { var k = Math.sqrt(o.maxPx / (ts[0] * ts[1])); ts = [Math.max(1, Math.floor(ts[0] * k)), Math.max(1, Math.floor(ts[1] * k))]; } // memory cap (phones)
    var type = o.format === "keep" ? (o.blob.type || "image/png") : o.format;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(type)) type = "image/png";
    var opaque = type === "image/jpeg";
    var c;
    try { c = drawScaled(bmp, w, h, ts[0], ts[1], opaque ? (o.bg || "#ffffff") : null); } finally { bmp.close && bmp.close(); }
    var out;
    if (type === "image/png" && o.pngColors > 0 && G.UPNG) {
      var data = c.getContext("2d").getImageData(0, 0, ts[0], ts[1]).data;
      var buf = G.UPNG.encode([data.buffer], ts[0], ts[1], o.pngColors);
      out = new Blob([buf], { type: "image/png" });
    } else {
      out = await toBlob(c, type, o.quality);
      if (!out) throw new Error("This image is too large for this device's memory. Try a smaller image.");
      if (out.type !== type) throw new Error("Your browser cannot create " + type.split("/")[1].toUpperCase() + " files.");
    }
    c.width = 0; c.height = 0;
    var kept = false;
    if (o.keepIfLarger && out.size >= o.blob.size && ts[0] === w && ts[1] === h && (o.format === "keep" || o.blob.type === type)) { out = o.blob; kept = true; }
    return { blob: out, width: ts[0], height: ts[1], srcWidth: w, srcHeight: h, type: out.type, kept: kept };
  }
  G.TKImg = { process: process, hasOff: hasOff };
  if (typeof WorkerGlobalScope !== "undefined" && G instanceof WorkerGlobalScope) {
    try { importScripts("../../vendor/misc/upng.min.js"); } catch (e) {}
    G.onmessage = async function (e) {
      var id = e.data.id;
      try { var r = await process(e.data.opts); G.postMessage({ id: id, ok: true, r: r }); }
      catch (err) { G.postMessage({ id: id, ok: false, error: (err && err.message) || String(err) }); }
    };
  }
})(self);
