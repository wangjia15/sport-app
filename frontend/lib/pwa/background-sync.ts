// Background Sync for SportApp PWA
// Handles offline data synchronization and queue management

export interface SyncRequest {
  id: string;
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
  timestamp: number;
  retries: number;
  maxRetries: number;
  priority: 'low' | 'normal' | 'high';
  tag: string;
}

export interface SyncResult {
  success: boolean;
  id: string;
  url: string;
  status?: number;
  error?: string;
  retries: number;
  timestamp: number;
}

export type SyncEventCallback = (result: SyncResult) => void;

class BackgroundSyncManager {
  private static instance: BackgroundSyncManager;
  private db: IDBDatabase | null = null;
  private isInitialized = false;
  private callbacks: Map<string, SyncEventCallback[]> = new Map();
  private syncInProgress = false;

  // Database configuration
  private static readonly DB_NAME = 'sportapp-background-sync';
  private static readonly DB_VERSION = 1;
  private static readonly STORE_NAME = 'sync-queue';

  // Sync priorities and retry configuration
  private static readonly SYNC_CONFIG = {
    maxRetries: {
      low: 2,
      normal: 3,
      high: 5
    },
    retryDelays: [1000, 5000, 15000, 60000, 300000], // 1s, 5s, 15s, 1m, 5m
    batchSize: 5
  };

  private constructor() {}

  public static getInstance(): BackgroundSyncManager {
    if (!BackgroundSyncManager.instance) {
      BackgroundSyncManager.instance = new BackgroundSyncManager();
    }
    return BackgroundSyncManager.instance;
  }

  // Initialize IndexedDB for sync queue storage
  async init(): Promise<void> {
    if (this.isInitialized) return;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(
        BackgroundSyncManager.DB_NAME,
        BackgroundSyncManager.DB_VERSION
      );

      request.onerror = () => {
        console.error('[BackgroundSync] Database initialization failed');
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        this.isInitialized = true;
        console.log('[BackgroundSync] Database initialized');

        // Set up online event listener to process queue
        window.addEventListener('online', () => {
          console.log('[BackgroundSync] Device is online, processing sync queue');
          this.processSyncQueue();
        });

        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        if (!db.objectStoreNames.contains(BackgroundSyncManager.STORE_NAME)) {
          const store = db.createObjectStore(BackgroundSyncManager.STORE_NAME, {
            keyPath: 'id'
          });

          // Create indexes for efficient querying
          store.createIndex('timestamp', 'timestamp', { unique: false });
          store.createIndex('priority', 'priority', { unique: false });
          store.createIndex('tag', 'tag', { unique: false });
          store.createIndex('retries', 'retries', { unique: false });
        }
      };
    });
  }

  // Queue a request for background sync
  async queueRequest(
    url: string,
    options: RequestInit,
    config?: {
      priority?: 'low' | 'normal' | 'high';
      tag?: string;
      maxRetries?: number;
    }
  ): Promise<string> {
    if (!this.isInitialized) {
      await this.init();
    }

    const id = this.generateRequestId();
    const priority = config?.priority || 'normal';
    const tag = config?.tag || 'default';
    const maxRetries = config?.maxRetries || BackgroundSyncManager.SYNC_CONFIG.maxRetries[priority];

    const syncRequest: SyncRequest = {
      id,
      url,
      method: options.method || 'GET',
      headers: this.serializeHeaders(options.headers),
      body: await this.serializeBody(options.body),
      timestamp: Date.now(),
      retries: 0,
      maxRetries,
      priority,
      tag
    };

    try {
      await this.storeRequest(syncRequest);
      console.log(`[BackgroundSync] Request queued: ${id} (${url})`);

      // Try to sync immediately if online
      if (navigator.onLine) {
        setTimeout(() => this.processSyncQueue(), 0);
      }

      return id;
    } catch (error) {
      console.error('[BackgroundSync] Failed to queue request:', error);
      throw error;
    }
  }

  // Process the sync queue (called when coming online or by service worker)
  async processSyncQueue(): Promise<SyncResult[]> {
    if (!this.isInitialized) {
      await this.init();
    }

    if (this.syncInProgress) {
      console.log('[BackgroundSync] Sync already in progress');
      return [];
    }

    this.syncInProgress = true;
    const results: SyncResult[] = [];

    try {
      const queuedRequests = await this.getQueuedRequests();
      console.log(`[BackgroundSync] Processing ${queuedRequests.length} queued requests`);

      // Process in batches, high priority first
      const prioritizedRequests = this.prioritizeRequests(queuedRequests);

      for (let i = 0; i < prioritizedRequests.length; i += BackgroundSyncManager.SYNC_CONFIG.batchSize) {
        const batch = prioritizedRequests.slice(i, i + BackgroundSyncManager.SYNC_CONFIG.batchSize);
        const batchResults = await Promise.allSettled(
          batch.map(request => this.processRequest(request))
        );

        for (const result of batchResults) {
          if (result.status === 'fulfilled') {
            results.push(result.value);
          }
        }

        // Small delay between batches to prevent overwhelming the server
        if (i + BackgroundSyncManager.SYNC_CONFIG.batchSize < prioritizedRequests.length) {
          await this.delay(100);
        }
      }

      return results;
    } catch (error) {
      console.error('[BackgroundSync] Sync queue processing failed:', error);
      return results;
    } finally {
      this.syncInProgress = false;
    }
  }

  // Process a single sync request
  private async processRequest(syncRequest: SyncRequest): Promise<SyncResult> {
    const { id, url, method, headers, body } = syncRequest;

    try {
      console.log(`[BackgroundSync] Processing request: ${id} (${url})`);

      const requestOptions: RequestInit = {
        method,
        headers: this.deserializeHeaders(headers),
        body: body || undefined
      };

      const response = await fetch(url, requestOptions);

      if (response.ok) {
        // Success - remove from queue
        await this.removeRequest(id);

        const result: SyncResult = {
          success: true,
          id,
          url,
          status: response.status,
          retries: syncRequest.retries,
          timestamp: Date.now()
        };

        this.notifyCallbacks('success', result);
        return result;
      } else {
        // HTTP error - handle retry logic
        return await this.handleRequestError(
          syncRequest,
          new Error(`HTTP ${response.status}: ${response.statusText}`),
          response.status
        );
      }
    } catch (error) {
      // Network error - handle retry logic
      return await this.handleRequestError(syncRequest, error as Error);
    }
  }

  // Handle request errors and retry logic
  private async handleRequestError(
    syncRequest: SyncRequest,
    error: Error,
    status?: number
  ): Promise<SyncResult> {
    const { id, url, retries, maxRetries } = syncRequest;

    if (retries < maxRetries) {
      // Increment retry count and update request
      syncRequest.retries++;
      await this.updateRequest(syncRequest);

      console.log(`[BackgroundSync] Request failed, will retry (${syncRequest.retries}/${maxRetries}): ${id}`);

      // Schedule retry with exponential backoff
      const delay = BackgroundSyncManager.SYNC_CONFIG.retryDelays[Math.min(retries, BackgroundSyncManager.SYNC_CONFIG.retryDelays.length - 1)];
      setTimeout(() => {
        if (navigator.onLine) {
          this.processRequest(syncRequest);
        }
      }, delay);

      const result: SyncResult = {
        success: false,
        id,
        url,
        status,
        error: error.message,
        retries: syncRequest.retries,
        timestamp: Date.now()
      };

      this.notifyCallbacks('retry', result);
      return result;
    } else {
      // Max retries exceeded - remove from queue
      await this.removeRequest(id);

      console.error(`[BackgroundSync] Request failed after ${maxRetries} retries: ${id}`, error);

      const result: SyncResult = {
        success: false,
        id,
        url,
        status,
        error: error.message,
        retries: syncRequest.retries,
        timestamp: Date.now()
      };

      this.notifyCallbacks('failed', result);
      return result;
    }
  }

  // Store request in IndexedDB
  private async storeRequest(request: SyncRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([BackgroundSyncManager.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(BackgroundSyncManager.STORE_NAME);

      const addRequest = store.add(request);

      addRequest.onsuccess = () => resolve();
      addRequest.onerror = () => reject(addRequest.error);
    });
  }

  // Update request in IndexedDB
  private async updateRequest(request: SyncRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([BackgroundSyncManager.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(BackgroundSyncManager.STORE_NAME);

      const putRequest = store.put(request);

      putRequest.onsuccess = () => resolve();
      putRequest.onerror = () => reject(putRequest.error);
    });
  }

  // Remove request from IndexedDB
  private async removeRequest(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([BackgroundSyncManager.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(BackgroundSyncManager.STORE_NAME);

      const deleteRequest = store.delete(id);

      deleteRequest.onsuccess = () => resolve();
      deleteRequest.onerror = () => reject(deleteRequest.error);
    });
  }

  // Get all queued requests from IndexedDB
  private async getQueuedRequests(): Promise<SyncRequest[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction([BackgroundSyncManager.STORE_NAME], 'readonly');
      const store = transaction.objectStore(BackgroundSyncManager.STORE_NAME);

      const getAllRequest = store.getAll();

      getAllRequest.onsuccess = () => resolve(getAllRequest.result);
      getAllRequest.onerror = () => reject(getAllRequest.error);
    });
  }

  // Prioritize requests by priority and timestamp
  private prioritizeRequests(requests: SyncRequest[]): SyncRequest[] {
    const priorityOrder = { high: 3, normal: 2, low: 1 };

    return requests.sort((a, b) => {
      // First sort by priority (high to low)
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority];
      if (priorityDiff !== 0) return priorityDiff;

      // Then by timestamp (oldest first)
      return a.timestamp - b.timestamp;
    });
  }

  // Utility methods
  private generateRequestId(): string {
    return `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private serializeHeaders(headers?: HeadersInit): Record<string, string> {
    if (!headers) return {};

    if (headers instanceof Headers) {
      const result: Record<string, string> = {};
      headers.forEach((value, key) => {
        result[key] = value;
      });
      return result;
    }

    if (Array.isArray(headers)) {
      return Object.fromEntries(headers);
    }

    return headers as Record<string, string>;
  }

  private deserializeHeaders(headers: Record<string, string>): Record<string, string> {
    return headers;
  }

  private async serializeBody(body?: BodyInit | null): Promise<string | undefined> {
    if (!body) return undefined;

    if (typeof body === 'string') {
      return body;
    }

    if (body instanceof FormData) {
      // Convert FormData to JSON for storage
      const obj: Record<string, any> = {};
      body.forEach((value, key) => {
        obj[key] = value;
      });
      return JSON.stringify({ type: 'FormData', data: obj });
    }

    if (body instanceof URLSearchParams) {
      return JSON.stringify({ type: 'URLSearchParams', data: body.toString() });
    }

    if (body instanceof ArrayBuffer) {
      return JSON.stringify({ type: 'ArrayBuffer', data: Array.from(new Uint8Array(body)) });
    }

    // Default to string conversion
    return body.toString();
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Event handling
  on(event: 'success' | 'retry' | 'failed', callback: SyncEventCallback): void {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, []);
    }
    this.callbacks.get(event)!.push(callback);
  }

  off(event: 'success' | 'retry' | 'failed', callback: SyncEventCallback): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private notifyCallbacks(event: 'success' | 'retry' | 'failed', result: SyncResult): void {
    const callbacks = this.callbacks.get(event);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(result);
        } catch (error) {
          console.error('[BackgroundSync] Callback error:', error);
        }
      });
    }
  }

  // Public API methods

  // Get sync queue status
  async getQueueStatus(): Promise<{
    total: number;
    byPriority: Record<string, number>;
    byTag: Record<string, number>;
    oldestRequest?: Date;
  }> {
    try {
      const requests = await this.getQueuedRequests();

      const byPriority: Record<string, number> = { low: 0, normal: 0, high: 0 };
      const byTag: Record<string, number> = {};
      let oldestTimestamp = Infinity;

      for (const request of requests) {
        byPriority[request.priority]++;

        if (!byTag[request.tag]) {
          byTag[request.tag] = 0;
        }
        byTag[request.tag]++;

        if (request.timestamp < oldestTimestamp) {
          oldestTimestamp = request.timestamp;
        }
      }

      return {
        total: requests.length,
        byPriority,
        byTag,
        oldestRequest: oldestTimestamp !== Infinity ? new Date(oldestTimestamp) : undefined
      };
    } catch (error) {
      console.error('[BackgroundSync] Failed to get queue status:', error);
      return { total: 0, byPriority: { low: 0, normal: 0, high: 0 }, byTag: {} };
    }
  }

  // Clear sync queue
  async clearQueue(tag?: string): Promise<void> {
    try {
      if (tag) {
        // Clear requests with specific tag
        const requests = await this.getQueuedRequests();
        const requestsToDelete = requests.filter(req => req.tag === tag);

        for (const request of requestsToDelete) {
          await this.removeRequest(request.id);
        }

        console.log(`[BackgroundSync] Cleared ${requestsToDelete.length} requests with tag: ${tag}`);
      } else {
        // Clear all requests
        if (!this.db) return;

        return new Promise((resolve, reject) => {
          const transaction = this.db!.transaction([BackgroundSyncManager.STORE_NAME], 'readwrite');
          const store = transaction.objectStore(BackgroundSyncManager.STORE_NAME);

          const clearRequest = store.clear();

          clearRequest.onsuccess = () => {
            console.log('[BackgroundSync] Queue cleared');
            resolve();
          };
          clearRequest.onerror = () => reject(clearRequest.error);
        });
      }
    } catch (error) {
      console.error('[BackgroundSync] Failed to clear queue:', error);
      throw error;
    }
  }

  // Force sync queue processing
  async forceSyncNow(): Promise<SyncResult[]> {
    console.log('[BackgroundSync] Forcing immediate sync');
    return this.processSyncQueue();
  }

  // Check if sync is supported
  static isSupported(): boolean {
    return 'serviceWorker' in navigator && 'indexedDB' in window;
  }
}

// Export singleton instance
export const backgroundSync = BackgroundSyncManager.getInstance();

// Export convenience functions
export const queueOfflineRequest = (
  url: string,
  options: RequestInit,
  config?: { priority?: 'low' | 'normal' | 'high'; tag?: string; maxRetries?: number }
) => backgroundSync.queueRequest(url, options, config);

export const initBackgroundSync = () => backgroundSync.init();

export const processOfflineQueue = () => backgroundSync.processSyncQueue();