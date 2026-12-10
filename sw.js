const CACHE_NAME = 'christmas-tree-assets-v2';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Cache-First for immutable heavy assets (WASM, hand_landmarker.task, three.module.js, vision_bundle.mjs)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isHeavyAsset =
    url.pathname.includes('/assets/') ||
    url.hostname.includes('jsdelivr.net');

  if (event.request.method !== 'GET' || !isHeavyAsset) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;
      const resp = await fetch(event.request);
      if (resp && resp.ok) {
        cache.put(event.request, resp.clone());
      }
      return resp;
    })
  );
});
