// Offline cache for the teleprompter. It only covers its own folder, and only touches caches whose names start with tp-, so other apps on the same site are left alone.
// No change needed here when the page itself changes: the page is always fetched from the network first.
const CACHE = 'tp-v1';
const SCOPE = self.registration.scope;
const PAGE = SCOPE + 'index.html';
const ASSETS = [
  SCOPE, PAGE, SCOPE + 'tp-manifest.webmanifest',
  SCOPE + 'tp-icons/icon-192.png', SCOPE + 'tp-icons/icon-512.png', SCOPE + 'tp-icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.indexOf('tp-') === 0 && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // The page itself: network first, and update the cache along the way. Fall back to the cache when offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { if (res.ok) caches.open(CACHE).then(c => c.put(PAGE, res.clone())); return res; })
        .catch(() => caches.match(PAGE).then(hit => hit || caches.match(SCOPE)))
    );
    return;
  }

  // Everything else: cache first, then network. Anything fetched gets stored.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
      return res;
    }))
  );
});
