// Revalidate on launch. Never force a reload during play.
const cacheName = 'alastalo-peli-v1';
const assets = new Set([
  'asennus.js', 'asennus.css', 'index.html', 'index.js', 'index.wasm', 'index.pck', 'index.icon.png',
  'manifest.webmanifest', 'index.apple-touch-icon.png', 'laiva-192.png', 'laiva-512.png'
].map(name => new URL(name, self.registration.scope).href));

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  url.search = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (!assets.has(url.href)) return;

  const response = fetch(request, {cache: 'no-cache'}).then(result => {
    if (result.status === 200 && !result.redirected) {
      const copy = result.clone();
      event.waitUntil(caches.open(cacheName).then(cache => cache.put(url.href, copy))
        .catch(error => console.warn('Tallennus ei onnistunut', error)));
    }
    return result;
  }, async error => {
    const saved = await caches.match(url.href, {cacheName});
    if (saved) return saved;
    throw error;
  });
  event.respondWith(response);
});
