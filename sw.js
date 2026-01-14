// Service Worker für Offline-Funktionalität
const CACHE_NAME = 'ballon-spiel-v1';
const urlsToCache = [
    './',
    './index.html',
    './css/style.css',
    './js/utils.js',
    './js/audio.js',
    './js/levels.js',
    './js/balloon.js',
    './js/hud.js',
    './js/game.js',
    './js/main.js',
    './manifest.json'
];

// Installation: Dateien cachen
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .then(() => self.skipWaiting())
    );
});

// Aktivierung: Alte Caches löschen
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
        }).then(() => self.clients.claim())
    );
});

// Fetch: Aus Cache laden, sonst Netzwerk
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});
