/* Service worker: alleen om de app (en het VERSLEUTELDE data.enc) offline beschikbaar te houden.
   Netwerk eerst, dan cache. Er wordt nooit ontsleutelde data opgeslagen. */
const CACHE = 'pmh-v6';
const BESTANDEN = ['./', 'index.html', 'manifest.json', 'data.enc', 'apple-touch-icon-v3.png', 'icon-192-v3.png', 'icon-512-v3.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BESTANDEN.map(f => c.add(f).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(resp => {
      if (resp && resp.ok) { const kopie = resp.clone(); caches.open(CACHE).then(c => c.put(r, kopie)); }
      return resp;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html')))
  );
});
