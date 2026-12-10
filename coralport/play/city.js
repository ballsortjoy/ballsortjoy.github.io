/* Coralport City — 3D world renderer (three.js r160). Original code; reuses the Wiperlight model/paint/impostor pipeline.
   Licensed assets: car models CC0 (Mint / Kenney), trees + street lamp CC0 (Mint), asphalt + HDRI CC0 (Poly Haven). See LICENSES-MODELS.md. */
(function () {
"use strict";
const T = THREE, C = window.CCore, W = {};
window.CCity = W;
const SEA_Y = -0.55;
let renderer, scene, camera, sun, hemi, sky, skyMat, stars, rainObj, seaMat, bldMat, roofMat, lampGlow, lampPool, GS, garageCar, studioFloor;
const q = W.q = { level: "medium", shadows: true, dpr: 1.5 };
W.city = C.buildCity(7);
W.HIDES = [{ x: -30, z: 30 }, { x: -150, z: -90 }, { x: 90, z: 150 }, { x: 150, z: -90 }];
W.env = { tod: .42, night: 0, rain: 0, wet: 0 };
let pending = 0, readyCb = null;
const pend = () => pending++, done = () => { if (--pending <= 0 && readyCb) { const f = readyCb; readyCb = null; f(); } };
W.whenReady = cb => { if (pending <= 0) cb(); else readyCb = cb; };

/* ---------------- helpers ---------------- */
function b64u8(b) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function decodeGeo(L) { const u = b64u8(L.geo), n = L.n, ni = L.i, f = new Float32Array(u.buffer, 0, n * 8), g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(f.slice(0, n * 3), 3)); g.setAttribute("normal", new T.BufferAttribute(f.slice(n * 3, n * 6), 3)); g.setAttribute("uv", new T.BufferAttribute(f.slice(n * 6, n * 8), 2));
  g.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(u.buffer.slice(n * 32, n * 32 + ni * 2)) : new Uint32Array(u.buffer.slice(n * 32, n * 32 + ni * 4)), 1)); return g; }
function imgTex(src, flip, cb) { const im = new Image(), t = new T.Texture(im); t.flipY = flip; t.colorSpace = T.SRGBColorSpace; pend(); im.onload = () => { t.needsUpdate = true; if (cb) cb(im); done(); }; im.onerror = done; im.src = src; return t; }
function canvasTex(w, h, draw, srgb) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); if (srgb !== false) t.colorSpace = T.SRGBColorSpace; return t; }
function glowTex(r, g, b) { return canvasTex(64, 64, (x) => { const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.25, `rgba(${r},${g},${b},.75)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }); }
const RED_GLOW = glowTex(255, 40, 30), WHITE_GLOW = glowTex(255, 240, 210), WARM_GLOW = glowTex(255, 200, 120), BLUE_GLOW = glowTex(80, 140, 255);
const smooth = (a, b, x) => { const t = C.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerpC = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);

// merged-geometry builder (non-indexed quads; normals computed)
function GB() { this.p = []; this.u = []; this.c = []; }
GB.prototype.quad = function (a, b, c, d, uv, col) { const P = this.p; for (const v of [a, b, c, a, c, d]) P.push(v[0], v[1], v[2]);
  uv = uv || [0, 0, 1, 0, 1, 1, 0, 1]; const U = [0, 1, 2, 0, 2, 3]; for (const k of U) this.u.push(uv[k * 2], uv[k * 2 + 1]); for (let k = 0; k < 6; k++) this.c.push(col.r, col.g, col.b); };
GB.prototype.box = function (x0, y0, z0, x1, y1, z1, col, uvf, noBottom) { // uvf(face,w,h) => uv array
  const f = (n, w, h) => uvf ? uvf(n, w, h) : null, dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
  this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], f(0, dz, dy), col);
  this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], f(1, dz, dy), col);
  this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], f(2, dx, dy), col);
  this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], f(3, dx, dy), col);
  this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], f(4, dx, dz), col);
  if (!noBottom) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], f(5, dx, dz), col); };
GB.prototype.geo = function () { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(this.u, 2)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); return g; };

/* ---------------- renderer / quality ---------------- */
W.init = function (canvas) {
  renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: !!window.__keepBuffer });
  renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  scene = new T.Scene(); camera = new T.PerspectiveCamera(60, 1, .1, 1400); W.scene = scene; W.camera = camera; W.renderer = renderer;
  scene.fog = new T.Fog(0xbfd8e8, 160, 700);
  hemi = new T.HemisphereLight(0xcfe6ff, 0x7a6a50, 1.25); scene.add(hemi); W.fill = new T.DirectionalLight(0xffe0bc, .9); W.fill.position.set(0, 3, 2); W.fill.target.position.set(0, -2, -12); camera.add(W.fill); camera.add(W.fill.target); scene.add(camera);
  sun = new T.DirectionalLight(0xfff1d8, 2.4); sun.position.set(80, 140, 60); sun.shadow.camera.left = -70; sun.shadow.camera.right = 70; sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70; sun.shadow.camera.far = 400; sun.shadow.bias = -.0006; sun.shadow.normalBias = .04;
  scene.add(sun); scene.add(sun.target);
  buildSky(); buildGround(); buildRoads(); buildBuildings(); buildSea(); buildHarbour(); buildBeach(); buildVegetation(); buildLamps(); buildHides(); buildRain();
  if (window.CPT && CPT.env) { const im = new Image(); pend(); im.onload = () => { try { const t = new T.Texture(im); t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; const pm = new T.PMREMGenerator(renderer); W.envMap = pm.fromEquirectangular(t).texture; pm.dispose(); scene.environment = W.envMap; if (GS) GS.environment = W.envMap; } catch (e) {} done(); }; im.onerror = done; im.src = CPT.env; }
  buildGarage(); W.setQuality("medium"); W.resize(); W.setTime(.42);
};
W.resize = function () { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
W.setQuality = function (lvl) { q.level = lvl; q.shadows = lvl !== "low"; q.dpr = lvl === "low" ? .8 : lvl === "medium" ? 1.35 : 2;
  renderer.shadowMap.enabled = q.shadows; sun.castShadow = q.shadows; const ms = lvl === "high" ? 2048 : 1024; if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  scene.fog.far = lvl === "low" ? 420 : lvl === "medium" ? 600 : 760; camera.far = scene.fog.far + 120; camera.updateProjectionMatrix();
  scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); });
  if (W.vegHi) W.vegHi.visible = lvl !== "low"; W.resize(); };

/* ---------------- sky, sun, day/night ---------------- */
function buildSky() {
  skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new T.Color(0x3d8fd8) }, hor: { value: new T.Color(0xcfe7f6) }, sunDir: { value: new T.Vector3(0, 1, 0) }, sunCol: { value: new T.Color(0xfff2c0) }, night: { value: 0 }, rain: { value: 0 } },
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); vec4 p = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w; }",
    fragmentShader: "uniform vec3 top, hor, sunDir, sunCol; uniform float night, rain; varying vec3 vP; float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); } float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * ns(p); p *= 2.03; a *= .5; } return v; } void main(){ vec3 d = normalize(vP); float h = max(d.y, 0.); vec3 c = mix(hor, top, pow(h, .5)); if (d.y < 0.) c = hor * .92; float s = max(dot(d, sunDir), 0.); c += sunCol * (pow(s, 700.) * 5. + pow(s, 8.) * .45 + pow(s, 2.) * .12) * (1. - night * .85); if (d.y > .01) { vec2 uv = d.xz / (d.y + .12) * 1.6; float cl = smoothstep(.48 - rain * .3, .78, fbm(uv + vec2(3.1, 1.7))); float edge = pow(s, 3.); vec3 cc = mix(vec3(.96, .93, .9) * (1. - night * .85), sunCol * 1.25 + vec3(.15), .55 + edge * .4); cc = mix(cc, vec3(.45, .48, .52) * (1. - night * .8), rain * .6); c = mix(c, cc, cl * smoothstep(.01, .14, d.y) * .9); } gl_FragColor = vec4(c, 1.); }" });
  sky = new T.Mesh(new T.SphereGeometry(1000, 32, 16), skyMat); sky.frustumCulled = false; scene.add(sky);
  const sg = new T.BufferGeometry(), sp = [], r = C.rng(5); for (let i = 0; i < 700; i++) { const a = r() * 6.283, e = .08 + r() * 1.4, R = 900; sp.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); }
  sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3)); stars = new T.Points(sg, new T.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 })); stars.frustumCulled = false; scene.add(stars);
}
const KEYS = [ // tod, top, horizon, sun colour, hemi sky, ambient intensity, sun intensity, fog
  [0.00, 0x050a18, 0x14203a, 0x8090c0, 0x30406a, .35, 0, 0x101a30], [0.22, 0x0c1530, 0x3a3550, 0xff9060, 0x4a4a70, .45, .1, 0x2a2a44],
  [0.28, 0x4a78b8, 0xf2b07a, 0xffb070, 0xb0b8d8, .9, 1.4, 0xd8b090], [0.36, 0x3b8ad6, 0xcde4f2, 0xfff0d0, 0xcfe6ff, 1.2, 2.3, 0xbfd8e8],
  [0.6, 0x3b8ad6, 0xd2e6f2, 0xfff0d0, 0xcfe6ff, 1.2, 2.3, 0xc4dcea], [0.67, 0x6aa0d8, 0xffd8a0, 0xffc878, 0xf0dcc0, 1.25, 2.9, 0xf2d0a0], [0.72, 0x5878b8, 0xffb070, 0xffa050, 0xdcbcaa, 1.0, 2.0, 0xeeb080],
  [0.78, 0x101a3a, 0x52385a, 0xa070a0, 0x4a4a70, .45, .1, 0x2a2440], [1.00, 0x050a18, 0x14203a, 0x8090c0, 0x30406a, .35, 0, 0x101a30]];
W.setTime = function (t) { t = ((t % 1) + 1) % 1; W.env.tod = t; let a = KEYS[0], b = KEYS[1]; for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  const f = (t - a[0]) / Math.max(1e-6, b[0] - a[0]), rn = W.env.rain;
  const grey = c => c.lerp(new T.Color(0x7d8794).multiplyScalar(.55 + .45 * (1 - W.env.night)), rn * .75);
  skyMat.uniforms.top.value.copy(grey(lerpC(a[1], b[1], f))); skyMat.uniforms.hor.value.copy(grey(lerpC(a[2], b[2], f))); skyMat.uniforms.sunCol.value.copy(lerpC(a[3], b[3], f));
  hemi.color.copy(lerpC(a[4], b[4], f)); hemi.intensity = (a[5] + (b[5] - a[5]) * f) * (1 - rn * .25);
  const el = Math.sin((t - .25) * Math.PI * 2), az = (t - .25) * Math.PI * 2; W.env.night = smooth(.12, -.12, el);
  sun.intensity = Math.max(0, (a[6] + (b[6] - a[6]) * f)) * (1 - rn * .7); if (W.fill) W.fill.intensity = .95 * (1 - W.env.night * .75); sun.color.copy(lerpC(a[3], b[3], f));
  W.sunDir = new T.Vector3(-Math.cos(az) * .6, Math.max(.12, el), Math.sin(az) * .5 + .45).normalize(); skyMat.uniforms.sunDir.value.set(-Math.cos(az) * .6, el, Math.sin(az) * .5 + .45).normalize(); skyMat.uniforms.night.value = W.env.night; skyMat.uniforms.rain.value = rn;
  scene.fog.color.copy(grey(lerpC(a[7], b[7], f))); stars.material.opacity = W.env.night * (1 - rn);
  const n = W.env.night; if (bldMat) bldMat.emissiveIntensity = n * 1.1; if (lampGlow) { lampGlow.material.opacity = smooth(.15, .6, n); lampPool.material.opacity = smooth(.15, .6, n) * .55; } if (W.lampHead) W.lampHead.emissiveIntensity = smooth(.15, .6, n) * 3;
  renderer.toneMappingExposure = 1.05 + n * .25; };
W.setRain = function (v) { W.env.rain = v; if (rainObj) rainObj.visible = v > .05; W.setTime(W.env.tod); };

/* ---------------- terrain (hills north/west, beach + sea south, harbour east) ---------------- */
function noise2(x, z) { return Math.sin(x * .021 + Math.sin(z * .013) * 2) * Math.cos(z * .017 + Math.sin(x * .011)) ; }
W.terrainH = function (x, z) { const B = C.BOUNDS;
  if (x > B.x0 - 8 && x < B.x1 + 8 && z > B.z0 - 8 && z < 250) return 0;
  let h = 0; const dn = Math.max(0, B.z0 - 8 - z), dw = Math.max(0, B.x0 - 8 - x);
  h += Math.pow(Math.min(1, dn / 160), 1.3) * (38 + 22 * noise2(x, z)) + Math.pow(Math.min(1, dw / 160), 1.3) * (30 + 18 * noise2(z, x));
  if (z >= 250) { const s = z - 250; h = Math.min(h, .05 - s * .045); if (x > 262) h = Math.min(h, -3); }
  if (x > B.x1 + 8 && z > B.z0 - 8) h = Math.min(h, x < 262 ? 0 : -4);
  return h; };
function buildGround() {
  const S = 1500, N = 150, g = new T.PlaneGeometry(S, S, N, N); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = [];
  const grass = new T.Color(0x6f9a4a), dark = new T.Color(0x4e7a3a), sand = new T.Color(0xe6d3a3), wet = new T.Color(0xb59e70), conc = new T.Color(0xb9b6ac);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), h = W.terrainH(x, z); p.setY(i, h); let c;
    if (z >= 247 && h < 1) c = h < SEA_Y + .3 ? wet : sand; else if (x > C.BOUNDS.x1 + 6 && z > C.BOUNDS.z0 - 8 && h < .5) c = conc; else if (h > 4) c = grass.clone().lerp(dark, C.clamp(h / 40 + noise2(x * 3, z * 3) * .2, 0, 1)); else c = grass;
    col.push(c.r, c.g, c.b); }
  g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); m.position.y = -.02; m.receiveShadow = true; scene.add(m);
  // hill-side houses (simple, far away) for a lived-in skyline
  const hb = new GB(), r = C.rng(11), pal = [0xf2e6d0, 0xf4c7a8, 0xe9d7a0, 0xcfe0e6, 0xffffff];
  for (let k = 0; k < 120; k++) { const north = k < 80; const x = north ? -300 + r() * 600 : -270 - r() * 130, z = north ? -205 - r() * 120 : -180 + r() * 420; const h = W.terrainH(x, z); if (h < 2) continue;
    const w = 5 + r() * 5, d = 5 + r() * 4, hh = 3.5 + r() * 3; const c = new T.Color(pal[Math.floor(r() * pal.length)]); hb.box(x, h - 2, z, x + w, h + hh, z + d, c, null, true);
    const rc = new T.Color(0xb5553a); hb.quad([x - .4, h + hh, z + d + .4], [x + w + .4, h + hh, z + d + .4], [x + w / 2, h + hh + 2, z + d / 2], [x + w / 2, h + hh + 2, z + d / 2], null, rc);
    hb.quad([x + w + .4, h + hh, z - .4], [x - .4, h + hh, z - .4], [x + w / 2, h + hh + 2, z + d / 2], [x + w / 2, h + hh + 2, z + d / 2], null, rc); }
  const hm = new T.Mesh(hb.geo(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); scene.add(hm);
}

/* ---------------- roads + sidewalks ---------------- */
let roadMat, xMat;
function buildRoads() {
  const XS = C.XS, ZS = C.ZS, hw = C.ROAD_HW, rg = new GB(), xg = new GB(), sw = new GB(), curb = new GB(), white = new T.Color(1, 1, 1);
  const L = 14; // texture covers 14 m along
  for (const X of XS) for (let j = 0; j < ZS.length - 1; j++) { const z0 = ZS[j] + hw, z1 = ZS[j + 1] - hw, v = (z1 - z0) / L; rg.quad([X - hw, .03, z1], [X + hw, .03, z1], [X + hw, .03, z0], [X - hw, .03, z0], [1, v, 0, v, 0, 0, 1, 0], white); }
  for (const Z of ZS) for (let i = 0; i < XS.length - 1; i++) { const x0 = XS[i] + hw, x1 = XS[i + 1] - hw, v = (x1 - x0) / L; rg.quad([x0, .03, Z + hw], [x1, .03, Z + hw], [x1, .03, Z - hw], [x0, .03, Z - hw], [0, 0, 0, v, 1, v, 1, 0], white); }
  for (const X of XS) for (const Z of ZS) xg.quad([X - hw, .035, Z + hw], [X + hw, .035, Z + hw], [X + hw, .035, Z - hw], [X - hw, .035, Z - hw], null, white);
  // sidewalks: one paved slab per block ring (flat) + curbs
  const pave = new T.Color(0xcfc8b8), park = new T.Color(0x78a94e), sandC = new T.Color(0xe8d6a6), plaza = new T.Color(0xd8cdb6);
  for (const b of W.city.blocks) { const x0 = C.XS[b.i] + hw, x1 = C.XS[b.i + 1] - hw, z0 = C.ZS[b.j] + hw, z1 = C.ZS[b.j + 1] - hw;
    sw.quad([x0, .045, z1], [x1, .045, z1], [x1, .045, z0], [x0, .045, z0], [0, 0, (x1 - x0) / 3, 0, (x1 - x0) / 3, (z1 - z0) / 3, 0, (z1 - z0) / 3], pave);
    const inner = b.park ? park : b.beach ? plaza : b.dist === "Downtown" ? plaza : new T.Color(0x8fb060);
    sw.quad([x0 + 3, .05, z1 - 3], [x1 - 3, .05, z1 - 3], [x1 - 3, .05, z0 + 3], [x0 + 3, .05, z0 + 3], [0, 0, 1, 0, 1, 1, 0, 1].map(v => v * 0), inner);
    const cc = new T.Color(0xe9e4d6); curb.box(x0, 0, z0, x1, .14, z0 + .25, cc, null, true); curb.box(x0, 0, z1 - .25, x1, .14, z1, cc, null, true); curb.box(x0, 0, z0, x0 + .25, .14, z1, cc, null, true); curb.box(x1 - .25, 0, z0, x1, .14, z1, cc, null, true); }
  // beach promenade south of Beach Boulevard
  sw.quad([-262, .045, 252], [262, .045, 252], [262, .045, 247], [-262, .045, 247], [0, 0, 1, 0, 1, 1, 0, 1].map(v => v * 0), pave);
  // road texture (asphalt + markings)
  const mk = (lines) => canvasTex(256, 256, (g) => { g.fillStyle = "#4a4c50"; g.fillRect(0, 0, 256, 256); const r = C.rng(lines ? 3 : 4); for (let i = 0; i < 2600; i++) { const v = 60 + r() * 40; g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(r() * 256, r() * 256, 1.5, 1.5); }
    if (lines) { g.fillStyle = "#e9e5d8"; g.fillRect(8, 0, 5, 256); g.fillRect(243, 0, 5, 256); g.fillStyle = "#e8b52c"; g.fillRect(122, 0, 4, 256); g.fillRect(130, 0, 4, 256); } });
  const rt = mk(true), xt = mk(false); rt.wrapS = rt.wrapT = T.RepeatWrapping; rt.anisotropy = 4;
  if (window.CPT && CPT.asphalt) { const A = new Image(); pend(); A.onload = () => { for (const [t, lines] of [[rt, true], [xt, false]]) { const g = t.image.getContext("2d"); g.globalAlpha = .9; for (let y = 0; y < 256; y += 128) for (let x = 0; x < 256; x += 128) g.drawImage(A, x, y, 128, 128); g.globalAlpha = 1; g.fillStyle = "rgba(40,40,44,.35)"; g.fillRect(0, 0, 256, 256);
      if (lines) { g.fillStyle = "#e9e5d8"; g.fillRect(8, 0, 5, 256); g.fillRect(243, 0, 5, 256); g.fillStyle = "#e8b52c"; g.fillRect(122, 0, 4, 256); g.fillRect(130, 0, 4, 256); } t.needsUpdate = true; } done(); }; A.onerror = done; A.src = CPT.asphalt; }
  roadMat = new T.MeshStandardMaterial({ map: rt, roughness: .85, metalness: 0 }); xMat = new T.MeshStandardMaterial({ map: xt, roughness: .85, metalness: 0 });
  const swt = canvasTex(128, 128, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.stroke(); });
  swt.wrapS = swt.wrapT = T.RepeatWrapping;
  const add = (gb, mat) => { const m = new T.Mesh(gb.geo(), mat); m.receiveShadow = true; scene.add(m); return m; };
  add(rg, roadMat); add(xg, xMat); add(sw, new T.MeshLambertMaterial({ vertexColors: true, map: swt })); add(curb, new T.MeshLambertMaterial({ vertexColors: true }));
  // zebra crossings near downtown junctions
  const zb = new GB(); for (const X of C.XS) for (const Z of C.ZS) { if (Math.abs(X) > 130 || Math.abs(Z) > 130) continue; for (let s = -5; s <= 5; s += 1.6) { zb.quad([X + s - .5, .04, Z - hw - .4], [X + s + .5, .04, Z - hw - .4], [X + s + .5, .04, Z - hw - 3], [X + s - .5, .04, Z - hw - 3], null, white); zb.quad([X - hw - .4, .04, Z + s + .5], [X - hw - .4, .04, Z + s - .5], [X - hw - 3, .04, Z + s - .5], [X - hw - 3, .04, Z + s + .5], null, white); } }
  add(zb, new T.MeshLambertMaterial({ color: 0xe9e5d8 }));
}
W.setWet = function (w) { W.env.wet = w; roadMat.roughness = xMat.roughness = .85 - w * .6; roadMat.metalness = xMat.metalness = w * .25; roadMat.envMapIntensity = xMat.envMapIntensity = .5 + w * 1.5; };

/* ---------------- buildings (one merged mesh, window atlas, lit at night) ---------------- */
function buildBuildings() {
  const bay = 4, floor = 3.4, A = 8; const walls = new GB(), roofs = new GB(), tiles = new GB(), r = C.rng(21);
  const PAL = { tower: [0x9fc3d6, 0xd9d2c0, 0xe8e2d4, 0xb7d3cf, 0xf0d9c0, 0xc9d6e2, 0xe2b9a4], house: [0xf6e7cf, 0xf5c9ad, 0xe9d89f, 0xcfe6e2, 0xffffff, 0xf3b9a0, 0xd9e8c4, 0xbfdbe9], cafe: [0xf2d77e, 0x8fbfe0, 0x7fc8c0, 0xf6e7c8, 0xf5c09a, 0xe9c46a, 0xa8d5e2], warehouse: [0x8fa3ad, 0x9fb6a6, 0xb7a58f, 0x7d95a6] };
  const wuv = (seed) => (face, w, h) => { if (face >= 4) return [0, 0, 0, 0, 0, 0, 0, 0]; const u0 = (seed * 3 % A) / A, v0 = 0, u1 = u0 + w / bay / A, v1 = h / floor / A; return [u0, v0, u1, v0, u1, v1, u0, v1]; };
  W.city.boxes.forEach((b, k) => { const pal = PAL[b.kind] || PAL.house, col = new T.Color(pal[Math.floor(r() * pal.length)]), h = b.h;
    walls.box(b.x0, 0, b.z0, b.x1, h, b.z1, col, wuv(k), true);
    if (b.kind === "cafe") { // seafront shopfronts: flat roof + parapet, striped awning, balconies (concept look)
      const rc = new T.Color(0xe8dcc4); roofs.box(b.x0 - .2, h, b.z0 - .2, b.x1 + .2, h + .9, b.z1 + .2, rc, null, true);
      const aw = new T.Color([0x2a8fa0, 0xe86a5a, 0xe0b040, 0x3a7fb8, 0xd98aa0][k % 5]); tiles.quad([b.x0 + .3, 3.0, b.z1 + 2.6], [b.x1 - .3, 3.0, b.z1 + 2.6], [b.x1 - .3, 4.1, b.z1], [b.x0 + .3, 4.1, b.z1], null, aw);
      tiles.quad([b.x0 + .3, 2.7, b.z1 + 2.6], [b.x1 - .3, 2.7, b.z1 + 2.6], [b.x1 - .3, 3.0, b.z1 + 2.6], [b.x0 + .3, 3.0, b.z1 + 2.6], null, new T.Color(0xffffff));
      const rail = new T.Color(0x2b2f36); for (let y = 6.8; y < h - 2; y += 3.4) for (let x = b.x0 + 1.5; x + 2.6 < b.x1 - 1; x += 4) { roofs.box(x, y, b.z1, x + 2.6, y + .15, b.z1 + 1, new T.Color(0xe9e4d6), null, false); roofs.box(x, y + .15, b.z1 + .9, x + 2.6, y + 1.05, b.z1 + 1, rail, null, true); }
    } else if (b.kind === "house") { const rc = new T.Color([0xb4553a, 0xc0653f, 0x9c4a33][k % 3]), e = .5, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, rh = Math.min(3.2, (b.x1 - b.x0) * .25);
      const p0 = [b.x0 - e, h, b.z0 - e], p1 = [b.x1 + e, h, b.z0 - e], p2 = [b.x1 + e, h, b.z1 + e], p3 = [b.x0 - e, h, b.z1 + e], ta = [cx - (b.x1 - b.x0) * .2, h + rh, cz], tb = [cx + (b.x1 - b.x0) * .2, h + rh, cz];
      tiles.quad(p3, p2, tb, ta, null, rc); tiles.quad(p1, p0, ta, tb, null, rc); tiles.quad(p0, p3, ta, ta, null, rc); tiles.quad(p2, p1, tb, tb, null, rc);
    } else { const rc = new T.Color(0x8d8c86); roofs.box(b.x0, h, b.z0, b.x1, h + .5, b.z1, rc, null, true);
      if (b.kind === "tower") { for (let n = 0; n < 2; n++) { const ax = b.x0 + 2 + r() * (b.x1 - b.x0 - 6), az = b.z0 + 2 + r() * (b.z1 - b.z0 - 6); roofs.box(ax, h + .5, az, ax + 2 + r() * 2, h + 2 + r() * 1.5, az + 2 + r() * 2, new T.Color(0xa9a9a2), null, true); } } } });
  // window atlas (8x8 bays): white wall (tinted by vertex colour) + glass; emissive atlas lit at random
  const S = 512, cs = S / A, rr = C.rng(33);
  const map = canvasTex(S, S, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, S, S); for (let y = 0; y < A; y++) for (let x = 0; x < A; x++) { const gx = x * cs, gy = y * cs;
      if (y === A - 1) { g.fillStyle = "#7a5a3a"; g.fillRect(gx + cs * .04, gy + cs * .08, cs * .92, cs * .9); const gr = g.createLinearGradient(0, gy, 0, gy + cs); gr.addColorStop(0, "#f3d29a"); gr.addColorStop(1, "#b9864e"); g.fillStyle = gr; g.fillRect(gx + cs * .1, gy + cs * .16, cs * .8, cs * .8); g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(gx + cs * .12, gy + cs * .18, cs * .22, cs * .7); g.fillStyle = "#5b3b22"; g.fillRect(gx + cs * .48, gy + cs * .16, cs * .04, cs * .8); continue; }
      g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(gx + cs * .26, gy + cs * .14, cs * .48, cs * .66); g.fillStyle = "#f4f2ec"; g.fillRect(gx + cs * .29, gy + cs * .17, cs * .42, cs * .6); g.fillStyle = "#48627a"; g.fillRect(gx + cs * .32, gy + cs * .2, cs * .36, cs * .54);
      g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(gx + cs * .32, gy + cs * .2, cs * .36, cs * .1); g.fillStyle = "#f4f2ec"; g.fillRect(gx + cs * .495, gy + cs * .2, cs * .01, cs * .54);
      if ((x + y * 3) % 4 === 0) { g.fillStyle = "rgba(60,120,110,.85)"; g.fillRect(gx + cs * .14, gy + cs * .17, cs * .13, cs * .6); g.fillRect(gx + cs * .73, gy + cs * .17, cs * .13, cs * .6); }
      g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(gx + cs * .24, gy + cs * .78, cs * .52, cs * .04); } });
  const em = canvasTex(S, S, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, S, S); for (let y = 0; y < A; y++) for (let x = 0; x < A; x++) { if (y === A - 1) { g.fillStyle = "#ffcf88"; g.fillRect(x * cs + cs * .1, y * cs + cs * .16, cs * .8, cs * .8); } else if (rr() < .42) { g.fillStyle = rr() < .7 ? "#ffd59a" : "#cfe6ff"; g.fillRect(x * cs + cs * .32, y * cs + cs * .2, cs * .36, cs * .54); } } });
  map.wrapS = map.wrapT = em.wrapS = em.wrapT = T.RepeatWrapping; map.anisotropy = 4;
  bldMat = new T.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0, vertexColors: true, roughness: .78, metalness: .05 });
  const m = new T.Mesh(walls.geo(), bldMat); m.castShadow = m.receiveShadow = true; scene.add(m);
  const rm = new T.Mesh(roofs.geo(), new T.MeshLambertMaterial({ vertexColors: true })); rm.castShadow = rm.receiveShadow = true; scene.add(rm);
  const tm = new T.Mesh(tiles.geo(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); tm.castShadow = true; scene.add(tm);
}

/* ---------------- sea (animated), harbour, beach ---------------- */
function buildSea() {
  const g = new T.PlaneGeometry(2400, 2400, 80, 80); g.rotateX(-Math.PI / 2);
  seaMat = new T.MeshStandardMaterial({ color: 0x1b7ea0, roughness: .18, metalness: .2, transparent: true, opacity: .93 });
  seaMat.userData.t = { value: 0 };
  seaMat.onBeforeCompile = sh => { sh.uniforms.uT = seaMat.userData.t; sh.vertexShader = "uniform float uT;\n" + sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position; transformed.y += sin(position.x*.08+uT*1.3)*.18 + cos(position.z*.11+uT*1.1)*.16;")
    .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(vec3(-cos(position.x*.08+uT*1.3)*.08*.18*6., 1., sin(position.z*.11+uT*1.1)*.11*.16*6.));"); };
  const m = new T.Mesh(g, seaMat); m.position.set(200, SEA_Y, 500); m.receiveShadow = true; scene.add(m);
}
function boatGeo(len, col, cabin) { const b = new GB(), w = len * .34, hc = new T.Color(col), wc = new T.Color(0xf4f4f0), dc = new T.Color(0x9a7a55);
  const z0 = -len / 2, z1 = len / 2, zt = z1 + len * .12; // hull: box + pointed bow
  b.box(-w / 2, 0, z0, w / 2, .9, z1, hc, null, false); b.quad([w / 2, 0, z1], [0, .2, zt], [0, .9, zt], [w / 2, .9, z1], null, hc); b.quad([0, .2, zt], [-w / 2, 0, z1], [-w / 2, .9, z1], [0, .9, zt], null, hc); b.quad([w / 2, .9, z1], [0, .9, zt], [-w / 2, .9, z1], [-w / 2, .9, z1], null, dc);
  b.box(-w / 2 + .05, .9, z0, w / 2 - .05, .95, z1, dc, null, true);
  if (cabin) b.box(-w * .35, .95, z0 + len * .15, w * .35, 2.1, z0 + len * .55, wc, null, true); else { b.box(-.06, .95, 0, .06, len * 1.1, .12, wc, null, true); b.quad([0, 1.4, .2], [0, len * 1.05, .2], [0, 1.4, len * .42], [0, 1.4, len * .42], null, wc); }
  return b.geo(); }
function buildHarbour() {
  const g = new GB(), wood = new T.Color(0x8b6a48), conc = new T.Color(0xbdb8ac);
  g.box(254, -1.2, -190, 264, .05, 250, conc, null, true); // quay wall
  for (const z of [-140, -60, 20, 100, 180]) g.box(264, -.4, z - 3, 320, .2, z + 3, wood, null, false); // piers
  const r = C.rng(8), cont = [0xc0392b, 0x2a7ab0, 0xe0a91c, 0x3f8f5a, 0xd35400, 0x7f8c8d];
  for (let k = 0; k < 26; k++) { const x = 256 + (k % 2) * 3, z = -180 + Math.floor(k / 2) * 6.5 + (k > 13 ? 160 : 0), lv = r() < .5 ? 1 : 2; for (let l = 0; l < lv; l++) g.box(x - 1.2, l * 2.6, z, x + 1.2, l * 2.6 + 2.5, z + 6, new T.Color(cont[Math.floor(r() * cont.length)]), null, true); }
  // lighthouse at the end of the south pier
  const lh = new T.Group(); for (let s = 0; s < 6; s++) { const c = new T.Mesh(new T.CylinderGeometry(2.2 - s * .2, 2.4 - s * .2, 3, 16), new T.MeshLambertMaterial({ color: s % 2 ? 0xc8352c : 0xf6f3ea })); c.position.y = 1.5 + s * 3; lh.add(c); }
  const lamp = new T.Mesh(new T.CylinderGeometry(1.3, 1.3, 2, 12), new T.MeshStandardMaterial({ color: 0xfff6d0, emissive: 0xffe8a0, emissiveIntensity: .4 })); lamp.position.y = 19; lh.add(lamp); W.lighthouseLamp = lamp.material;
  const cap = new T.Mesh(new T.ConeGeometry(1.8, 2, 12), new T.MeshLambertMaterial({ color: 0x333a44 })); cap.position.y = 21; lh.add(cap); lh.position.set(322, 0, 180); scene.add(lh);
  // cranes
  for (const z of [-100, 60]) { const cr = new GB(), y = new T.Color(0xe0a91c); cr.box(256, 0, z, 257.2, 26, z + 1.2, y, null, true); cr.box(260, 0, z, 261.2, 26, z + 1.2, y, null, true); cr.box(240, 26, z - .3, 300, 27.4, z + 1.5, y, null, false); cr.box(256, 24, z - .3, 261.2, 26, z + 1.5, y, null, false); const m = new T.Mesh(cr.geo(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; scene.add(m); }
  const m = new T.Mesh(g.geo(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = true; scene.add(m);
  W.boats = []; const cols = [0xffffff, 0x2a7ab0, 0xc0392b, 0xf5c542, 0x1d3557, 0xffffff, 0x2aa3b8, 0xffffff];
  for (let k = 0; k < 9; k++) { const len = 6 + r() * 6, geo = boatGeo(len, cols[k % cols.length], k % 3 !== 0), bm = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); bm.castShadow = true;
    const pz = [-140, -60, 20, 100, 180][k % 5] + (k < 5 ? 7 : -7); bm.position.set(272 + r() * 36, SEA_Y, pz); bm.rotation.y = Math.PI / 2 + (r() - .5) * .3; bm.userData.ph = r() * 6; scene.add(bm); W.boats.push(bm); }
  // two boats sailing off the beach
  for (let k = 0; k < 3; k++) { const bm = new T.Mesh(boatGeo(7 + k * 2, 0xffffff, k === 1), new T.MeshLambertMaterial({ vertexColors: true })); bm.position.set(-150 + k * 140, SEA_Y, 340 + k * 25); bm.rotation.y = Math.PI / 2; bm.userData.ph = k; bm.userData.sail = 1; scene.add(bm); W.boats.push(bm); }
}
function buildBeach() { // umbrellas, loungers, lifeguard hut
  const g = new GB(), r = C.rng(14), cols = [0xff6f5e, 0x2aa3b8, 0xf5c542, 0xffffff, 0x7fd0d6];
  for (let k = 0; k < 34; k++) { const x = -240 + k * 14 + r() * 6, z = 256 + r() * 9, c = new T.Color(cols[k % cols.length]); g.box(x - .05, 0, z - .05, x + .05, 2.4, z + .05, new T.Color(0xeeeeee), null, true);
    for (let s = 0; s < 8; s++) { const a0 = s / 8 * 6.283, a1 = (s + 1) / 8 * 6.283, cc = s % 2 ? c : new T.Color(0xffffff); g.quad([x, 2.7, z], [x + Math.cos(a0) * 1.6, 2.2, z + Math.sin(a0) * 1.6], [x + Math.cos(a1) * 1.6, 2.2, z + Math.sin(a1) * 1.6], [x, 2.7, z], null, cc); }
    if (r() < .6) g.box(x + .6, 0, z + .4, x + 1.3, .35, z + 2.3, new T.Color(0xffffff), null, true); }
  g.box(30, 0, 262, 33, 3, 265, new T.Color(0xc8352c), null, true); g.box(29.6, 3, 261.6, 33.4, 3.3, 265.4, new T.Color(0xffffff), null, true);
  const m = new T.Mesh(g.geo(), new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })); m.castShadow = true; scene.add(m);
}

/* ---------------- vegetation: palms (procedural), CC0 tree impostors ---------------- */
function palmGeo() { const g = new GB(), tr = new T.Color(0x9b7b55), lf = new T.Color(0x3f8a3a), lf2 = new T.Color(0x56a046); let px = 0, py = 0;
  for (let s = 0; s < 6; s++) { const y0 = s * 1.3, y1 = y0 + 1.3, x0 = Math.pow(s / 6, 2) * .8, x1 = Math.pow((s + 1) / 6, 2) * .8, r0 = .26 - s * .022, r1 = r0 - .022;
    for (let a = 0; a < 6; a++) { const a0 = a / 6 * 6.283, a1 = (a + 1) / 6 * 6.283; g.quad([x0 + Math.cos(a1) * r0, y0, Math.sin(a1) * r0], [x0 + Math.cos(a0) * r0, y0, Math.sin(a0) * r0], [x1 + Math.cos(a0) * r1, y1, Math.sin(a0) * r1], [x1 + Math.cos(a1) * r1, y1, Math.sin(a1) * r1], null, tr); } px = x1; py = y1; }
  for (let f = 0; f < 9; f++) { const a = f / 9 * 6.283 + .3, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, c = f % 2 ? lf : lf2; let prev = [px, py, 0];
    for (let s = 1; s <= 4; s++) { const t = s / 4, L = 3.4 * t, y = py + Math.sin(t * 2.2) * 1.1 - t * t * 1.6, w = .55 * Math.sin(t * 3.0) + .12, cur = [px + dx * L, y, dz * L], pw = .55 * Math.sin((s - 1) / 4 * 3.0) + .12;
      g.quad([prev[0] - sx * pw, prev[1], prev[2] - sz * pw], [cur[0] - sx * w, cur[1], cur[2] - sz * w], [cur[0] + sx * w, cur[1], cur[2] + sz * w], [prev[0] + sx * pw, prev[1], prev[2] + sz * pw], null, c); prev = cur; } }
  return g.geo(); }
function impMaterial(tex) { // camera-facing (cylindrical) billboard (Wiperlight pipeline)
  const m = new T.MeshLambertMaterial({ map: tex, alphaTest: .5, side: T.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace("#include <beginnormal_vertex>", `vec3 ipW = instanceMatrix[3].xyz; vec2 cdir = cameraPosition.xz - ipW.xz; cdir = cdir / max(length(cdir), 1e-3);
      vec3 nW = normalize(vec3(cdir.x, .5, cdir.y)); vec3 objectNormal = transpose(mat3(instanceMatrix)) * nW;`)
      .replace("#include <project_vertex>", `float isc = length(instanceMatrix[0].xyz); vec3 rgt = vec3(-cdir.y, 0., cdir.x);
      vec3 wpos = ipW + rgt * transformed.x * isc + vec3(0., transformed.y * isc, 0.);
      vec4 mvPosition = modelViewMatrix * vec4(wpos, 1.0); gl_Position = projectionMatrix * mvPosition;
      #ifdef USE_MAP
      { float hv = step(0., instanceMatrix[0].x), fl = step(0., instanceMatrix[0].z); float uu = mix(vMapUv.x, 1. - vMapUv.x, fl); vMapUv.x = (uu + hv) * .5; }
      #endif`);
  }; m.customProgramCacheKey = () => "imp1"; return m; }
W.treeSpots = [];
function buildVegetation() {
  const r = C.rng(19), palms = [], trees = { stonepine: [], oak: [], bush: [], cherry: [], greenmaple: [] }, hw = C.ROAD_HW;
  const freeOf = (x, z, rad) => !C.collide(W.city, x, z, rad).hit && !W.HIDES.some(h => Math.hypot(h.x - x, h.z - z) < 14);
  // palms on Beach Boulevard + the promenade + harbour road
  for (let x = -244; x <= 244; x += 12) { palms.push([x + r() * 2, 249.5, r() * 6.28, .9 + r() * .3]); if (r() < .7) palms.push([x + 6 + r() * 2, 262 + r() * 10, r() * 6.28, .8 + r() * .4]); }
  for (let z = -170; z <= 230; z += 16) palms.push([C.XS[C.XS.length - 1] + 8.6, z + r() * 3, r() * 6.28, .9 + r() * .3]);
  for (const X of [-60, 0, 60]) for (let z = -170; z <= 230; z += 20) { if (C.ZS.some(Z => Math.abs(Z - z) < 12)) continue; palms.push([X + 8.4, z, r() * 6.28, .85 + r() * .3]); palms.push([X - 8.4, z + 10, r() * 6.28, .85 + r() * .3]); }
  // park + yard trees
  for (const b of W.city.blocks) { const want = b.park ? 26 : b.dist === "Downtown" ? 0 : b.beach ? 4 : 7; let got = 0;
    for (let k = 0; k < want * 4 && got < want; k++) { const x = b.x0 + 2 + r() * (b.x1 - b.x0 - 4), z = b.z0 + 2 + r() * (b.z1 - b.z0 - 4); if (!freeOf(x, z, 2.2)) continue; got++;
      if (b.beach) { palms.push([x, z, r() * 6.28, .8 + r() * .3]); continue; } const kind = b.park ? ["oak", "stonepine", "bush", "cherry", "greenmaple"][Math.floor(r() * 5)] : b.dist === "Old Hill" ? ["stonepine", "oak", "bush"][Math.floor(r() * 3)] : ["bush", "greenmaple", "cherry", "stonepine"][Math.floor(r() * 4)];
      trees[kind].push([x, 0, z, r() * 6.28, kind === "bush" ? 1.6 + r() * .8 : 6 + r() * 4]); W.treeSpots.push([x, z]); } }
  // pink cherry blossom avenue on the Old Hill road (like a spring street)
  for (let x = -236; x <= 236; x += 11) { if (C.XS.some(X => Math.abs(X - x) < 11)) continue; for (const s of [-1, 1]) trees.cherry.push([x + r() * 2, 0, -180 + s * 9.6, r() * 6.28, 5.5 + r() * 2]); }
  // hills: forest
  for (let k = 0; k < 420; k++) { const north = k < 300, x = north ? -420 + r() * 840 : -270 - r() * 200, z = north ? -200 - r() * 200 : -190 + r() * 430, h = W.terrainH(x, z); if (h < 1.5) continue; trees[r() < .6 ? "stonepine" : "oak"].push([x, h - .3, z, r() * 6.28, 7 + r() * 5]); }
  const pg = palmGeo(), pm = new T.InstancedMesh(pg, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), palms.length), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  palms.forEach((p, i) => { Q.setFromAxisAngle(Y, p[2]); S.setScalar(p[3]); P.set(p[0], 0, p[1]); M.compose(P, Q, S); pm.setMatrixAt(i, M); }); pm.castShadow = true; scene.add(pm);
  // trunk colliders for street palms are skipped (they sit on the sidewalk edge); park trees collide softly
  W.vegHi = new T.Group(); scene.add(W.vegHi);
  const P0 = window.CPP && CPP.imp; if (P0) for (const name in trees) { const list = trees[name], d = P0[name]; if (!d || !list.length) continue;
    const tex = imgTex("data:image/webp;base64," + d.img, true); tex.anisotropy = 2; const geo = new T.PlaneGeometry(d.w / d.h, 1); geo.translate(0, .5, 0);
    const im = new T.InstancedMesh(geo, impMaterial(tex), list.length); im.frustumCulled = false; list.forEach((t, i) => { Q.setFromAxisAngle(Y, t[3]); S.setScalar(t[4]); P.set(t[0], t[1], t[2]); M.compose(P, Q, S); im.setMatrixAt(i, M); }); im.castShadow = true; scene.add(im); }
}

/* ---------------- street lamps (CC0 Mint cast-iron lamp) + night glow ---------------- */
function buildLamps() { const spots = [], hw = C.ROAD_HW;
  for (const X of C.XS) for (let z = C.ZS[0] + 15; z < C.ZS[C.ZS.length - 1]; z += 30) { if (C.ZS.some(Z => Math.abs(Z - z) < 11)) continue; spots.push([X + hw + 1.1, z, -Math.PI / 2]); spots.push([X - hw - 1.1, z + 15, Math.PI / 2]); }
  for (const Z of C.ZS) for (let x = C.XS[0] + 15; x < C.XS[C.XS.length - 1]; x += 30) { if (C.XS.some(X => Math.abs(X - x) < 11)) continue; spots.push([x, Z + hw + 1.1, Math.PI]); if (Z !== 240) spots.push([x + 15, Z - hw - 1.1, 0]); }
  W.lampSpots = spots; const d = window.CPP && CPP.lamp, M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), Y = new T.Vector3(0, 1, 0); let k = 4.2, gy = 3.4;
  if (d) { const geo = decodeGeo(d.lod0), bb = d.bbox, H = bb[1][1] - bb[0][1]; k = 4.6 / H; gy = 3.32 / 3.87 * 4.6;
    const map = imgTex("data:image/jpeg;base64," + d.base, false), nrm = d.nrm ? imgTex("data:image/jpeg;base64," + d.nrm, false) : null; if (nrm) nrm.colorSpace = T.NoColorSpace;
    const mat = new T.MeshStandardMaterial({ map, normalMap: nrm, roughness: .55, metalness: .4, emissive: 0xffd9a0, emissiveIntensity: 0 }); W.lampHead = mat;
    const im = new T.InstancedMesh(geo, mat, spots.length); spots.forEach((s, i) => { Q.setFromAxisAngle(Y, s[2]); S.setScalar(k); P.set(s[0], 0, s[1]); M.compose(P, Q, S); im.setMatrixAt(i, M); }); im.castShadow = true; scene.add(im); }
  const gp = []; spots.forEach(s => gp.push(s[0], gy, s[1])); const gg = new T.BufferGeometry(); gg.setAttribute("position", new T.Float32BufferAttribute(gp, 3));
  lampGlow = new T.Points(gg, new T.PointsMaterial({ map: WARM_GLOW, size: 3.2, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, fog: false })); scene.add(lampGlow);
  const pool = new T.PlaneGeometry(9, 9); pool.rotateX(-Math.PI / 2); lampPool = new T.InstancedMesh(pool, new T.MeshBasicMaterial({ map: WARM_GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }), spots.length);
  spots.forEach((s, i) => { M.makeTranslation(s[0] - Math.sin(s[2]) * 2.2, .07, s[1] - Math.cos(s[2]) * 2.2); lampPool.setMatrixAt(i, M); }); scene.add(lampPool); }

/* ---------------- hide-out carports (police escape) ---------------- */
function buildHides() { const g = new GB(), post = new T.Color(0x4d5866), roof = new T.Color(0x2a7ab0);
  for (const h of W.HIDES) { for (const [dx, dz] of [[-5, -4], [5, -4], [-5, 4], [5, 4]]) g.box(h.x + dx - .2, 0, h.z + dz - .2, h.x + dx + .2, 3.4, h.z + dz + .2, post, null, true); g.box(h.x - 6, 3.4, h.z - 5, h.x + 6, 3.8, h.z + 5, roof, null, false); }
  const m = new T.Mesh(g.geo(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = true; scene.add(m);
  W.hideMarks = W.HIDES.map(h => { const s = new T.Sprite(new T.SpriteMaterial({ map: BLUE_GLOW, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .0 })); s.scale.set(10, 10, 1); s.position.set(h.x, 4.5, h.z); scene.add(s); return s; }); }

/* ---------------- rain ---------------- */
function buildRain() { const N = 1600, p = new Float32Array(N * 6), r = C.rng(2); for (let i = 0; i < N; i++) { const x = (r() - .5) * 60, y = r() * 30, z = (r() - .5) * 60; p.set([x, y, z, x + .05, y + .9, z + .05], i * 6); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); rainObj = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xaab8c8, transparent: true, opacity: .45, depthWrite: false })); rainObj.frustumCulled = false; rainObj.visible = false; scene.add(rainObj); }

/* ---------------- cars: licensed models (CPM), Kenney low-poly (CPK), repaint ---------------- */
const MODELS = {}; let pmremEnv = null;
function envCube() { const face = (kind) => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
    if (kind === "py") { g.fillStyle = "#e8f2ff"; g.fillRect(0, 0, 64, 64); } else if (kind === "ny") { g.fillStyle = "#2a2b2e"; g.fillRect(0, 0, 64, 64); }
    else { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, "#9cc8ee"); l.addColorStop(.46, "#f4f6f8"); l.addColorStop(.5, "#6f7378"); l.addColorStop(1, "#303236"); g.fillStyle = l; g.fillRect(0, 0, 64, 64); } return c; };
  const E = new T.CubeTexture([face("px"), face("nx"), face("py"), face("ny"), face("pz"), face("nz")]); E.needsUpdate = true; return E; }
function modelEnv() { if (W.envMap) return W.envMap; if (!pmremEnv) { try { const pm = new T.PMREMGenerator(renderer); pmremEnv = pm.fromCubemap(envCube()).texture; pm.dispose(); } catch (e) { pmremEnv = envCube(); } } return pmremEnv; }
function loadModel(name, cb) { const m = MODELS[name]; if (m && m.ready) return cb && cb(m);
  if (m) { if (cb) m.cbs.push(cb); return; } const e = MODELS[name] = { cbs: cb ? [cb] : [], ready: false }; pend();
  const go = () => { const d = window.CPM && window.CPM[name]; if (!d) { done(); return; } e.geo = decodeGeo(d); e.d = d; let left = 4; const img = {}; const fin = () => { if (--left) return; e.img = img; e.ready = true; e.cbs.forEach(f => f(e)); e.cbs = []; done(); };
    for (const k of ["base", "nrm", "mr", "mask"]) { const im = new Image(); im.onload = fin; im.onerror = fin; im.src = "data:image/" + (k === "mask" ? "png" : "jpeg") + ";base64," + d[k]; img[k] = im; } };
  if (window.CPM && window.CPM[name]) go(); else { const sc = document.createElement("script"); sc.src = "models/" + name + ".js"; sc.onload = go; sc.onerror = done; document.head.appendChild(sc); } }
W.loadModel = loadModel;
function paintedMap(m, hex) { const key = "map_" + (hex || "factory"); if (m[key]) return m[key]; const W0 = q.level === "low" ? 512 : 1024, c = document.createElement("canvas"); c.width = c.height = W0; const g = c.getContext("2d");
  g.drawImage(m.img.base, 0, 0, W0, W0);
  if (hex) { const id = g.getImageData(0, 0, W0, W0), a = id.data, mc = document.createElement("canvas"); mc.width = mc.height = W0; const mg = mc.getContext("2d"); mg.drawImage(m.img.mask, 0, 0, W0, W0); const md = mg.getImageData(0, 0, W0, W0).data;
    const col = new T.Color(hex), pr = col.r * 255, pg = col.g * 255, pb = col.b * 255, lr = m.d.lref || .7;
    for (let i = 0; i < a.length; i += 4) { const k = md[i] / 255; if (k < .02) continue; const L = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255 / lr, sh = Math.min(1.35, L);
      a[i] = a[i] * (1 - k) + Math.min(255, pr * sh) * k; a[i + 1] = a[i + 1] * (1 - k) + Math.min(255, pg * sh) * k; a[i + 2] = a[i + 2] * (1 - k) + Math.min(255, pb * sh) * k; } g.putImageData(id, 0, 0); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; m[key] = t; return t; }
function modelMats(m, hex) { const low = q.level === "low"; const key = (low ? "lo_" : "hi_") + (hex || "f"); if (m[key]) return m[key]; const map = paintedMap(m, hex);
  let mt; if (low) mt = new T.MeshLambertMaterial({ map });
  else { if (!m.nrmT) { m.nrmT = new T.Texture(m.img.nrm); m.nrmT.flipY = false; m.nrmT.needsUpdate = true; m.mrT = new T.Texture(m.img.mr); m.mrT.flipY = false; m.mrT.needsUpdate = true; }
    mt = new T.MeshPhysicalMaterial({ map, normalMap: m.nrmT, roughnessMap: m.mrT, metalnessMap: m.mrT, metalness: .35, roughness: .8, envMap: modelEnv(), envMapIntensity: 1.35, clearcoat: hex ? 1 : .5, clearcoatRoughness: .05 }); }
  m[key] = mt; return mt; }
const KEN = {}; function kenney(name) { if (KEN[name]) return KEN[name]; const d = window.CPK && CPK[name]; if (!d) return null; const geo = decodeGeo(d); const tex = imgTex(d.tex.startsWith("data:") ? d.tex : "data:image/png;base64," + d.tex, false); tex.magFilter = T.NearestFilter;
  KEN[name] = { geo, d, mats: {} }; KEN[name].tex = tex; return KEN[name]; }
W.loadTraffic = function (cb) { if (window.CPK) return cb && cb(); pend(); const sc = document.createElement("script"); sc.src = "models/traffic.js"; sc.onload = () => { done(); cb && cb(); }; sc.onerror = done; document.head.appendChild(sc); };
W.loadProps = function (cb) { let left = 2; pend(); const fin = () => { if (--left) return; done(); cb && cb(); }; for (const n of ["props", "lamp"]) { const sc = document.createElement("script"); sc.src = "models/" + n + ".js"; sc.onload = fin; sc.onerror = fin; document.head.appendChild(sc); } };
const MODEL_LEN = { redsports: 4.45, taxi: 4.6, hatch: 4.1, yellowsports: 4.5, police: 4.7, pickup: 4.9, woodwagon: 5.0, boxyhatch: 4.0, boxywagon: 4.8, hatch70: 3.8, k_suv: 4.6, k_hatch: 4.1, k_sedan: 4.4, k_van: 5.0 };
W.MODEL_LEN = MODEL_LEN;
// a car = Group: body (model), tail/brake light sprites, head-light sprites. Forward = +z (heading 0).
W.makeCar = function (model, hex, opt) { opt = opt || {}; const g = new T.Group(), len = opt.len || MODEL_LEN[model] || 4.4; g.userData = { model, len, hex, w: 1.8, h: 1.4 };
  const lights = (w, h) => { const mk = (tex, x, y, z, s) => { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .9 })); sp.position.set(x, y, z); sp.scale.set(s, s, 1); g.add(sp); return sp; };
    g.userData.tail = [mk(RED_GLOW, -w * .36, h * .5, -len / 2 - .05, .55), mk(RED_GLOW, w * .36, h * .5, -len / 2 - .05, .55)];
    g.userData.head = [mk(WHITE_GLOW, -w * .34, h * .46, len / 2 + .05, .5), mk(WHITE_GLOW, w * .34, h * .46, len / 2 + .05, .5)];
    if (opt.police) { g.userData.siren = [mk(RED_GLOW, -.3, h + .12, -.1, .8), mk(BLUE_GLOW, .3, h + .12, -.1, .8)]; } };
  const place = (mesh, bb) => { const L0 = bb[1][2] - bb[0][2], k = len / L0; mesh.scale.setScalar(k); mesh.position.y = -bb[0][1] * k; g.userData.w = (bb[1][0] - bb[0][0]) * k; g.userData.h = (bb[1][1] - bb[0][1]) * k; mesh.castShadow = true; mesh.receiveShadow = false; g.add(mesh); g.userData.body = mesh; };
  if (model.startsWith("k_")) { const K = kenney(model); if (K) { const key = hex || "f"; if (!K.mats[key]) { K.mats[key] = new T.MeshLambertMaterial({ map: K.tex, color: hex ? new T.Color(hex).lerp(new T.Color(1, 1, 1), .35) : 0xffffff }); } place(new T.Mesh(K.geo, K.mats[key]), K.d.bbox); } lights(g.userData.w, g.userData.h); return g; }
  // placeholder box until the licensed model is decoded
  const ph = new T.Mesh(new T.BoxGeometry(1.8, 1.2, len), new T.MeshLambertMaterial({ color: hex || 0x777777 })); ph.position.y = .6; g.add(ph); g.userData.body = ph;
  lights(1.8, 1.3);
  loadModel(model, (m) => { if (!g.parent && !opt.keep) { /* still attach for later use */ } g.remove(ph); ph.geometry.dispose(); const mesh = new T.Mesh(m.geo, modelMats(m, hex)); place(mesh, m.d.bbox);
    const w = g.userData.w, h = g.userData.h; g.userData.tail.forEach((s, i) => s.position.set((i ? 1 : -1) * w * .36, h * .52, -len / 2 - .03)); g.userData.head.forEach((s, i) => s.position.set((i ? 1 : -1) * w * .34, h * .45, len / 2 + .03)); if (g.userData.siren) g.userData.siren.forEach((s, i) => s.position.set((i ? .3 : -.3), h + .1, -.1)); g.userData.ready = true; });
  return g; };
W.repaint = function (g, hex) { const m = MODELS[g.userData.model]; if (!m || !m.ready || !g.userData.body) return; g.userData.body.material = modelMats(m, hex); g.userData.hex = hex; };
W.carLights = function (g, brake, night, t) { const u = g.userData; if (!u.tail) return; const s = brake ? .95 : .5 + night * .25; u.tail.forEach(sp => { sp.scale.set(s, s, 1); sp.material.opacity = brake ? 1 : .55 + night * .4; });
  u.head.forEach(sp => { const hs = .35 + night * .6; sp.scale.set(hs, hs, 1); sp.material.opacity = .25 + night * .75; });
  if (u.siren) { const a = Math.sin(t * 14) > 0; u.siren[0].material.opacity = a ? 1 : .1; u.siren[1].material.opacity = a ? .1 : 1; } };

/* ---------------- people (original low-poly character) ---------------- */
const PG = { leg: new T.BoxGeometry(.2, .85, .22).translate(0, -.425, 0), torso: new T.BoxGeometry(.52, .66, .3), arm: new T.BoxGeometry(.15, .66, .16).translate(0, -.33, 0), head: new T.SphereGeometry(.17, 12, 10), hair: new T.SphereGeometry(.18, 12, 8, 0, 6.283, 0, 1.7), shoe: new T.BoxGeometry(.22, .1, .32) };
const PMAT = {}; const pmat = c => PMAT[c] || (PMAT[c] = new T.MeshLambertMaterial({ color: c }));
W.makePerson = function (o) { o = o || {}; const g = new T.Group(), skin = pmat(o.skin || 0xc89a78), top = pmat(o.top || 0xff6f5e), pants = pmat(o.pants || 0x2f3e5c), hairM = pmat(o.hair || 0x2a1d16), shoeM = pmat(o.shoe || 0xf2f2f2);
  const legs = [], arms = []; for (const s of [-1, 1]) { const L = new T.Group(); L.position.set(s * .13, .95, 0); const lm = new T.Mesh(PG.leg, pants); L.add(lm); const sh = new T.Mesh(PG.shoe, shoeM); sh.position.set(0, -.86, .05); L.add(sh); g.add(L); legs.push(L);
    const A = new T.Group(); A.position.set(s * .34, 1.55, 0); const am = new T.Mesh(PG.arm, top); A.add(am); const hand = new T.Mesh(PG.head, skin); hand.scale.setScalar(.38); hand.position.y = -.7; A.add(hand); g.add(A); arms.push(A); }
  const t = new T.Mesh(PG.torso, top); t.position.y = 1.27; g.add(t); const h = new T.Mesh(PG.head, skin); h.position.y = 1.8; g.add(h); const hr = new T.Mesh(PG.hair, hairM); hr.position.y = 1.83; hr.rotation.x = -.25; g.add(hr);
  if (o.cap) { const cap = new T.Mesh(new T.CylinderGeometry(.19, .19, .08, 12), pmat(o.cap)); cap.position.set(0, 1.95, 0); g.add(cap); const brim = new T.Mesh(new T.BoxGeometry(.3, .03, .18), pmat(o.cap)); brim.position.set(0, 1.92, .2); g.add(brim); }
  g.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.userData = { legs, arms, ph: 0 }; return g; };
W.animPerson = function (g, speed, dt) { const u = g.userData; u.ph += dt * (2 + speed * 1.6); const a = Math.min(.9, speed * .18) * Math.sin(u.ph); u.legs[0].rotation.x = a; u.legs[1].rotation.x = -a; u.arms[0].rotation.x = -a * .8; u.arms[1].rotation.x = a * .8; };

/* ---------------- world effects for markers ---------------- */
W.makeBeacon = function (color) { const g = new T.Group(); const cyl = new T.Mesh(new T.CylinderGeometry(3.2, 3.2, 40, 24, 1, true), new T.MeshBasicMaterial({ color, transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, fog: false })); cyl.position.y = 20; g.add(cyl);
  const ring = new T.Mesh(new T.RingGeometry(3.2, 4.2, 32), new T.MeshBasicMaterial({ color, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .12; g.add(ring); g.userData.ring = ring; scene.add(g); return g; };
W.makeArrow = function () { const s = new T.Shape(); s.moveTo(0, 1.3); s.lineTo(1.0, .1); s.lineTo(.3, .1); s.lineTo(.3, -2.4); s.lineTo(-.3, -2.4); s.lineTo(-.3, .1); s.lineTo(-1.0, .1); s.lineTo(0, 1.3);
  const geo = new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0, 0);
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffc81e, toneMapped: false, transparent: true, opacity: .95, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.renderOrder = 10; const g = new T.Group(); g.add(m);
  const glow = new T.Mesh(new T.PlaneGeometry(3.2, 5.2), new T.MeshBasicMaterial({ map: WARM_GLOW, color: 0xffd23a, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .85, fog: false, polygonOffset: true, polygonOffsetFactor: -3 })); glow.rotation.x = -Math.PI / 2; glow.position.set(0, -.02, .55); g.add(glow); glow.renderOrder = 9; scene.add(g); return g; };

/* ---------------- garage studio (separate scene, Wiperlight-style showroom) ---------------- */
function buildGarage() { GS = new T.Scene(); W.GS = GS; GS.background = new T.Color(0x05070b); GS.fog = new T.Fog(0x05070b, 18, 40);
  GS.add(new T.HemisphereLight(0xbfd8ff, 0x10141a, .9)); const key = new T.DirectionalLight(0xffffff, 2.0); key.position.set(4, 9, 5); GS.add(key); const rim = new T.DirectionalLight(0x40e0ff, 1.6); rim.position.set(-6, 4, -6); GS.add(rim); const pink = new T.DirectionalLight(0xff4fb0, .9); pink.position.set(7, 3, -4); GS.add(pink); const fill = new T.DirectionalLight(0xffe2b0, .7); fill.position.set(-4, 3, 7); GS.add(fill);
  // concrete room
  const wallT = canvasTex(256, 256, (g) => { g.fillStyle = "#1b1e24"; g.fillRect(0, 0, 256, 256); const r = C.rng(9); for (let i = 0; i < 3000; i++) { const v = 22 + r() * 22; g.fillStyle = `rgb(${v},${v + 2},${v + 6})`; g.fillRect(r() * 256, r() * 256, 2, 2); } g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 126, 256, 3); g.fillRect(126, 0, 3, 256); });
  wallT.wrapS = wallT.wrapT = T.RepeatWrapping; wallT.repeat.set(6, 2);
  const room = new T.Mesh(new T.BoxGeometry(34, 10, 34), new T.MeshStandardMaterial({ map: wallT, side: T.BackSide, roughness: .9 })); room.position.y = 5; GS.add(room);
  // night-city window (skyline lights + palm silhouettes)
  const win = canvasTex(1024, 384, (g) => { const l = g.createLinearGradient(0, 0, 0, 384); l.addColorStop(0, "#050816"); l.addColorStop(.7, "#14183a"); l.addColorStop(1, "#2a1a3a"); g.fillStyle = l; g.fillRect(0, 0, 1024, 384); const r = C.rng(4);
    for (let i = 0; i < 160; i++) { g.fillStyle = "rgba(255,255,255," + (r() * .7) + ")"; g.fillRect(r() * 1024, r() * 160, 1.5, 1.5); }
    for (let x = 0; x < 1024;) { const w = 30 + r() * 60, h = 60 + r() * 200; g.fillStyle = "#0b0e1c"; g.fillRect(x, 384 - h, w, h); for (let wy = 384 - h + 6; wy < 380; wy += 9) for (let wx = x + 4; wx < x + w - 4; wx += 8) if (r() < .35) { g.fillStyle = ["#ffd38a", "#9ff3ff", "#ff7ad9", "#ffffff"][Math.floor(r() * 4)]; g.fillRect(wx, wy, 4, 4); } x += w + 4; }
    g.strokeStyle = "#020306"; g.fillStyle = "#020306"; for (const px of [140, 800]) { g.lineWidth = 9; g.beginPath(); g.moveTo(px, 384); g.quadraticCurveTo(px + 20, 220, px + 10, 120); g.stroke(); for (let f = 0; f < 9; f++) { const a = f / 9 * 6.283; g.beginPath(); g.moveTo(px + 10, 120); g.quadraticCurveTo(px + 10 + Math.cos(a) * 60, 110 + Math.sin(a) * 20 - 30, px + 10 + Math.cos(a) * 110, 120 + Math.abs(Math.sin(a)) * 40 + 30); g.lineWidth = 6; g.stroke(); } } });
  const wm = new T.Mesh(new T.PlaneGeometry(16, 6), new T.MeshBasicMaterial({ map: win, fog: false })); wm.position.set(-3, 4.2, -16.9); GS.add(wm);
  const frame = new T.MeshStandardMaterial({ color: 0x0c0e12, roughness: .6, metalness: .6 }); for (const x of [-11, -3, 5]) { const f = new T.Mesh(new T.BoxGeometry(.25, 6.4, .3), frame); f.position.set(x, 4.2, -16.8); GS.add(f); }
  // neon strips (cyan + pink) on walls and ceiling
  const neon = (c, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); GS.add(m); const sp = new T.Sprite(new T.SpriteMaterial({ map: c === 0x3ff0ff ? glowTex(60, 240, 255) : glowTex(255, 80, 200), transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false })); sp.position.copy(m.position); sp.scale.set(Math.max(w, d) * 1.2 + 1, h + 2, 1); GS.add(sp); };
  neon(0x3ff0ff, 18, .12, .12, -3, 7.4, -16.8); neon(0xff4fc8, .12, 5, .12, 6.5, 3.5, -16.8); neon(0x3ff0ff, .12, .12, 22, 9, 9.6, -3); neon(0x3ff0ff, .12, .12, 22, -9, 9.6, -3); neon(0xff4fc8, .12, 4, .12, -16.8, 3, -6); neon(0x3ff0ff, .12, 3.5, .12, 16.8, 2.8, -8); neon(0xff4fc8, 6, .12, .12, 12, 5.5, -16.8);
  // tool benches (dark boxes with glowing screens)
  for (const [x, z, r] of [[11, -14, 0], [-14, -9, Math.PI / 2], [14, -2, -Math.PI / 2]]) { const b = new T.Mesh(new T.BoxGeometry(5, 1.1, 1.3), new T.MeshStandardMaterial({ color: 0x15181e, metalness: .5, roughness: .5 })); b.position.set(x, .55, z); b.rotation.y = r; GS.add(b); const sc = new T.Mesh(new T.PlaneGeometry(1.4, .8), new T.MeshBasicMaterial({ color: 0x2ad8e8 })); sc.position.set(x, 2, z); sc.rotation.y = r; sc.translateZ(.7); GS.add(sc); }
  // reflective floor + glowing turntable
  const floor = new T.Mesh(new T.PlaneGeometry(34, 34), new T.MeshStandardMaterial({ color: 0x101318, roughness: .28, metalness: .65, envMapIntensity: 1 })); floor.rotation.x = -Math.PI / 2; GS.add(floor);
  const ft = canvasTex(1024, 1024, (g) => { g.fillStyle = "#11151b"; g.beginPath(); g.arc(512, 512, 512, 0, 6.283); g.fill(); g.strokeStyle = "rgba(63,240,255,.18)"; g.lineWidth = 2; for (let i = -512; i < 512; i += 48) { g.beginPath(); g.moveTo(512 + i, 0); g.lineTo(512 + i, 1024); g.stroke(); g.beginPath(); g.moveTo(0, 512 + i); g.lineTo(1024, 512 + i); g.stroke(); }
    const ring = (r, w, a) => { g.strokeStyle = `rgba(63,240,255,${a})`; g.lineWidth = w; g.shadowColor = "#3ff0ff"; g.shadowBlur = 24; g.beginPath(); g.arc(512, 512, r, 0, 6.283); g.stroke(); g.shadowBlur = 0; };
    ring(500, 10, .95); ring(470, 3, .6); ring(330, 6, .8); g.strokeStyle = "rgba(245,197,66,.9)"; g.lineWidth = 6; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(512, 512, 400, k * 1.571 + .2, k * 1.571 + .9); g.stroke(); } });
  studioFloor = new T.Mesh(new T.CylinderGeometry(5.4, 5.6, .22, 64), [new T.MeshStandardMaterial({ color: 0x0d1015, emissive: 0x1ab8c8, emissiveIntensity: .6 }), new T.MeshStandardMaterial({ map: ft, emissiveMap: ft, emissive: 0xffffff, emissiveIntensity: .55, roughness: .35, metalness: .4 }), new T.MeshBasicMaterial({ color: 0 })]);
  studioFloor.position.y = .11; GS.add(studioFloor); W.turntable = studioFloor;
  const sh = new T.Mesh(new T.PlaneGeometry(2.6, 5.6), new T.MeshBasicMaterial({ map: glowTex(0, 0, 0), transparent: true, opacity: .8, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .231; GS.add(sh); W.studioShadow = sh; }
W.showCar = function (model, hex) { if (garageCar) GS.remove(garageCar); garageCar = W.makeCar(model, hex, { keep: true }); garageCar.userData.tail.forEach(s => s.material.opacity = .8); garageCar.userData.head.forEach(s => s.material.opacity = .6); garageCar.position.y = .22; GS.add(garageCar); return garageCar; };
W.garageCar = () => garageCar;

/* ---------------- per-frame ---------------- */
W.update = function (dt, t, focus) { // focus = {x,z}
  seaMat.userData.t.value = t; for (const b of W.boats) { b.position.y = SEA_Y + Math.sin(t * 1.2 + b.userData.ph) * .15; b.rotation.z = Math.sin(t * .9 + b.userData.ph) * .04; if (b.userData.sail) { b.position.x += dt * 2; if (b.position.x > 420) b.position.x = -420; } }
  if (focus) { const sd = W.sunDir || new T.Vector3(.4, 1, .3); sun.position.set(focus.x + sd.x * 150, sd.y * 150, focus.z + sd.z * 150); sun.target.position.set(focus.x, 0, focus.z); sun.target.updateMatrixWorld(); }
  if (rainObj && rainObj.visible) { rainObj.position.set(camera.position.x, camera.position.y - 12, camera.position.z); const a = rainObj.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 6) { a[i + 1] -= dt * 26; a[i + 4] -= dt * 26; if (a[i + 1] < -2) { a[i + 1] += 32; a[i + 4] += 32; } } rainObj.geometry.attributes.position.needsUpdate = true; }
  if (W.lighthouseLamp) W.lighthouseLamp.emissiveIntensity = .4 + W.env.night * (2 + Math.sin(t * 2) * 1.5);
  for (const s of W.hideMarks) s.material.opacity = W.showHides ? .55 + Math.sin(t * 4) * .2 : 0; };
W.render = function (garage) { renderer.render(garage ? GS : scene, camera); };
})();
