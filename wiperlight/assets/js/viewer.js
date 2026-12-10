// Wiperlight 3D garage viewer (ES module, loaded lazily by site.js). three.js r158 vendored locally.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "./vendor/jsm/environments/RoomEnvironment.js";

export const CARS = [
  { file: "pickup", name: "Haybale Stake Pickup '77", mood: "Country road", desc: "A boxy 70s farm pickup with a stake-rail bed.", lref: 0.737, def: "#8e0f16", swatch: "#8e0f16" },
  { file: "woodwagon", name: "Brookside Estate '78", mood: "Rainy road", desc: "A square-cut 1978 station wagon with wood-panel sides.", lref: 0.831, def: "#9c8400", swatch: "#9c8400" },
  { file: "boxyhatch", name: "Pebble Hatch '79", mood: "Night city", desc: "A boxy little late-70s hatchback with square lamps.", lref: 0.565, def: "#6a0c14", swatch: "#6a0c14" },
];
const BASE = "assets/models/";

export function start(host, ui) {
  const canvas = document.createElement("canvas");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { ui.fail(e); return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 16 / 9, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffe3b8, 1.6); key.position.set(4, 7, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd8ff, 0.8); rim.position.set(-5, 3, -4); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xcfe3da, 0x1b1712, 0.5));

  // turntable floor: soft contact shadow + amber ring, drawn on a canvas (no extra files)
  const fc = document.createElement("canvas"); fc.width = fc.height = 512; const g = fc.getContext("2d");
  let gr = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(.4, "rgba(0,0,0,.35)"); gr.addColorStop(.7, "rgba(10,18,14,.18)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(246,180,67,.16)"; g.lineWidth = 2; g.beginPath(); g.arc(256, 256, 232, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(246,180,67,.05)"; g.lineWidth = 8; g.beginPath(); g.arc(256, 256, 238, 0, Math.PI * 2); g.stroke();
  const ftex = new THREE.CanvasTexture(fc); ftex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 6.6), new THREE.MeshBasicMaterial({ map: ftex, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  floor.renderOrder = 2; floor.material.opacity = 1;
  // glossy floor: a dark translucent disc over a mirrored copy of the car = subtle reflection
  const gc = document.createElement("canvas"); gc.width = gc.height = 256; const g2 = gc.getContext("2d");
  const gr2 = g2.createRadialGradient(128, 128, 0, 128, 128, 128); gr2.addColorStop(0, "rgba(8,14,11,.8)"); gr2.addColorStop(.2, "rgba(8,14,11,.92)"); gr2.addColorStop(.55, "rgba(7,12,9,.7)"); gr2.addColorStop(1, "rgba(7,11,9,0)");
  g2.fillStyle = gr2; g2.fillRect(0, 0, 256, 256); const gtex = new THREE.CanvasTexture(gc); gtex.colorSpace = THREE.SRGBColorSpace;
  const gloss = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshBasicMaterial({ map: gtex, transparent: true, depthWrite: true }));
  gloss.rotation.x = -Math.PI / 2; gloss.position.y = -0.002; gloss.renderOrder = 1; scene.add(gloss);
  const turntable = new THREE.Group(); scene.add(turntable);
  const mirror = new THREE.Group(); mirror.scale.y = -1; scene.add(mirror);
  // faint drifting dust particles
  const NP = 260, pg = new THREE.BufferGeometry(), pp = new Float32Array(NP * 3), seeds = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { pp[i * 3] = (Math.random() - .5) * 22; pp[i * 3 + 1] = Math.random() * 7; pp[i * 3 + 2] = (Math.random() - .5) * 22; seeds[i] = Math.random() * 6.28; }
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  const dc = document.createElement("canvas"); dc.width = dc.height = 32; const g3 = dc.getContext("2d"); const gr3 = g3.createRadialGradient(16, 16, 0, 16, 16, 16); gr3.addColorStop(0, "rgba(255,236,200,1)"); gr3.addColorStop(1, "rgba(255,236,200,0)"); g3.fillStyle = gr3; g3.fillRect(0, 0, 32, 32);
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.07, map: new THREE.CanvasTexture(dc), transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const loader = new GLTFLoader();
  const cache = {};
  const S = { car: 0, yaw: 0.75, pitch: 0.22, dist: 7.3, vyaw: 0, vpitch: 0, spinAll: false, spunSince: 0, lastInput: -1e9, visible: true, paint: CARS.map(c => c.def), loading: false };

  function prepare(i, gltf) {
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const len = Math.max(size.x, size.z), k = 4.6 / len;
    const pivot = new THREE.Group(); root.position.set(-c.x, -box.min.y, -c.z); pivot.add(root); pivot.scale.setScalar(k);
    if (size.x < size.z) pivot.rotation.y = Math.PI / 2; // face the car sideways by default
    let mat = null;
    // v1.0.4: glossy clear-coat car paint (HDRI reflections on the body) instead of the matte factory material
    root.traverse(o => { if (o.isMesh) { o.castShadow = false; const m0 = o.material; const pm = new THREE.MeshPhysicalMaterial({ map: m0.map, normalMap: m0.normalMap, roughnessMap: m0.roughnessMap, metalnessMap: m0.metalnessMap, roughness: .62, metalness: .85, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.25 });
      o.material = pm; if (!mat) mat = pm; } });
    const entry = { pivot, mat, orig: null, mask: null, tex: null, height: size.y * k };
    entry.refl = pivot.clone(true);
    if (mat && mat.map && mat.map.image) {
      const img = mat.map.image, w = 1024, h = 1024;
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const cx = cv.getContext("2d", { willReadFrequently: true });
      cx.drawImage(img, 0, 0, w, h); entry.orig = cx.getImageData(0, 0, w, h); entry.cv = cv; entry.cx = cx; entry.origMap = mat.map;
    }
    return entry;
  }
  function loadMask(entry, file) {
    return new Promise(res => { const im = new Image(); im.onload = () => { const cv = document.createElement("canvas"); cv.width = cv.height = 1024; const cx = cv.getContext("2d", { willReadFrequently: true }); cx.drawImage(im, 0, 0, 1024, 1024); entry.mask = cx.getImageData(0, 0, 1024, 1024).data; res(); }; im.onerror = () => res(); im.src = BASE + file + "-paint-mask.png"; });
  }
  async function getCar(i) {
    if (cache[i]) return cache[i];
    const c = CARS[i];
    const gltf = await loader.loadAsync(BASE + c.file + ".glb");
    const e = prepare(i, gltf); await loadMask(e, c.file); cache[i] = e; return e;
  }
  function applyPaint(i) {
    const e = cache[i]; if (!e || !e.orig || !e.mask) return;
    const hex = S.paint[i];
    if (!hex) { if (e.mat.map !== e.origMap) { e.mat.map = e.origMap; e.mat.needsUpdate = true; } return; }
    const col = new THREE.Color(hex), PD = .82; const tr = col.r * 255 * PD, tg = col.g * 255 * PD, tb = col.b * 255 * PD; // hex in sRGB, laid down deeper so the paint stays dark under lights
    const o = e.orig.data, m = e.mask, out = e.cx.createImageData(1024, 1024), d = out.data, inv = 1 / CARS[i].lref;
    for (let p = 0; p < o.length; p += 4) {
      const a = m[p] / 255;
      if (a <= 0.01) { d[p] = o[p]; d[p + 1] = o[p + 1]; d[p + 2] = o[p + 2]; d[p + 3] = 255; continue; }
      const lum = (o[p] * .3 + o[p + 1] * .59 + o[p + 2] * .11) / 255; const f = Math.min(1.25, Math.pow(lum * inv, .8));
      d[p] = o[p] + (Math.min(255, tr * f) - o[p]) * a; d[p + 1] = o[p + 1] + (Math.min(255, tg * f) - o[p + 1]) * a; d[p + 2] = o[p + 2] + (Math.min(255, tb * f) - o[p + 2]) * a; d[p + 3] = 255;
    }
    e.cx.putImageData(out, 0, 0);
    if (!e.tex) { e.tex = new THREE.CanvasTexture(e.cv); e.tex.colorSpace = THREE.SRGBColorSpace; e.tex.flipY = false; e.tex.anisotropy = 4; }
    else e.tex.needsUpdate = true;
    e.mat.map = e.tex; e.mat.needsUpdate = true;
  }
  async function show(i) {
    S.car = i; S.loading = true; ui.loading(true); ui.car(i);
    let e;
    try { e = await getCar(i); } catch (err) { ui.loading(false); ui.fail(err); return; }
    if (S.car !== i) return; // user switched again meanwhile
    const cv = renderer.domElement; cv.classList.add("fading"); if (turntable.children.length) await new Promise(r => setTimeout(r, 280));
    if (S.car !== i) return;
    turntable.clear(); turntable.add(e.pivot); mirror.clear(); mirror.add(e.refl); applyPaint(i);
    requestAnimationFrame(() => cv.classList.remove("fading"));
    S.loading = false; ui.loading(false); ui.ready();
    // warm the next car quietly so "Spin all" and tabs switch instantly
    const n = (i + 1) % CARS.length; if (!cache[n]) setTimeout(() => getCar(n).catch(() => { }), 600);
  }

  // ----- input: one finger/mouse = spin + tilt, two fingers = pinch zoom, wheel = zoom, double tap = reset -----
  const pts = new Map(); let pinch0 = 0, lastTap = 0, moved = 0, downAt = 0;
  const kx = () => (Math.PI * 2) / Math.max(260, host.clientWidth * 0.9);
  const ky = () => 1.4 / Math.max(200, host.clientHeight * 0.9);
  const touched = () => { S.lastInput = performance.now(); ui.hint(false); if (S.spinAll) setSpinAll(false); };
  canvas.addEventListener("pointerdown", e => {
    try { canvas.setPointerCapture(e.pointerId); } catch (_) { } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); touched(); host.classList.add("dragging");
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); }
    if (pts.size === 1) { moved = 0; downAt = performance.now(); }
  });
  canvas.addEventListener("pointermove", e => {
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; touched();
    if (pts.size === 1) { S.yaw -= dx * kx(); S.pitch += dy * ky(); S.vyaw = -dx * kx(); S.vpitch = dy * ky(); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) S.dist *= pinch0 / d; pinch0 = d; }
    clamp();
  });
  const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (!pts.size) { const now = performance.now(); if (moved < 10 && now - downAt < 300) { if (now - lastTap < 320) { S.yaw = 0.75; S.pitch = 0.22; S.dist = 7.3; S.vyaw = S.vpitch = 0; lastTap = 0; } else lastTap = now; } else lastTap = 0; } if (pts.size < 2) pinch0 = 0; if (!pts.size) host.classList.remove("dragging"); };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", e => { e.preventDefault(); touched(); S.dist *= e.deltaY > 0 ? 1.08 : 1 / 1.08; clamp(); }, { passive: false });
  function clamp() { S.pitch = Math.max(-0.03, Math.min(1.45, S.pitch)); S.dist = Math.max(4.4, Math.min(12, S.dist)); }

  function setSpinAll(on) { S.spinAll = on; S.spunSince = 0; ui.spinAll(on); if (on) ui.hint(false); }

  // ----- render loop (paused when the viewer is off screen) -----
  let last = performance.now(), raf = 0;
  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1.2 ? 42 : 32; camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!pts.size) {
      S.yaw += S.vyaw; S.pitch += S.vpitch; S.vyaw *= 0.92; S.vpitch *= 0.85; clamp();
      if (S.spinAll) {
        const step = dt * 0.9; S.yaw += step; S.spunSince += step;
        if (S.spunSince >= Math.PI * 2 && !S.loading) { S.spunSince = 0; show((S.car + 1) % CARS.length); }
      } else if (now - S.lastInput > 5000 && Math.abs(S.vyaw) < 1e-3) S.yaw += dt * 0.32; // slow turntable until touched; resumes after 5 s idle
    }
    { const a = dust.geometry.attributes.position.array; for (let k = 0; k < NP; k++) { a[k * 3 + 1] += dt * 0.08; a[k * 3] += Math.sin(now * 0.0003 + seeds[k]) * dt * 0.05; if (a[k * 3 + 1] > 7) a[k * 3 + 1] = 0; } dust.geometry.attributes.position.needsUpdate = true; dust.rotation.y += dt * 0.01; }
    mirror.rotation.copy(turntable.rotation);
    const narrowV = camera.aspect < 1.2, aspectBoost = narrowV ? 1.3 : 1;
    const d = S.dist * aspectBoost, cy = 0.75, ly = narrowV ? 0.25 : 0.6;
    camera.position.set(Math.sin(S.yaw) * Math.cos(S.pitch) * d, cy + Math.sin(S.pitch) * d, Math.cos(S.yaw) * Math.cos(S.pitch) * d);
    camera.lookAt(0, ly, 0);
    renderer.render(scene, camera);
  }
  const io = new IntersectionObserver(es => { for (const e of es) { if (e.isIntersecting && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; } } });
  io.observe(host);

  show(0);
  return {
    show, setSpinAll, toggleSpinAll() { setSpinAll(!S.spinAll); if (S.spinAll) S.lastInput = 0; },
    paint(hex) { S.paint[S.car] = hex; applyPaint(S.car); ui.paint(hex); },
    paintOf(i) { return S.paint[i]; },
    state() { return { car: S.car, yaw: S.yaw, pitch: S.pitch, dist: S.dist, spinAll: S.spinAll, loading: S.loading, map: cache[S.car] && cache[S.car].mat.map === cache[S.car].tex ? "painted" : "original" }; },
    snapshot(w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.render(scene, camera); const u = renderer.domElement.toDataURL("image/jpeg", 0.82); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); resize(); return u; },
    sample(x, y) { renderer.render(scene, camera); const gl = renderer.getContext(); const px = new Uint8Array(4); gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Array.from(px); },
  };
}
