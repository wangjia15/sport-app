// Service Worker Registration for Next.js
// Handles SW lifecycle, updates, and communication

class ServiceWorkerRegistration {
  constructor() {
    this.registration = null;
    this.isRegistered = false;
    this.isUpdateAvailable = false;
    this.callbacks = {
      registered: [],
      updated: [],
      offline: [],
      online: [],
      message: []
    };
  }

  // Initialize service worker registration
  async init() {
    if ('serviceWorker' in navigator) {
      try {
        // Register service worker
        this.registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        });

        console.log('[SW Registration] Service Worker registered successfully');

        // Set up event listeners
        this.setupEventListeners();

        // Check for updates
        this.checkForUpdates();

        this.isRegistered = true;
        this.notifyCallbacks('registered', this.registration);

        return this.registration;
      } catch (error) {
        console.error('[SW Registration] Service Worker registration failed:', error);
        throw error;
      }
    } else {
      throw new Error('Service Worker not supported in this browser');
    }
  }

  // Set up service worker event listeners
  setupEventListeners() {
    if (!this.registration) return;

    // Listen for service worker updates
    this.registration.addEventListener('updatefound', () => {
      console.log('[SW Registration] Service Worker update found');

      const newWorker = this.registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', () => {
          console.log('[SW Registration] New SW state:', newWorker.state);

          if (newWorker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              // New update available
              console.log('[SW Registration] New content is available');
              this.isUpdateAvailable = true;
              this.notifyCallbacks('updated', newWorker);
            } else {
              // Content is cached for first time
              console.log('[SW Registration] Content is cached for offline use');
            }
          }
        });
      }
    });

    // Listen for messages from service worker
    navigator.serviceWorker.addEventListener('message', (event) => {
      console.log('[SW Registration] Message from SW:', event.data);
      this.notifyCallbacks('message', event.data);

      // Handle specific message types
      if (event.data.type === 'sync-success') {
        this.handleSyncSuccess(event.data.data);
      } else if (event.data.type === 'sync-failed') {
        this.handleSyncFailed(event.data.data);
      } else if (event.data.type === 'sync-error') {
        this.handleSyncError(event.data.data);
      }
    });

    // Listen for online/offline events
    window.addEventListener('online', () => {
      console.log('[SW Registration] App is online');
      this.notifyCallbacks('online');
    });

    window.addEventListener('offline', () => {
      console.log('[SW Registration] App is offline');
      this.notifyCallbacks('offline');
    });

    // Listen for controller change (new SW activated)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('[SW Registration] New service worker activated');
      window.location.reload();
    });
  }

  // Check for service worker updates
  async checkForUpdates() {
    if (!this.registration) return;

    try {
      const registration = await this.registration.update();
      console.log('[SW Registration] Checked for updates');
      return registration;
    } catch (error) {
      console.error('[SW Registration] Update check failed:', error);
    }
  }

  // Skip waiting and activate new service worker immediately
  async skipWaiting() {
    if (!this.registration || !this.registration.waiting) {
      console.log('[SW Registration] No waiting service worker to skip');
      return;
    }

    try {
      // Send skip waiting message to service worker
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
      console.log('[SW Registration] Skip waiting message sent');
    } catch (error) {
      console.error('[SW Registration] Skip waiting failed:', error);
    }
  }

  // Send message to service worker
  async postMessage(message) {
    if (!navigator.serviceWorker.controller) {
      console.warn('[SW Registration] No active service worker to send message');
      return;
    }

    try {
      navigator.serviceWorker.controller.postMessage(message);
      console.log('[SW Registration] Message sent to SW:', message);
    } catch (error) {
      console.error('[SW Registration] Failed to send message to SW:', error);
    }
  }

  // Cache specific URLs
  async cacheUrls(urls) {
    return new Promise((resolve, reject) => {
      const messageChannel = new MessageChannel();

      messageChannel.port1.onmessage = (event) => {
        if (event.data.success) {
          resolve();
        } else {
          reject(new Error('Cache operation failed'));
        }
      };

      this.postMessage({
        type: 'CACHE_URLS',
        urls: urls
      }, [messageChannel.port2]);
    });
  }

  // Clear all caches
  async clearCaches() {
    return new Promise((resolve, reject) => {
      const messageChannel = new MessageChannel();

      messageChannel.port1.onmessage = (event) => {
        if (event.data.success) {
          resolve();
        } else {
          reject(new Error('Cache clear operation failed'));
        }
      };

      this.postMessage({
        type: 'CLEAR_CACHE'
      }, [messageChannel.port2]);
    });
  }

  // Register callback for specific events
  on(event, callback) {
    if (this.callbacks[event]) {
      this.callbacks[event].push(callback);
    } else {
      console.warn('[SW Registration] Unknown event type:', event);
    }
  }

  // Unregister callback
  off(event, callback) {
    if (this.callbacks[event]) {
      const index = this.callbacks[event].indexOf(callback);
      if (index > -1) {
        this.callbacks[event].splice(index, 1);
      }
    }
  }

  // Notify all callbacks for an event
  notifyCallbacks(event, data) {
    if (this.callbacks[event]) {
      this.callbacks[event].forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error('[SW Registration] Callback error:', error);
        }
      });
    }
  }

  // Handle successful background sync
  handleSyncSuccess(data) {
    console.log('[SW Registration] Background sync successful:', data);
    // You can add custom logic here, like showing a success notification
    // or updating the UI to reflect the synced data
  }

  // Handle failed background sync
  handleSyncFailed(data) {
    console.log('[SW Registration] Background sync failed:', data);
    // You can add custom logic here, like showing an error notification
    // or retrying the sync operation
  }

  // Handle background sync error
  handleSyncError(data) {
    console.error('[SW Registration] Background sync error:', data);
    // You can add custom logic here, like logging the error
    // or showing an error notification to the user
  }

  // Get current registration status
  getStatus() {
    return {
      isRegistered: this.isRegistered,
      isUpdateAvailable: this.isUpdateAvailable,
      isOnline: navigator.onLine,
      registration: this.registration
    };
  }

  // Unregister service worker (for development/testing)
  async unregister() {
    if (!this.registration) {
      console.warn('[SW Registration] No service worker to unregister');
      return;
    }

    try {
      const result = await this.registration.unregister();
      console.log('[SW Registration] Service worker unregistered:', result);
      this.isRegistered = false;
      this.registration = null;
      return result;
    } catch (error) {
      console.error('[SW Registration] Service worker unregistration failed:', error);
      throw error;
    }
  }

  // Get cache names and sizes (for debugging)
  async getCacheInfo() {
    if (!('caches' in window)) {
      return { error: 'Cache API not supported' };
    }

    try {
      const cacheNames = await caches.keys();
      const cacheInfo = await Promise.all(
        cacheNames.map(async (name) => {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          return {
            name,
            size: keys.length,
            urls: keys.map(req => req.url)
          };
        })
      );

      return { caches: cacheInfo };
    } catch (error) {
      console.error('[SW Registration] Cache info retrieval failed:', error);
      return { error: error.message };
    }
  }
}

// Create singleton instance
const swRegistration = new ServiceWorkerRegistration();

// Auto-initialize when DOM is loaded (for Next.js)
if (typeof window !== 'undefined') {
  // Initialize service worker when the page loads
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      swRegistration.init().catch(console.error);
    });
  } else {
    // DOM already loaded
    swRegistration.init().catch(console.error);
  }
}

export default swRegistration;
export { ServiceWorkerRegistration };