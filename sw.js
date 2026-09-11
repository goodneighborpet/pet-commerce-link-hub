/* Increment VERSION whenever deployed HTML, scripts, styles or icons change. */
const VERSION = 'v12';
const BASE = new URL('./', self.location.href);
const PREFIX = `good-neighbor:${BASE.pathname}:`;
const CACHE = `${PREFIX}${VERSION}`;
const urlFor = path => new URL(path, BASE).href;
const SHELL = [
  './', 'index.html', 'offline.html', 'manifest.webmanifest',
  'assets/css/style.css', 'assets/css/pwa.css',
  'assets/js/config.js', 'assets/js/main.js', 'assets/js/pwa.js',
  'assets/images/brand/good_neighbor_pet_store_logo.png',
  'assets/icons/pwa-192.png', 'assets/icons/pwa-512.png',
  'assets/icons/pwa-maskable-512.png', 'assets/icons/apple-touch-icon.png'
];
self.addEventListener('install', event => {
  // New releases wait until existing tabs close, avoiding mixed app versions.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(urlFor))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const navigation = request.mode === 'navigate';
  const localAsset = url.pathname.startsWith(new URL('assets/', BASE).pathname);
  if (!navigation && !localAsset) return;
  // Ignore campaign parameters in document cache keys, but not asset versions.
  const cacheKey = navigation ? `${url.origin}${url.pathname}` : request;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      // HTTP errors and redirects must not overwrite valid offline documents.
      if (response.ok && response.type === 'basic' && !response.redirected) {
        try { await cache.put(cacheKey, response.clone()); } catch { /* Quota/private mode: keep the network response. */ }
      }
      return response;
    } catch {
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
      if (navigation) return (await cache.match(urlFor('offline.html'))) || Response.error();
      return Response.error();
    }
  })());
});
