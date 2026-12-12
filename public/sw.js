const CACHE_NAME = 'warwick-1572-v0.28.20';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(['./', './index.html', './manifest.webmanifest', './icon.svg']))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first with revalidation on navigation so fresh builds always load immediately
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const fetchOpts = event.request.mode === 'navigate' ? { cache: 'no-cache' } : undefined;
  event.respondWith(
    fetch(event.request, fetchOpts)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
