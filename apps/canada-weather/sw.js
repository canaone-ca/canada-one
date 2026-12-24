const prefix = 'canada-weather-' + self.registration.scope + '-'
const cacheName = prefix + 'parity-20261224-1'
const files = ['./','index.html','app.js','model.js','strings.js','style.css',
  'manifest.webmanifest','manifest.ru.webmanifest','language.js','icon.svg','winter.svg','icon-192.png','icon-512.png','config.json']
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName)
  await cache.addAll(files)
  const {url} = await (await cache.match('config.json')).json()
  await cache.add(url)
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(event.request)
      if (response.ok && response.type !== 'opaque') await cache.put(event.request, response.clone())
      return response
    } catch {
      return await cache.match(event.request, {ignoreSearch:true}) || Response.error()
    }
  })())
})
