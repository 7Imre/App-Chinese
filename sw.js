/* Service worker : garde l'appli disponible hors connexion.
   Change CACHE à chaque nouvelle version pour que les téléphones se mettent à jour. */
const CACHE = 'xue-2.3.0';
const V = '?v=2.3.0';
const FILES = ['./', 'index.html', 'v2/styles.css' + V, 'v2/data.js' + V, 'v2/engine.js' + V, 'v2/numbers.js' + V, 'v2/app.js' + V, 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'v2/fonts/bricolage-grotesque-latin-600-normal.woff2', 'v2/fonts/bricolage-grotesque-latin-800-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-400-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-500-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-600-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-700-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-800-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-ext-400-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-ext-500-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-ext-600-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-ext-700-normal.woff2', 'v2/fonts/plus-jakarta-sans-latin-ext-800-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Fichiers de l'appli : réseau d'abord (pour les mises à jour), cache si hors connexion.
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))));
});
