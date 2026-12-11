// Headless-Chrome checks + screenshots for the portal (no deps). Usage: node tools/portal_test.mjs <baseUrl> <outDir>
import { spawn, execSync } from "child_process"; import fs from "fs";
const [BASE, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const chrome = execSync("ls -d $HOME/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1").toString().trim();
const port = 9800 + Math.floor(Math.random() * 100);
const p = spawn(chrome, ["--no-sandbox", `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/pt-${port}`, "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required", "--window-size=1366,900", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = {}; const errs = []; const results = {};
const send = (method, params = {}) => new Promise(res => { const i = ++id; pend[i] = res; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async e => { const r = await send("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }); return r.result && r.result.result ? r.result.result.value : undefined; };
const relayed = { ok: 0, fail: 0 };
async function relay(pp) {
  const { requestId, request } = pp;
  if (request.url.startsWith("http://127.0.0.1")) { send("Fetch.continueRequest", { requestId }); return; }
  try {
    const h = { ...request.headers }; delete h["Host"];
    const r = await fetch(request.url, { method: request.method, headers: h, body: request.postData, redirect: "manual", signal: AbortSignal.timeout(30000) });
    const buf = Buffer.from(await r.arrayBuffer());
    const headers = []; r.headers.forEach((v, k) => { if (!["content-encoding", "content-length", "transfer-encoding"].includes(k)) headers.push({ name: k, value: v }); });
    await send("Fetch.fulfillRequest", { requestId, responseCode: r.status, responseHeaders: headers, body: buf.toString("base64") }); relayed.ok++;
  } catch (e) { relayed.fail++; send("Fetch.failRequest", { requestId, errorReason: "Failed" }); }
}
async function view(w, h, mobile) { await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile }); await send("Emulation.setTouchEmulationEnabled", { enabled: mobile }); }
async function nav(u, wait = 2500) { errs.length = 0; await send("Page.navigate", { url: BASE + u }); await sleep(wait); }
async function shot(name, full = false) { for (let k = 0; k < 40; k++) { const left = await ev(`[...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&!(i.complete&&i.naturalWidth)}).length`); if (!left) break; await sleep(500); } const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full }); fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, "base64")); }
try {
  let tgt; for (let k = 0; k < 100; k++) { try { tgt = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === "page"); if (tgt) break; } catch (e) {} await sleep(200); }
  ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
    if (d.method === "Fetch.requestPaused") relay(d.params);
    if (d.method === "Runtime.exceptionThrown") errs.push("EXC " + JSON.stringify(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 200)); };
  await send("Runtime.enable"); await send("Page.enable");
  // headless Chrome has no route out of this VM; relay external requests through Node's fetch (uses the VM's normal egress)
  await send("Fetch.enable", { patterns: [{ urlPattern: "http*" }] });
  // desktop home
  await view(1366, 900, false); await nav("", 3500);
  results.home = await ev(`JSON.stringify({rows:document.querySelectorAll('.row').length, cards:document.querySelectorAll('.card').length, overflowX: document.documentElement.scrollWidth>innerWidth, title:document.title})`);
  results.home_errors = [...errs]; await shot("desktop-home");
  // search suggest
  results.suggest = await ev(`new Promise(r=>{const q=document.getElementById('q');q.focus();q.value='car';q.dispatchEvent(new Event('input'));setTimeout(()=>r(document.querySelectorAll('#sugg a').length+' suggestions; first='+(document.querySelector('#sugg a span')||{}).textContent),2500)})`);
  // search page
  await nav("search/?q=puzzle", 3000);
  results.search_puzzle = await ev(`document.getElementById('sinfo').textContent+' | cards='+document.querySelectorAll('#results .card').length`);
  await nav("search/?q=zzqqxx", 2500);
  results.search_none = await ev(`document.getElementById('sinfo').textContent`);
  // category
  await nav("c/racing/", 3000); results.category = await ev(`document.querySelectorAll('.grid .card').length+' cards'`); await shot("desktop-category");
  // game page: click play
  const slug = await ev(`(async()=>{const j=await (await fetch('${BASE}data/search.json')).json();return j.g[0][1]})()`);
  await nav(`g/${slug}/`, 2500);
  await ev(`document.getElementById('playbtn').click();1`); await sleep(14000);
  results.game = await ev(`JSON.stringify({slug:'${slug}', iframe: !!document.querySelector('#player iframe'), src:(document.querySelector('#player iframe')||{}).src, ld: !!document.querySelector('script[type="application/ld+json"]'), canonical:document.querySelector('link[rel=canonical]').href})`);
  results.recent = await ev(`localStorage.getItem('jj-recent')`);
  await shot("desktop-game-loaded");
  // light mode check
  await nav("", 2500); const before = await ev(`document.documentElement.dataset.theme||'dark'`);
  await ev(`document.getElementById('theme').click();1`); await sleep(300);
  results.theme_toggle = before + " -> " + await ev(`document.documentElement.dataset.theme`);
  await ev(`localStorage.setItem('jj-theme','light');1`); await nav("", 2500);
  results.theme = await ev(`document.documentElement.dataset.theme`); results.recent_row = await ev(`!document.getElementById('recent').hidden`);
  await shot("desktop-home-light"); await ev(`localStorage.setItem('jj-theme','dark');1`);
  // mobile
  await view(390, 844, true); await nav("", 3500);
  results.mobile_home = await ev(`JSON.stringify({overflowX: document.documentElement.scrollWidth>innerWidth, sw:document.documentElement.scrollWidth})`); await shot("mobile-home");
  await nav(`g/${slug}/`, 2500); results.mobile_game = await ev(`JSON.stringify({overflowX: document.documentElement.scrollWidth>innerWidth})`); await shot("mobile-game");
  await nav("c/puzzle/", 3000); results.mobile_cat = await ev(`JSON.stringify({overflowX: document.documentElement.scrollWidth>innerWidth})`); await shot("mobile-category");
  results.last_errors = [...errs]; results.relayed = relayed;
} catch (e) { console.error(e); process.exitCode = 1; } finally {
  fs.writeFileSync(`${OUT}/results.json`, JSON.stringify(results, null, 1)); console.log(JSON.stringify(results).slice(0, 3000));
  try { ws && ws.close(); } catch (e) {} p.kill("SIGKILL"); try { fs.rmSync(`/tmp/pt-${port}`, { recursive: true, force: true }); } catch (e) {}
}
