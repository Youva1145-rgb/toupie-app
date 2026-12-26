// La dernière version en ligne d'abord ; sans réseau, la copie gardée sur le téléphone.
const CACHE = 'toupie-1', FICHIERS = ['./', './manifest.webmanifest', './icone-192.png', './icone-512.png']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))) })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('toupie-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copie))) } return r })
    .catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()))
})
