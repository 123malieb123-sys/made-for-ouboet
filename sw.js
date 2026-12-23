const CACHE_NAME = 'made-for-ouboet-gift-v9-fresh';
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon.svg", "./icon.png", "./art/ouboet-in-bloom.svg", "./art/ouboet-in-bloom.jpg", "./art/chris-in-bloom.svg", "./art/chris-in-bloom.jpg", "./art/ouboet-coffee.svg", "./art/ouboet-coffee.jpg", "./art/peony-bouquet.svg", "./art/peony-bouquet.jpg", "./art/petal-mandala.svg", "./art/petal-mandala.jpg"];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(FILES.map(path => new Request(new URL(path,self.registration.scope), {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Carry previously viewed, unchanged picture files over for offline use before dropping old app shells.
    const cache = await caches.open(CACHE_NAME);
    const prefix = new URL('./art/',self.registration.scope).href;
    for (const k of await caches.keys()) {
      if (!k.startsWith('made-for-ouboet-') || k === CACHE_NAME) continue;
      const old = await caches.open(k);
      for (const req of await old.keys()) {
        if (req.url.startsWith(prefix) && !(await cache.match(req))) {
          const response = await old.match(req);
          if (response && response.ok) await cache.put(req,response);
        }
      }
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const index = new URL('./index.html',self.registration.scope);
    if (req.mode === 'navigate') {
      try {
        const response = await fetch(req,{cache:'reload'});
        if (response.ok) {
          await cache.put(req,response.clone());
          return response;
        }
      } catch (_) { /* Offline: serve the current cached app shell. */ }
      return (await cache.match(req)) || (await cache.match(index.href)) || Response.error();
    }
    try {
      const saved = await cache.match(req);
      if (saved) return saved;
      const response = await fetch(req);
      if (response.ok) await cache.put(req,response.clone());
      return response;
    } catch (_) { return Response.error(); }
  })());
});
