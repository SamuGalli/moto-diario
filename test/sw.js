// Fa aprire l'app anche senza rete: prima prova internet, se manca usa la copia salvata.
var CACHE = 'moto-diario-test-2';
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'icon-512.png', 'apple-touch-icon.png'].map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.delete('moto-diario-test').then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return fetch(e.request, e.request.mode === 'navigate' ? { cache: 'no-cache' } : {}).then(function (r) { if (r.ok) { var k = r.clone(); e.waitUntil(c.put(e.request, k)); } return r; })
      .catch(function () { return c.match(e.request, { ignoreSearch: true }).then(function (r) { return r || Response.error(); }); });
  }));
});
