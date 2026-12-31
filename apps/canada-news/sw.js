const prefix='canada-news:'+self.registration.scope+':';
const version=prefix+'release-20270101-1';
const shell=['./','index.html','app.js','model.js','strings.js','style.css','manifest.webmanifest','manifest.ru.webmanifest','language.js','icon.svg','icon-192.png','icon-512.png','config.json','data/news.json',...['transport','weather','events','services'].flatMap(t=>Array.from({length:6},(_,n)=>`art/${t}-${n}.svg`))];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(version);await cache.addAll(shell);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const cache=await caches.open(version);
  try{const r=await fetch(e.request);if(r.ok)await cache.put(e.request,r.clone());return r}
  catch{return await cache.match(e.request, {ignoreSearch:true})||(e.request.mode==='navigate'?await cache.match('./'):null)||Response.error()}
 })());
});
