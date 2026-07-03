const CACHE = 'still-v4';

self.addEventListener('install', (e) => {
  // No precaching of HTML — Next.js navigation responses include a build ID
  // that changes on every recompile. Caching them causes infinite reload loops.
  e.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Skip: non-GET, API routes, Next.js chunks, and HTML navigation requests.
  // HTML pages contain Next.js build IDs — caching them breaks on every recompile.
  if (
    e.request.method !== 'GET' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/_next/') ||
    e.request.mode === 'navigate'
  ) return;

  // Cache-first for static assets (icons, manifest, images, fonts)
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        if (res.ok && url.origin === self.location.origin) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      });
    })
  );
});
