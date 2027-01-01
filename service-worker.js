// Caches only the app files. Private data and photos are never cached.
const C='my2027-v34', F=['./','index.html','login.html','styles.css','config.js','database.js','auth.js','app.js','phase.js','ux.js','prime.js','checkin.js','fonts.css','fonts/rubik-latin-400-normal.woff2','fonts/rubik-latin-500-normal.woff2','fonts/rubik-latin-700-normal.woff2','fonts/rubik-latin-800-normal.woff2','vault.js','map.js','vendor/leaflet.js','vendor/leaflet.css','body.js','personal.js','vendor/supabase.js','countdown.js','expansion.js','economy.js','manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(C).then(c=>c.put(u.pathname,copy));return r}).catch(()=>caches.match(u.pathname)))});
