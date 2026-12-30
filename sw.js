const CACHE_NAME = 'hoops-lab-v3';
const STATIC_ASSETS = [
  '/manifest.json',
  '/icon-192.png.webp',
  '/icon-512.png.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Solo interceptamos archivos de tu propio dominio
  if (url.origin !== self.location.origin) return;

  // Para la página principal / navegación, prioriza red para no quedarte con horarios viejos
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Para iconos y manifiesto: caché primero, red si no está
  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request))
    );
    return;
  }

  // Resto de recursos propios: red con respaldo en caché
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
