const V='bud-v10';
const CORE=['./','./index.html','./kupa.html','./budapest-2027.ics','./manifest.webmanifest','./icon-192.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(/firestore\.googleapis\.com|googleapis\.com\/(google\.firestore|identitytoolkit)/.test(u.href))return;
  if(u.origin===location.origin){
    // pages and files: network first, fall back to cache (works offline)
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(k=>k.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
    return;
  }
  if(/fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com|wikipedia\.org|wikimedia\.org/.test(u.hostname)){
    // stale-while-revalidate for fonts, firebase sdk and photos
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}).catch(()=>m);return m||net})));
  }
});
