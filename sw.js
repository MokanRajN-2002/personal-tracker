// Keeps Personal Tracker opening without internet. Put this file next to index.html.
// Online you always get the newest page; offline you get the last one you opened.
const CACHE = 'mokan-app';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('mokan-2027').then(() => self.clients.claim())));

self.addEventListener('message', e => {
  if (e.data === 'cache-page' && e.source && e.source.url) {
    e.waitUntil(caches.open(CACHE).then(c => c.add(e.source.url.split('#')[0])).catch(() => {}));
  }
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const isPage = e.request.mode === 'navigate';
  const isFont = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || (!isPage && !isFont)) return; // Siri and Sheet calls are never cached

  if (isFont) {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || Response.error()))
  );
});