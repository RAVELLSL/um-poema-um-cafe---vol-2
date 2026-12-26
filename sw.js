const files=["./", "poema-29.html", "sitemap.xml", "poema-6.html", "poema-41.html", "poema-25.html", "icon192.png", "poema-35.html", "poema-42.html", "catalog.js", "poema-2.html", "poema-32.html", "poema-10.html", "poema-36.html", "poema-40.html", "poema-7.html", "poema-22.html", "poema-27.html", "poema-1.html", "poema-16.html", "poema-39.html", "icon512.png", "poema-18.html", "poema-15.html", "poema-20.html", "poema-12.html", "poema-24.html", "index.html", "poema-26.html", "poema-31.html", "poema-14.html", "poema-37.html", "poema-21.html", "poema-3.html", "poema-17.html", "icon.svg", "poema-23.html", "poema-5.html", "app.webmanifest", "poema-11.html", "poema-4.html", "notas.html", "poema-19.html", "style.css", "poema-9.html", "poema-13.html", "poema-33.html", "app.js", "poema-38.html", "poema-34.html", "poema-30.html", "poema-8.html", "poema-28.html", "img/2.webp"];
const key='poesia-v1-'+self.registration.scope;
self.oninstall=()=>self.skipWaiting();
self.onactivate=e=>e.waitUntil(clients.claim());
self.onmessage=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)));
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
 const c=await caches.open(key);
 try{const script=new URL('app.js',self.registration.scope);
 const r=await fetch(e.request,e.request.url===script.href?{cache:'reload'}:{});if(r.ok&&await c.match(e.request))await c.put(e.request,r.clone());return r}
 catch{return await c.match(e.request,{ignoreSearch:true})||new Response('Sem conexão. Salve este volume quando estiver online.',{headers:{'Content-Type':'text/plain;charset=utf-8'}})}
 })())
};
