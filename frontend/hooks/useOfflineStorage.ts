// React Hook for Offline Storage Management

import { useState, useEffect, useCallback, useRef } from 'react'
import type {
  OfflineEntity,
  StorageEntityType,
  UseOfflineStorageConfig,
  UseOfflineStorageReturn,
  SyncResult,
  ConflictInfo,
  SyncStatus,
  StorageEvent,
  StorageStats,
  StorageError,
  StorageErrorCode
} from '@/types/storage'

import { offlineStore } from '@/lib/storage/offline-store'
import { syncManager, autoSyncManager } from '@/lib/storage/sync-manager'
import { conflictResolver } from '@/lib/storage/conflict-resolver'

// Generic hook for any offline entity type
export function useOfflineStorage<T extends OfflineEntity>(
  entityType: StorageEntityType,
  config: UseOfflineStorageConfig = {}
): UseOfflineStorageReturn<T> {

  // State
  const [data, setData] = useState<T[]>([])
  const [item, setItem] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('synced')
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [pendingChanges, setPendingChanges] = useState(0)
  const [conflicts, setConflicts] = useState<ConflictInfo[]>([])

  // Refs
  const configRef = useRef(config)
  const mountedRef = useRef(true)

  // Update config ref when config changes
  useEffect(() => {
    configRef.current = config
  }, [config])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Get the appropriate store for the entity type
  const getStore = useCallback(() => {
    switch (entityType) {
      case 'health_metrics':
        return offlineStore.healthMetrics as any
      case 'health_profile':
        return offlineStore.healthProfile as any
      case 'health_goals':
        return offlineStore.healthGoals as any
      case 'health_events':
        return offlineStore.healthEvents as any
      case 'exercise_sessions':
        return offlineStore.exerciseSessions as any
      case 'exercise_types':
        return offlineStore.exerciseTypes as any
      case 'exercise_logs':
        return offlineStore.exerciseLogs as any
      case 'exercise_sets':
        return offlineStore.exerciseSets as any
      case 'user_profile':
        return offlineStore.userProfile as any
      default:
        throw new Error(`Unknown entity type: ${entityType}`)
    }
  }, [entityType])

  // Error handling
  const handleError = useCallback((error: any, operation: string) => {
    console.error(`${operation} failed for ${entityType}:`, error)

    const errorMessage = error instanceof StorageError
      ? error.message
      : error instanceof Error
      ? error.message
      : `${operation} failed`

    if (mountedRef.current) {
      setError(errorMessage)
    }
  }, [entityType])

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      if (mountedRef.current) {
        setIsOnline(true)

        // Auto-sync when coming back online
        if (configRef.current.syncOnReconnect !== false) {
          sync()
        }
      }
    }

    const handleOffline = () => {
      if (mountedRef.current) {
        setIsOnline(false)
      }
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Sync event monitoring
  useEffect(() => {
    const handleSyncEvent = (event: StorageEvent) => {
      if (!mountedRef.current || event.entityType !== entityType) return

      switch (event.type) {
        case 'sync_started':
          setSyncStatus('pending')
          break

        case 'sync_completed':
          setSyncStatus('synced')
          // Refresh data after sync
          refreshData()
          break

        case 'sync_failed':
          setSyncStatus('failed')
          if (event.error) {
            setError(`Sync failed: ${event.error}`)
          }
          break

        case 'conflict_detected':
          if (event.entityType === entityType) {
            refreshConflicts()
          }
          break
      }
    }

    // Listen to sync events
    syncManager.addEventListener('sync_started', handleSyncEvent)
    syncManager.addEventListener('sync_completed', handleSyncEvent)
    syncManager.addEventListener('sync_failed', handleSyncEvent)
    syncManager.addEventListener('conflict_detected', handleSyncEvent)

    return () => {
      syncManager.removeEventListener('sync_started', handleSyncEvent)
      syncManager.removeEventListener('sync_completed', handleSyncEvent)
      syncManager.removeEventListener('sync_failed', handleSyncEvent)
      syncManager.removeEventListener('conflict_detected', handleSyncEvent)
    }
  }, [entityType])

  // Auto-sync setup
  useEffect(() => {
    if (configRef.current.autoSync !== false && isOnline) {
      autoSyncManager.start(30000) // 30 second interval
    }

    return () => {
      if (configRef.current.autoSync === false) {
        autoSyncManager.stop()
      }
    }
  }, [isOnline])

  // Refresh data from store
  const refreshData = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const store = getStore()
      const items = await store.getAll()

      if (mountedRef.current) {
        setData(items as T[])
      }
    } catch (error) {
      handleError(error, 'Data refresh')
    } finally {
      if (mountedRef.current) {
        setIsLoading(false)
      }
    }
  }, [getStore, handleError])

  // Refresh pending changes count
  const refreshPendingChanges = useCallback(async () => {
    try {
      const changes = await syncManager.getPendingChanges()
      const entityChanges = changes.filter(c => c.entityType === entityType)

      if (mountedRef.current) {
        setPendingChanges(entityChanges.length)
      }
    } catch (error) {
      console.error('Failed to refresh pending changes:', error)
    }
  }, [entityType])

  // Refresh conflicts
  const refreshConflicts = useCallback(async () => {
    try {
      const allConflicts = await syncManager.getConflicts()
      const entityConflicts = allConflicts.filter(c => c.entityType === entityType)

      if (mountedRef.current) {
        setConflicts(entityConflicts)
      }
    } catch (error) {
      console.error('Failed to refresh conflicts:', error)
    }
  }, [entityType])

  // Initial data load
  useEffect(() => {
    refreshData()
    refreshPendingChanges()
    refreshConflicts()
  }, [refreshData, refreshPendingChanges, refreshConflicts])

  // CRUD Operations
  const get = useCallback(async (id: string): Promise<T | undefined> => {
    try {
      setError(null)
      const store = getStore()
      const entity = await store.get(id) as T

      if (mountedRef.current && entity) {
        setItem(entity)
      }

      return entity
    } catch (error) {
      handleError(error, 'Get')
      throw error
    }
  }, [getStore, handleError])

  const getAll = useCallback(async (filter?: Partial<T>): Promise<T[]> => {
    try {
      setIsLoading(true)
      setError(null)

      const store = getStore()
      const items = await store.getAll(filter) as T[]

      if (mountedRef.current) {
        setData(items)
      }

      return items
    } catch (error) {
      handleError(error, 'Get all')
      throw error
    } finally {
      if (mountedRef.current) {
        setIsLoading(false)
      }
    }
  }, [getStore, handleError])

  const create = useCallback(async (entity: Omit<T, keyof OfflineEntity>): Promise<T> => {
    try {
      setError(null)
      const store = getStore()
      const newEntity = await store.create(entity) as T

      if (mountedRef.current) {
        setData(prev => [...prev, newEntity])
        setItem(newEntity)
      }

      // Refresh pending changes
      await refreshPendingChanges()

      // Auto-sync if enabled and online
      if (configRef.current.autoSync !== false && isOnline) {
        setTimeout(() => sync(), 1000) // Debounce sync
      }

      return newEntity
    } catch (error) {
      handleError(error, 'Create')
      throw error
    }
  }, [getStore, handleError, refreshPendingChanges, isOnline])

  const update = useCallback(async (id: string, updates: Partial<T>): Promise<T> => {
    try {
      setError(null)
      const store = getStore()
      const updatedEntity = await store.update(id, updates) as T

      if (mountedRef.current) {
        setData(prev => prev.map(item => item.id === id ? updatedEntity : item))
        if (item?.id === id) {
          setItem(updatedEntity)
        }
      }

      // Refresh pending changes
      await refreshPendingChanges()

      // Auto-sync if enabled and online
      if (configRef.current.autoSync !== false && isOnline) {
        setTimeout(() => sync(), 1000) // Debounce sync
      }

      return updatedEntity
    } catch (error) {
      handleError(error, 'Update')
      throw error
    }
  }, [getStore, handleError, refreshPendingChanges, isOnline, item])

  const remove = useCallback(async (id: string): Promise<void> => {
    try {
      setError(null)
      const store = getStore()
      await store.delete(id)

      if (mountedRef.current) {
        setData(prev => prev.filter(item => item.id !== id))
        if (item?.id === id) {
          setItem(null)
        }
      }

      // Refresh pending changes
      await refreshPendingChanges()

      // Auto-sync if enabled and online
      if (configRef.current.autoSync !== false && isOnline) {
        setTimeout(() => sync(), 1000) // Debounce sync
      }
    } catch (error) {
      handleError(error, 'Delete')
      throw error
    }
  }, [getStore, handleError, refreshPendingChanges, isOnline, item])

  // Sync Operations
  const sync = useCallback(async (): Promise<SyncResult> => {
    if (!isOnline) {
      throw new Error('Cannot sync while offline')
    }

    try {
      setError(null)
      setSyncStatus('pending')

      // Push then pull
      const pushResult = await syncManager.pushChanges()
      const pullResult = await syncManager.pullChanges()

      // Combine results
      const result: SyncResult = {
        success: pushResult.success && pullResult.success,
        pushedChanges: pushResult.pushedChanges,
        pulledChanges: pullResult.pulledChanges,
        conflicts: [...pushResult.conflicts, ...pullResult.conflicts],
        errors: [...pushResult.errors, ...pullResult.errors],
        duration: pushResult.duration + pullResult.duration,
        timestamp: new Date().toISOString()
      }

      if (mountedRef.current) {
        setSyncStatus(result.success ? 'synced' : 'failed')

        if (!result.success) {
          setError(`Sync failed: ${result.errors.join('; ')}`)
        }
      }

      // Refresh data after sync
      await refreshData()
      await refreshPendingChanges()
      await refreshConflicts()

      return result
    } catch (error) {
      if (mountedRef.current) {
        setSyncStatus('failed')
      }
      handleError(error, 'Sync')
      throw error
    }
  }, [isOnline, handleError, refreshData, refreshPendingChanges, refreshConflicts])

  const pushChanges = useCallback(async (): Promise<SyncResult> => {
    if (!isOnline) {
      throw new Error('Cannot push while offline')
    }

    try {
      const result = await syncManager.pushChanges()
      await refreshPendingChanges()
      return result
    } catch (error) {
      handleError(error, 'Push changes')
      throw error
    }
  }, [isOnline, handleError, refreshPendingChanges])

  const pullChanges = useCallback(async (): Promise<SyncResult> => {
    if (!isOnline) {
      throw new Error('Cannot pull while offline')
    }

    try {
      const result = await syncManager.pullChanges()
      await refreshData()
      await refreshConflicts()
      return result
    } catch (error) {
      handleError(error, 'Pull changes')
      throw error
    }
  }, [isOnline, handleError, refreshData, refreshConflicts])

  // Utility Operations
  const search = useCallback(async (query: string, fields: (keyof T)[]): Promise<T[]> => {
    try {
      setError(null)
      const store = getStore()
      return await store.search(query, fields) as T[]
    } catch (error) {
      handleError(error, 'Search')
      throw error
    }
  }, [getStore, handleError])

  const exportData = useCallback(async (format: 'json' | 'csv' = 'json'): Promise<Blob> => {
    try {
      setError(null)
      const store = getStore()
      const allData = await store.getAll()

      let content: string
      let mimeType: string

      if (format === 'csv') {
        // Simple CSV export
        if (allData.length === 0) {
          content = ''
        } else {
          const headers = Object.keys(allData[0]).join(',')
          const rows = allData.map(item =>
            Object.values(item).map(value =>
              typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value
            ).join(',')
          )
          content = [headers, ...rows].join('\n')
        }
        mimeType = 'text/csv'
      } else {
        content = JSON.stringify(allData, null, 2)
        mimeType = 'application/json'
      }

      return new Blob([content], { type: mimeType })
    } catch (error) {
      handleError(error, 'Export')
      throw error
    }
  }, [getStore, handleError])

  const importData = useCallback(async (data: any[]): Promise<void> => {
    try {
      setError(null)
      setIsLoading(true)

      const store = getStore()
      await store.bulkCreate(data)

      await refreshData()
      await refreshPendingChanges()

    } catch (error) {
      handleError(error, 'Import')
      throw error
    } finally {
      if (mountedRef.current) {
        setIsLoading(false)
      }
    }
  }, [getStore, handleError, refreshData, refreshPendingChanges])

  return {
    // Data
    data,
    item,
    isLoading,
    error,

    // Operations
    get,
    getAll,
    create,
    update,
    remove,

    // Sync
    sync,
    pushChanges,
    pullChanges,

    // Status
    syncStatus,
    isOnline,
    pendingChanges,
    conflicts,

    // Utilities
    search,
    export: exportData,
    import: importData
  }
}

// Specific hooks for common entity types
export function useHealthMetrics(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('health_metrics', config)
}

export function useHealthProfile(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('health_profile', config)
}

export function useHealthGoals(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('health_goals', config)
}

export function useHealthEvents(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('health_events', config)
}

export function useExerciseSessions(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('exercise_sessions', config)
}

export function useExerciseTypes(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('exercise_types', config)
}

export function useExerciseLogs(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('exercise_logs', config)
}

export function useExerciseSets(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('exercise_sets', config)
}

export function useUserProfile(config?: UseOfflineStorageConfig) {
  return useOfflineStorage('user_profile', config)
}

// Hook for storage statistics and management
export function useStorageManager() {
  const [stats, setStats] = useState<StorageStats | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refreshStats = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const storageStats = await offlineStore.getStorageStats()
      setStats(storageStats)
    } catch (error) {
      console.error('Failed to get storage stats:', error)
      setError(error instanceof Error ? error.message : 'Failed to get storage stats')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const cleanup = useCallback(async (maxAgeDays?: number) => {
    try {
      setError(null)
      const deletedCount = await offlineStore.cleanup(maxAgeDays)
      await refreshStats() // Refresh stats after cleanup
      return deletedCount
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cleanup failed'
      setError(message)
      throw error
    }
  }, [refreshStats])

  const resetStorage = useCallback(async () => {
    try {
      setError(null)
      await offlineStore.resetAll()
      await refreshStats()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Reset failed'
      setError(message)
      throw error
    }
  }, [refreshStats])

  const exportAll = useCallback(async () => {
    try {
      setError(null)
      return await offlineStore.exportData()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Export failed'
      setError(message)
      throw error
    }
  }, [])

  const importAll = useCallback(async (data: any) => {
    try {
      setError(null)
      await offlineStore.importData(data)
      await refreshStats()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Import failed'
      setError(message)
      throw error
    }
  }, [refreshStats])

  // Load stats on mount
  useEffect(() => {
    refreshStats()
  }, [refreshStats])

  return {
    stats,
    isLoading,
    error,
    refreshStats,
    cleanup,
    resetStorage,
    exportAll,
    importAll
  }
}