const CACHE_NAME = 'open-awake-map-v2.5.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './patient.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/apple-touch-icon.png',
  './assets/stimuli/multimap/act_cut.png',
  './assets/stimuli/multimap/act_drink.png',
  './assets/stimuli/multimap/act_eat.png',
  './assets/stimuli/multimap/bicycle.png',
  './assets/stimuli/multimap/bucket.png',
  './assets/stimuli/multimap/cup.png',
  './assets/stimuli/multimap/fish.png',
  './assets/stimuli/multimap/hat.png',
  './assets/stimuli/multimap/key.png',
  './assets/stimuli/multimap/knife.png',
  './assets/stimuli/multimap/sun.png',
  './assets/stimuli/multimap/tree.png',
  './assets/stimuli/multimap/umbrella.png',
  './assets/stimuli/multipic/book.png',
  './assets/stimuli/multipic/broom.png',
  './assets/stimuli/multipic/bus.png',
  './assets/stimuli/multipic/chicken.png',
  './assets/stimuli/multipic/drum.png',
  './assets/stimuli/multipic/goat.png',
  './assets/stimuli/multipic/maize.png',
  './assets/stimuli/multipic/pot.png',
  './assets/stimuli/multipic/shoe.png',
  './assets/stimuli/multipic/spoon.png',
  './js/app.js',
  './js/audio.js',
  './js/languages-standard.js',
  './js/stimuli.js',
  './js/dulip-cognitive.js',
  './js/references.js',
  './js/freesurfer-dk-atlas.js',
  './js/kdef-pack.js',
  './js/voice-mapper.js',
  './js/brain-map.js',
  './js/export.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/**
 * Network-First with Offline Cache Fallback:
 * - Online: always fetches latest deployed CSS/JS/HTML and refreshes the offline cache.
 * - Offline / air-gapped OR: falls back cleanly to the precached PWA assets.
 */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  // Never cache local-only licensed KDEF/AKDEF faces in the Service Worker
  if (reqUrl.pathname.includes('/assets/stimuli/kdef-local/')) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html'))
      )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
