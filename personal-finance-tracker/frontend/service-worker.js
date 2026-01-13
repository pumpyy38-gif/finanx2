const CACHE_NAME = 'finance-tracker-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/css/styles.css',
  '/js/app.js',
  '/js/components/auth.js',
  '/js/components/transactions.js',
  '/js/components/charts.js',
  '/icons/icon-192x192.png'
];

// Установка Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

// Активация Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Обработка запросов
self.addEventListener('fetch', event => {
  // Для API запросов используем стратегию Network First
  if (event.request.url.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // Кэшируем успешные ответы от API
          if (response.ok) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() => {
          // Если сетевой запрос не удался, возвращаем из кэша
          return caches.match(event.request);
        })
    );
  } else {
    // Для статических ресурсов используем стратегию Cache First
    event.respondWith(
      caches.match(event.request)
        .then(response => {
          // Возвращаем из кэша, если есть, иначе делаем сетевой запрос
          return response || fetch(event.request);
        })
    );
  }
});
