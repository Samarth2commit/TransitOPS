/* global CACHE, FILES */
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('transitops-review-')&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname==='/api'||url.pathname.startsWith('/api/'))return;
  const home=FILES.includes('/')?'/':'/index.html';
  const key=req.mode==='navigate'?home:url.pathname;
  if(FILES.includes(key))event.respondWith(caches.open(CACHE).then(cache=>cache.match(key)).then(hit=>hit||fetch(req)));
});
