const PREFIX = 'ai-infra-kit:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v5';

const SHELL = [
  './',
  './index.html',
  './styles.css',
  './data/cards.json',
  './data/feynman.json',
  './data/templates.json',
  './app.js',
  './srs.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Only cache our own resources. Refresh online, including after a Pages deploy.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const path = SHELL.find(item => new URL(item, self.registration.scope).href === url.href);
  if (!path) return;
  event.respondWith(serve(request, path));
});

async function serve(request, path) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, { signal: AbortSignal.timeout(8000) });
    if (response.ok) {
      await cache.put(path, response.clone()).catch(() => {});
      return response;
    }
    return (await cache.match(path)) || response;
  } catch {
    return (await cache.match(path)) || Response.error();
  }
}
