// Data Synchronization Manager with Conflict Resolution

import type {
  SyncOperations,
  SyncResult,
  ConflictInfo,
  SyncChange,
  SyncMetadata,
  StorageEntityType,
  ConflictResolutionStrategy,
  SyncStatus,
  StorageEvent,
  StorageEventType,
  OfflineEntity,
  StorageError,
  StorageErrorCode
} from '@/types/storage'

import { getDatabase, SportAppDatabase } from './indexeddb'
import { offlineStore, OfflineStoreManager } from './offline-store'
import { conflictResolver } from './conflict-resolver'
import { healthAPI } from '@/lib/api/health'
// Note: We would import exerciseAPI if it exists, using healthAPI as example

type APIEndpoint = {
  get: (id: string) => Promise<any>
  getAll: (params?: any) => Promise<any>
  create: (data: any) => Promise<any>
  update: (data: any) => Promise<any>
  delete: (id: string) => Promise<any>
}

// API mapping for different entity types
const API_MAPPING: Record<StorageEntityType, APIEndpoint> = {
  health_metrics: {
    get: (id: string) => healthAPI.getHealthMetric(id),
    getAll: (params: any) => healthAPI.getHealthMetrics(params),
    create: (data: any) => healthAPI.createHealthMetric(data),
    update: (data: any) => healthAPI.updateHealthMetric(data),
    delete: (id: string) => healthAPI.deleteHealthMetric(id)
  },
  health_profile: {
    get: () => healthAPI.getHealthProfile(),
    getAll: () => healthAPI.getHealthProfile(),
    create: (data: any) => healthAPI.createHealthProfile(data),
    update: (data: any) => healthAPI.updateHealthProfile(data),
    delete: () => Promise.reject(new Error('Cannot delete profile'))
  },
  health_goals: {
    get: (id: string) => healthAPI.getHealthGoal(id),
    getAll: (params: any) => healthAPI.getHealthGoals(params),
    create: (data: any) => healthAPI.createHealthGoal(data),
    update: (data: any) => healthAPI.updateHealthGoal(data),
    delete: (id: string) => healthAPI.deleteHealthGoal(id)
  },
  health_events: {
    get: (id: string) => healthAPI.getHealthEvent(id),
    getAll: (params: any) => healthAPI.getHealthEvents(params),
    create: (data: any) => healthAPI.createHealthEvent(data),
    update: (data: any) => healthAPI.updateHealthEvent(data),
    delete: (id: string) => healthAPI.deleteHealthEvent(id)
  },
  // Placeholder endpoints for exercise entities (would use actual exercise API)
  exercise_sessions: {
    get: () => Promise.reject(new Error('Not implemented')),
    getAll: () => Promise.reject(new Error('Not implemented')),
    create: () => Promise.reject(new Error('Not implemented')),
    update: () => Promise.reject(new Error('Not implemented')),
    delete: () => Promise.reject(new Error('Not implemented'))
  },
  exercise_types: {
    get: () => Promise.reject(new Error('Not implemented')),
    getAll: () => Promise.reject(new Error('Not implemented')),
    create: () => Promise.reject(new Error('Not implemented')),
    update: () => Promise.reject(new Error('Not implemented')),
    delete: () => Promise.reject(new Error('Not implemented'))
  },
  exercise_logs: {
    get: () => Promise.reject(new Error('Not implemented')),
    getAll: () => Promise.reject(new Error('Not implemented')),
    create: () => Promise.reject(new Error('Not implemented')),
    update: () => Promise.reject(new Error('Not implemented')),
    delete: () => Promise.reject(new Error('Not implemented'))
  },
  exercise_sets: {
    get: () => Promise.reject(new Error('Not implemented')),
    getAll: () => Promise.reject(new Error('Not implemented')),
    create: () => Promise.reject(new Error('Not implemented')),
    update: () => Promise.reject(new Error('Not implemented')),
    delete: () => Promise.reject(new Error('Not implemented'))
  },
  user_profile: {
    get: () => Promise.reject(new Error('Not implemented')),
    getAll: () => Promise.reject(new Error('Not implemented')),
    create: () => Promise.reject(new Error('Not implemented')),
    update: () => Promise.reject(new Error('Not implemented')),
    delete: () => Promise.reject(new Error('Not implemented'))
  }
}

export class SyncManager implements SyncOperations {
  private db: SportAppDatabase
  private store: OfflineStoreManager
  private eventListeners: Map<StorageEventType, ((event: StorageEvent) => void)[]> = new Map()
  private syncInProgress = false
  private retryTimeouts = new Map<string, NodeJS.Timeout>()

  constructor() {
    this.db = getDatabase()
    this.store = offlineStore
  }

  // Event management
  addEventListener(type: StorageEventType, callback: (event: StorageEvent) => void) {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, [])
    }
    this.eventListeners.get(type)!.push(callback)
  }

  removeEventListener(type: StorageEventType, callback: (event: StorageEvent) => void) {
    const listeners = this.eventListeners.get(type)
    if (listeners) {
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  private emitEvent(event: StorageEvent) {
    console.log('Sync event:', event)
    const listeners = this.eventListeners.get(event.type) || []
    listeners.forEach(callback => {
      try {
        callback(event)
      } catch (error) {
        console.error('Error in sync event listener:', error)
      }
    })
  }

  async pushChanges(): Promise<SyncResult> {
    const startTime = Date.now()
    const result: SyncResult = {
      success: true,
      pushedChanges: 0,
      pulledChanges: 0,
      conflicts: [],
      errors: [],
      duration: 0,
      timestamp: new Date().toISOString()
    }

    if (this.syncInProgress) {
      result.success = false
      result.errors.push('Sync already in progress')
      return result
    }

    this.syncInProgress = true
    this.emitEvent({ type: 'sync_started', timestamp: result.timestamp })

    try {
      // Get all pending changes
      const pendingChanges = await this.getPendingChanges()
      console.log(`Found ${pendingChanges.length} pending changes to push`)

      // Group changes by entity type for batch processing
      const changesByEntity = this.groupChangesByEntity(pendingChanges)

      for (const [entityType, changes] of changesByEntity) {
        try {
          const pushed = await this.pushEntityChanges(entityType, changes)
          result.pushedChanges += pushed
        } catch (error) {
          console.error(`Failed to push ${entityType} changes:`, error)
          result.errors.push(`${entityType}: ${error instanceof Error ? error.message : 'Unknown error'}`)
          result.success = false
        }
      }

      // Update sync metadata
      await this.updateSyncMetadata(result)

    } catch (error) {
      console.error('Push sync failed:', error)
      result.success = false
      result.errors.push(error instanceof Error ? error.message : 'Unknown sync error')
      this.emitEvent({ type: 'sync_failed', error: result.errors.join('; '), timestamp: result.timestamp })
    } finally {
      this.syncInProgress = false
      result.duration = Date.now() - startTime

      if (result.success) {
        this.emitEvent({ type: 'sync_completed', data: result, timestamp: result.timestamp })
      }
    }

    return result
  }

  async pullChanges(lastSyncTime?: string): Promise<SyncResult> {
    const startTime = Date.now()
    const result: SyncResult = {
      success: true,
      pushedChanges: 0,
      pulledChanges: 0,
      conflicts: [],
      errors: [],
      duration: 0,
      timestamp: new Date().toISOString()
    }

    if (this.syncInProgress) {
      result.success = false
      result.errors.push('Sync already in progress')
      return result
    }

    this.syncInProgress = true

    try {
      // Determine sync timestamp
      const syncTime = lastSyncTime || await this.getLastSyncTime()

      // Pull changes for each supported entity type
      const supportedEntities: StorageEntityType[] = [
        'health_metrics',
        'health_profile',
        'health_goals',
        'health_events'
      ]

      for (const entityType of supportedEntities) {
        try {
          const pulled = await this.pullEntityChanges(entityType, syncTime)
          result.pulledChanges += pulled.count
          result.conflicts.push(...pulled.conflicts)
        } catch (error) {
          console.error(`Failed to pull ${entityType} changes:`, error)
          result.errors.push(`${entityType}: ${error instanceof Error ? error.message : 'Unknown error'}`)
          result.success = false
        }
      }

      // Update sync metadata
      await this.updateSyncMetadata(result)

    } catch (error) {
      console.error('Pull sync failed:', error)
      result.success = false
      result.errors.push(error instanceof Error ? error.message : 'Unknown sync error')
      this.emitEvent({ type: 'sync_failed', error: result.errors.join('; '), timestamp: result.timestamp })
    } finally {
      this.syncInProgress = false
      result.duration = Date.now() - startTime

      if (result.success) {
        this.emitEvent({ type: 'sync_completed', data: result, timestamp: result.timestamp })
      }
    }

    return result
  }

  async resolveConflicts(conflicts: ConflictInfo[]): Promise<void> {
    console.log(`Resolving ${conflicts.length} conflicts`)

    for (const conflict of conflicts) {
      try {
        await conflictResolver.resolveConflict(conflict, this.store)
      } catch (error) {
        console.error('Failed to resolve conflict:', conflict, error)
        // Mark entity as failed if conflict resolution fails
        await this.markEntitySyncFailed(conflict.entityType, conflict.entityId, error instanceof Error ? error.message : 'Conflict resolution failed')
      }
    }
  }

  async getConflicts(): Promise<ConflictInfo[]> {
    const conflicts: ConflictInfo[] = []

    try {
      // Get all entities with conflict status
      const entityTypes: StorageEntityType[] = [
        'health_metrics',
        'health_profile',
        'health_goals',
        'health_events',
        'exercise_sessions',
        'exercise_types',
        'exercise_logs',
        'exercise_sets',
        'user_profile'
      ]

      for (const entityType of entityTypes) {
        const store = this.getStoreForEntity(entityType)
        const conflictedEntities = await store.getBySyncStatus('conflict')

        for (const entity of conflictedEntities) {
          // Try to fetch server data for comparison
          try {
            const api = API_MAPPING[entityType]
            const serverResponse = await api.get(entity.id)
            const serverData = serverResponse.data

            conflicts.push({
              id: this.db.generateId(),
              entityType,
              entityId: entity.id,
              clientData: entity,
              serverData,
              lastModifiedClient: entity.updatedAt,
              lastModifiedServer: serverData.updatedAt,
              conflictType: this.determineConflictType(entity, serverData)
            })
          } catch (error) {
            console.error(`Failed to fetch server data for conflict resolution: ${entityType}/${entity.id}`, error)
          }
        }
      }

    } catch (error) {
      console.error('Failed to get conflicts:', error)
      throw new StorageError('Failed to retrieve conflicts', StorageErrorCode.CONFLICT)
    }

    return conflicts
  }

  async getPendingChanges(): Promise<SyncChange[]> {
    try {
      return await this.db.sync_changes
        .where('retryCount')
        .below(3) // Don't include changes that have failed too many times
        .toArray()
    } catch (error) {
      console.error('Failed to get pending changes:', error)
      throw new StorageError('Failed to get pending changes', StorageErrorCode.NOT_FOUND)
    }
  }

  async resetSync(entityType?: StorageEntityType): Promise<void> {
    try {
      if (entityType) {
        // Reset sync for specific entity type
        await this.db.sync_changes.where('entityType').equals(entityType).delete()
        await this.db.sync_metadata.where('entityType').equals(entityType).delete()

        // Reset sync status for all entities of this type
        const store = this.getStoreForEntity(entityType)
        const allEntities = await store.getAll()
        for (const entity of allEntities) {
          await store.markSynced(entity.id)
        }
      } else {
        // Reset all sync data
        await this.db.sync_changes.clear()
        await this.db.sync_metadata.clear()

        // Reset sync status for all entities
        const entityTypes: StorageEntityType[] = [
          'health_metrics', 'health_profile', 'health_goals', 'health_events',
          'exercise_sessions', 'exercise_types', 'exercise_logs', 'exercise_sets', 'user_profile'
        ]

        for (const type of entityTypes) {
          const store = this.getStoreForEntity(type)
          const allEntities = await store.getAll()
          for (const entity of allEntities) {
            await store.markSynced(entity.id)
          }
        }
      }

      console.log('Sync reset complete:', entityType || 'all entities')
    } catch (error) {
      console.error('Failed to reset sync:', error)
      throw new StorageError('Failed to reset sync', StorageErrorCode.SYNC_FAILED)
    }
  }

  // Private helper methods
  private groupChangesByEntity(changes: SyncChange[]): Map<StorageEntityType, SyncChange[]> {
    const grouped = new Map<StorageEntityType, SyncChange[]>()

    for (const change of changes) {
      if (!grouped.has(change.entityType)) {
        grouped.set(change.entityType, [])
      }
      grouped.get(change.entityType)!.push(change)
    }

    return grouped
  }

  private async pushEntityChanges(entityType: StorageEntityType, changes: SyncChange[]): Promise<number> {
    let pushedCount = 0
    const api = API_MAPPING[entityType]

    if (!api) {
      console.warn(`No API mapping for entity type: ${entityType}`)
      return 0
    }

    const store = this.getStoreForEntity(entityType)

    for (const change of changes) {
      try {
        switch (change.changeType) {
          case 'create':
            const createResponse = await api.create(change.data)
            const serverCreatedData = createResponse.data
            await store.markSynced(change.entityId, {
              id: serverCreatedData.id, // Update with server ID
              ...serverCreatedData
            })
            break

          case 'update':
            const updateResponse = await api.update({ id: change.entityId, ...change.data })
            const serverUpdatedData = updateResponse.data
            await store.markSynced(change.entityId, serverUpdatedData)
            break

          case 'delete':
            await api.delete(change.entityId)
            // Actually delete the entity locally after successful server deletion
            const table = this.db[entityType]
            await table.delete(change.entityId)
            break
        }

        // Remove the successful change from sync queue
        await this.db.sync_changes.delete(change.id)
        pushedCount++

      } catch (error) {
        console.error(`Failed to push change ${change.id}:`, error)

        // Increment retry count
        await this.db.sync_changes.update(change.id, {
          retryCount: change.retryCount + 1,
          lastAttemptAt: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error'
        })

        // If it's a conflict, mark the entity as conflicted
        if (error instanceof Error && error.message.includes('conflict')) {
          await store.markConflict(change.entityId)
          this.emitEvent({
            type: 'conflict_detected',
            entityType,
            entityId: change.entityId,
            timestamp: new Date().toISOString()
          })
        }

        // Schedule retry for failed changes
        this.scheduleRetry(change)
      }
    }

    return pushedCount
  }

  private async pullEntityChanges(entityType: StorageEntityType, lastSyncTime: string): Promise<{count: number, conflicts: ConflictInfo[]}> {
    const api = API_MAPPING[entityType]
    const conflicts: ConflictInfo[] = []

    if (!api) {
      console.warn(`No API mapping for entity type: ${entityType}`)
      return { count: 0, conflicts: [] }
    }

    try {
      // Get server data
      const response = await api.getAll({
        updatedSince: lastSyncTime,
        limit: 100 // Paginate in real implementation
      })

      const serverData = Array.isArray(response.data) ? response.data : response.data?.data || []
      const store = this.getStoreForEntity(entityType)

      let pullCount = 0

      for (const serverEntity of serverData) {
        try {
          const localEntity = await store.get(serverEntity.id)

          if (!localEntity) {
            // New entity from server - create locally
            await store.create({
              ...serverEntity,
              _syncStatus: 'synced' as SyncStatus,
              _lastSyncAt: new Date().toISOString(),
              _version: 1
            })
            pullCount++
          } else if (localEntity._syncStatus === 'pending') {
            // Local changes exist - check for conflicts
            if (new Date(serverEntity.updatedAt) > new Date(localEntity.updatedAt)) {
              // Server data is newer - potential conflict
              conflicts.push({
                id: this.db.generateId(),
                entityType,
                entityId: serverEntity.id,
                clientData: localEntity,
                serverData: serverEntity,
                lastModifiedClient: localEntity.updatedAt,
                lastModifiedServer: serverEntity.updatedAt,
                conflictType: 'update_update'
              })
              await store.markConflict(localEntity.id)
            }
          } else {
            // No local changes - update with server data
            await store.update(serverEntity.id, {
              ...serverEntity,
              _syncStatus: 'synced' as SyncStatus,
              _lastSyncAt: new Date().toISOString()
            })
            pullCount++
          }
        } catch (error) {
          console.error(`Failed to process server entity ${serverEntity.id}:`, error)
        }
      }

      return { count: pullCount, conflicts }

    } catch (error) {
      console.error(`Failed to pull ${entityType} changes:`, error)
      throw error
    }
  }

  private getStoreForEntity(entityType: StorageEntityType) {
    switch (entityType) {
      case 'health_metrics':
        return this.store.healthMetrics
      case 'health_profile':
        return this.store.healthProfile
      case 'health_goals':
        return this.store.healthGoals
      case 'health_events':
        return this.store.healthEvents
      case 'exercise_sessions':
        return this.store.exerciseSessions
      case 'exercise_types':
        return this.store.exerciseTypes
      case 'exercise_logs':
        return this.store.exerciseLogs
      case 'exercise_sets':
        return this.store.exerciseSets
      case 'user_profile':
        return this.store.userProfile
      default:
        throw new Error(`Unknown entity type: ${entityType}`)
    }
  }

  private async getLastSyncTime(): Promise<string> {
    try {
      const metadata = await this.db.sync_metadata.toArray()
      if (metadata.length === 0) {
        return new Date(0).toISOString() // Start from beginning
      }

      // Get the oldest last sync time to ensure we don't miss anything
      const oldestSync = metadata.reduce((oldest, current) => {
        const oldestTime = oldest.lastIncrementalSync || oldest.lastFullSync || new Date(0).toISOString()
        const currentTime = current.lastIncrementalSync || current.lastFullSync || new Date(0).toISOString()
        return new Date(oldestTime) < new Date(currentTime) ? oldest : current
      })

      return oldestSync.lastIncrementalSync || oldestSync.lastFullSync || new Date(0).toISOString()
    } catch (error) {
      console.error('Failed to get last sync time:', error)
      return new Date(0).toISOString()
    }
  }

  private async updateSyncMetadata(result: SyncResult): Promise<void> {
    try {
      const now = new Date().toISOString()

      // Update metadata for all entity types
      const entityTypes: StorageEntityType[] = [
        'health_metrics', 'health_profile', 'health_goals', 'health_events',
        'exercise_sessions', 'exercise_types', 'exercise_logs', 'exercise_sets', 'user_profile'
      ]

      for (const entityType of entityTypes) {
        let metadata = await this.db.sync_metadata.where('entityType').equals(entityType).first()

        if (!metadata) {
          metadata = {
            id: this.db.generateId(),
            entityType,
            totalRecords: 0,
            pendingChanges: 0,
            conflictCount: 0,
            storageUsed: 0,
            quotaUsed: 0
          }
        }

        const updates = {
          ...metadata,
          lastIncrementalSync: now,
          pendingChanges: await this.db.sync_changes.where('entityType').equals(entityType).count(),
          conflictCount: result.conflicts.filter(c => c.entityType === entityType).length
        }

        if (metadata.id) {
          await this.db.sync_metadata.update(metadata.id, updates)
        } else {
          await this.db.sync_metadata.add(updates)
        }
      }
    } catch (error) {
      console.error('Failed to update sync metadata:', error)
    }
  }

  private determineConflictType(clientData: any, serverData: any): 'update_update' | 'update_delete' | 'delete_update' {
    if (clientData._isDeleted && serverData) {
      return 'delete_update'
    }
    if (!clientData._isDeleted && !serverData) {
      return 'update_delete'
    }
    return 'update_update'
  }

  private async markEntitySyncFailed(entityType: StorageEntityType, entityId: string, error: string): Promise<void> {
    try {
      const store = this.getStoreForEntity(entityType)
      const table = this.db[entityType]
      await table.update(entityId, {
        _syncStatus: 'failed' as SyncStatus
      })
    } catch (updateError) {
      console.error('Failed to mark entity sync failed:', updateError)
    }
  }

  private scheduleRetry(change: SyncChange): void {
    const retryDelay = Math.min(30000 * Math.pow(2, change.retryCount), 300000) // Exponential backoff, max 5 minutes

    const timeoutId = setTimeout(async () => {
      try {
        await this.pushEntityChanges(change.entityType, [change])
      } catch (error) {
        console.error('Retry failed:', error)
      } finally {
        this.retryTimeouts.delete(change.id)
      }
    }, retryDelay)

    this.retryTimeouts.set(change.id, timeoutId)
  }

  // Public utility methods
  isOnline(): boolean {
    return navigator.onLine
  }

  async getStorageUsage(): Promise<StorageQuota | undefined> {
    if (navigator.storage && navigator.storage.estimate) {
      return navigator.storage.estimate()
    }
    return undefined
  }

  // Cleanup methods
  dispose(): void {
    // Clear all retry timeouts
    for (const timeout of this.retryTimeouts.values()) {
      clearTimeout(timeout)
    }
    this.retryTimeouts.clear()

    // Clear event listeners
    this.eventListeners.clear()
  }
}

// Export singleton instance
export const syncManager = new SyncManager()

// Auto-sync functionality
export class AutoSyncManager {
  private syncManager: SyncManager
  private intervalId: NodeJS.Timeout | null = null
  private isEnabled = false

  constructor(syncManager: SyncManager) {
    this.syncManager = syncManager
    this.setupNetworkListeners()
  }

  start(intervalMs: number = 30000): void {
    if (this.isEnabled) {
      return
    }

    this.isEnabled = true
    this.intervalId = setInterval(async () => {
      if (navigator.onLine && !document.hidden) {
        try {
          await this.syncManager.pushChanges()
          await this.syncManager.pullChanges()
        } catch (error) {
          console.error('Auto-sync failed:', error)
        }
      }
    }, intervalMs)

    console.log('Auto-sync started')
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isEnabled = false
    console.log('Auto-sync stopped')
  }

  private setupNetworkListeners(): void {
    // Sync when coming back online
    window.addEventListener('online', async () => {
      this.syncManager.emitEvent({
        type: 'online_detected',
        timestamp: new Date().toISOString()
      })

      if (this.isEnabled) {
        try {
          await this.syncManager.pushChanges()
          await this.syncManager.pullChanges()
        } catch (error) {
          console.error('Online sync failed:', error)
        }
      }
    })

    window.addEventListener('offline', () => {
      this.syncManager.emitEvent({
        type: 'offline_detected',
        timestamp: new Date().toISOString()
      })
    })

    // Sync when page becomes visible
    document.addEventListener('visibilitychange', async () => {
      if (!document.hidden && navigator.onLine && this.isEnabled) {
        try {
          await this.syncManager.pushChanges()
          await this.syncManager.pullChanges()
        } catch (error) {
          console.error('Visibility sync failed:', error)
        }
      }
    })
  }
}

// Export auto-sync instance
export const autoSyncManager = new AutoSyncManager(syncManager)