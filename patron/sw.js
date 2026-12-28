// Même règle que Toupie : la version en ligne d'abord, la copie du téléphone sans réseau. Cache séparé.
const CACHE = 'patron-toupie-1', FICHIERS = ['./', './manifest.webmanifest', './icone-192.png', './icone-512.png']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))) })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('patron-toupie-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  if (e.request.url.endsWith('version.txt')) return
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copie))) } return r })
    .catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()))
})
