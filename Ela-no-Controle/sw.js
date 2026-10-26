/**
 * Ela no Controle - Service Worker
 * PWA Offline Support & Caching Strategy
 */

const CACHE_NAME = 'ela-no-controle-v1.0.0';
const STATIC_CACHE = 'ela-static-v1';
const DYNAMIC_CACHE = 'ela-dynamic-v1';
const API_CACHE = 'ela-api-v1';

// Files to cache immediately (App Shell)
const STATIC_ASSETS = [
    './index.html',
    './manifest.json',
    './assets/css/app.css',
    './assets/js/i18n.js',
    './assets/js/auth.js',
    './assets/js/api.js',
    './assets/js/app.js',
    './assets/js/security.js',
    './assets/js/modules/dashboard.js',
    './assets/js/modules/financas.js',
    './assets/js/modules/metas.js',
    './assets/js/modules/saude.js',
    './assets/js/modules/rede.js',
    './assets/js/modules/mural.js',
    './assets/js/modules/logistica.js',
    './assets/js/modules/cofre.js',
    './assets/js/modules/preferencias.js',
    './assets/js/modules/funil.js',
    // External resources (will be cached on first load)
    'https://cdn.tailwindcss.com',
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap',
];

// API endpoints that can be cached
const CACHEABLE_API_PATTERNS = [
    './api/router.php/rede-apoio',
    '/api/v1/mural',
    '/api/v1/preferencias',
];

// Install Event - Cache App Shell
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then((cache) => {
                console.log('[SW] Caching App Shell');
                return cache.addAll(STATIC_ASSETS.map(url => new Request(url, { credentials: 'same-origin' })));
            })
            .then(() => self.skipWaiting())
            .catch((err) => console.error('[SW] Install failed:', err))
    );
});

// Activate Event - Clean old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => name !== STATIC_CACHE && name !== DYNAMIC_CACHE && name !== API_CACHE)
                        .map((name) => caches.delete(name))
                );
            })
            .then(() => self.clients.claim())
            .catch((err) => console.error('[SW] Activate failed:', err))
    );
});

// Fetch Event - Network First for API, Cache First for Static
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip chrome-extension and other non-http(s) requests
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    // Handle API requests - Network First with fallback
    if (url.pathname.startsWith('/api/')) {
        event.respondWith(networkFirstApi(request));
        return;
    }
    
    // Handle navigation requests - Network First with offline fallback
    if (request.mode === 'navigate') {
        event.respondWith(networkFirstNavigation(request));
        return;
    }
    
    // Handle static assets - Cache First
    event.respondWith(cacheFirst(request));
});

// Network First for API calls
async function networkFirstApi(request) {
    const url = new URL(request.url);
    const isCacheable = CACHEABLE_API_PATTERNS.some(pattern => url.pathname.startsWith(pattern));
    
    try {
        const networkResponse = await fetch(request);
        
        // Cache successful GET responses for cacheable endpoints
        if (networkResponse.ok && isCacheable) {
            const cache = await caches.open(API_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // Try to serve from cache
        if (isCacheable) {
            const cachedResponse = await caches.match(request);
            if (cachedResponse) {
                // Add header to indicate stale data
                const response = cachedResponse.clone();
                response.headers.set('X-Served-By', 'service-worker');
                response.headers.set('X-Cache-Status', 'STALE');
                return response;
            }
        }
        
        // Return offline response for API
        return new Response(JSON.stringify({
            success: false,
            error: 'Você está offline. Alguns dados podem estar desatualizados.',
            code: 'OFFLINE',
            offline: true
        }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

// Network First for navigation
async function networkFirstNavigation(request) {
    try {
        const networkResponse = await fetch(request);
        
        // Cache successful navigation responses
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // Try cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Fallback to index.html for SPA routing
        const fallbackResponse = await caches.match('./index.html');
        if (fallbackResponse) {
            return fallbackResponse;
        }
        
        // Ultimate fallback
        return new Response('Offline', { status: 503 });
    }
}

// Cache First for static assets
async function cacheFirst(request) {
    const cachedResponse = await caches.match(request);
    
    if (cachedResponse) {
        // Update cache in background (stale-while-revalidate)
        fetch(request).then(networkResponse => {
            if (networkResponse.ok) {
                caches.open(STATIC_CACHE).then(cache => cache.put(request, networkResponse));
            }
        }).catch(() => {}); // Ignore network errors
        
        return cachedResponse;
    }
    
    // Not in cache, fetch from network
    try {
        const networkResponse = await fetch(request);
        
        if (networkResponse.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        // Return placeholder for images
        if (request.destination === 'image') {
            return new Response(
                '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect fill="#E5E7EB" width="200" height="200"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#9CA3AF" font-family="system-ui" font-size="14">Imagem indisponível</text></svg>',
                { headers: { 'Content-Type': 'image/svg+xml' } }
            );
        }
        
        return new Response('Offline', { status: 503 });
    }
}

// Background Sync for offline actions
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-financas') {
        event.waitUntil(syncFinancas());
    } else if (event.tag === 'sync-metas') {
        event.waitUntil(syncMetas());
    } else if (event.tag === 'sync-saude') {
        event.waitUntil(syncSaude());
    } else if (event.tag === 'sync-cofre') {
        event.waitUntil(syncCofre());
    }
});

// Sync functions (to be implemented with IndexedDB)
async function syncFinancas() {
    console.log('[SW] Syncing financas...');
    // Implementation would read from IndexedDB and POST to API
}

async function syncMetas() {
    console.log('[SW] Syncing metas...');
}

async function syncSaude() {
    console.log('[SW] Syncing saude...');
}

async function syncCofre() {
    console.log('[SW] Syncing cofre...');
}

// Push Notifications
self.addEventListener('push', (event) => {
    if (!event.data) return;
    
    const data = event.data.json();
    const options = {
        body: data.body || 'Nova notificação',
        icon: './assets/icons/icon-192.png',
        badge: './assets/icons/badge-72.png',
        vibrate: [200, 100, 200],
        data: data.data || {},
        actions: data.actions || [],
        requireInteraction: data.requireInteraction || false,
        silent: data.silent || false,
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title || 'Ela no Controle', options)
    );
});

// Notification Click
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action) {
        // Handle action buttons
        console.log('[SW] Notification action:', event.action);
    } else {
        // Default click - open app
        event.waitUntil(
            clients.matchAll({ type: 'window', includeUncontrolled: true })
                .then((clientList) => {
                    for (const client of clientList) {
                        if (client.url.includes(self.location.origin) && 'focus' in client) {
                            return client.focus();
                        }
                    }
                    return clients.openWindow('./index.html');
                })
        );
    }
});

// Periodic Background Sync (if supported)
self.addEventListener('periodicsync', (event) => {
    if (event.tag === 'update-rede-apoio') {
        event.waitUntil(updateRedeApoioCache());
    }
});

async function updateRedeApoioCache() {
    try {
        const response = await fetch('/api/v1/rede-apoio?limit=100');
        if (response.ok) {
            const cache = await caches.open(API_CACHE);
            await cache.put('/api/v1/rede-apoio?limit=100', response);
        }
    } catch (error) {
        console.error('[SW] Periodic sync failed:', error);
    }
}

// Message handling from main thread
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_API_RESPONSE') {
        const { url, response } = event.data;
        caches.open(API_CACHE).then(cache => cache.put(url, new Response(JSON.stringify(response))));
    }
});

console.log('[SW] Service Worker loaded');