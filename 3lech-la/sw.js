const C = "3lechla-v1", SHELL = ["./", "index.html", "app.js?v=1", "data.js?v=1", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon.svg"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("3lechla") && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== location.origin) return; // la synchro passe toujours par le réseau
  e.respondWith(fetch(r, { cache: "no-cache" }).then((n) => { if (n.ok) { const k = n.clone(); caches.open(C).then((c) => c.put(r, k)); } return n; }).catch(() => caches.match(r).then((h) => h || caches.match("index.html"))));
});
