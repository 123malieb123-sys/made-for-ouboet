const CACHE_NAME = 'made-for-ouboet-gift-v5-stained';
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon.png"];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('made-for-ouboet-') && key !== CACHE_NAME).map(key => caches.delete(key))))); self.clients.claim(); });
self.addEventListener('fetch', event => { if (event.request.method !== 'GET') return; event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => { if(!response.ok)return response; const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)); return response; }).catch(() => event.request.mode==='navigate' ? caches.match('./index.html') : Response.error()))); });
