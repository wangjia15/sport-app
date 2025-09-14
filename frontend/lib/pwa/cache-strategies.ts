// Cache Strategies for SportApp PWA
// Provides utility functions for different caching patterns

export interface CacheConfig {
  cacheName: string;
  maxEntries?: number;
  maxAgeSeconds?: number;
  networkFirst?: boolean;
  cacheFirst?: boolean;
  staleWhileRevalidate?: boolean;
}

export interface CacheEntry {
  response: Response;
  timestamp: number;
  url: string;
}

export interface CacheStats {
  name: string;
  size: number;
  entries: number;
  oldestEntry?: Date;
  newestEntry?: Date;
}

export class CacheManager {
  private static instance: CacheManager;
  private cacheConfigs: Map<string, CacheConfig> = new Map();

  // Cache names
  public static readonly CACHE_NAMES = {
    STATIC: 'sportapp-static-v1',
    API: 'sportapp-api-v1',
    RUNTIME: 'sportapp-runtime-v1',
    IMAGES: 'sportapp-images-v1'
  } as const;

  // Cache expiration times (in milliseconds)
  public static readonly CACHE_EXPIRY = {
    STATIC: 24 * 60 * 60 * 1000, // 24 hours
    API: 5 * 60 * 1000, // 5 minutes
    RUNTIME: 60 * 60 * 1000, // 1 hour
    IMAGES: 7 * 24 * 60 * 60 * 1000 // 7 days
  } as const;

  private constructor() {
    this.initializeDefaultConfigs();
  }

  public static getInstance(): CacheManager {
    if (!CacheManager.instance) {
      CacheManager.instance = new CacheManager();
    }
    return CacheManager.instance;
  }

  private initializeDefaultConfigs(): void {
    // Static assets cache configuration
    this.cacheConfigs.set(CacheManager.CACHE_NAMES.STATIC, {
      cacheName: CacheManager.CACHE_NAMES.STATIC,
      maxEntries: 100,
      maxAgeSeconds: CacheManager.CACHE_EXPIRY.STATIC / 1000,
      cacheFirst: true
    });

    // API cache configuration
    this.cacheConfigs.set(CacheManager.CACHE_NAMES.API, {
      cacheName: CacheManager.CACHE_NAMES.API,
      maxEntries: 50,
      maxAgeSeconds: CacheManager.CACHE_EXPIRY.API / 1000,
      networkFirst: true
    });

    // Runtime cache configuration
    this.cacheConfigs.set(CacheManager.CACHE_NAMES.RUNTIME, {
      cacheName: CacheManager.CACHE_NAMES.RUNTIME,
      maxEntries: 200,
      maxAgeSeconds: CacheManager.CACHE_EXPIRY.RUNTIME / 1000,
      staleWhileRevalidate: true
    });

    // Images cache configuration
    this.cacheConfigs.set(CacheManager.CACHE_NAMES.IMAGES, {
      cacheName: CacheManager.CACHE_NAMES.IMAGES,
      maxEntries: 50,
      maxAgeSeconds: CacheManager.CACHE_EXPIRY.IMAGES / 1000,
      cacheFirst: true
    });
  }

  // Network First Strategy - Try network first, fallback to cache
  async networkFirst(request: Request, cacheName: string): Promise<Response> {
    const cache = await caches.open(cacheName);
    const config = this.cacheConfigs.get(cacheName);

    try {
      console.log(`[Cache] Network first request: ${request.url}`);
      const networkResponse = await fetch(request.clone());

      if (networkResponse.ok) {
        // Store successful response in cache
        await this.putInCache(cache, request, networkResponse.clone(), config);
        return networkResponse;
      } else {
        // Network returned error, try cache
        throw new Error(`Network response not ok: ${networkResponse.status}`);
      }
    } catch (error) {
      console.log(`[Cache] Network failed, trying cache for: ${request.url}`);

      const cachedResponse = await this.getFromCache(cache, request, config);

      if (cachedResponse) {
        console.log(`[Cache] Serving from cache: ${request.url}`);
        return cachedResponse;
      }

      // No cache available, return error response
      return this.createErrorResponse(error as Error);
    }
  }

  // Cache First Strategy - Try cache first, fallback to network
  async cacheFirst(request: Request, cacheName: string): Promise<Response> {
    const cache = await caches.open(cacheName);
    const config = this.cacheConfigs.get(cacheName);

    console.log(`[Cache] Cache first request: ${request.url}`);

    // Try cache first
    const cachedResponse = await this.getFromCache(cache, request, config);

    if (cachedResponse) {
      console.log(`[Cache] Serving from cache: ${request.url}`);
      return cachedResponse;
    }

    // Cache miss, try network
    try {
      console.log(`[Cache] Cache miss, trying network: ${request.url}`);
      const networkResponse = await fetch(request.clone());

      if (networkResponse.ok) {
        // Store in cache for future use
        await this.putInCache(cache, request, networkResponse.clone(), config);
        return networkResponse;
      } else {
        throw new Error(`Network response not ok: ${networkResponse.status}`);
      }
    } catch (error) {
      return this.createErrorResponse(error as Error);
    }
  }

  // Stale While Revalidate - Return cached response immediately, update cache in background
  async staleWhileRevalidate(request: Request, cacheName: string): Promise<Response> {
    const cache = await caches.open(cacheName);
    const config = this.cacheConfigs.get(cacheName);

    console.log(`[Cache] Stale while revalidate request: ${request.url}`);

    // Get cached response (don't check expiry for SWR)
    const cachedResponse = await cache.match(request);

    // Start network request in background
    const networkPromise = fetch(request.clone()).then(async (response) => {
      if (response.ok) {
        await this.putInCache(cache, request, response.clone(), config);
      }
      return response;
    }).catch((error) => {
      console.log(`[Cache] Background network request failed: ${error}`);
      return null;
    });

    // Return cached response immediately if available
    if (cachedResponse) {
      console.log(`[Cache] Serving stale response: ${request.url}`);
      // Don't await the network promise - let it update cache in background
      networkPromise.catch(() => {}); // Ignore errors in background
      return cachedResponse;
    }

    // No cached response, wait for network
    try {
      const networkResponse = await networkPromise;
      if (networkResponse) {
        return networkResponse;
      } else {
        throw new Error('Network request failed');
      }
    } catch (error) {
      return this.createErrorResponse(error as Error);
    }
  }

  // Store response in cache with metadata
  private async putInCache(
    cache: Cache,
    request: Request,
    response: Response,
    config?: CacheConfig
  ): Promise<void> {
    try {
      // Add cache metadata to response headers
      const headersObj: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headersObj[key] = value;
      });

      const responseWithMetadata = new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: {
          ...headersObj,
          'sw-cached-at': Date.now().toString(),
          'sw-cache-strategy': this.getCacheStrategy(config)
        }
      });

      await cache.put(request, responseWithMetadata);

      // Clean up old entries if needed
      if (config?.maxEntries) {
        await this.cleanupCache(cache, config.maxEntries);
      }
    } catch (error) {
      console.error('[Cache] Failed to store response:', error);
    }
  }

  // Retrieve response from cache with expiry check
  private async getFromCache(
    cache: Cache,
    request: Request,
    config?: CacheConfig
  ): Promise<Response | null> {
    try {
      const cachedResponse = await cache.match(request);

      if (!cachedResponse) {
        return null;
      }

      // Check if cache entry has expired
      if (config?.maxAgeSeconds) {
        const cachedAt = cachedResponse.headers.get('sw-cached-at');
        if (cachedAt) {
          const age = (Date.now() - parseInt(cachedAt)) / 1000; // age in seconds
          if (age > config.maxAgeSeconds) {
            console.log(`[Cache] Cache entry expired: ${request.url}`);
            // Remove expired entry
            await cache.delete(request);
            return null;
          }
        }
      }

      return cachedResponse;
    } catch (error) {
      console.error('[Cache] Failed to retrieve from cache:', error);
      return null;
    }
  }

  // Clean up old cache entries
  private async cleanupCache(cache: Cache, maxEntries: number): Promise<void> {
    try {
      const requests = await cache.keys();

      if (requests.length <= maxEntries) {
        return;
      }

      // Get entries with timestamps
      const entries: Array<{ request: Request; timestamp: number }> = [];

      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const timestamp = response.headers.get('sw-cached-at');
          entries.push({
            request,
            timestamp: timestamp ? parseInt(timestamp) : 0
          });
        }
      }

      // Sort by timestamp (oldest first)
      entries.sort((a, b) => a.timestamp - b.timestamp);

      // Delete oldest entries
      const entriesToDelete = entries.slice(0, entries.length - maxEntries);
      for (const entry of entriesToDelete) {
        await cache.delete(entry.request);
      }

      console.log(`[Cache] Cleaned up ${entriesToDelete.length} old entries`);
    } catch (error) {
      console.error('[Cache] Cache cleanup failed:', error);
    }
  }

  // Create error response for failed requests
  private createErrorResponse(error: Error): Response {
    return new Response(
      JSON.stringify({
        error: error.message,
        offline: !navigator.onLine,
        timestamp: new Date().toISOString()
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }

  // Determine cache strategy from config
  private getCacheStrategy(config?: CacheConfig): string {
    if (config?.networkFirst) return 'network-first';
    if (config?.cacheFirst) return 'cache-first';
    if (config?.staleWhileRevalidate) return 'stale-while-revalidate';
    return 'unknown';
  }

  // Public API methods

  // Get cache statistics
  async getCacheStats(): Promise<CacheStats[]> {
    try {
      const cacheNames = await caches.keys();
      const stats: CacheStats[] = [];

      for (const name of cacheNames) {
        const cache = await caches.open(name);
        const requests = await cache.keys();

        let oldestEntry: Date | undefined;
        let newestEntry: Date | undefined;

        for (const request of requests) {
          const response = await cache.match(request);
          if (response) {
            const timestamp = response.headers.get('sw-cached-at');
            if (timestamp) {
              const date = new Date(parseInt(timestamp));
              if (!oldestEntry || date < oldestEntry) {
                oldestEntry = date;
              }
              if (!newestEntry || date > newestEntry) {
                newestEntry = date;
              }
            }
          }
        }

        stats.push({
          name,
          size: await this.calculateCacheSize(cache),
          entries: requests.length,
          oldestEntry,
          newestEntry
        });
      }

      return stats;
    } catch (error) {
      console.error('[Cache] Failed to get cache stats:', error);
      return [];
    }
  }

  // Calculate approximate cache size
  private async calculateCacheSize(cache: Cache): Promise<number> {
    try {
      const requests = await cache.keys();
      let totalSize = 0;

      for (const request of requests) {
        const response = await cache.match(request);
        if (response && response.body) {
          const reader = response.body.getReader();
          let size = 0;

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              size += value.length;
            }
          } finally {
            reader.releaseLock();
          }

          totalSize += size;
        }
      }

      return totalSize;
    } catch (error) {
      console.error('[Cache] Failed to calculate cache size:', error);
      return 0;
    }
  }

  // Clear specific cache
  async clearCache(cacheName: string): Promise<boolean> {
    try {
      const result = await caches.delete(cacheName);
      console.log(`[Cache] Cleared cache: ${cacheName}`);
      return result;
    } catch (error) {
      console.error(`[Cache] Failed to clear cache ${cacheName}:`, error);
      return false;
    }
  }

  // Clear all caches
  async clearAllCaches(): Promise<void> {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      console.log('[Cache] Cleared all caches');
    } catch (error) {
      console.error('[Cache] Failed to clear all caches:', error);
    }
  }

  // Pre-cache specific URLs
  async precacheUrls(urls: string[], cacheName: string = CacheManager.CACHE_NAMES.STATIC): Promise<void> {
    try {
      const cache = await caches.open(cacheName);
      await cache.addAll(urls);
      console.log(`[Cache] Pre-cached ${urls.length} URLs`);
    } catch (error) {
      console.error('[Cache] Pre-caching failed:', error);
      throw error;
    }
  }

  // Check if URL is cached
  async isCached(url: string, cacheName?: string): Promise<boolean> {
    try {
      if (cacheName) {
        const cache = await caches.open(cacheName);
        const response = await cache.match(url);
        return !!response;
      } else {
        const response = await caches.match(url);
        return !!response;
      }
    } catch (error) {
      console.error('[Cache] Cache check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const cacheManager = CacheManager.getInstance();

// Export utility functions
export const CacheStrategies = {
  networkFirst: (request: Request, cacheName: string) =>
    cacheManager.networkFirst(request, cacheName),

  cacheFirst: (request: Request, cacheName: string) =>
    cacheManager.cacheFirst(request, cacheName),

  staleWhileRevalidate: (request: Request, cacheName: string) =>
    cacheManager.staleWhileRevalidate(request, cacheName)
};

// Cache strategy patterns for different resource types
export const getCacheStrategy = (url: string): keyof typeof CacheStrategies => {
  const urlPath = new URL(url).pathname;

  // API requests - Network first
  if (urlPath.startsWith('/api/')) {
    return 'networkFirst';
  }

  // Static assets - Cache first
  if (urlPath.match(/\.(css|js|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/)) {
    return 'cacheFirst';
  }

  // Next.js assets - Stale while revalidate
  if (urlPath.startsWith('/_next/')) {
    return 'staleWhileRevalidate';
  }

  // Default to network first
  return 'networkFirst';
};

export const getCacheName = (url: string): string => {
  const urlPath = new URL(url).pathname;

  if (urlPath.startsWith('/api/')) {
    return CacheManager.CACHE_NAMES.API;
  }

  if (urlPath.match(/\.(png|jpg|jpeg|gif|svg|ico)$/)) {
    return CacheManager.CACHE_NAMES.IMAGES;
  }

  if (urlPath.match(/\.(css|js|woff|woff2|ttf|eot)$/) || urlPath.startsWith('/_next/')) {
    return CacheManager.CACHE_NAMES.STATIC;
  }

  return CacheManager.CACHE_NAMES.RUNTIME;
};