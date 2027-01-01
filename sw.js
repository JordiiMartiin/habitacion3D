// version bb860120
// con internet carga siempre la ultima version; guarda una copia para abrirla sin conexion
const C = 'lista-jordi', F = ['./', 'datos.bin', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
let nueva = false;
self.addEventListener('install', (e) => { nueva = !!self.registration.active; e.waitUntil(caches.open(C).then((c) => c.addAll(F.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim().then(() => nueva ? self.clients.matchAll({ type: 'window' }) : []).then((w) => { w.forEach((c) => { c.navigate(c.url).catch(() => {}); }); })));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? './' : u.pathname;
  // siempre lo ultimo de internet; la copia guardada solo se usa sin conexion o si la red no responde en 5 s
  const net = fetch(new Request(r.mode === 'navigate' ? './' : u.href, { cache: 'no-cache' })).then((x) => { if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(C).then((c) => c.put(key, y)).catch(() => {})); } return x; });
  const old = () => caches.open(C).then((c) => c.match(key));
  e.respondWith(Promise.race([net, new Promise((ok, no) => setTimeout(() => old().then((h) => h ? ok(h) : 0), 5000))]).then((x) => x.ok ? x : old().then((h) => h || x)).catch(() => old().then((h) => h || Response.error())));
});
