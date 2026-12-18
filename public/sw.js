const id='hyrox-v2.0.1'
const shell=['./','./index.html','./app.js','./engine.js','./styles.css','./icon.png','./manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(id).then(c=>c.addAll(shell))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('hyrox-v')&&k!==id)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  e.respondWith((async()=>{
    const cache=await caches.open(id)
    return await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)
  })())
})
