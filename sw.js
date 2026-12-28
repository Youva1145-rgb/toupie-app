// La dernière version en ligne d'abord ; sans réseau, la copie gardée sur le téléphone.
const CACHE = 'toupie-1', FICHIERS = ['./', './manifest.webmanifest', './icone-192.png', './icone-512.png']
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS))) })
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('toupie-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  if (e.request.url.endsWith('version.txt')) return
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copie))) } return r })
    .catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()))
})
// Un appui sur une notification rouvre la page, au bon endroit si elle est déjà ouverte.
self.addEventListener('notificationclick', e => {
  e.notification.close(); const notif = e.notification.data
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => new URL(x.url).pathname === new URL('./', self.registration.scope).pathname); if (!c) return self.clients.openWindow('./'); c.postMessage({ notif }); return c.focus() }))
})
// Notifications prévues pendant que la page dort. Un nouveau message remplace le plan précédent.
let plan = []
self.addEventListener('message', e => {
  if (!Array.isArray(e.data?.plan)) return
  plan.forEach(x => { clearTimeout(x.t); x.fin() }); plan = []
  e.waitUntil(Promise.all(e.data.plan.map(n => new Promise(fin => plan.push({ fin, t: setTimeout(() => self.registration.showNotification(n.titre, n.options).then(fin, fin), n.dans) })))))
})
