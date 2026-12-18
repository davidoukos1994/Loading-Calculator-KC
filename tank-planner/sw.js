const CACHE='hypo-v48-total-fill';
const ASSETS=['./','./index.html','./style.css','./app.js','./total-fill.js','./total-fill.js?v=4.8','./style.css?v=4.8-total-fill','./app.js?v=4.7-tanker-options','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch', e => {
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{});
    return r;
  }).catch(() => caches.match(e.request)));
});
