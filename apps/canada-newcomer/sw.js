const prefix='canada-newcomer-'+self.registration.scope+'-';
const key=prefix+'checklist-20261228-1';
const files=['./','index.html','app.js','model.js','style.css','strings.json','data/content.json','manifest.webmanifest','manifest.ru.webmanifest','language.js','manifest-en.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{await (await caches.open(key)).addAll(files);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
e.respondWith((async()=>{const c=await caches.open(key);const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;try{return await fetch(e.request)}catch{if(e.request.mode==='navigate')return await c.match('./');return Response.error()}})())});
