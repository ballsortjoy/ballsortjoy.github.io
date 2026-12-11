// Minimal headless-Chrome driver over CDP (no deps). Usage:
//  node cdp.mjs eval <url> <jsExprReturningStringOrPromise> <outFile> [w h scale]
//  node cdp.mjs shot <url> <outPng> [w h scale waitMs readyExpr]
import { spawn, execSync } from "child_process"; import fs from "fs";
const [mode, url, a3, a4, W = 768, H = 432, SC = 2.5, WAIT = 4000, READY] = process.argv.slice(2);
const chrome = execSync("ls -d $HOME/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | head -1").toString().trim();
const port = 9300 + Math.floor(Math.random() * 500);
const p = spawn(chrome, ["--no-sandbox", `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/cdp-prof-${port}`, "--disk-cache-size=1", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required", `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = {};
function send(method, params = {}) { return new Promise(res => { const i = ++id; pend[i] = res; ws.send(JSON.stringify({ id: i, method, params })); }); }
try {
  let tgt; for (let k = 0; k < 200; k++) { try { const j = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); tgt = j.find(t => t.type === "page"); if (tgt) break; } catch (e) { if (k % 20 == 19) console.error("wait", e.cause ? e.cause.code : e.message); } await sleep(200); }
  ws = new WebSocket(tgt.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; } if (d.method === "Runtime.exceptionThrown") console.error("EXC", JSON.stringify(d.params.exceptionDetails).slice(0, 600)); if (d.method === "Runtime.consoleAPICalled" && (d.params.type === "error" || d.params.type === "warning")) console.error("CON", d.params.type, d.params.args.map(a => a.value || a.description).join(" ").slice(0, 400)); };
  await send("Emulation.setDeviceMetricsOverride", { width: +W, height: +H, deviceScaleFactor: +SC, mobile: false });
  await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true }); await send("Runtime.enable"); await send("Page.enable"); await send("Page.navigate", { url }); await sleep(800);
  if (mode === "eval") {
    const r = await send("Runtime.evaluate", { expression: a3, awaitPromise: true, returnByValue: true, timeout: 600000 });
    const v = r.result && r.result.result && r.result.result.value; if (typeof v !== "string") { console.error("bad", JSON.stringify(r).slice(0, 500)); process.exitCode = 1; } else { fs.writeFileSync(a4, v.startsWith("B64:") ? Buffer.from(v.slice(4), "base64") : v); console.log("wrote", a4); }
  } else {
    if (READY) { for (let k = 0; k < 1100; k++) { const r = await send("Runtime.evaluate", { expression: READY, returnByValue: true }); if (r.result.result.value) break; await sleep(500); } }
    await sleep(+WAIT);
    await send("Runtime.evaluate", { expression: "window.JG && (JG.freeze = true, JG.renderOnce && JG.renderOnce()); 1", returnByValue: true }); await sleep(1500);
    const t = await send("Runtime.evaluate", { expression: "document.title", returnByValue: true }); if (String(t.result.result.value).startsWith("ERR")) console.error("PAGE", t.result.result.value);
    const r = await send("Page.captureScreenshot", { format: a3.endsWith(".jpg") ? "jpeg" : "png", quality: 92 }); if (!r.result) { console.error("CAPTURE", JSON.stringify(r).slice(0, 300)); throw new Error("capture failed"); } fs.writeFileSync(a3, Buffer.from(r.result.data, "base64")); console.log("shot", a3);
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { try { ws && ws.close(); } catch (e) {} p.kill("SIGKILL"); try { fs.rmSync(`/tmp/cdp-prof-${port}`, { recursive: true, force: true }); } catch (e) {} }
