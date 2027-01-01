/* Keeps the whole page on the device, so the game opens without a connection.
   Every build has its own cache. A page and its game file always come from the same build. */
const NAME = 'molded-mayhem-', CACHE = NAME + 'a34e2afa8ff7', FILES = ["./","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","logo.webp","game.ddce99563bc5.bin","art1.ce31200625a7.bin","art2.7cefddf3ba07.bin","manifest.webmanifest"];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    // A .bin is named after its contents, so one this device has already is the right one, whichever build it came with.
    .then(cache => Promise.all(FILES.map(async file => {
      const had = file.endsWith('.bin') && await caches.match(file);
      return had ? cache.put(file, had) : cache.add(new Request(file, { cache: file.endsWith('.bin') ? 'default' : 'reload' }));
    })))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  // Other pages can share this address, so only this game's old caches go.
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith(NAME) && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith(caches.open(CACHE).then(cache => cache.match(key)).then(hit => hit || fetch(request)));
});
