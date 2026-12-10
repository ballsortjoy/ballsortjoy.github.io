/* Coralport City — pure game logic (no DOM): city layout, cars, economy, missions, physics, routing, ads pacing. Original code. */
(function (root) {
"use strict";
const C = {};
C.rng = function (seed) { let s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
C.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
C.wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------------- city layout ---------------- */
// Road centre lines. Forward of a car = (sin h, cos h). +z = south (beach), +x = east (harbour).
const XS = [-240, -180, -120, -60, 0, 60, 120, 180, 240];
const ZS = [-180, -120, -60, 0, 60, 120, 180, 240]; // z=240 = Beach Boulevard
C.XS = XS; C.ZS = ZS; C.ROAD_HW = 7; C.LANE = 3.4; C.WALK = 8.6;
C.BOUNDS = { x0: -252, x1: 252, z0: -192, z1: 252 };
C.DISTRICTS = ["Downtown", "Palm Heights", "Harbour", "Coral Beach", "Old Hill"];
C.district = function (x, z) { if (z > 200) return "Coral Beach"; if (x > 170) return "Harbour"; if (z < -130) return "Old Hill"; if (Math.abs(x) <= 125 && Math.abs(z) <= 125) return "Downtown"; return "Palm Heights"; };
C.onRoad = function (x, z) { const hw = C.ROAD_HW; if (x < C.BOUNDS.x0 || x > C.BOUNDS.x1 || z < C.BOUNDS.z0 || z > C.BOUNDS.z1) return false;
  for (const X of XS) if (Math.abs(x - X) <= hw && z >= ZS[0] - hw && z <= ZS[ZS.length - 1] + hw) return true;
  for (const Z of ZS) if (Math.abs(z - Z) <= hw && x >= XS[0] - hw && x <= XS[XS.length - 1] + hw) return true; return false; };

// Buildings / props colliders (AABB) generated deterministically
C.buildCity = function (seed) {
  const r = C.rng(seed || 7), blocks = [], boxes = [], parks = [];
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const x0 = XS[i] + 10, x1 = XS[i + 1] - 10, z0 = ZS[j] + 10, z1 = ZS[j + 1] - 10, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const dist = C.district(cx, cz), b = { i, j, x0, x1, z0, z1, cx, cz, dist, park: false, beach: false };
    blocks.push(b);
    if (dist === "Coral Beach") { b.beach = true; // low beach cafes on the north half, palms/sand on the south
      const n = 3 + Math.floor(r() * 2), w = (x1 - x0) / n; for (let k = 0; k < n; k++) { const bw = w - .6 - r() * 1.2, bd = 13 + r() * 6, h = Math.round(2 + r() * 3) * 3.4 + 1; boxes.push({ x0: x0 + k * w + .3, x1: x0 + k * w + .3 + bw, z0: z1 - 2 - bd, z1: z1 - 2, h, style: 4 + Math.floor(r() * 2), kind: "cafe" }); } continue; }
    if ((i === 3 && j === 3) || (i === 1 && j === 1) || (i === 5 && j === 5) || (i === 6 && j === 1)) { b.park = true; parks.push(b); continue; }
    if (dist === "Harbour") { // warehouses
      boxes.push({ x0: x0 + 2, x1: x1 - 2, z0: z0 + 3, z1: z0 + 18, h: 8 + r() * 4, style: 6, kind: "warehouse" });
      boxes.push({ x0: x0 + 4, x1: x0 + 18, z0: z1 - 14, z1: z1 - 2, h: 6 + r() * 3, style: 6, kind: "warehouse" }); continue; }
    const down = dist === "Downtown", cd = Math.hypot(cx, cz);
    const cells = down ? 2 : 2; const cw = (x1 - x0) / cells, ch = (z1 - z0) / cells;
    for (let a = 0; a < cells; a++) for (let c = 0; c < cells; c++) {
      if (!down && r() < .18) continue; const pad = 1.5 + r() * 1.5;
      const bx0 = x0 + a * cw + pad, bx1 = x0 + (a + 1) * cw - pad, bz0 = z0 + c * ch + pad, bz1 = z0 + (c + 1) * ch - pad;
      let h = down ? 14 + r() * 26 + Math.max(0, 90 - cd) * .55 : 6 + r() * 9; if (dist === "Old Hill") h = 5 + r() * 6;
      const style = down ? (h > 34 ? 2 + Math.floor(r() * 2) : Math.floor(r() * 4)) : Math.floor(r() * 2) + (r() < .3 ? 4 : 0);
      boxes.push({ x0: bx0, x1: bx1, z0: bz0, z1: bz1, h: Math.round(h / 3.4) * 3.4 + 1, style, kind: down ? "tower" : "house" });
    }
  }
  // grid index for collisions
  const cell = 30, grid = new Map(); const key = (a, b) => a + "," + b;
  boxes.forEach((bx, k) => { for (let a = Math.floor(bx.x0 / cell); a <= Math.floor(bx.x1 / cell); a++) for (let b = Math.floor(bx.z0 / cell); b <= Math.floor(bx.z1 / cell); b++) { const kk = key(a, b); if (!grid.has(kk)) grid.set(kk, []); grid.get(kk).push(k); } });
  return { blocks, boxes, parks, grid, cell, key };
};
C.addBox = function (city, bx) { const k = city.boxes.length; city.boxes.push(bx); for (let a = Math.floor(bx.x0 / city.cell); a <= Math.floor(bx.x1 / city.cell); a++) for (let b = Math.floor(bx.z0 / city.cell); b <= Math.floor(bx.z1 / city.cell); b++) { const kk = city.key(a, b); if (!city.grid.has(kk)) city.grid.set(kk, []); city.grid.get(kk).push(k); } };
// push a circle out of buildings + world bounds; returns {x,z,hit,nx,nz}
C.collide = function (city, x, z, rad) {
  let hit = false, nx = 0, nz = 0; const B = C.BOUNDS;
  if (x < B.x0 + rad) { x = B.x0 + rad; hit = true; nx = 1; } if (x > B.x1 - rad) { x = B.x1 - rad; hit = true; nx = -1; }
  if (z < B.z0 + rad) { z = B.z0 + rad; hit = true; nz = 1; } if (z > B.z1 - rad) { z = B.z1 - rad; hit = true; nz = -1; }
  const a = Math.floor(x / city.cell), b = Math.floor(z / city.cell), seen = new Set();
  for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const l = city.grid.get(city.key(a + da, b + db)); if (!l) continue;
    for (const k of l) { if (seen.has(k)) continue; seen.add(k); const bx = city.boxes[k]; if (bx.ghost) continue;
      const px = C.clamp(x, bx.x0, bx.x1), pz = C.clamp(z, bx.z0, bx.z1), dx = x - px, dz = z - pz, d2 = dx * dx + dz * dz;
      if (d2 < rad * rad) { hit = true;
        if (d2 > 1e-6) { const d = Math.sqrt(d2), p = rad - d; x += dx / d * p; z += dz / d * p; nx = dx / d; nz = dz / d; }
        else { const o = [x - bx.x0, bx.x1 - x, z - bx.z0, bx.z1 - z], m = Math.min.apply(null, o); if (m === o[0]) { x = bx.x0 - rad; nx = -1; } else if (m === o[1]) { x = bx.x1 + rad; nx = 1; } else if (m === o[2]) { z = bx.z0 - rad; nz = -1; } else { z = bx.z1 + rad; nz = 1; } } } } }
  return { x, z, hit, nx, nz };
};

/* ---------------- road graph + routing ---------------- */
C.nodes = []; XS.forEach((x, i) => ZS.forEach((z, j) => C.nodes.push({ x, z, i, j, id: C.nodes.length })));
C.nodeAt = (i, j) => (i < 0 || j < 0 || i >= XS.length || j >= ZS.length) ? null : C.nodes[i * ZS.length + j];
C.neighbors = n => [C.nodeAt(n.i + 1, n.j), C.nodeAt(n.i - 1, n.j), C.nodeAt(n.i, n.j + 1), C.nodeAt(n.i, n.j - 1)].filter(Boolean);
C.nearestNode = function (x, z) { let best = null, bd = 1e9; for (const n of C.nodes) { const d = Math.abs(n.x - x) + Math.abs(n.z - z); if (d < bd) { bd = d; best = n; } } return best; };
// closest point on the road network
C.snapToRoad = function (x, z) { let best = null, bd = 1e9;
  for (const X of XS) { const zz = C.clamp(z, ZS[0], ZS[ZS.length - 1]), d = Math.hypot(x - X, z - zz); if (d < bd) { bd = d; best = { x: X, z: zz, axis: "z" }; } }
  for (const Z of ZS) { const xx = C.clamp(x, XS[0], XS[XS.length - 1]), d = Math.hypot(x - xx, z - Z); if (d < bd) { bd = d; best = { x: xx, z: Z, axis: "x" }; } }
  best.d = bd; return best; };
// Dijkstra over intersections (grid => uniform-ish); returns array of {x,z} from start to goal along roads
C.route = function (fx, fz, tx, tz) {
  const a = C.snapToRoad(fx, fz), b = C.snapToRoad(tx, tz);
  const ends = p => { if (p.axis === "z") { const X = p.x, i = XS.indexOf(X); let j0 = 0; for (let j = 0; j < ZS.length; j++) if (ZS[j] <= p.z) j0 = j; const j1 = Math.min(ZS.length - 1, j0 + 1); return [C.nodeAt(i, j0), C.nodeAt(i, j1)]; }
    const j = ZS.indexOf(p.z); let i0 = 0; for (let i = 0; i < XS.length; i++) if (XS[i] <= p.x) i0 = i; const i1 = Math.min(XS.length - 1, i0 + 1); return [C.nodeAt(i0, j), C.nodeAt(i1, j)]; };
  const sameSeg = (a.axis === b.axis) && ((a.axis === "z" && a.x === b.x) || (a.axis === "x" && a.z === b.z));
  if (sameSeg) { const ea = ends(a), eb = ends(b); if (ea[0] === eb[0] && ea[1] === eb[1]) return [{ x: a.x, z: a.z }, { x: b.x, z: b.z }]; }
  const dist = new Map(), prev = new Map(), open = new Set();
  const sa = ends(a), sb = ends(b);
  for (const n of sa) { const d = Math.hypot(n.x - a.x, n.z - a.z); if (!dist.has(n.id) || d < dist.get(n.id)) { dist.set(n.id, d); prev.set(n.id, null); } open.add(n.id); }
  const done = new Set();
  while (open.size) { let u = null, ud = 1e18; for (const id of open) { const d = dist.get(id); if (d < ud) { ud = d; u = id; } } open.delete(u); done.add(u); const un = C.nodes[u];
    for (const v of C.neighbors(un)) { if (done.has(v.id)) continue; const nd = ud + Math.hypot(v.x - un.x, v.z - un.z); if (!dist.has(v.id) || nd < dist.get(v.id)) { dist.set(v.id, nd); prev.set(v.id, u); open.add(v.id); } } }
  let bestEnd = null, bd = 1e18; for (const n of sb) { const d = dist.get(n.id) + Math.hypot(n.x - b.x, n.z - b.z); if (d < bd) { bd = d; bestEnd = n.id; } }
  const path = []; let c = bestEnd; while (c !== null && c !== undefined) { path.unshift({ x: C.nodes[c].x, z: C.nodes[c].z }); c = prev.get(c); }
  return [{ x: a.x, z: a.z }].concat(path, [{ x: b.x, z: b.z }]).filter((p, k, arr) => k === 0 || Math.hypot(p.x - arr[k - 1].x, p.z - arr[k - 1].z) > .5);
};
C.pathLen = p => { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k].x - p[k - 1].x, p[k].z - p[k - 1].z); return L; };
// curb spots (on the sidewalk next to the road) for pickups / drop-offs
C.spots = function (seed, n) { const r = C.rng(seed), out = [];
  while (out.length < n) { const vert = r() < .5; let x, z;
    if (vert) { x = XS[1 + Math.floor(r() * (XS.length - 2))] + (r() < .5 ? -1 : 1) * 9.5; z = ZS[0] + 12 + r() * (ZS[ZS.length - 1] - ZS[0] - 24); }
    else { z = ZS[1 + Math.floor(r() * (ZS.length - 2))] + (r() < .5 ? -1 : 1) * 9.5; x = XS[0] + 12 + r() * (XS[XS.length - 1] - XS[0] - 24); }
    let nearX = XS.some(X => Math.abs(X - x) < 12) && ZS.some(Z => Math.abs(Z - z) < 12); if (!nearX) out.push({ x, z }); }
  return out; };

/* ---------------- cars, paints, upgrades ---------------- */
C.CARS = [
  { id: "sprint", name: "Coral Sprint", model: "redsports", len: 4.45, color: "#7c1420", vmax: 46, acc: 9.5, grip: 1.05, price: 0, lvl: 1, kind: "Sports coupe", desc: "Low, quick and sharp. The car you start with." },
  { id: "cab", name: "Sunline Cab", model: "taxi", len: 4.6, color: "#b08a12", vmax: 38, acc: 7.6, grip: 1.0, price: 0, lvl: 1, kind: "City cab", desc: "Dark-yellow city cab. Perfect for taxi jobs." },
  { id: "palm", name: "Palm Hatch", model: "hatch", len: 4.1, color: "#8a6a12", vmax: 37, acc: 8.4, grip: 1.12, price: 2500, lvl: 3, kind: "Compact hatch", desc: "Small and nimble, slips through traffic." },
  { id: "goldcoast", name: "Goldcoast GT", model: "yellowsports", len: 4.5, color: "#b4940e", vmax: 52, acc: 10.5, grip: 1.1, price: 6000, lvl: 5, kind: "Grand tourer", desc: "The fastest car in Coralport. Dark-gold paint." },
  // Wiperlight classics (same CC0 Mint models as the Wiperlight game) — a separate vintage set
  { id: "haybale", name: "Haybale Pickup '77", model: "pickup", len: 4.9, color: "#8b1a1f", vmax: 35, acc: 7.0, grip: .95, price: 0, lvl: 1, kind: "Classic pickup", vintage: true, desc: "Square-body pickup from Wiperlight. Deep crimson." },
  { id: "brookside", name: "Brookside Estate '78", model: "woodwagon", len: 5.0, color: "#b8941a", vmax: 34, acc: 6.6, grip: .92, price: 1200, lvl: 2, kind: "Wood-panel wagon", vintage: true, desc: "Long wagon with wood panels, dark mustard paint." },
  { id: "pebble", name: "Pebble Hatch '79", model: "boxyhatch", len: 4.0, color: "#5e1518", vmax: 35, acc: 7.6, grip: 1.08, price: 1800, lvl: 2, kind: "Boxy hatch", vintage: true, desc: "Little boxy hatchback in oxblood red." },
  { id: "homestead", name: "Homestead Wagon '79", model: "boxywagon", len: 4.8, color: "#8a5c16", vmax: 36, acc: 7.0, grip: .95, price: 2800, lvl: 3, kind: "Boxy wagon", vintage: true, desc: "Roomy family wagon in ochre." },
  { id: "sunny", name: "Sunny Compact '74", model: "hatch70", len: 3.8, color: "#7e6a14", vmax: 33, acc: 7.4, grip: 1.1, price: 2200, lvl: 3, kind: "70s compact", vintage: true, desc: "Round-eyed seventies compact in dark gold." }
];
C.car = id => C.CARS.find(c => c.id === id) || C.CARS[0];
C.PAINTS = [
  ["factory", "Factory", null], ["crimson", "Deep Crimson", "#8b1a1f"], ["cherry", "Dark Cherry", "#a0162e"], ["oxblood", "Oxblood", "#5e1518"], ["brick", "Brick Red", "#8a2c1a"], ["maroon", "Maroon", "#6a1632"],
  ["mustard", "Dark Mustard", "#b8941a"], ["gold", "Dark Gold", "#7e6a14"], ["saffron", "Dark Saffron", "#a8680e"], ["ochre", "Ochre", "#8a5c16"], ["amber", "Antique Amber", "#96500e"], ["black", "Gloss Black", "#15161a"], ["pearl", "Pearl White", "#e2ded4"]
];
C.paintHex = (car, pid) => { const p = C.PAINTS.find(x => x[0] === pid); return p && p[2] ? p[2] : car.color; };
C.UPG_COST = [700, 1500, 2800];
C.upgCost = lvl => lvl >= 3 ? null : C.UPG_COST[lvl];
C.stats = function (car, up) { up = up || {}; const s = up.speed || 0, h = up.handling || 0;
  return { vmax: car.vmax * (1 + .07 * s), acc: car.acc * (1 + .08 * s), brk: 16 + 2 * h, grip: car.grip * (1 + .09 * h), steer: .62 * (1 + .06 * h) }; };

/* ---------------- arcade car physics ---------------- */
// st {x,z,h,v,steer}; inp {gas,brake,steer(-1..1)}; returns st (mutated)
C.stepCar = function (st, inp, s, dt) {
  const v = st.v; let a = 0;
  if (inp.gas) a += s.acc * Math.max(.08, 1 - Math.max(0, v) / s.vmax);
  if (inp.brake) { if (v > .6) a -= s.brk; else a -= s.acc * .55; }
  if (!inp.gas && !inp.brake) a -= v * .32 + Math.sign(v) * .6;
  let nv = v + a * dt; if (!inp.gas && !inp.brake && Math.sign(nv) !== Math.sign(v) && v !== 0) nv = 0;
  nv = C.clamp(nv, -s.vmax * .28, s.vmax); st.v = nv;
  st.steer += ((inp.steer || 0) - st.steer) * Math.min(1, dt * 7);
  const sp = Math.abs(nv), yaw = st.steer * s.steer * s.grip * C.clamp(sp / 5, 0, 1) * (1 - .45 * Math.min(1, sp / s.vmax)) * Math.sign(nv || 1) * 2.1;
  st.h = C.wrap(st.h - yaw * dt);
  st.x += Math.sin(st.h) * nv * dt; st.z += Math.cos(st.h) * nv * dt; return st;
};
// on-foot movement: joystick (jx right, jy forward) relative to camera yaw
C.stepWalk = function (p, jx, jy, camYaw, dt) { const m = Math.min(1, Math.hypot(jx, jy)); if (m < .08) { p.moving = 0; return p; }
  const spd = m > .75 ? 6.2 : 2.6, ang = camYaw + Math.atan2(-jx, jy); p.h = ang; p.x += Math.sin(ang) * spd * m * dt; p.z += Math.cos(ang) * spd * m * dt; p.moving = spd * m; return p; };

/* ---------------- levels, coins, daily, streak ---------------- */
C.xpFor = l => 120 * (l - 1) * (l - 1) + 0;
C.level = xp => { let l = 1; while (C.xpFor(l + 1) <= xp && l < 99) l++; return l; };
C.levelProgress = xp => { const l = C.level(xp), a = C.xpFor(l), b = C.xpFor(l + 1); return { l, f: (xp - a) / (b - a), need: b - xp }; };
C.dayKey = d => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
C.prevDay = k => { const p = k.split("-").map(Number), d = new Date(p[0], p[1] - 1, p[2] - 1); return C.dayKey(d); };
C.MTYPES = ["delivery", "taxi", "race", "trial", "chase"];
C.MNAMES = { delivery: "Harbour Delivery", taxi: "Taxi Fare", race: "Street Race", trial: "Time Trial", chase: "Police Escape" };
C.MDESC = { delivery: "Pick up the parcel and drop it before the clock runs out.", taxi: "Pick up a passenger and drive them to their stop.", race: "Beat two rivals through the checkpoints.", trial: "Hit every checkpoint before time runs out.", chase: "The police are after you. Lose them or hide in a garage." };
C.dailyFor = function (k) { let h = 0; for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return { type: C.MTYPES[h % 5], bonus: 250 + (h % 4) * 50 }; };
C.liveStreak = st => { const t = C.dayKey(); if (st.lastDaily === t || st.lastDaily === C.prevDay(t)) return st.streak || 0; return 0; };
C.completeDaily = function (st, k) { k = k || C.dayKey(); if (st.lastDaily === k) return false; st.streak = st.lastDaily === C.prevDay(k) ? (st.streak || 0) + 1 : 1; st.lastDaily = k; return true; };
C.reward = function (type, res) { // res: {ok, timeLeft, place, dist}
  if (!res.ok) return { coins: type === "chase" ? -Math.min(100, res.coins || 100) : 0, xp: 10 };
  const base = { delivery: 180, taxi: 160, race: 220, trial: 200, chase: 240 }[type];
  let coins = base + Math.round((res.dist || 0) / 10); if (res.timeLeft) coins += Math.round(res.timeLeft * 3);
  if (type === "race") coins = Math.round(coins * [1, 1, .6, .35][res.place || 1]);
  if (res.van && type === "delivery") coins = Math.round(coins * 1.2);
  return { coins, xp: Math.round(coins * .45) + 20 };
};

/* ---------------- ads pacing ---------------- */
C.shouldInterstitial = function (o) { // only between missions, never first session, >= minGap s, every Nth mission end
  if (!o.adsEnabled || o.firstSession) return false; if (o.now - (o.lastInt || 0) < (o.minGapSec || 90) * 1000) return false; return (o.missions || 0) >= (o.every || 2); };

/* ---------------- save defaults + migration ---------------- */
C.DEF = { v: 1, coins: 300, xp: 0, car: "sprint", owned: ["sprint", "cab", "haybale"], paint: {}, upg: {}, streak: 0, lastDaily: "", sessions: 0, missionsDone: 0, best: {}, stats: { km: 0 },
  opt: { gfx: "auto", fps30: false, tod: "sunset", weather: "auto", traffic: "normal", peds: true, music: .7, sfx: .8, units: "kmh", vibe: true, ctl: "big", cam: "chase", camReturn: true } };
C.migrate = function (o) { const d = JSON.parse(JSON.stringify(C.DEF)), s = Object.assign(d, o || {}); s.opt = Object.assign({}, C.DEF.opt, (o && o.opt) || {});
  if (!Array.isArray(s.owned)) s.owned = ["sprint", "cab", "haybale"]; ["sprint", "cab", "haybale"].forEach(id => { if (s.owned.indexOf(id) < 0) s.owned.push(id); });
  s.owned = s.owned.filter(id => C.CARS.some(c => c.id === id)); if (!C.CARS.some(c => c.id === s.car) || s.owned.indexOf(s.car) < 0) s.car = "sprint";
  if (typeof s.coins !== "number" || !isFinite(s.coins) || s.coins < 0) s.coins = 0; return s; };
C.canBuy = (st, car) => st.owned.indexOf(car.id) < 0 && C.level(st.xp) >= car.lvl && st.coins >= car.price;

root.CCore = C; if (typeof module !== "undefined") module.exports = C;
})(typeof window !== "undefined" ? window : globalThis);
