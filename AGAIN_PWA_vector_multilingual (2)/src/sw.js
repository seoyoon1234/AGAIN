const CACHE_NAME = 'again-shell-v5';
const MEDIA_CACHE = 'again-media-v1';
const MEDIA_LIMIT = 400;
const APP_SHELL = [
  '/', '/index.html', '/manifest.webmanifest', '/offline.html',
  '/vendor/maplibre-gl.js', '/vendor/maplibre-gl.css', '/vendor/lucide.min.js',
  '/data/places.json', '/icons/again-icon.svg',
  '/brand/again-pin.png', '/brand/again-mascot.png', '/brand/again-listen.png',
  '/brand/again-navigate.png', '/brand/again-remember.png',
  '/brand/icon-192.png', '/brand/icon-512.png'
];
// Map tiles, glyphs, styles and the Wikimedia place photos are third-party, so they
// are cached opportunistically: the app shell stays usable offline and places that
// were viewed once keep their map and photo until the cache is trimmed.
const MEDIA_HOSTS = ['tiles.openfreemap.org', 'commons.wikimedia.org', 'upload.wikimedia.org', 'routing.openstreetmap.de'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('again-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function trimMedia(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= MEDIA_LIMIT) return;
    for (const key of keys.slice(0, keys.length - MEDIA_LIMIT)) await cache.delete(key);
  } catch {}
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put('/index.html', copy)));
        }
        return response;
      }).catch(async () => (await caches.match('/index.html')) || (await caches.match('/offline.html')))
    );
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)));
        }
        return response;
      }))
    );
    return;
  }

  if (MEDIA_HOSTS.some(host => url.hostname === host || url.hostname.endsWith('.' + host))) {
    event.respondWith((async () => {
      const cache = await caches.open(MEDIA_CACHE);
      const cached = await cache.match(event.request);
      const network = fetch(event.request).then(response => {
        if (response.ok || response.type === 'opaque') {
          cache.put(event.request, response.clone()).then(() => trimMedia(cache)).catch(() => {});
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })());
  }
});
