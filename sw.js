/* AlcaitHub service worker: halaman = jaringan dulu, cache cadangan saat offline. Data game (Assets/mc) dan library Supabase = cache dulu, diperbarui di belakang. API Supabase tidak pernah di-cache. */
const CACHE="alcaithub-v0.52.1";
const DATA="alcaithub-data-v2";
const LIB=/^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com)\/(npm\/)?@supabase\/supabase-js@/;
const SHELL=["./","./index.html","./style.css","./app.js","./manifest.json","./Assets/alcaithub-mark.webp","./Assets/alcaithub-mark-192.png","./Assets/alcaithub-mark-512.png","./Assets/alcaithub-splash.mp4"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==DATA).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
function swr(r,cacheName){
  return caches.open(cacheName).then(c=>c.match(r).then(m=>{
    const net=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res;});
    if(m){net.catch(()=>{});return m;}
    return net;
  }));
}
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  if(LIB.test(r.url)){e.respondWith(swr(r,DATA));return;}
  if(u.origin!==location.origin)return;
  if(/\/Assets\/(mc|mh)\//.test(u.pathname)){e.respondWith(swr(r,DATA));return;}
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("./index.html"))));
});
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{};}catch(x){}
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    if(list.some(c=>c.visibilityState==="visible"))return; /* aplikasi sedang dibuka: cukup pop up di dalam aplikasi */
    return self.registration.showNotification(d.title||"AlcaitHub",{body:d.body||"",icon:"Assets/alcaithub-mark-192.png",badge:"Assets/alcaithub-mark-192.png",tag:d.tag||"alcait",renotify:true,data:{type:d.type||""}});
  }));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    for(const c of list){if("focus" in c)return c.focus();}
    return self.clients.openWindow("./");
  }));
});
