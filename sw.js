/* Deekon Production Control — offline support. Network first, saved copy when offline. */
const CACHE = 'deekon-production-v2.0.3';
const ASSETS = ['./', './index.html', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './xlsx.full.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;   // server calls go straight to the network
  if (/xlsx\.full\.min\.js|icon-/.test(req.url)) { e.respondWith(caches.match(req).then(h => h || fetch(req))); return; }
  e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req.mode === 'navigate' ? './index.html' : req, c)); return r; })
    .catch(() => caches.match(req.mode === 'navigate' ? './index.html' : req)));
});
