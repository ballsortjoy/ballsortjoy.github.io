// Tabkiln service worker: offline support. Big engine files (models, wasm, language data) are cached
// the first time a tool uses them and kept across site updates.
const VER = "20261213a";
const BASE = "/tabkiln/";
const SHELL = ["/tabkiln/", "/tabkiln/assets/css/app.css?v=20261213a", "/tabkiln/assets/js/core.js?v=20261213a", "/tabkiln/favicon.svg"];
const C_PAGES = "tk-pages-" + VER;
const C_ASSETS = "tk-assets-" + VER;
const C_BIG = "tk-engines-1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C_PAGES).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("tk-") && ![C_PAGES, C_ASSETS, C_BIG].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
function isBig(u) { return u.pathname.startsWith(BASE + "vendor/") || u.pathname.startsWith(BASE + "models/"); }
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r.ok) { const c = await caches.open(C_PAGES); c.put(req, r.clone()); }
        return r;
      } catch (err) {
        const c = await caches.match(req, { ignoreSearch: true });
        return c || (await caches.match(BASE)) || new Response("Offline", { status: 503 });
      }
    })());
    return;
  }
  const cacheName = isBig(u) ? C_BIG : C_ASSETS;
  e.respondWith((async () => {
    const hit = await caches.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const r = await fetch(req);
    if (r.ok && r.type === "basic") { const c = await caches.open(cacheName); c.put(req, r.clone()).catch(() => {}); }
    return r;
  })());
});
