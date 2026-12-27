/* L'app si apre anche senza rete: prova la rete, altrimenti usa la copia salvata */
const C='registro-5',FILE=['./','index.html','stile.css','forme.js','parla.js','codice.js','app.js','jspdf.js','autotable.js','qrcode.js','dmsans.woff2','italiana.woff2','manifest.webmanifest','icona-192.png','icona-512.png','icona-tonda.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILE)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request).then(r=>{if(r.ok)c.put(u.origin+u.pathname,r.clone());return r});
  if(!old)return net;net.catch(()=>{});return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),2500))])})())});
