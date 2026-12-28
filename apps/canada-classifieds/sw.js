const prefix = 'canada-classifieds-' + self.registration.scope;
const version = prefix + 'release-20261230-2';
const files = [
  './',
  'index.html',
  'app.js',
  'model.js',
  'format.js',
  'strings.js',
  'style.css',
  'manifest.webmanifest','manifest.ru.webmanifest','language.js',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'data/categories.json',
  'data/listings.json',
];
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(files);
      const listings = await (await cache.match('data/listings.json')).json();
      await cache.addAll(
        listings.map((row) => 'art/' + encodeURIComponent(row.id) + '.svg'),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (k.startsWith(prefix) && k !== version) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  if (
    e.request.method !== 'GET' ||
    new URL(e.request.url).origin !== self.location.origin
  )
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(version);
      return (await cache.match(e.request, {ignoreSearch:true})) || fetch(e.request);
    })(),
  );
});
