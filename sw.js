const CACHE_NAME = 'open-awake-map-v2.6.2';
const CORE_ASSETS = [
  './',
  './index.html',
  './patient.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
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
  './js/patient.js',
  './js/references.js',
  './js/freesurfer-dk-atlas.js',
  './js/kdef-pack.js',
  './js/voice-mapper.js',
  './js/brain-map.js',
  './js/export.js',
  './js/feedback.js'
];

// Do NOT call self.skipWaiting() eagerly during install so an OR tablet never reloads mid-craniotomy.
// Updated workers activate cleanly on next session or when the clinician clicks "Update Ready".
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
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
 * Network-First with 3.5s Lie-Fi Timeout & Clean Offline Cache Fallback:
 * - Never caches local-only licensed KDEF/AKDEF faces (/assets/stimuli/kdef-local/).
 * - Strips ?v= search strings when updating cache keys so refreshed copies always overwrite precached entries.
 * - Restricts ./index.html fallback strictly to navigation requests.
 */
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;
  // Never cache local-only licensed KDEF/AKDEF faces in the Service Worker
  if (reqUrl.pathname.includes('/assets/stimuli/kdef-local/')) return;

  const cleanUrl = `${reqUrl.origin}${reqUrl.pathname}`;

  const networkWithTimeout = () => {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
    return fetch(event.request, ctrl ? { signal: ctrl.signal } : undefined)
      .then((response) => {
        if (timer) clearTimeout(timer);
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cleanUrl, clone));
        }
        return response;
      })
      .catch((err) => {
        if (timer) clearTimeout(timer);
        throw err;
      });
  };

  event.respondWith(
    networkWithTimeout().catch(() =>
      caches.match(cleanUrl).then((cached) => {
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      })
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
