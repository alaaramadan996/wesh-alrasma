const scopeURL = new URL(self.registration.scope);
const prefix = 'wash-rassma-' + scopeURL.pathname + '-';
const cacheName = prefix + 'e717ff0b3b93e3a2';
const paths = [
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'maskable-512.png',
  'apple-touch-icon.png',
];
const assets = new Set(paths.map((path) => new URL(path, scopeURL).href));

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll([...assets].map((path) => new Request(path, { cache: 'reload' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== cacheName)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (url.href === scopeURL.href) url.pathname += 'index.html';
  if (!assets.has(url.href)) return;
  event.respondWith(
    (async () => {
      const local = await caches.match(url.href, { cacheName });
      return local || fetch(event.request);
    })(),
  );
});
