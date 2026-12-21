const C='tarilka-v2', F=['./','index.html','data.js','app.js','manifest.json','icon.png','palm.jpg','fist.jpg','thumb.jpg','cup.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}))));
