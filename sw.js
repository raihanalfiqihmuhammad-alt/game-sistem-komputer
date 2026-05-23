const CACHE_NAME = 'ludo-cache-v3';
const urlsToCache = [
    './',
    './index.html',
    './style.css',
    './script.js',
    './manifest.json',
    './profil.jpg',
    './buku-materi.pdf',
    './dice-roll.mp3',
    './win.mp3',
    './correct.mp3',
    './wrong.mp3',
    './klik.mp3',
    './loading-bgm.mp3',
    './menu-bgm.mp3',
    './bgm.mp3',
    // Cache library eksternal (Confetti) agar tetap berfungsi saat offline
    'https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                // Gunakan Promise.all agar jika ada 1 file yang belum Anda buat (misal audio),
                // file yang lain tetap berhasil disimpan ke Cache offline.
                return Promise.all(
                    urlsToCache.map(url => {
                        return cache.add(url).catch(err => console.warn('File belum tersedia untuk di-cache:', url, err));
                    })
                );
            })
    );
});

// Fitur aktivasi untuk menghapus cache lama (v1) dan menggantinya dengan versi baru (v2)
self.addEventListener('activate', event => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', event => {
    // Pengecualian khusus untuk file video agar streaming tidak terblokir oleh Service Worker (mencegah error Partial Content 206)
    if (event.request.url.endsWith('.mp4')) {
        event.respondWith(fetch(event.request));
        return;
    }

    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Jika ada di cache (offline), tampilkan.
                if (response) return response;
                
                // Jika tidak ada di cache, biarkan ambil dari internet.
                return fetch(event.request);
            })
    );
});