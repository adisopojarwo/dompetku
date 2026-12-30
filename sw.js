// Dompetku service worker — simpan file aplikasi agar bisa dibuka offline.
const CACHE = "dompetku-v5";
const ASSETS = ["./", "./index.html", "./manifest.json", "./huruf/plus-jakarta-sans-latin.woff2", "./lib/xlsx.full.min.js",
  "./lib/jspdf.umd.min.js", "./lib/jspdf.plugin.autotable.min.js",
  "./icons/icon-32-v2.png", "./icons/icon-192-v2.png", "./icons/icon-512-v2.png", "./icons/apple-touch-icon-v2.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // network-first untuk halaman (supaya update cepat), cache-first untuk aset
  if (e.request.mode === "navigate") {
    const isApp = /\/(index\.html)?$/.test(new URL(e.request.url).pathname);
    e.respondWith(fetch(e.request).then(r => {
      // salin sebelum dikembalikan: isi respons hanya bisa dibaca sekali
      if (isApp && r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put("./index.html", copy))); }
      return r;
    })
      .catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
