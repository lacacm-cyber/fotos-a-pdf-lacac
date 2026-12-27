const C='lacac-escaner-v8';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const same=new URL(e.request.url).origin===self.location.origin;
 /* archivos propios: siempre se pide la versión más nueva; sin internet se usa la guardada */
 const net=same?fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}):fetch(e.request);
 e.respondWith(net.then(r=>{if(same&&r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request.url,cp))}return r})
  .catch(()=>caches.match(e.request.url,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):undefined)).then(r=>r||Response.error())));
});
