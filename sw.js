// Guarda todo en la primera visita para que ande sin internet. armar.cjs pone la versión sola.
const VERSION = 'b91788c6c9', TODO = ['./', 'arte.js', 'juego.js', 'inicio.js', 'datos.bin', 'fredoka-latin-700-normal.woff2', 'icono.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open('pnd-' + VERSION).then(c => c.addAll(TODO.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('pnd-') && n !== 'pnd-' + VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.open('pnd-' + VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
