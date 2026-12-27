// Opens offline: newest files when online, the saved copy when not.
const N='shuffle-7',F=['./','index.html','style.css','app.js','store.js','config.js','data.js','moves.js','figure.js','lib/three.module.min.js','lib/three.core.js','lib/bc700.woff2','lib/b400.woff2','lib/b600.woff2','manifest.webmanifest','icons/180.png','icons/192.png'];
addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(/\/lib\/|\/icons\//.test(u.pathname))return e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
 e.respondWith((async()=>{const c=await caches.open(N),old=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});if(!old)return net;return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,2500,old))])})())});
