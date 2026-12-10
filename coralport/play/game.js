/* Coralport City — game layer: state, input, cameras (chase default), traffic, pedestrians, missions, minimap, UI, ads bridge, audio. Original code. */
(function () {
"use strict";
const T = THREE, C = window.CCore, W = window.CCity, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const A = window.Android || null, qs = new URLSearchParams(location.search);
const G = window.CPG = {}; let st;
const S = G.S = { mode: "loading", t: 0, player: { x: -95, z: 248.6, h: Math.PI / 2, moving: 0 }, car: null, ents: [], peds: [], cam: { mode: "chase", yaw: Math.PI / 2, pitch: .22, oy: 0, op: 0, lastDrag: -9, dist: 0 }, joy: { x: 0, y: 0 }, inp: { gas: 0, brake: 0, steer: 0 }, mission: null, missionsSinceAd: 0, lastInt: 0, fps: 60, skipRender: false };
G.skipRender = false;
const SR = G.SR = { yaw: .9, pitch: .32, dist: 7.2, vy: 0, vp: 0, idle: 0, held: false, target: null }; const PMAX = 1.5;
let gIndex = 0, menuPaint = null;

/* ---------------- save ---------------- */
function load() { let o = null; try { o = JSON.parse(localStorage.getItem("coralport.save") || "null"); } catch (e) {} st = C.migrate(o); st.sessions++; save(); G.st = st; }
function save() { try { localStorage.setItem("coralport.save", JSON.stringify(st)); } catch (e) {} }
const fmt = n => "$" + Math.round(n).toLocaleString("en-US");
function toast(msg, ms) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), ms || 2200); }
function vibe(ms) { if (st.opt.vibe && A && A.vibrate) try { A.vibrate(ms); } catch (e) {} }
function addCoins(n) { st.coins = Math.max(0, st.coins + n); save(); updateCoins(); }
function updateCoins() { $("#hCoins").textContent = fmt(st.coins); $("#mCoins").textContent = Math.round(st.coins).toLocaleString("en-US"); $("#gCoins").textContent = Math.round(st.coins).toLocaleString("en-US");
  const lp = C.levelProgress(st.xp); $("#mLvl").textContent = "LEVEL " + lp.l; $("#mLvlBar").style.width = Math.round(lp.f * 100) + "%"; const sk = C.liveStreak(st); $("#mStreak").textContent = sk + " day streak"; $("#mDot").classList.toggle("hidden", st.lastDaily === C.dayKey()); }

/* ---------------- audio: CC0 music + synth engine (no voices) ---------------- */
const MUSIC = ["road6-coastal-morning", "road2-desert-sunset", "radio1-slow-stride", "road1-cherry-blossom", "radio2-calm-piano", "road5-rainy-city", "radio4-innocence", "road4-autumn-forest", "radio5-childhood-friends", "road3-aurora-night", "radio3-dream-ambience"];
let music = null, mIdx = 0, ac = null, eng = null;
function startAudio() { if (!music) { music = new Audio(); music.addEventListener("ended", () => { mIdx = (mIdx + 1) % MUSIC.length; music.src = "music/" + MUSIC[mIdx] + ".ogg"; music.play().catch(() => {}); }); music.src = "music/" + MUSIC[0] + ".ogg"; }
  music.volume = st.opt.music * .6; if (st.opt.music > 0) music.play().catch(() => {});
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; o2.type = "triangle"; f.type = "lowpass"; f.frequency.value = 420; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(ac.destination); o.start(); o2.start(); eng = { o, o2, f, g }; } catch (e) {} } else if (ac.state === "suspended") ac.resume(); }
function chime(f0) { if (!ac || st.opt.sfx <= 0) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f0 || 880, ac.currentTime); o.frequency.exponentialRampToValueAtTime((f0 || 880) * 1.5, ac.currentTime + .12); g.gain.setValueAtTime(.18 * st.opt.sfx, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .4); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .45); }
function engineUpdate() { if (!eng) return; const on = S.mode === "drive" && S.car, sp = on ? Math.abs(S.car.v) : 0, base = 48 + sp * 4.2 + (S.inp.gas ? 14 : 0); eng.o.frequency.value = base; eng.o2.frequency.value = base * .5; eng.f.frequency.value = 300 + sp * 22; eng.g.gain.value = on ? (.035 + Math.min(.05, sp * .0015)) * st.opt.sfx : 0; }

/* ---------------- entities: cars ---------------- */
const TRAFFIC_MODELS = [["k_sedan", "#c9ccd2"], ["k_hatch", "#7fb2d8"], ["k_suv", "#f2f2f2"], ["k_van", "#e8e2d0"], ["k_sedan", "#30343a"], ["k_hatch", "#d8d2c0"], ["taxi", null], ["hatch", "#9ab8c8"], ["pickup", "#8b1a1f"], ["woodwagon", "#b8941a"], ["boxyhatch", "#5e1518"], ["boxywagon", "#8a5c16"], ["hatch70", "#7e6a14"], ["redsports", "#a0162e"], ["k_suv", "#3a4a5c"], ["k_sedan", "#e8e8e8"], ["yellowsports", "#b8941a"], ["pickup", "#a8680e"]];
const GENERIC = { vmax: 34, acc: 7.5, grip: 1, brk: 16, steer: .62 };
function spawnCar(model, hex, x, z, h, kind, def) { const g = W.makeCar(model, hex, { police: kind === "police" }); W.scene.add(g); const e = { g, model, hex, x, z, h, v: 0, steer: 0, kind, def: def || null, len: W.MODEL_LEN[model] || 4.4, brake: false, vh: h };
  e.stats = def ? C.stats(def, st.upg[def.id]) : kind === "police" ? { vmax: 44, acc: 10, grip: 1.1, brk: 18, steer: .66 } : Object.assign({}, GENERIC); place(e); S.ents.push(e); return e; }
function place(e, dt) { if (e.rx === undefined || !dt) { e.rx = e.x; e.rz = e.z; } else { const k = Math.min(1, dt * 6); e.rx += (e.x - e.rx) * k; e.rz += (e.z - e.rz) * k; } e.g.position.set(e.rx, 0, e.rz); e.g.rotation.y = e.vh; }
function removeEnt(e) { W.scene.remove(e.g); const i = S.ents.indexOf(e); if (i >= 0) S.ents.splice(i, 1); }
const rightOf = h => [-Math.cos(h), Math.sin(h)];
function laneSpawn(e) { const n = C.nodes[Math.floor(Math.random() * C.nodes.length)], nb = C.neighbors(n); const b = nb[Math.floor(Math.random() * nb.length)]; e.a = n; e.b = b; e.s = Math.random() * Math.hypot(b.x - n.x, b.z - n.z); laneTick(e, 0, true); }
function laneTick(e, dt, snap) { const L = Math.hypot(e.b.x - e.a.x, e.b.z - e.a.z), dx = (e.b.x - e.a.x) / L, dz = (e.b.z - e.a.z) / L;
  if (e.s >= L) { const nb = C.neighbors(e.b).filter(n => n !== e.a); const nx = nb.length ? nb[Math.floor(Math.random() * nb.length)] : e.a; e.a = e.b; e.b = nx; e.s -= L; return laneTick(e, 0, snap); }
  const h = Math.atan2(dx, dz), r = rightOf(h); e.h = h; e.x = e.a.x + dx * e.s + r[0] * 1.9; e.z = e.a.z + dz * e.s + r[1] * 1.9; if (snap) e.vh = h; }
function updateTraffic(dt) { if (G.freezeTraffic) return; const P = S.mode === "drive" && S.car ? S.car : S.player;
  for (const e of S.ents) { if (e.kind !== "traffic") continue;
    // look ahead for other cars / the player
    const f = [Math.sin(e.h), Math.cos(e.h)]; let block = 99;
    const chk = (x, z) => { const dx = x - e.x, dz = z - e.z, along = dx * f[0] + dz * f[1], side = Math.abs(dx * f[1] - dz * f[0]); if (along > 0 && along < 14 && side < 2.6) block = Math.min(block, along); };
    for (const o of S.ents) if (o !== e && !o.parked) chk(o.x, o.z); chk(P.x, P.z); for (const p of S.peds) if (p.cross) chk(p.x, p.z);
    const target = block < 6 ? 0 : block < 14 ? e.cruise * (block - 6) / 8 : e.cruise; e.brake = target < e.v - .5; e.v += C.clamp(target - e.v, -12 * dt, 4 * dt); e.s += e.v * dt; laneTick(e, dt);
    let d = C.wrap(e.h - e.vh); e.vh += d * Math.min(1, dt * 4); place(e, dt); }
  // keep traffic around the player: recycle far-away cars
  for (const e of S.ents) if (e.kind === "traffic" && Math.hypot(e.x - P.x, e.z - P.z) > 300) { laneSpawn(e); if (Math.hypot(e.x - P.x, e.z - P.z) < 60) laneSpawn(e); } }
function trafficCount() { const n = { low: 8, normal: 16, busy: 24 }[st.opt.traffic] || 16; return W.q.level === "low" ? Math.round(n * .6) : n; }
function initTraffic() { const n = trafficCount(); let k = 0; for (const e of S.ents.slice()) if (e.kind === "traffic") removeEnt(e);
  for (let i = 0; i < n; i++) { const m = TRAFFIC_MODELS[(i * 7 + 3) % TRAFFIC_MODELS.length]; const e = spawnCar(m[0], m[1], 0, 0, 0, "traffic"); e.cruise = 8 + Math.random() * 4; laneSpawn(e); e.v = e.cruise; place(e); k++; }
  // a few near the start so the boulevard looks alive
  const near = S.ents.filter(e => e.kind === "traffic").slice(0, 5); near.forEach((e, i) => { const a = C.nodeAt(1 + i, 7), b = C.nodeAt(2 + i, 7); if (!a || !b) return; if (i % 2) { e.a = b; e.b = a; } else { e.a = a; e.b = b; } e.s = 10 + i * 9; laneTick(e, 0, true); place(e); }); }

/* ---------------- pedestrians ---------------- */
const PED_LOOKS_ = 0; const PED_LOOKS = [{ top: 0x2a8fa0, pants: 0x2f3e5c, hair: 0x3a2618 }, { top: 0xf4f1ea, pants: 0x6a8fb0, hair: 0x1a1410, skin: 0x8d5a3c }, { top: 0xe86a5a, pants: 0x3b3b40, hair: 0xd9b26a, skin: 0xf0c8a8 }, { top: 0x5a6b3a, pants: 0x2b2b30, hair: 0x2a1d16 }, { top: 0xf5c542, pants: 0xe8e2d0, hair: 0x4a2e1c, skin: 0xb07a55 }, { top: 0x6a5acd, pants: 0x223, hair: 0x111 }, { top: 0xffffff, pants: 0x2a7ab0, hair: 0x7a4a2a, skin: 0xe2b08a }, { top: 0x3a3f48, pants: 0x8a7a60, hair: 0xb0b0b0, skin: 0xc89a78 }];
function pedSpawn(p, near) { let n, b; if (near) { n = C.nodeAt(Math.floor(Math.random() * 3) + 1, 7); b = C.nodeAt(n.i + 1, 7); if (Math.random() < .5) [n, b] = [b, n]; } else { n = C.nodes[Math.floor(Math.random() * C.nodes.length)]; const nb = C.neighbors(n); b = nb[Math.floor(Math.random() * nb.length)]; }
  p.a = n; p.b = b; p.side = Math.random() < .5 ? -1 : 1; p.s = 8 + Math.random() * 40; p.spd = 1.1 + Math.random() * .6; }
function initPeds() { for (const p of S.peds) W.scene.remove(p.g); S.peds = []; if (!st.opt.peds) return; const n = W.q.level === "low" ? 8 : 18;
  for (let i = 0; i < n; i++) { const g = W.makePerson(PED_LOOKS[i % PED_LOOKS.length]); W.scene.add(g); const p = { g, x: 0, z: 0, h: 0, dodge: 0 }; pedSpawn(p, i < 10); S.peds.push(p); } }
function updatePeds(dt) { const P = S.mode === "drive" && S.car ? S.car : S.player;
  for (const p of S.peds) { if (p.hidden) continue; const L = Math.hypot(p.b.x - p.a.x, p.b.z - p.a.z), dx = (p.b.x - p.a.x) / L, dz = (p.b.z - p.a.z) / L; p.s += p.spd * dt;
    if (p.s > L - 11) { const nb = C.neighbors(p.b).filter(n => n !== p.a); const nx = nb.length ? nb[Math.floor(Math.random() * nb.length)] : p.a; p.a = p.b; p.b = nx; p.s = 11; }
    const h = Math.atan2(dx, dz), r = rightOf(h); let ox = r[0] * C.WALK * p.side + r[0] * (p.side > 0 ? 0 : 0), oz = r[1] * C.WALK * p.side;
    // dodge a car that comes close (no harm, they hop aside)
    if (S.mode === "drive" && S.car) { const cd = Math.hypot(S.car.x - (p.a.x + dx * p.s + ox), S.car.z - (p.a.z + dz * p.s + oz)); if (cd < 4 && Math.abs(S.car.v) > 2) p.dodge = Math.min(2.6, p.dodge + dt * 9); }
    p.dodge = Math.max(0, p.dodge - dt * .6); const nx2 = p.a.x + dx * p.s + ox + r[0] * p.side * p.dodge, nz2 = p.a.z + dz * p.s + oz + r[1] * p.side * p.dodge;
    p.x = nx2; p.z = nz2; p.h = h; p.g.position.set(p.x, .04, p.z); p.g.rotation.y = h; W.animPerson(p.g, p.spd, dt);
    if (Math.hypot(p.x - P.x, p.z - P.z) > 200) pedSpawn(p, false); } }

/* ---------------- the player character ---------------- */
let hero;
function makeHero() { hero = W.makePerson({ top: 0x5b6b3c, pants: 0x2b2e36, hair: 0x2a1a10, skin: 0xd2a07a, shoe: 0xf4f4f4 }); W.scene.add(hero); }
function nearestCar(r) { let best = null, bd = r || 4.5; for (const e of S.ents) { if (e.kind === "police" || e.kind === "rival") continue; const d = Math.hypot(e.x - S.player.x, e.z - S.player.z) - e.len * .3; if (d < bd) { bd = d; best = e; } } return best; }
function enterCar(e) { if (!e) return; if (e.kind === "traffic") { // the driver steps out and walks off, you take the wheel
    const ped = S.peds.find(p => !p.hidden); if (ped) { pedSpawn(ped, false); } toast("You borrowed this car. Drive safe!"); }
  e.kind = "player"; e.parked = false; e.v = 0; S.car = e; S.mode = "drive"; hero.visible = false; S.cam.yaw = e.h; S.cam.oy = 0; S.cam.op = 0; vibe(20); setHud(); }
function exitCar() { const e = S.car; if (!e || Math.abs(e.v) > 3) { toast("Slow down to get out"); return; } const r = rightOf(e.h); S.player.x = e.x - r[0] * 2.1; S.player.z = e.z - r[1] * 2.1; const c = C.collide(W.city, S.player.x, S.player.z, .5); S.player.x = c.x; S.player.z = c.z; S.player.h = e.h;
  e.kind = "parked"; e.parked = true; e.v = 0; e.brake = false; S.car = null; S.mode = "walk"; hero.visible = true; S.cam.yaw = e.h; setHud(); }
G.ownCar = null;
function spawnOwnCar(x, z, h) { if (G.ownCar) removeEnt(G.ownCar); const def = C.car(st.car); G.ownCar = spawnCar(def.model, C.paintHex(def, st.paint[def.id]), x, z, h, "parked", def); G.ownCar.parked = true; return G.ownCar; }

/* ---------------- input ---------------- */
const joyEl = $("#joy"), knob = $("#joyKnob"); let joyId = null, joyC = null;
function joyStart(e) { const t = e.changedTouches ? e.changedTouches[0] : e; joyId = t.identifier !== undefined ? t.identifier : "m"; const r = $("#joyBase").getBoundingClientRect(); joyC = [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]; joyMove(e); e.preventDefault(); startAudio(); }
function joyMove(e) { if (joyId === null) return; const ts = e.changedTouches ? [...e.changedTouches] : [e]; for (const t of ts) { if ((t.identifier !== undefined ? t.identifier : "m") !== joyId) continue; let dx = t.clientX - joyC[0], dy = t.clientY - joyC[1]; const m = Math.hypot(dx, dy), R = joyC[2] * .62; if (m > R) { dx *= R / m; dy *= R / m; } S.joy.x = dx / R; S.joy.y = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`; } e.preventDefault(); }
function joyEnd(e) { const ts = e.changedTouches ? [...e.changedTouches] : [e]; for (const t of ts) if ((t.identifier !== undefined ? t.identifier : "m") === joyId) { joyId = null; S.joy.x = S.joy.y = 0; knob.style.transform = ""; } }
joyEl.addEventListener("touchstart", joyStart, { passive: false }); joyEl.addEventListener("touchmove", joyMove, { passive: false }); joyEl.addEventListener("touchend", joyEnd); joyEl.addEventListener("touchcancel", joyEnd);
joyEl.addEventListener("mousedown", e => { joyStart(e); const mm = ev => joyMove(ev), mu = ev => { joyEnd(ev); removeEventListener("mousemove", mm); removeEventListener("mouseup", mu); }; addEventListener("mousemove", mm); addEventListener("mouseup", mu); });
function hold(el, key) { const on = e => { S.inp[key] = 1; el.classList.add("on"); e.preventDefault(); startAudio(); }, off = () => { S.inp[key] = 0; el.classList.remove("on"); };
  el.addEventListener("touchstart", on, { passive: false }); el.addEventListener("touchend", off); el.addEventListener("touchcancel", off); el.addEventListener("mousedown", on); el.addEventListener("mouseup", off); el.addEventListener("mouseleave", off); }
hold($("#bGas"), "gas"); hold($("#bBrake"), "brake");
// camera / showroom drag pad (one finger orbit, two-finger pinch in the garage)
const pad = $("#dragPad"); const touches = new Map(); let pinch0 = 0;
function padDown(id, x, y) { touches.set(id, { x, y }); if (touches.size === 2) { const [a, b] = [...touches.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); } SR.held = true; SR.idle = 0; SR.target = null; startAudio(); }
function padMove(id, x, y) { const p = touches.get(id); if (!p) return; const dx = x - p.x, dy = y - p.y; p.x = x; p.y = y;
  if (touches.size >= 2) { const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) G.pinch(pinch0 / d); pinch0 = d; return; }
  const k = 5.2 / Math.max(320, Math.min(innerWidth, innerHeight) * 1.4);
  if (S.mode === "menu" || S.mode === "garage") { SR.yaw -= dx * k; SR.pitch = C.clamp(SR.pitch + dy * k, .04, PMAX); SR.vy = -dx * k * .5; SR.vp = dy * k * .5; SR.idle = 0; }
  else { S.cam.oy -= dx * k; S.cam.op = C.clamp(S.cam.op + dy * k * .8, -.15, 1.1); S.cam.lastDrag = S.t; if (S.mode === "walk") { S.cam.yaw += S.cam.oy; S.cam.oy = 0; S.cam.pitch = C.clamp(S.cam.pitch + 0, .05, 1.2); } } }
function padUp(id) { touches.delete(id); if (!touches.size) SR.held = false; pinch0 = 0; }
pad.addEventListener("touchstart", e => { for (const t of e.changedTouches) padDown(t.identifier, t.clientX, t.clientY); e.preventDefault(); }, { passive: false });
pad.addEventListener("touchmove", e => { for (const t of e.changedTouches) padMove(t.identifier, t.clientX, t.clientY); e.preventDefault(); }, { passive: false });
pad.addEventListener("touchend", e => { for (const t of e.changedTouches) padUp(t.identifier); }); pad.addEventListener("touchcancel", e => { for (const t of e.changedTouches) padUp(t.identifier); });
pad.addEventListener("mousedown", e => { padDown("m", e.clientX, e.clientY); const mm = ev => padMove("m", ev.clientX, ev.clientY), mu = () => { padUp("m"); removeEventListener("mousemove", mm); removeEventListener("mouseup", mu); }; addEventListener("mousemove", mm); addEventListener("mouseup", mu); });
pad.addEventListener("wheel", e => G.pinch(e.deltaY > 0 ? 1.08 : .93), { passive: true });
G.pinch = f => { if (S.mode === "menu" || S.mode === "garage") SR.dist = C.clamp(SR.dist * f, 4.2, 12); else S.cam.zoom = C.clamp((S.cam.zoom || 1) * f, .7, 1.6); };
pad.addEventListener("dblclick", () => { if (S.mode === "menu" || S.mode === "garage") SR.target = { yaw: Math.round(SR.yaw / 6.283) * 6.283 + .9, pitch: .32 }; });
const keys = {}; addEventListener("keydown", e => { keys[e.code] = 1; if (e.code === "KeyE" || e.code === "KeyF") actButton(); }); addEventListener("keyup", e => { keys[e.code] = 0; });

/* ---------------- driving: player + AI ---------------- */
function drivePlayer(dt) { const e = S.car; if (!e) return; let steer = S.joy.x; if (keys.ArrowLeft || keys.KeyA) steer = -1; if (keys.ArrowRight || keys.KeyD) steer = 1;
  const gas = S.inp.gas || keys.ArrowUp || keys.KeyW || S.joy.y > .55 ? 1 : 0, brake = S.inp.brake || keys.ArrowDown || keys.KeyS || keys.Space || S.joy.y < -.55 ? 1 : 0;
  C.stepCar(e, { gas, brake, steer }, e.stats, dt); e.brake = !!brake && e.v > .3; physicsBump(e, dt); e.vh = e.h; place(e); st.stats.km += Math.abs(e.v) * dt / 1000; }
function physicsBump(e, dt) { const rad = e.len * .36; const c = C.collide(W.city, e.x, e.z, rad); if (c.hit) { if (Math.abs(e.v) > 6) { vibe(30); } e.x = c.x; e.z = c.z; e.v *= .55; }
  for (const o of S.ents) { if (o === e) continue; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz), m = (e.len + o.len) * .38; if (d < m && d > .01) { const p = (m - d) / 2, nx = dx / d, nz = dz / d; e.x -= nx * p; e.z -= nz * p; if (o.kind !== "traffic") { o.x += nx * p; o.z += nz * p; place(o); } if (Math.abs(e.v) > 4 && e === S.car) { vibe(25); } e.v *= .8; } } }
// steer an AI car along a list of waypoints; returns distance to the current target
function aiDrive(e, pts, dt, opt) { opt = opt || {}; if (!pts || !pts.length) return 0; let tgt = pts[e.wp || 0]; while (tgt && Math.hypot(tgt.x - e.x, tgt.z - e.z) < (opt.reach || 9) && (e.wp || 0) < pts.length - 1) { e.wp = (e.wp || 0) + 1; tgt = pts[e.wp]; }
  const want = Math.atan2(tgt.x - e.x, tgt.z - e.z), err = C.wrap(want - e.h), d = Math.hypot(tgt.x - e.x, tgt.z - e.z);
  const steer = C.clamp(-err * 2.2, -1, 1); let gas = 1, brake = 0; if (Math.abs(err) > .7 && e.v > 12) { gas = 0; brake = 1; } if (opt.maxV && e.v > opt.maxV) gas = 0; if (opt.stop) { gas = 0; brake = 1; }
  C.stepCar(e, { gas, brake, steer }, e.stats, dt); e.brake = !!brake; physicsBump(e, dt); let dv = C.wrap(e.h - e.vh); e.vh += dv * Math.min(1, dt * 8); place(e, dt); return d; }

/* ---------------- missions ---------------- */
const MCOL = { delivery: "#f5c542", taxi: "#ffd23a", race: "#ff6f5e", trial: "#3ff0ff", chase: "#5aa0ff" };
const MLABEL = { delivery: "Delivery", taxi: "Taxi", race: "Race", trial: "Time trial", chase: "Escape" };
let beacon = null, arrow = null, cpBeacons = [];
function spotFar(fromX, fromZ, minD, maxD, seed) { const sp = C.spots((seed || 1) + Math.floor(Math.random() * 1e6), 30); let best = sp[0], bs = -1; for (const p of sp) { const L = C.pathLen(C.route(fromX, fromZ, p.x, p.z)); const sc = L >= minD && L <= maxD ? 1000 - Math.abs(L - (minD + maxD) / 2) : -Math.abs(L - minD); if (sc > bs) { bs = sc; best = p; } } return best; }
function startMission(type, daily) { closePanel(); if (S.mission) endMission(false, true);
  if (S.mode !== "drive") { // jump into your own car first
    if (S.mode !== "walk") enterWorld(); const c = G.ownCar && Math.hypot(G.ownCar.x - S.player.x, G.ownCar.z - S.player.z) < 40 ? G.ownCar : spawnOwnCar(S.player.x + 3, S.player.z, S.player.h); enterCar(c); }
  const e = S.car, m = S.mission = { type, daily: !!daily, t0: S.t, phase: 0, time: 0, limit: 0, coinsAtStart: st.coins }; S.cam.yaw = e.h;
  if (type === "delivery" || type === "taxi") { m.pick = spotFar(e.x, e.z, 120, 380, 3); m.drop = spotFar(m.pick.x, m.pick.z, 700, 1400, 9); m.limit = C.pathLen(C.route(e.x, e.z, m.pick.x, m.pick.z)) / 10 + 30; m.target = m.pick;
    if (type === "taxi") { m.fare = W.makePerson(PED_LOOKS[Math.floor(Math.random() * PED_LOOKS.length)]); m.fare.position.set(m.pick.x, .04, m.pick.z); W.scene.add(m.fare); } }
  if (type === "race" || type === "trial") { const end = spotFar(e.x, e.z, 900, 1500, 5), path = C.route(e.x, e.z, end.x, end.z); m.cps = []; let acc = 0; for (let k = 1; k < path.length; k++) { const a = path[k - 1], b = path[k], L = Math.hypot(b.x - a.x, b.z - a.z); let s = 140 - acc; while (s < L) { m.cps.push({ x: a.x + (b.x - a.x) * s / L, z: a.z + (b.z - a.z) * s / L }); s += 140; } acc = (acc + L) % 140; }
    m.cps.push({ x: end.x, z: end.z }); m.cps = m.cps.filter((p, i, arr) => i === arr.length - 1 || Math.hypot(p.x - end.x, p.z - end.z) > 60); m.path = path; m.cp = 0; m.target = m.cps[0]; m.total = m.cps.length; m.limit = type === "trial" ? C.pathLen(path) / 13 + 12 : 0;
    if (type === "race") { m.rivals = []; const r = rightOf(e.h); [[-1, "#5e1518", "redsports"], [1, "#b8941a", "yellowsports"]].forEach(([sd, hex, mod], i) => { const rv = spawnCar(mod, hex, e.x + r[0] * 3.4 * sd - Math.sin(e.h) * 4 * i, e.z + r[1] * 3.4 * sd - Math.cos(e.h) * 4 * i, e.h, "rival"); rv.vh = e.h; rv.stats = { vmax: 36 + i * 3 + C.level(st.xp) * .6, acc: 8.6, grip: 1.05, brk: 17, steer: .64 }; rv.pts = path.slice(1).concat([{ x: end.x, z: end.z }]); rv.wp = 0; rv.done = false; m.rivals.push(rv); }); m.countdown = 3; } }
  if (type === "chase") { const back = C.snapToRoad(e.x - Math.sin(e.h) * 55, e.z - Math.cos(e.h) * 55); const p = spawnCar("police", null, back.x, back.z, e.h, "police"); p.vh = e.h; m.cop = p; m.limit = 150; m.far = 0; m.hide = 0; m.close = 0; W.showHides = true; m.target = nearestHide(e.x, e.z); }
  beacon = beacon || W.makeBeacon(0xffd23a); beacon.visible = true; arrow = arrow || W.makeArrow(); arrow.visible = true; banner(type === "race" ? "GET READY" : C.MNAMES[type], 1600); $("#mBox").classList.remove("hidden"); chime(660); setHud(); }
function nearestHide(x, z) { let b = W.HIDES[0], bd = 1e9; for (const h of W.HIDES) { const d = Math.hypot(h.x - x, h.z - z); if (d < bd) { bd = d; b = h; } } return b; }
function endMission(ok, silent, extra) { const m = S.mission; if (!m) return; S.mission = null; if (beacon) beacon.visible = false; if (arrow) arrow.visible = false; W.showHides = false; $("#mBox").classList.add("hidden");
  if (m.fare) W.scene.remove(m.fare); if (m.rivals) m.rivals.forEach(removeEnt); if (m.cop) removeEnt(m.cop); if (silent) return;
  const res = Object.assign({ ok, timeLeft: m.limit ? Math.max(0, m.limit - m.time) : 0, place: m.place, dist: m.dist || 0, coins: 100 }, extra || {}); const rw = C.reward(m.type, res); let bonus = 0;
  if (ok && m.daily && C.completeDaily(st)) { bonus = C.dailyFor(C.dayKey()).bonus; }
  st.coins = Math.max(0, st.coins + rw.coins + bonus); const lv0 = C.level(st.xp); st.xp += rw.xp; if (ok) st.missionsDone++; st.best[m.type] = Math.max(st.best[m.type] || 0, rw.coins); save(); updateCoins(); S.missionsSinceAd++;
  S.lastReward = Math.max(0, rw.coins); $("#rTitle").textContent = ok ? (m.type === "race" ? ["", "1st place!", "2nd place", "3rd place"][m.place || 1] : "Job done!") : (m.type === "chase" ? "Caught!" : "Out of time"); 
  $("#rText").textContent = ok ? (bonus ? "Daily mission complete. Streak: " + st.streak + " day" + (st.streak > 1 ? "s" : "") : "Nice driving around Coralport.") : (m.type === "chase" ? "The police caught up. You paid a small fine." : "Try a quicker route. The yellow arrow shows the way.");
  $("#rReward").textContent = (rw.coins >= 0 ? "+" : "") + fmt(rw.coins + bonus).replace("$-", "-$") + "  ·  +" + rw.xp + " XP"; $("#rDouble").classList.toggle("hidden", !(ok && rw.coins > 0 && adsOn())); $("#result").classList.remove("hidden"); chime(ok ? 990 : 330); vibe(ok ? 40 : 80);
  if (C.level(st.xp) > lv0) setTimeout(() => toast("Level up! You are now level " + C.level(st.xp)), 600); setHud(); }
function missionTick(dt) { const m = S.mission; if (!m) return; const inCar = !!S.car, e = S.car || { x: S.player.x, z: S.player.z, h: S.cam.yaw + S.cam.oy, v: 0 }; m.time += dt; let info = "";
  const dTo = p => inCar ? Math.hypot(p.x - e.x, p.z - e.z) : 1e9, slow = Math.abs(e.v) < 3;
  if (m.type === "delivery" || m.type === "taxi") {
    if (m.phase === 0 && dTo(m.pick) < 8 && slow) { m.phase = 1; m.target = m.drop; m.limit = m.time + C.pathLen(C.route(e.x, e.z, m.drop.x, m.drop.z)) / 11 + 25; m.dist = C.pathLen(C.route(e.x, e.z, m.drop.x, m.drop.z)); if (m.fare) m.fare.visible = false; banner(m.type === "taxi" ? "Passenger in" : "Parcel loaded", 1200); chime(880); }
    else if (m.phase === 1 && dTo(m.drop) < 8 && slow) { endMission(true); return; }
    info = !inCar ? "Walk to your car to start" : m.phase === 0 ? (m.type === "taxi" ? "Pick up the passenger" : "Pick up the parcel") : (m.type === "taxi" ? "Drive to the stop" : "Drop it at the marker");
    if (m.fare && m.phase === 0) { m.fare.rotation.y += dt; } }
  if (m.type === "race" || m.type === "trial") { if (m.countdown > 0) { m.countdown -= dt; e.v = 0; banner(m.countdown > 0 ? String(Math.ceil(m.countdown)) : "GO!", 700); m.time = 0; }
    if (dTo(m.cps[m.cp]) < 13) { m.cp++; chime(740 + m.cp * 30); if (m.cp >= m.total) { const place = m.rivals ? 1 + m.rivals.filter(r => r.done).length : 1; m.place = place; m.dist = C.pathLen(m.path); endMission(m.type === "trial" || place <= 3, false, { place }); return; } m.target = m.cps[m.cp]; }
    info = "Checkpoint " + (m.cp + 1) + " / " + m.total;
    if (m.rivals && m.countdown <= 0 && inCar) { for (const rv of m.rivals) { if (rv.done) { aiDrive(rv, rv.pts, dt, { stop: true }); continue; } aiDrive(rv, rv.pts, dt, { reach: 10 }); const end = rv.pts[rv.pts.length - 1]; if (Math.hypot(end.x - rv.x, end.z - rv.z) < 14) rv.done = true; }
      const ahead = m.rivals.filter(r => r.done || (r.wp || 0) > 0 && C.pathLen(C.route(r.x, r.z, m.cps[m.total - 1].x, m.cps[m.total - 1].z)) < C.pathLen(C.route(e.x, e.z, m.cps[m.total - 1].x, m.cps[m.total - 1].z))).length; m.pos = 1 + ahead; info += "  ·  P" + m.pos + "/3"; } }
  if (m.type === "chase") { const cop = m.cop, d = Math.hypot(cop.x - e.x, cop.z - e.z); if (!inCar) info = "Get back in a car!";
    if (!cop.pts || S.t - (cop.rt || 0) > 1) { cop.pts = C.route(cop.x, cop.z, e.x, e.z).slice(1).concat([{ x: e.x, z: e.z }]); cop.wp = 0; cop.rt = S.t; }
    aiDrive(cop, cop.pts, dt, { reach: 7, maxV: d < 14 ? Math.max(2, Math.abs(e.v)) : 99, stop: d < 7 });
    m.far = d > 150 ? m.far + dt : Math.max(0, m.far - dt * 2); const h = nearestHide(e.x, e.z); m.target = h; const inHide = Math.hypot(h.x - e.x, h.z - e.z) < 5.5 && slow; m.hide = inHide ? m.hide + dt : 0;
    m.close = d < 8 && slow && !inHide ? m.close + dt : Math.max(0, m.close - dt);
    if (m.far > 6 || m.hide > 3) { m.dist = 600; endMission(true); return; } if (m.close > 3 || m.time > m.limit) { endMission(false, false, { coins: 100 }); return; }
    info = inHide ? "Hiding… " + Math.ceil(3 - m.hide) : d > 150 ? "Losing them… " + Math.ceil(6 - m.far) : "Police " + Math.round(d) + " m behind · hide under a blue carport"; }
  // route + arrow + beacon
  if (!m.route || S.t - (m.rt || 0) > .8) { m.route = C.route(e.x, e.z, m.target.x, m.target.z); m.rt = S.t; m.left = C.pathLen(m.route); }
  beacon.position.set(m.target.x, 0, m.target.z); beacon.userData.ring.scale.setScalar(1 + Math.sin(S.t * 5) * .08);
  let nx = m.target.x, nz = m.target.z; for (const p of m.route) if (Math.hypot(p.x - e.x, p.z - e.z) > 10) { nx = p.x; nz = p.z; break; }
  const ah = Math.atan2(nx - e.x, nz - e.z), dist = 9 + Math.min(4, Math.abs(e.v) * .25); if (inCar) arrow.position.set(e.x + Math.sin(e.h) * dist, .3, e.z + Math.cos(e.h) * dist); else { const rr = rightOf(e.h); arrow.position.set(e.x + Math.sin(e.h) * 5.5 - rr[0] * 2.2, .08, e.z + Math.cos(e.h) * 5.5 - rr[1] * 2.2); } arrow.rotation.y = ah + Math.PI; arrow.scale.setScalar((inCar ? 2.4 : 1.5) + Math.sin(S.t * 4) * .1);
  const km = (m.left / 1000).toFixed(1); $("#mTitle").textContent = (MLABEL[m.type]) + ": " + km + " km"; $("#mInfo").textContent = info;
  const tl = m.limit ? m.limit - m.time : 0; $("#mTime").textContent = m.limit ? Math.max(0, Math.ceil(tl)) + "s" : ""; $("#mTime").classList.toggle("warn", tl < 15);
  if (m.limit && m.time > m.limit && m.type !== "chase") endMission(false); }
function banner(text, ms) { const b = $("#banner"); b.textContent = text; b.classList.remove("hidden"); clearTimeout(b._h); b._h = setTimeout(() => b.classList.add("hidden"), ms || 1400); }

/* ---------------- cameras ---------------- */
let dash = null;
function makeDash() { dash = new T.Group(); const dm = new T.MeshStandardMaterial({ color: 0x1a1c20, roughness: .7 }); const p = new T.Mesh(new T.BoxGeometry(1.9, .3, .7), dm); p.position.set(.25, -.62, -.95); dash.add(p);
  const hood = new T.Mesh(new T.BoxGeometry(1.9, .05, .9), new T.MeshStandardMaterial({ color: 0x5e1518, roughness: .3, metalness: .4 })); hood.position.set(.25, -.7, -1.6); dash.add(hood); dash.userData.hood = hood;
  const wh = new T.Mesh(new T.TorusGeometry(.19, .025, 8, 28), new T.MeshStandardMaterial({ color: 0x111215, roughness: .5 })); wh.position.set(0, -.42, -.62); wh.rotation.x = -.35; dash.add(wh); dash.userData.wheel = wh;
  const spk = new T.Mesh(new T.BoxGeometry(.36, .03, .02), wh.material); wh.add(spk);
  const gc = document.createElement("canvas"); gc.width = gc.height = 128; const gt = new T.CanvasTexture(gc); gt.colorSpace = T.SRGBColorSpace; const g = new T.Mesh(new T.PlaneGeometry(.2, .2), new T.MeshBasicMaterial({ map: gt, transparent: true })); g.position.set(.34, -.46, -.62); g.rotation.x = -.3; dash.add(g); dash.userData.gauge = { gc, gt };
  for (const sx of [-.58, 1.08]) { const pil = new T.Mesh(new T.BoxGeometry(.06, 1.2, .06), dm); pil.position.set(sx, -.05, -.95); pil.rotation.z = sx < 0 ? -.35 : .35; dash.add(pil); }
  const roof = new T.Mesh(new T.BoxGeometry(2, .05, 1), dm); roof.position.set(.25, .42, -.6); dash.add(roof);
  camera().add(dash); W.scene.add(camera()); dash.visible = false; }
const camera = () => W.camera;
const tmpV = new T.Vector3();
function camCollide(tx, ty, tz, x, y, z) { let f = 1; for (let k = 1; k <= 8; k++) { const t = k / 8, px = tx + (x - tx) * t, pz = tz + (z - tz) * t; if (C.collide(W.city, px, pz, .4).hit && ty + (y - ty) * t < 40) { f = Math.max(.2, (k - 1) / 8); break; } } return [tx + (x - tx) * f, ty + (y - ty) * f, tz + (z - tz) * f]; }
function updateCamera(dt) { const cam = camera(), c = S.cam;
  if (S.mode === "menu" || S.mode === "garage") { srUpdate(dt); return; }
  if (dash) dash.visible = S.mode === "drive" && c.mode === "inside";
  const ret = st.opt.camReturn && S.t - c.lastDrag > 1.2; if (ret) { const k = Math.pow(.08, dt); c.oy *= k; c.op *= k; }
  if (S.mode === "drive" && S.car) { const e = S.car;
    if (c.mode === "inside") { const fov = 68; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } const w = e.g.userData.w || 1.8, h = e.g.userData.h || 1.4, r = rightOf(e.h);
      cam.position.set(e.x + Math.sin(e.h) * e.len * .02 + r[0] * -w * .2, h * .82, e.z + Math.cos(e.h) * e.len * .02 + r[1] * -w * .2); const yaw = e.h + c.oy; cam.rotation.set(0, 0, 0); cam.rotation.order = "YXZ"; cam.rotation.y = yaw + Math.PI; cam.rotation.x = -.06 - c.op * .8;
      if (dash) { dash.userData.wheel.rotation.z = -S.joy.x * 1.2; dash.userData.hood.material.color.set(e.hex || "#5e1518"); if ((S.frame & 7) === 0) { const { gc, gt } = dash.userData.gauge, g = gc.getContext("2d"); g.clearRect(0, 0, 128, 128); g.fillStyle = "#0c0e12"; g.beginPath(); g.arc(64, 64, 60, 0, 6.283); g.fill(); g.strokeStyle = "#3ff0ff"; g.lineWidth = 4; g.beginPath(); g.arc(64, 64, 52, 2.4, 2.4 + 4.6 * Math.min(1, Math.abs(e.v) / 50)); g.stroke(); g.fillStyle = "#fff"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(String(Math.round(Math.abs(e.v) * 3.6)), 64, 76); gt.needsUpdate = true; } }
      return; }
    // CHASE (default): low behind the car, a few metres back, road ahead visible; finger-drag orbits then eases back
    if (cam.fov !== 62) { cam.fov = 62; cam.updateProjectionMatrix(); } cam.rotation.order = "XYZ";
    const rate = 3.2 + Math.min(3, Math.abs(e.v) * .08); c.yaw += C.wrap((e.v < -1 ? e.h + Math.PI : e.h) - c.yaw) * Math.min(1, dt * rate);
    const yaw = c.yaw + c.oy, el = .14 + c.op, d = (4.0 + e.len * .55) * (c.zoom || 1) + Math.min(1.2, Math.abs(e.v) * .03);
    const tx = e.x, ty = 1.05, tz = e.z; let px = tx - Math.sin(yaw) * Math.cos(el) * d, py = ty + .55 + Math.sin(el) * d, pz = tz - Math.cos(yaw) * Math.cos(el) * d; [px, py, pz] = camCollide(tx, ty, tz, px, py, pz);
    cam.position.set(px, Math.max(.6, py), pz); cam.lookAt(e.x + Math.sin(c.yaw) * 5, 1.15, e.z + Math.cos(c.yaw) * 5); return; }
  // WALK: third person behind the hero
  if (cam.fov !== 60) { cam.fov = 60; cam.updateProjectionMatrix(); } cam.rotation.order = "XYZ"; const p = S.player;
  if (p.moving && S.t - c.lastDrag > 1.5) c.yaw += C.wrap(p.h - c.yaw) * Math.min(1, dt * .9);
  const yaw = c.yaw + c.oy, el = .1 + c.op * .7, d = 5.4 * (c.zoom || 1), tx = p.x, ty = 1.55, tz = p.z; let px = tx - Math.sin(yaw) * Math.cos(el) * d, py = ty + .45 + Math.sin(el) * d, pz = tz - Math.cos(yaw) * Math.cos(el) * d; [px, py, pz] = camCollide(tx, ty, tz, px, py, pz);
  cam.position.set(px, py, pz); cam.lookAt(tx + Math.sin(yaw) * 2.5, 1.45, tz + Math.cos(yaw) * 2.5); }
function srUpdate(dt) { const cam = camera(); if (!SR.held) { SR.idle += dt; SR.yaw += SR.vy; SR.pitch = C.clamp(SR.pitch + SR.vp, .04, PMAX); const f = Math.pow(.02, dt); SR.vy *= f; SR.vp *= f; }
  if (SR.target && !SR.held) { const kk = Math.min(1, dt * 5); SR.yaw += (SR.target.yaw - SR.yaw) * kk; SR.pitch += (SR.target.pitch - SR.pitch) * kk; SR.idle = 0; if (Math.abs(SR.target.yaw - SR.yaw) + Math.abs(SR.target.pitch - SR.pitch) < .002) { SR.yaw = SR.target.yaw; SR.pitch = SR.target.pitch; SR.target = null; SR.idle = -3; } }
  if (!SR.target && !SR.held && SR.idle > 2.5 && Math.abs(SR.vy) < .002) SR.yaw += dt * .3 * Math.min(1, (SR.idle - 2.5) / 1.5); // auto-spin until touched
  const gc = W.garageCar(), len = gc ? gc.userData.len : 4.4, asp = cam.aspect || 1.7, d = SR.dist * (len / 4.4 * .3 + .7) * (asp < 1.15 ? Math.min(1.9, .95 / asp) : 1), cy = .9;
  if (cam.fov !== 42) { cam.fov = 42; cam.updateProjectionMatrix(); } cam.rotation.order = "XYZ";
  cam.position.set(Math.sin(SR.yaw) * Math.cos(SR.pitch) * d, cy + Math.sin(SR.pitch) * d, Math.cos(SR.yaw) * Math.cos(SR.pitch) * d); cam.lookAt(0, cy - .15, 0);
  if (W.turntable) W.turntable.rotation.y += dt * .05; }
function setViewShift() { const cam = camera(), w = innerWidth, h = innerHeight; if (S.mode === "menu" && w > h) cam.setViewOffset(w, h, w * .17, -h * .02, w, h); else if (S.mode === "menu") cam.setViewOffset(w, h, 0, -h * .02, w, h); else cam.clearViewOffset(); }

/* ---------------- minimap (heading-up, static base map + live layer) ---------------- */
const MM = { x0: -300, z0: -230, w: 640, h: 560 }; let mmBase = null; const mmc = $("#minimap"), mmg = mmc.getContext("2d");
function buildMinimap() { mmBase = document.createElement("canvas"); mmBase.width = MM.w; mmBase.height = MM.h; const g = mmBase.getContext("2d"), X = x => x - MM.x0, Z = z => z - MM.z0;
  g.fillStyle = "#26303b"; g.fillRect(0, 0, MM.w, MM.h); g.fillStyle = "#1f5a7a"; g.fillRect(X(262), 0, MM.w, MM.h); g.fillRect(0, Z(268), MM.w, MM.h); g.fillStyle = "#c9b98a"; g.fillRect(X(-262), Z(247), 524, 21);
  for (const b of W.city.blocks) { g.fillStyle = b.park ? "#2f5a3e" : "#303b48"; g.fillRect(X(b.x0 - 3), Z(b.z0 - 3), b.x1 - b.x0 + 6, b.z1 - b.z0 + 6); }
  g.fillStyle = "#4b5868"; for (const b of W.city.boxes) g.fillRect(X(b.x0), Z(b.z0), b.x1 - b.x0, b.z1 - b.z0);
  g.strokeStyle = "#cfd6de"; g.lineWidth = 11; g.lineCap = "square"; for (const x of C.XS) { g.beginPath(); g.moveTo(X(x), Z(C.ZS[0])); g.lineTo(X(x), Z(C.ZS[C.ZS.length - 1])); g.stroke(); } for (const z of C.ZS) { g.beginPath(); g.moveTo(X(C.XS[0]), Z(z)); g.lineTo(X(C.XS[C.XS.length - 1]), Z(z)); g.stroke(); }
  g.strokeStyle = "rgba(232,181,44,.7)"; g.lineWidth = 1; g.setLineDash([4, 4]); for (const x of C.XS) { g.beginPath(); g.moveTo(X(x), Z(C.ZS[0])); g.lineTo(X(x), Z(C.ZS[C.ZS.length - 1])); g.stroke(); } for (const z of C.ZS) { g.beginPath(); g.moveTo(X(C.XS[0]), Z(z)); g.lineTo(X(C.XS[C.XS.length - 1]), Z(z)); g.stroke(); } g.setLineDash([]);
  g.fillStyle = "#3a8fd8"; for (const h of W.HIDES) { g.fillRect(X(h.x) - 6, Z(h.z) - 5, 12, 10); } }
function drawMinimap() { if (!mmBase) return; const P = S.mode === "drive" && S.car ? S.car : S.player, hd = S.mode === "drive" && S.car ? S.car.h : S.cam.yaw + S.cam.oy, W0 = mmc.width, sc = .8, g = mmg;
  g.save(); g.fillStyle = "#26303b"; g.fillRect(0, 0, W0, W0); g.translate(W0 / 2, W0 / 2); g.rotate(hd - Math.PI); g.scale(sc, sc); g.translate(-(P.x - MM.x0), -(P.z - MM.z0)); g.drawImage(mmBase, 0, 0);
  const X = x => x - MM.x0, Z = z => z - MM.z0, m = S.mission;
  if (m && m.route) { g.strokeStyle = "#ffd23a"; g.lineWidth = 6; g.beginPath(); m.route.forEach((p, i) => i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z))); g.stroke(); }
  for (const e of S.ents) { if (e === S.car) continue; g.fillStyle = e.kind === "police" ? "#ff3b3b" : e.kind === "rival" ? "#ff8a3a" : e.kind === "parked" && e === G.ownCar ? "#3ff0ff" : "rgba(255,255,255,.55)"; g.beginPath(); g.arc(X(e.x), Z(e.z), e.kind === "police" ? 6 : 3.4, 0, 6.283); g.fill(); }
  if (m) { g.fillStyle = "#ffd23a"; g.strokeStyle = "#000"; g.lineWidth = 2; const tt = m.target; g.beginPath(); g.arc(X(tt.x), Z(tt.z), 9, 0, 6.283); g.fill(); g.stroke(); if (m.cps) { g.fillStyle = "rgba(255,210,58,.6)"; for (let k = m.cp + 1; k < m.cps.length; k++) { g.beginPath(); g.arc(X(m.cps[k].x), Z(m.cps[k].z), 5, 0, 6.283); g.fill(); } } }
  g.restore(); // player arrow (always up)
  g.fillStyle = "#3aa0ff"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.moveTo(W0 / 2, W0 / 2 - 16); g.lineTo(W0 / 2 + 11, W0 / 2 + 12); g.lineTo(W0 / 2, W0 / 2 + 6); g.lineTo(W0 / 2 - 11, W0 / 2 + 12); g.closePath(); g.fill(); g.stroke(); }

/* ---------------- screens ---------------- */
function adsOn() { try { return !!(A && JSON.parse(A.getConfig()).adsEnabled !== false); } catch (e) { return !!A; } }
function bannerVis(v) { document.body.classList.toggle("banner", !!(v && adsOn())); if (A && A.setBannerVisible) try { A.setBannerVisible(!!v); } catch (e) {} }
function show(id, on) { $(id).classList.toggle("hidden", !on); }
function setHud() { const m = S.mode, drive = m === "drive", walk = m === "walk"; show("#hud", drive || walk); show("#menu", m === "menu"); show("#garage", m === "garage");
  show("#pedals", drive); show("#bExit", drive); show("#speed", drive); show("#bEnter", false); show("#hCam", drive); show("#mBox", !!S.mission);
  document.body.classList.toggle("ctlNormal", st.opt.ctl === "normal"); $("#hCamLbl").textContent = S.cam.mode === "inside" ? "Inside" : "Chase"; bannerVis(m === "menu" || m === "garage"); setViewShift(); updateCoins(); }
function goMenu() { if (S.mission) endMission(false, true); S.mode = "menu"; showMenuCar(); setHud(); }
function showMenuCar() { const def = C.car(st.car); W.showCar(def.model, C.paintHex(def, st.paint[def.id])); $("#mCarName").textContent = def.name + " · " + (C.PAINTS.find(p => p[0] === (st.paint[def.id] || "factory")) || C.PAINTS[0])[1]; renderSwatches($("#mSw"), def, true); }
function renderSwatches(el, def, big) { el.innerHTML = ""; const cur = st.paint[def.id] || "factory"; for (const p of C.PAINTS) { const b = document.createElement("button"); b.style.background = p[2] || def.color; b.title = p[1]; b.setAttribute("aria-label", p[1]); if (p[0] === cur) b.classList.add("on");
    b.onclick = () => { st.paint[def.id] = p[0]; save(); const gc = W.garageCar(); if (gc) W.repaint(gc, C.paintHex(def, p[0])); if (G.ownCar && G.ownCar.def && G.ownCar.def.id === def.id) W.repaint(G.ownCar.g, C.paintHex(def, p[0])); renderSwatches(el, def, big); if (big) $("#mCarName").textContent = def.name + " · " + p[1]; else $("#gPaintName").textContent = "Paint: " + p[1]; chime(1200); }; el.appendChild(b); } }
function enterWorld() { if (S.mode === "walk" || S.mode === "drive") return; closePanel(); S.mode = "walk";
  if (!G.ownCar || G.ownCar.def.id !== st.car) spawnOwnCar(-92, 243.8, Math.PI / 2); else { const c = G.ownCar; if (S.car !== c && c.kind !== "parked") { c.kind = "parked"; } }
  if (S.car) { S.mode = "drive"; hero.visible = false; } else { hero.visible = true; } S.cam.yaw = S.player.h; setHud(); toast(S.car ? "" : "Walk to your car and tap ENTER CAR", 2600); }
// garage
function openGarage() { S.mode = "garage"; gIndex = Math.max(0, C.CARS.findIndex(c => c.id === st.car)); renderGarage(); setHud(); SR.idle = 0; }
function renderGarage() { const def = C.CARS[gIndex], owned = st.owned.includes(def.id), lvl = C.level(st.xp);
  const pills = $("#gPills"); pills.innerHTML = ""; C.CARS.forEach((c, i) => { const b = document.createElement("button"); b.textContent = (c.vintage ? "Classic · " : "") + c.name.replace(/ '\d\d$/, ""); if (i === gIndex) b.classList.add("on"); if (!st.owned.includes(c.id)) b.classList.add("lock"); b.onclick = () => { gIndex = i; renderGarage(); }; pills.appendChild(b); });
  const on = pills.children[gIndex]; if (on && on.scrollIntoView) try { on.scrollIntoView({ inline: "center", block: "nearest" }); } catch (e) {}
  W.showCar(def.model, C.paintHex(def, st.paint[def.id])); $("#gKind").textContent = def.kind + (def.vintage ? " · Wiperlight classic" : ""); $("#gName").textContent = def.name; $("#gDesc").textContent = def.desc;
  const s = C.stats(def, st.upg[def.id]); $("#gStats").innerHTML = `<span>Top ${Math.round(s.vmax * 3.6)} km/h</span><span>Accel ${s.acc.toFixed(1)}</span><span>Grip ${s.grip.toFixed(2)}</span>`;
  renderSwatches($("#gSw"), def, false); $("#gPaintName").textContent = "Paint: " + (C.PAINTS.find(p => p[0] === (st.paint[def.id] || "factory")) || C.PAINTS[0])[1];
  const up = $("#gUpg"); up.innerHTML = ""; if (owned) for (const k of ["speed", "handling"]) { const l = (st.upg[def.id] || {})[k] || 0, cost = C.upgCost(l), b = document.createElement("button"); b.innerHTML = (k === "speed" ? "Speed" : "Handling") + " " + "■".repeat(l) + "□".repeat(3 - l) + (cost ? `<i>${fmt(cost)}</i>` : "<i>MAX</i>");
    b.onclick = () => { if (!cost) return; if (st.coins < cost) { toast("Not enough coins. Do a mission!"); return; } st.coins -= cost; st.upg[def.id] = Object.assign({}, st.upg[def.id]); st.upg[def.id][k] = l + 1; save(); chime(990); renderGarage(); updateCoins(); }; up.appendChild(b); }
  const act = $("#gAct"); if (owned) act.textContent = st.car === def.id ? "Drive this car" : "Select & drive"; else if (lvl < def.lvl) act.textContent = "Unlocks at level " + def.lvl; else act.textContent = "Buy for " + fmt(def.price);
  act.onclick = () => { if (owned) { st.car = def.id; save(); if (G.ownCar) { const o = G.ownCar; spawnOwnCar(o.x, o.z, o.h); } S.mode = "menu"; enterWorldFromGarage(); return; } if (C.canBuy(st, def)) { st.coins -= def.price; st.owned.push(def.id); st.car = def.id; save(); chime(1300); toast(def.name + " is yours!"); renderGarage(); updateCoins(); } else if (lvl < def.lvl) toast("Reach level " + def.lvl + " to unlock"); else toast("Not enough coins yet"); }; }
function enterWorldFromGarage() { if (S.car && S.car !== G.ownCar) { /* keep current */ } S.mode = "menu"; enterWorld(); }
$("#gPrev").onclick = () => { gIndex = (gIndex + C.CARS.length - 1) % C.CARS.length; renderGarage(); }; $("#gNext").onclick = () => { gIndex = (gIndex + 1) % C.CARS.length; renderGarage(); };
$("#gBack").onclick = () => { goMenu(); }; $$("#gViews button").forEach(b => b.onclick = () => { const v = { front: [0, .25], back: [Math.PI, .25], left: [-Math.PI / 2, .2], top: [SR.yaw, 1.45] }[b.dataset.q]; const base = Math.round((SR.yaw - v[0]) / 6.283) * 6.283; SR.target = { yaw: b.dataset.q === "top" ? SR.yaw : v[0] + base, pitch: v[1] }; });
// panels
function openPanel(html) { $("#pBody").innerHTML = html; show("#panel", true); }
function closePanel() { show("#panel", false); }
$("#pClose").onclick = closePanel;
function jobsPanel() { const dk = C.dayKey(), d = C.dailyFor(dk), doneToday = st.lastDaily === dk; let h = `<h2>Missions</h2><p>Coins: ${fmt(st.coins)} · Level ${C.level(st.xp)} · Streak ${C.liveStreak(st)}</p><h3>Daily mission</h3>`;
  h += `<button class="job daily" data-t="${d.type}" data-d="1"><span class="jic" style="background:${MCOL[d.type]}">★</span><span><b>${C.MNAMES[d.type]}</b><small>${doneToday ? "Done today. Come back tomorrow for your streak!" : "Bonus " + fmt(d.bonus) + " + streak day"}</small></span><em>${doneToday ? "✓" : "+" + fmt(d.bonus)}</em></button><h3>City jobs</h3>`;
  for (const t of C.MTYPES) h += `<button class="job" data-t="${t}"><span class="jic" style="background:${MCOL[t]}">${MLABEL[t][0]}</span><span><b>${C.MNAMES[t]}</b><small>${C.MDESC[t]}</small></span><em>Best ${fmt(st.best[t] || 0)}</em></button>`;
  openPanel(h); $$("#pBody .job").forEach(b => b.onclick = () => { if (b.dataset.d && doneToday) { toast("Daily mission already done today"); return; } startMission(b.dataset.t, !!b.dataset.d); }); }
function seg(key, opts, labels) { return `<div class="seg" data-k="${key}">` + opts.map((o, i) => `<button data-v="${o}" class="${String(st.opt[key]) === String(o) ? "on" : ""}">${labels[i]}</button>`).join("") + "</div>"; }
function settingsPanel() { let h = `<h2>Settings</h2><h3>Graphics</h3>`;
  h += `<div class="opt">Quality ${seg("gfx", ["auto", "low", "medium", "high"], ["Auto", "Low", "Medium", "High"])}</div><div class="opt">Battery saver (30 fps) ${seg("fps30", [false, true], ["Off", "On"])}</div>`;
  h += `<div class="opt">Time of day ${seg("tod", ["sunset", "day", "night", "cycle"], ["Sunset", "Day", "Night", "Cycle"])}</div><div class="opt">Weather ${seg("weather", ["auto", "clear", "rain"], ["Auto", "Clear", "Rain"])}</div>`;
  h += `<div class="opt">Traffic ${seg("traffic", ["low", "normal", "busy"], ["Low", "Normal", "Busy"])}</div><div class="opt">Pedestrians ${seg("peds", [true, false], ["On", "Off"])}</div><h3>Sound & controls</h3>`;
  h += `<div class="opt">Music ${seg("music", [0, .4, .7, 1], ["Off", "Low", "Mid", "High"])}</div><div class="opt">Effects ${seg("sfx", [0, .5, .8], ["Off", "Low", "On"])}</div><div class="opt">Speed units ${seg("units", ["kmh", "mph"], ["km/h", "mph"])}</div>`;
  h += `<div class="opt">Button size ${seg("ctl", ["big", "normal"], ["Big", "Normal"])}</div><div class="opt">Camera returns behind car ${seg("camReturn", [true, false], ["On", "Off"])}</div><div class="opt">Vibration ${seg("vibe", [true, false], ["On", "Off"])}</div>`;
  h += `<h3>Privacy</h3><div class="opt"><span>Privacy policy</span><button class="btn sm" id="sPriv">Open</button></div>` + (A && A.privacyOptionsRequired && A.privacyOptionsRequired() ? `<div class="opt"><span>Ad privacy choices</span><button class="btn sm" id="sAdPriv">Change</button></div>` : "") + `<div class="opt"><span>Version 1.0.0</span><button class="btn sm" id="sCred">Credits</button></div>`;
  openPanel(h); $$("#pBody .seg").forEach(sg => sg.querySelectorAll("button").forEach(b => b.onclick = () => { let v = b.dataset.v; v = v === "true" ? true : v === "false" ? false : isNaN(+v) || v === "" ? v : +v; st.opt[sg.dataset.k] = v; save(); applyOpts(sg.dataset.k); settingsPanel(); }));
  const pv = $("#sPriv"); if (pv) pv.onclick = () => { if (A && A.privacyUrl) A.openUrl(A.privacyUrl()); else window.open("../privacy-policy.html","_blank"); }; const ap = $("#sAdPriv"); if (ap) ap.onclick = () => A.showPrivacyOptions(); $("#sCred").onclick = creditsPanel; }
function creditsPanel() { openPanel(`<h2>Credits</h2><div class="credits"><p><b>Coralport City: Open Drive</b> — original game, code and city design by Awais Khan.</p>
  <h3>3D car models (CC0 1.0)</h3><p>Mint (mint.gg) free CC0 models: Red Sports Car, Yellow Sports Car, Yellow Taxi Cab, Hybrid Hatchback Car, Black and White Police Car, 1980s Square-Body Pickup, Wood-Panel Station Wagon, 1980s Boxy Hatchback, 1980s Boxy Station Wagon, 1970s Compact Hatchback. Traffic cars: Kenney Car Kit (kenney.nl, CC0).</p>
  <h3>Scenery (CC0 1.0)</h3><p>Trees (Italian stone pine, green oak, round bush, pink cherry blossom, green maple) and cast-iron street lamp: Mint, CC0. Asphalt 02 texture (Rob Tuytel) and Autumn Road HDRI (Sergej Majboroda): Poly Haven, CC0.</p>
  <h3>Music (CC0 1.0, OpenGameArt.org)</h3><p>Instrumental tracks released to the public domain (CC0) on OpenGameArt.org: “Morning Sky” by Centurion_of_war; “Sand Castles”, “A Place I Call Home”, “Peaceful Days”, “Innocence” and “Childhood Friends” by Juhani Junkala (SubspaceAudio); “Heavenly Loop” and “Slow Stride” by isaiah658; “Calm Ambient 1” and “Calm Piano 1” by cynicmusic; “Dream (Ambience)” by TokyoGeisha. No voices.</p>
  <h3>Engine</h3><p>three.js (MIT licence, © three.js authors). Ads by Google AdMob.</p><p>No real car brands, places or logos are used. Any resemblance is coincidental.</p></div>`); }
function pausePanel() { openPanel(`<h2>Paused</h2><div style="display:flex;flex-direction:column;gap:10px;margin-top:6px"><button class="btn gold" id="pRes">Resume</button><button class="btn" id="pJobs">Missions</button><button class="btn" id="pSet">Settings</button>${S.mission ? '<button class="btn" id="pQuit">Quit mission</button>' : ""}<button class="btn" id="pMenu">Main menu</button></div>`);
  $("#pRes").onclick = closePanel; $("#pJobs").onclick = jobsPanel; $("#pSet").onclick = settingsPanel; $("#pMenu").onclick = () => { closePanel(); goMenu(); }; const q = $("#pQuit"); if (q) q.onclick = () => { endMission(false, true); closePanel(); setHud(); }; }
function dailyPanel() { const dk = C.dayKey(), d = C.dailyFor(dk), done = st.lastDaily === dk; openPanel(`<h2>Daily mission</h2><p>${C.MNAMES[d.type]} — ${C.MDESC[d.type]}</p><p style="margin-top:8px">Reward bonus: <b style="color:#f5c542">${fmt(d.bonus)}</b> · Current streak: <b>${C.liveStreak(st)}</b> day(s)</p><div style="margin-top:14px"><button class="btn gold" id="dGo">${done ? "Done today ✓" : "Start now"}</button></div>`);
  $("#dGo").onclick = () => { if (!done) startMission(d.type, true); else closePanel(); }; }
function applyOpts(k) { if (k === "gfx") { pickQuality(); initPeds(); } if (k === "traffic") initTraffic(); if (k === "peds") initPeds(); if (k === "music" && music) { music.volume = st.opt.music * .6; if (st.opt.music > 0) music.play().catch(() => {}); else music.pause(); }
  if (k === "tod") setTod(true); if (k === "weather") weather.next = 0; if (k === "ctl" || k === "units") setHud(); }
function pickQuality() { let l = st.opt.gfx; if (l === "auto") l = G.autoLevel || ((navigator.hardwareConcurrency || 4) >= 8 ? "medium" : "low"); W.setQuality(l); }
$("#mPlay").onclick = () => { startAudio(); enterWorld(); }; $("#mJobs").onclick = () => { startAudio(); jobsPanel(); }; $("#mGarage").onclick = () => { startAudio(); openGarage(); }; $("#mSet").onclick = settingsPanel; $("#mCredits").onclick = creditsPanel; $("#mDaily").onclick = dailyPanel;
$("#mBonus").onclick = () => { if (A && A.isRewardedReady && A.isRewardedReady()) A.showRewarded("bonus"); else { if (A && A.loadRewarded) A.loadRewarded(); toast("No video ready right now. Try again in a minute."); } };
$("#rDouble").onclick = () => { if (A && A.isRewardedReady && A.isRewardedReady()) A.showRewarded("double"); else toast("No video ready right now."); };
window.__reward = (tag, earned) => { if (!earned) return; if (tag === "bonus") { addCoins(150); toast("+$150 bonus coins!"); } if (tag === "double" && S.lastReward) { addCoins(S.lastReward); toast("Coins doubled! +" + fmt(S.lastReward)); S.lastReward = 0; $("#rDouble").classList.add("hidden"); } };
function afterResult(next) { show("#result", false); const want = C.shouldInterstitial({ adsEnabled: adsOn(), firstSession: st.sessions <= 1, now: Date.now(), lastInt: S.lastInt, minGapSec: 90, missions: S.missionsSinceAd, every: 2 });
  const go = () => { if (next) jobsPanel(); setHud(); }; if (want && A && A.showInterstitial) { window.__adClosed = () => { window.__adClosed = null; go(); }; if (A.showInterstitial()) { S.lastInt = Date.now(); S.missionsSinceAd = 0; return; } window.__adClosed = null; } go(); }
$("#rRoam").onclick = () => afterResult(false); $("#rNext").onclick = () => afterResult(true);
$("#hPause").onclick = pausePanel; $("#hMissions").onclick = jobsPanel; $("#hCam").onclick = () => { S.cam.mode = S.cam.mode === "chase" ? "inside" : "chase"; st.opt.cam = S.cam.mode; save(); S.cam.oy = S.cam.op = 0; setHud(); };
function actButton() { if (S.mode === "walk") { const c = nearestCar(); if (c) enterCar(c); } else if (S.mode === "drive") exitCar(); }
$("#bEnter").onclick = actButton; $("#bExit").onclick = actButton;
window.onBackKey = () => { if (!$("#panel").classList.contains("hidden")) { closePanel(); return "handled"; } if (!$("#result").classList.contains("hidden")) { afterResult(false); return "handled"; } if (S.mode === "garage") { goMenu(); return "handled"; } if (S.mode === "walk" || S.mode === "drive") { pausePanel(); return "handled"; } return "exit"; };
window.onAppPause = () => { if (music) music.pause(); if (ac) ac.suspend(); save(); }; window.onAppResume = () => { if (music && st.opt.music > 0 && S.mode !== "loading") music.play().catch(() => {}); if (ac) ac.resume(); };
window.__jxLaunch = a => { if (a === "daily") dailyPanel(); };

/* ---------------- time of day + weather ---------------- */
const weather = { next: 0, on: 0, target: 0 };
function setTod(force) { const o = st.opt.tod; if (o === "cycle") { if (force) S.tod = .66; return; } S.tod = { sunset: .675, day: .45, night: .9 }[o] || .675; W.setTime(S.tod); }
function weatherTick(dt) { const o = st.opt.weather; if (o === "rain") weather.target = 1; else if (o === "clear") weather.target = 0; else { weather.next -= dt; if (weather.next <= 0) { weather.target = Math.random() < .22 ? 1 : 0; weather.next = weather.target ? 80 + Math.random() * 60 : 200 + Math.random() * 160; } }
  const r = W.env.rain + C.clamp(weather.target - W.env.rain, -dt * .25, dt * .25); if (Math.abs(r - W.env.rain) > .001) { W.setRain(r); W.setWet(Math.min(1, r * 1.3)); } }

/* ---------------- main loop ---------------- */
let last = performance.now(), fpsAcc = 0, fpsN = 0, fpsT = 0, skip = false; S.frame = 0;
function update(dt) { S.t += dt; S.frame++;
  if (st.opt.tod === "cycle" && S.mode !== "menu" && S.mode !== "garage") { S.tod = (S.tod + dt / 1440) % 1; if ((S.frame & 15) === 0) W.setTime(S.tod); }
  if (S.mode === "walk") { let jx = S.joy.x, jy = S.joy.y; if (keys.KeyW || keys.ArrowUp) jy = 1; if (keys.KeyS || keys.ArrowDown) jy = -1; if (keys.KeyA || keys.ArrowLeft) jx = -1; if (keys.KeyD || keys.ArrowRight) jx = 1; const p = S.player;
    C.stepWalk(p, jx, jy, S.cam.yaw + S.cam.oy, dt); const c = C.collide(W.city, p.x, p.z, .45); p.x = c.x; p.z = c.z; for (const e of S.ents) { const d = Math.hypot(e.x - p.x, e.z - p.z), m = e.len * .42; if (d < m) { p.x = e.x + (p.x - e.x) / d * m; p.z = e.z + (p.z - e.z) / d * m; } }
    hero.position.set(p.x, .04, p.z); if (p.moving) hero.rotation.y += C.wrap(p.h - hero.rotation.y) * Math.min(1, dt * 12); W.animPerson(hero, p.moving || 0, dt);
    const nc = nearestCar(); show("#bEnter", !!nc); if (nc) $("#bEnter").textContent = nc === G.ownCar ? "ENTER CAR" : nc.kind === "traffic" ? "BORROW CAR" : "ENTER CAR"; }
  if (S.mode === "drive") { drivePlayer(dt); const kmh = Math.abs(S.car.v) * 3.6; $("#hKmh").textContent = Math.round(st.opt.units === "mph" ? kmh * .621 : kmh); $("#hUnit").textContent = st.opt.units === "mph" ? "mph" : "km/h"; }
  if (S.mode === "walk" || S.mode === "drive") { updateTraffic(dt); updatePeds(dt); missionTick(dt); weatherTick(dt); const night = W.env.night;
    for (const e of S.ents) W.carLights(e.g, e.brake || (e.parked && false), night, S.t); if ((S.frame % 3) === 0) drawMinimap(); }
  updateCamera(dt); const f = S.mode === "drive" && S.car ? S.car : S.player; W.update(dt, S.t, { x: f.x, z: f.z }); engineUpdate(); }
G.update = update;
function loop(now) { requestAnimationFrame(loop); let dt = Math.min(.05, (now - last) / 1000); if (st && st.opt.fps30) { skip = !skip; if (skip) return; } last = now; if (S.mode === "loading") return;
  try { update(dt); if (!G.skipRender) W.render(S.mode === "menu" || S.mode === "garage"); } catch (e) { $("#err").textContent = String(e && e.stack || e).slice(0, 400); }
  fpsAcc += dt; fpsN++; if (fpsAcc > 1) { S.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; if (st.opt.gfx === "auto" && (S.mode === "drive" || S.mode === "walk")) { fpsT++; if (fpsT === 6 && S.fps < 24 && W.q.level !== "low") { G.autoLevel = "low"; pickQuality(); initPeds(); toast("Graphics set to Low for smoother play"); } } } }

/* ---------------- boot ---------------- */
function boot() { load(); S.cam.mode = st.opt.cam === "inside" ? "inside" : "chase"; const bar = $("#ldBar");
  W.init($("#gl")); pickQuality(); makeHero(); makeDash(); buildMinimap(); hero.position.set(S.player.x, .04, S.player.z); hero.rotation.y = S.player.h;
  ["redsports", "yellowsports", "taxi", "hatch", "police", "pickup", "woodwagon", "boxyhatch", "boxywagon", "hatch70"].forEach(n => W.loadModel(n));
  initTraffic(); initPeds(); spawnOwnCar(-92, 243.8, Math.PI / 2); S.tod = .675; setTod(true); if (st.opt.tod === "cycle") W.setTime(S.tod); weather.next = 120; if (st.opt.weather === "rain") { W.setRain(1); W.setWet(1); }
  let p = 5; const iv = setInterval(() => { p = Math.min(95, p + 7); bar.style.width = p + "%"; }, 120);
  let finDone = false; const fin = () => { if (finDone) return; finDone = true; clearInterval(iv); bar.style.width = "100%"; setTimeout(() => { show("#loading", false); window.__ready = true; applyQuery(); }, 150); };
  W.whenReady(fin); setTimeout(() => { if (!window.__ready) fin(); }, 15000); addEventListener("resize", () => { W.resize(); setViewShift(); }); updateCoins(); }
function applyQuery() { const shot = qs.get("shot"); if (qs.get("tod")) { st.opt.tod = "fixed"; S.tod = +qs.get("tod"); W.setTime(S.tod); } if (qs.get("rain")) { W.setRain(+qs.get("rain")); W.setWet(+qs.get("rain")); st.opt.weather = "rain"; }
  if (qs.get("car")) { const id = qs.get("car"); if (!st.owned.includes(id)) st.owned.push(id); st.car = id; if (qs.get("paint")) st.paint[id] = qs.get("paint"); spawnOwnCar(-92, 243.8, Math.PI / 2); }
  if (!shot) { goMenu(); return; } G.shot(shot); }
G.shot = function (shot) { // deterministic scenes for screenshots / tests
  if (shot === "menu") { goMenu(); SR.yaw = .75; SR.pitch = .2; SR.idle = -999; return; }
  if (shot === "garage") { openGarage(); SR.yaw = .8; SR.pitch = .24; SR.idle = -999; return; }
  if (shot === "concept") { S.mode = "menu"; enterWorld(); G.ownCar.x = -91.5; G.ownCar.z = 244.2; G.ownCar.h = Math.PI / 2 + .06; place(G.ownCar); enterCar(G.ownCar); startMission("delivery"); S.mission.pick = { x: 150, z: 231.5 }; S.mission.target = S.mission.pick; S.mission.route = null; S.car.v = 0; exitCar(); S.player.x = -93.6; S.player.z = 240.6; S.player.h = Math.PI / 2 + .5; hero.rotation.y = S.player.h; S.cam.yaw = Math.PI / 2 + .05; S.cam.oy = 0; for (let i = 0; i < 30; i++) update(1 / 30); hero.rotation.y = Math.PI / 2 + .9; return; }
  if (shot === "walk") { S.mode = "menu"; enterWorld(); S.player.x = -95.5; S.player.z = 241.6; S.player.h = Math.PI / 2 - .5; S.cam.yaw = Math.PI / 2 - .12; G.ownCar.x = -91.5; G.ownCar.z = 243.8; place(G.ownCar); for (let i = 0; i < 40; i++) update(1 / 30); return; }
  S.mode = "menu"; enterWorld(); enterCar(G.ownCar); const e = S.car;
  if (shot === "chase" || shot === "rain" || shot === "inside") { e.x = -150; e.z = 238.5; e.h = Math.PI / 2; e.v = 9; S.cam.yaw = e.h; if (shot === "inside") S.cam.mode = "inside"; S.inp.gas = 1; for (let i = 0; i < 50; i++) update(1 / 30); S.inp.gas = 0; return; }
  if (shot === "traffic") { e.x = -60 + 1.9; e.z = 152; e.h = Math.PI; e.vh = e.h; e.v = 0; S.cam.yaw = e.h; for (let i = 0; i < 10; i++) update(1 / 30); G.freezeTraffic = true;
    const VM = ["pickup", "woodwagon", "boxyhatch", "boxywagon", "hatch70"], tr = S.ents.filter(x => x.kind === "traffic"); for (const t of tr) if (Math.hypot(t.x - e.x, t.z - e.z) < 90) { t.x += 600; place(t); }
    const vint = tr.filter(x => VM.includes(x.model)).slice(0, 4), spots = [[-61.9, 134, 0], [-58.1, 136, Math.PI], [-61.9, 110, 0], [-58.1, 116, Math.PI]];
    vint.forEach((t, i) => { const p = spots[i]; t.x = p[0]; t.z = p[1]; t.h = t.vh = p[2]; t.v = 0; place(t); }); for (let i = 0; i < 20; i++) update(1 / 30); return; }
  if (shot === "mission") { e.x = -120; e.z = 238.5; e.h = Math.PI / 2; startMission("delivery"); S.mission.pick = { x: 30, z: 249.5 }; S.mission.target = S.mission.pick; S.mission.route = null; e.v = 8; for (let i = 0; i < 40; i++) update(1 / 30); return; }
  if (shot === "race") { e.x = 0; e.z = 1.9; e.h = Math.PI / 2; startMission("race"); for (let i = 0; i < 130; i++) update(1 / 30); return; }
  if (shot === "chasepolice") { e.x = 60; e.z = -58; e.h = -Math.PI / 2; startMission("chase"); S.mission.cop.x = e.x + 10; S.mission.cop.z = e.z + 2.2; S.mission.cop.h = S.mission.cop.vh = e.h; place(S.mission.cop); for (let i = 0; i < 40; i++) update(1 / 30); S.cam.oy = .62; S.cam.op = .1; S.cam.lastDrag = S.t + 999; for (let i = 0; i < 30; i++) update(1 / 30); return; } };
// test hooks
window.__test = { S, SR, st: () => st, update, enterWorld, enterCar: () => enterCar(nearestCar(8) || G.ownCar), exitCar, startMission, endMission, openGarage, goMenu, actButton, nearestCar, setHud, pinch: G.pinch, renderGarage, setGIndex: i => { gIndex = i; renderGarage(); }, jobsPanel, settingsPanel, creditsPanel };
requestAnimationFrame(loop);
try { boot(); } catch (e) { $("#err").textContent = String(e && e.stack || e).slice(0, 600); }
})();
