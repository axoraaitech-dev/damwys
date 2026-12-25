/* Keeps the whole app on the phone so it works without signal. */
const V='damwys-cb513df22e',T='damwys-tiles',FILES=["app.js", "apple-touch-icon.png", "bass.svg", "cards.js", "fish.bin", "fishnet.js", "geo.js", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "leaflet.css", "leaflet.js", "manifest.webmanifest", "map.bin", "net.js", "onest.woff2", "outline.js", "scan.js", "species.js", "suncalc.js", "tf-simd.js", "tf-wasm.min.js", "tf.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(async c=>{for(const f of FILES){const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw f;await c.put(f,r)}}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!=T).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(u.hostname=='tiles.maps.eox.at'){e.respondWith(caches.open(T).then(async c=>{const h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);c.put(e.request,r.clone());c.keys().then(k=>k.length>600&&k.slice(0,100).forEach(x=>c.delete(x)));return r}));return}
 if(u.origin!=location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const key=u.pathname.endsWith('/')?new URL('index.html',u).href:u.origin+u.pathname;return await c.match(key,{ignoreSearch:true})||fetch(e.request)}))});
