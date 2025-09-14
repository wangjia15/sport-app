'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { backgroundSync, type SyncResult, type SyncEventCallback } from '@/lib/pwa/background-sync';
import { cacheManager } from '@/lib/pwa/cache-strategies';
import swRegistration from '@/lib/pwa/service-worker-registration';

export interface PWAState {
  isOnline: boolean;
  isInstalled: boolean;
  canInstall: boolean;
  isServiceWorkerReady: boolean;
  isUpdateAvailable: boolean;
  syncQueueSize: number;
  lastSyncTime: Date | null;
  cacheStats: {
    totalSize: number;
    totalEntries: number;
  };
}

export interface PWAActions {
  installApp: () => Promise<void>;
  updateServiceWorker: () => Promise<void>;
  clearCache: () => Promise<void>;
  processSyncQueue: () => Promise<SyncResult[]>;
  queueOfflineAction: (url: string, options: RequestInit, config?: {
    priority?: 'low' | 'normal' | 'high';
    tag?: string;
  }) => Promise<string>;
  getCacheInfo: () => Promise<any>;
  enableNotifications: () => Promise<boolean>;
}

export interface PWAHookOptions {
  enableBackgroundSync?: boolean;
  enableCaching?: boolean;
  enableNotifications?: boolean;
  syncInterval?: number; // minutes
}

export function usePWA(options: PWAHookOptions = {}) {
  const {
    enableBackgroundSync = true,
    enableCaching = true,
    enableNotifications = false,
    syncInterval = 5
  } = options;

  // State
  const [state, setState] = useState<PWAState>({
    isOnline: typeof window !== 'undefined' ? navigator.onLine : true,
    isInstalled: false,
    canInstall: false,
    isServiceWorkerReady: false,
    isUpdateAvailable: false,
    syncQueueSize: 0,
    lastSyncTime: null,
    cacheStats: {
      totalSize: 0,
      totalEntries: 0
    }
  });

  // Refs for cleanup
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const syncCallbacksRef = useRef<{
    success: SyncEventCallback;
    retry: SyncEventCallback;
    failed: SyncEventCallback;
  } | null>(null);

  // Initialize PWA features
  useEffect(() => {
    let isMounted = true;

    const initializePWA = async () => {
      try {
        // Initialize background sync if enabled
        if (enableBackgroundSync) {
          await backgroundSync.init();

          // Set up sync event listeners
          const successCallback: SyncEventCallback = (result) => {
            if (isMounted) {
              setState(prev => ({
                ...prev,
                lastSyncTime: new Date(),
                syncQueueSize: Math.max(0, prev.syncQueueSize - 1)
              }));
            }
          };

          const retryCallback: SyncEventCallback = () => {
            // Handle retry logic if needed
          };

          const failedCallback: SyncEventCallback = (result) => {
            if (isMounted) {
              setState(prev => ({
                ...prev,
                syncQueueSize: Math.max(0, prev.syncQueueSize - 1)
              }));
            }
          };

          backgroundSync.on('success', successCallback);
          backgroundSync.on('retry', retryCallback);
          backgroundSync.on('failed', failedCallback);

          syncCallbacksRef.current = {
            success: successCallback,
            retry: retryCallback,
            failed: failedCallback
          };

          // Update sync queue size
          const queueStatus = await backgroundSync.getQueueStatus();
          if (isMounted) {
            setState(prev => ({
              ...prev,
              syncQueueSize: queueStatus.total
            }));
          }
        }

        // Initialize cache stats if enabled
        if (enableCaching) {
          const stats = await cacheManager.getCacheStats();
          const totalSize = stats.reduce((sum, cache) => sum + cache.size, 0);
          const totalEntries = stats.reduce((sum, cache) => sum + cache.entries, 0);

          if (isMounted) {
            setState(prev => ({
              ...prev,
              cacheStats: { totalSize, totalEntries }
            }));
          }
        }

        // Set up service worker event listeners
        swRegistration.on('registered', () => {
          if (isMounted) {
            setState(prev => ({ ...prev, isServiceWorkerReady: true }));
          }
        });

        swRegistration.on('updated', () => {
          if (isMounted) {
            setState(prev => ({ ...prev, isUpdateAvailable: true }));
          }
        });

        // Check initial service worker status
        const swStatus = swRegistration.getStatus();
        if (isMounted) {
          setState(prev => ({
            ...prev,
            isServiceWorkerReady: swStatus.isRegistered,
            isUpdateAvailable: swStatus.isUpdateAvailable,
            isOnline: swStatus.isOnline
          }));
        }

      } catch (error) {
        console.error('[usePWA] Initialization failed:', error);
      }
    };

    initializePWA();

    return () => {
      isMounted = false;

      // Cleanup sync callbacks
      if (syncCallbacksRef.current) {
        backgroundSync.off('success', syncCallbacksRef.current.success);
        backgroundSync.off('retry', syncCallbacksRef.current.retry);
        backgroundSync.off('failed', syncCallbacksRef.current.failed);
      }
    };
  }, [enableBackgroundSync, enableCaching]);

  // Set up online/offline listeners
  useEffect(() => {
    const handleOnline = () => {
      setState(prev => ({ ...prev, isOnline: true }));

      // Process sync queue when coming online
      if (enableBackgroundSync) {
        backgroundSync.processSyncQueue().then((results) => {
          setState(prev => ({
            ...prev,
            lastSyncTime: new Date(),
            syncQueueSize: prev.syncQueueSize - results.filter(r => r.success).length
          }));
        });
      }
    };

    const handleOffline = () => {
      setState(prev => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [enableBackgroundSync]);

  // Set up install prompt listeners
  useEffect(() => {
    const checkInstallState = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                           (window as any).navigator?.standalone === true;

      setState(prev => ({
        ...prev,
        isInstalled: isStandalone,
        canInstall: !isStandalone && 'serviceWorker' in navigator
      }));
    };

    const handleBeforeInstallPrompt = () => {
      setState(prev => ({ ...prev, canInstall: true }));
    };

    const handleAppInstalled = () => {
      setState(prev => ({
        ...prev,
        isInstalled: true,
        canInstall: false
      }));
    };

    checkInstallState();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Set up periodic sync (if enabled and online)
  useEffect(() => {
    if (!enableBackgroundSync || !state.isOnline || syncInterval <= 0) {
      return;
    }

    syncIntervalRef.current = setInterval(async () => {
      try {
        const results = await backgroundSync.processSyncQueue();
        if (results.length > 0) {
          setState(prev => ({
            ...prev,
            lastSyncTime: new Date(),
            syncQueueSize: Math.max(0, prev.syncQueueSize - results.filter(r => r.success).length)
          }));
        }
      } catch (error) {
        console.error('[usePWA] Periodic sync failed:', error);
      }
    }, syncInterval * 60 * 1000); // Convert to milliseconds

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, [enableBackgroundSync, state.isOnline, syncInterval]);

  // Actions
  const installApp = useCallback(async () => {
    try {
      // This will be handled by the InstallPrompt component
      // or the service worker registration
      console.log('[usePWA] Install app requested');
    } catch (error) {
      console.error('[usePWA] App installation failed:', error);
      throw error;
    }
  }, []);

  const updateServiceWorker = useCallback(async () => {
    try {
      await swRegistration.skipWaiting();
      setState(prev => ({ ...prev, isUpdateAvailable: false }));
    } catch (error) {
      console.error('[usePWA] Service worker update failed:', error);
      throw error;
    }
  }, []);

  const clearCache = useCallback(async () => {
    try {
      await cacheManager.clearAllCaches();
      setState(prev => ({
        ...prev,
        cacheStats: { totalSize: 0, totalEntries: 0 }
      }));
    } catch (error) {
      console.error('[usePWA] Cache clear failed:', error);
      throw error;
    }
  }, []);

  const processSyncQueue = useCallback(async () => {
    try {
      const results = await backgroundSync.processSyncQueue();
      setState(prev => ({
        ...prev,
        lastSyncTime: new Date(),
        syncQueueSize: Math.max(0, prev.syncQueueSize - results.filter(r => r.success).length)
      }));
      return results;
    } catch (error) {
      console.error('[usePWA] Sync queue processing failed:', error);
      throw error;
    }
  }, []);

  const queueOfflineAction = useCallback(async (
    url: string,
    options: RequestInit,
    config?: {
      priority?: 'low' | 'normal' | 'high';
      tag?: string;
    }
  ) => {
    try {
      const requestId = await backgroundSync.queueRequest(url, options, config);
      setState(prev => ({
        ...prev,
        syncQueueSize: prev.syncQueueSize + 1
      }));
      return requestId;
    } catch (error) {
      console.error('[usePWA] Failed to queue offline action:', error);
      throw error;
    }
  }, []);

  const getCacheInfo = useCallback(async () => {
    try {
      return await swRegistration.getCacheInfo();
    } catch (error) {
      console.error('[usePWA] Failed to get cache info:', error);
      throw error;
    }
  }, []);

  const enableNotificationsAction = useCallback(async () => {
    try {
      if (!enableNotifications || !('Notification' in window)) {
        return false;
      }

      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('[usePWA] Failed to enable notifications:', error);
      return false;
    }
  }, [enableNotifications]);

  // Refresh cache stats periodically
  useEffect(() => {
    if (!enableCaching) return;

    const refreshCacheStats = async () => {
      try {
        const stats = await cacheManager.getCacheStats();
        const totalSize = stats.reduce((sum, cache) => sum + cache.size, 0);
        const totalEntries = stats.reduce((sum, cache) => sum + cache.entries, 0);

        setState(prev => ({
          ...prev,
          cacheStats: { totalSize, totalEntries }
        }));
      } catch (error) {
        console.error('[usePWA] Failed to refresh cache stats:', error);
      }
    };

    const interval = setInterval(refreshCacheStats, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [enableCaching]);

  const actions: PWAActions = {
    installApp,
    updateServiceWorker,
    clearCache,
    processSyncQueue,
    queueOfflineAction,
    getCacheInfo,
    enableNotifications: enableNotificationsAction
  };

  return {
    state,
    actions,
    // Convenience getters
    isReady: state.isServiceWorkerReady,
    needsUpdate: state.isUpdateAvailable,
    hasPendingSync: state.syncQueueSize > 0,
    // Utility functions
    isCacheEnabled: enableCaching,
    isSyncEnabled: enableBackgroundSync,
    isNotificationsEnabled: enableNotifications
  };
}

// Hook for simple online/offline status
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof window !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Hook for PWA installation status
export function useInstallStatus() {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const checkInstallState = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                           (window as any).navigator?.standalone === true;

      setIsInstalled(isStandalone);
      setCanInstall(!isStandalone && 'serviceWorker' in navigator);
    };

    checkInstallState();

    const handleBeforeInstallPrompt = () => setCanInstall(true);
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setCanInstall(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  return { canInstall, isInstalled };
}

export default usePWA;