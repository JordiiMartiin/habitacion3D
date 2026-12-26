// guarda la app en el movil para abrirla sin internet; si hay conexion, la renueva sola para la proxima vez
const C = 'lista-jordi', F = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? './' : r;
  const net = caches.open(C).then((c) => fetch(r.mode === 'navigate' ? new Request('./', { cache: 'no-cache' }) : r).then((x) => { if (x.ok) return c.put(key, x.clone()).then(() => x); return x; }));
  e.respondWith(caches.open(C).then((c) => c.match(key)).then((h) => h || net)); e.waitUntil(net.catch(() => {}));
});
