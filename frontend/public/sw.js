// Service Worker for SportApp PWA
// Implements cache strategies, background sync, and push notifications

const CACHE_NAME = 'sportapp-v1';
const RUNTIME_CACHE = 'sportapp-runtime';
const STATIC_CACHE = 'sportapp-static';
const API_CACHE = 'sportapp-api';

// List of resources to cache on install
const STATIC_ASSETS = [
  '/',
  '/offline',
  '/manifest.json',
  '/favicon.ico',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// API endpoints that should be cached
const API_CACHE_PATTERNS = [
  /\/api\/auth\//,
  /\/api\/exercises\/types/,
  /\/api\/exercises\/muscle-groups/,
  /\/api\/health\/dashboard/
];

// API endpoints that need background sync when offline
const BACKGROUND_SYNC_PATTERNS = [
  /\/api\/exercises\/sessions/,
  /\/api\/exercises\/.*\/logs/,
  /\/api\/health\/metrics/,
  /\/api\/health\/events/
];

// Cache expiration times
const CACHE_EXPIRY = {
  STATIC: 24 * 60 * 60 * 1000, // 24 hours
  API: 5 * 60 * 1000, // 5 minutes
  RUNTIME: 60 * 60 * 1000 // 1 hour
};

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[ServiceWorker] Install');

  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      console.log('[ServiceWorker] Caching static assets');
      return cache.addAll(STATIC_ASSETS);
    })
  );

  // Skip waiting to activate new service worker immediately
  self.skipWaiting();
});

// Activate event - cleanup old caches
self.addEventListener('activate', (event) => {
  console.log('[ServiceWorker] Activate');

  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          // Delete old cache versions
          if (cacheName !== CACHE_NAME &&
              cacheName !== RUNTIME_CACHE &&
              cacheName !== STATIC_CACHE &&
              cacheName !== API_CACHE) {
            console.log('[ServiceWorker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );

  // Take control of all clients immediately
  self.clients.claim();
});

// Fetch event - implement cache strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests for caching
  if (request.method !== 'GET') {
    // Handle POST/PUT/DELETE requests for background sync
    if (shouldBackgroundSync(url)) {
      event.respondWith(handleBackgroundSyncRequest(request));
    }
    return;
  }

  // Route requests to appropriate cache strategy
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(handleAPIRequest(request));
  } else if (isStaticAsset(url)) {
    event.respondWith(handleStaticAsset(request));
  } else if (url.pathname.startsWith('/_next/')) {
    event.respondWith(handleNextJSAssets(request));
  } else {
    event.respondWith(handlePageRequest(request));
  }
});

// Cache strategy: Network first with cache fallback for API requests
async function handleAPIRequest(request) {
  const url = new URL(request.url);

  // Check if this endpoint should be cached
  const shouldCache = API_CACHE_PATTERNS.some(pattern => pattern.test(url.pathname));

  if (!shouldCache) {
    // For non-cacheable endpoints, just try network with fallback
    try {
      return await fetch(request);
    } catch (error) {
      // Return error response for failed API calls
      return new Response(
        JSON.stringify({ error: 'Network unavailable', offline: true }),
        {
          status: 503,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  }

  const cache = await caches.open(API_CACHE);

  try {
    // Try network first
    const networkResponse = await fetch(request);

    if (networkResponse.ok) {
      // Clone response to cache
      const responseToCache = networkResponse.clone();

      // Add timestamp for cache expiry
      const responseWithTimestamp = new Response(responseToCache.body, {
        status: responseToCache.status,
        statusText: responseToCache.statusText,
        headers: {
          ...Object.fromEntries(responseToCache.headers.entries()),
          'sw-cached-at': Date.now().toString()
        }
      });

      cache.put(request, responseWithTimestamp);
    }

    return networkResponse;
  } catch (error) {
    console.log('[ServiceWorker] Network failed, checking cache for:', request.url);

    // Network failed, try cache
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      // Check if cache is still valid
      const cachedAt = cachedResponse.headers.get('sw-cached-at');
      const now = Date.now();

      if (cachedAt && (now - parseInt(cachedAt)) < CACHE_EXPIRY.API) {
        console.log('[ServiceWorker] Serving from cache:', request.url);
        return cachedResponse;
      } else {
        // Cache expired, delete it
        cache.delete(request);
      }
    }

    // No valid cache, return error
    return new Response(
      JSON.stringify({ error: 'Data unavailable offline', offline: true }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Cache strategy: Cache first with network fallback for static assets
async function handleStaticAsset(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    // Check if cache is still valid
    const cachedAt = cachedResponse.headers.get('sw-cached-at');
    const now = Date.now();

    if (!cachedAt || (now - parseInt(cachedAt)) < CACHE_EXPIRY.STATIC) {
      return cachedResponse;
    }
  }

  try {
    const networkResponse = await fetch(request);

    if (networkResponse.ok) {
      const responseToCache = new Response(networkResponse.body, {
        status: networkResponse.status,
        statusText: networkResponse.statusText,
        headers: {
          ...Object.fromEntries(networkResponse.headers.entries()),
          'sw-cached-at': Date.now().toString()
        }
      });

      cache.put(request, responseToCache.clone());
      return responseToCache;
    }
  } catch (error) {
    console.log('[ServiceWorker] Network failed for static asset:', request.url);
  }

  // Return cached version even if expired, or 404
  return cachedResponse || new Response('Asset not available', { status: 404 });
}

// Cache strategy: Stale while revalidate for Next.js assets
async function handleNextJSAssets(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cachedResponse = await cache.match(request);

  // Always try to fetch fresh version in background
  const fetchPromise = fetch(request).then((response) => {
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => cachedResponse);

  // Return cached version immediately if available
  if (cachedResponse) {
    return cachedResponse;
  }

  // Otherwise wait for network
  return fetchPromise;
}

// Cache strategy: Network first with offline page fallback for navigation
async function handlePageRequest(request) {
  try {
    return await fetch(request);
  } catch (error) {
    console.log('[ServiceWorker] Network failed for page:', request.url);

    // Try to return cached version
    const cache = await caches.open(RUNTIME_CACHE);
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    // Return offline page
    const offlineCache = await caches.open(STATIC_CACHE);
    return offlineCache.match('/offline') || new Response('Page not available offline', { status: 404 });
  }
}

// Handle background sync for offline operations
async function handleBackgroundSyncRequest(request) {
  try {
    return await fetch(request);
  } catch (error) {
    console.log('[ServiceWorker] Queuing request for background sync:', request.url);

    // Store request for background sync
    const requestData = {
      url: request.url,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      body: request.method !== 'GET' ? await request.text() : null,
      timestamp: Date.now()
    };

    // Store in IndexedDB for background sync
    await storeForBackgroundSync(requestData);

    // Register background sync
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      await self.registration.sync.register('background-sync-queue');
    }

    // Return optimistic response
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Request queued for sync when online',
        queued: true
      }),
      {
        status: 202,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Background sync event handler
self.addEventListener('sync', (event) => {
  console.log('[ServiceWorker] Background sync event:', event.tag);

  if (event.tag === 'background-sync-queue') {
    event.waitUntil(processBackgroundSyncQueue());
  }
});

// Process queued requests when back online
async function processBackgroundSyncQueue() {
  try {
    const queuedRequests = await getQueuedRequests();

    for (const requestData of queuedRequests) {
      try {
        const request = new Request(requestData.url, {
          method: requestData.method,
          headers: requestData.headers,
          body: requestData.body
        });

        const response = await fetch(request);

        if (response.ok) {
          console.log('[ServiceWorker] Background sync successful:', requestData.url);
          await removeFromSyncQueue(requestData.timestamp);

          // Notify client of successful sync
          notifyClients('sync-success', { url: requestData.url, timestamp: requestData.timestamp });
        } else {
          console.log('[ServiceWorker] Background sync failed:', requestData.url, response.status);
          notifyClients('sync-failed', { url: requestData.url, timestamp: requestData.timestamp, status: response.status });
        }
      } catch (error) {
        console.log('[ServiceWorker] Background sync error:', requestData.url, error);
        notifyClients('sync-error', { url: requestData.url, timestamp: requestData.timestamp, error: error.message });
      }
    }
  } catch (error) {
    console.log('[ServiceWorker] Background sync queue processing error:', error);
  }
}

// Push notification event handler
self.addEventListener('push', (event) => {
  console.log('[ServiceWorker] Push received');

  const options = {
    body: 'New workout reminder!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
    actions: [
      {
        action: 'view',
        title: 'View App'
      },
      {
        action: 'dismiss',
        title: 'Dismiss'
      }
    ],
    data: {
      url: '/'
    }
  };

  if (event.data) {
    try {
      const data = event.data.json();
      options.title = data.title || 'SportApp';
      options.body = data.body || options.body;
      options.data.url = data.url || '/';
    } catch (e) {
      options.title = 'SportApp';
    }
  }

  event.waitUntil(
    self.registration.showNotification(options.title || 'SportApp', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('[ServiceWorker] Notification clicked');

  event.notification.close();

  if (event.action === 'view' || !event.action) {
    const url = event.notification.data?.url || '/';

    event.waitUntil(
      self.clients.matchAll({ type: 'window' }).then((clientList) => {
        // Check if app is already open
        for (const client of clientList) {
          if (client.url.includes(url) && 'focus' in client) {
            return client.focus();
          }
        }

        // Open new window/tab
        if (self.clients.openWindow) {
          return self.clients.openWindow(url);
        }
      })
    );
  }
});

// Message handler for communication with main thread
self.addEventListener('message', (event) => {
  console.log('[ServiceWorker] Message received:', event.data);

  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'CACHE_URLS') {
    event.waitUntil(
      cacheUrls(event.data.urls).then(() => {
        event.ports[0].postMessage({ success: true });
      })
    );
  } else if (event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      clearCaches().then(() => {
        event.ports[0].postMessage({ success: true });
      })
    );
  }
});

// Utility functions
function isStaticAsset(url) {
  return url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/) ||
         url.pathname === '/manifest.json' ||
         url.pathname.startsWith('/icons/');
}

function shouldBackgroundSync(url) {
  return BACKGROUND_SYNC_PATTERNS.some(pattern => pattern.test(url.pathname));
}

// IndexedDB operations for background sync queue
async function storeForBackgroundSync(requestData) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sportapp-sync', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['sync-queue'], 'readwrite');
      const store = transaction.objectStore('sync-queue');

      store.add(requestData);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('sync-queue')) {
        const store = db.createObjectStore('sync-queue', { keyPath: 'timestamp' });
        store.createIndex('url', 'url', { unique: false });
      }
    };
  });
}

async function getQueuedRequests() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sportapp-sync', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['sync-queue'], 'readonly');
      const store = transaction.objectStore('sync-queue');
      const getAllRequest = store.getAll();

      getAllRequest.onsuccess = () => resolve(getAllRequest.result);
      getAllRequest.onerror = () => reject(getAllRequest.error);
    };
  });
}

async function removeFromSyncQueue(timestamp) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sportapp-sync', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['sync-queue'], 'readwrite');
      const store = transaction.objectStore('sync-queue');

      store.delete(timestamp);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
  });
}

async function cacheUrls(urls) {
  const cache = await caches.open(RUNTIME_CACHE);
  return cache.addAll(urls);
}

async function clearCaches() {
  const cacheNames = await caches.keys();
  return Promise.all(cacheNames.map(name => caches.delete(name)));
}

function notifyClients(type, data) {
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({ type, data });
    });
  });
}

console.log('[ServiceWorker] Service Worker loaded');