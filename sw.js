const C='komacut-cache-v2';
const PRE=['manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));
/* ページから「今開いているページのURL」を受け取って、1回目の訪問から保存する */
self.addEventListener('message',e=>{
  const u=e.data&&e.data.cache;
  if(u)e.waitUntil(caches.open(C).then(c=>c.add(u)).catch(()=>{}));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(res=>{
    const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;
  }).catch(()=>caches.match(e.request)));
});
