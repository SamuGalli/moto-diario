// Fa aprire l'app anche senza rete: prima prova internet, se manca usa la copia salvata.
var CACHE = 'moto-diario-test';
var FILE = ['./', 'index.html', 'style.css', 'giri.js', 'archivio.js', 'github.js', 'app.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var k = r.clone(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.put(e.request, k); })); }
    return r;
  }).catch(function () { return caches.open(CACHE).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (r) { return r || Response.error(); }); }));
});
