/* AlcaitHub service worker: jaringan dulu, cache hanya cadangan saat offline. Supabase tidak pernah di-cache. */
const CACHE="alcaithub-v0.29";
const SHELL=["./","./index.html","./style.css","./app.js","./manifest.json","./Assets/alcaithub-mark.webp","./Assets/alcaithub-mark-192.png","./Assets/alcaithub-mark-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./index.html"))));
});
