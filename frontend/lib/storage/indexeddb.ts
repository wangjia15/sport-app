// IndexedDB Database Setup and Management with Dexie.js

import Dexie, { Table } from 'dexie'
import type {
  DatabaseSchema,
  OfflineHealthMetric,
  OfflineHealthProfile,
  OfflineHealthGoal,
  OfflineHealthEvent,
  OfflineExerciseSession,
  OfflineExerciseType,
  OfflineExerciseLog,
  OfflineExerciseSet,
  OfflineUserProfile,
  SyncChange,
  SyncMetadata,
  Migration,
  StorageConfig,
  StorageError,
  StorageErrorCode,
  StorageEntityType
} from '@/types/storage'

// Database version history for migrations
const DATABASE_VERSIONS = {
  INITIAL: 1,
  ADD_SYNC_METADATA: 2,
  ADD_USER_PREFERENCES: 3,
  ADD_COMPRESSION: 4,
  CURRENT: 4
}

// Default storage configuration
const DEFAULT_CONFIG: StorageConfig = {
  databaseName: 'sport-app-offline',
  version: DATABASE_VERSIONS.CURRENT,
  maxStorageSize: 500, // 500MB
  maxAge: 365, // 1 year
  compressionEnabled: true,
  encryptionEnabled: false, // Disabled for now
  autoSync: true,
  syncInterval: 30000, // 30 seconds
  maxRetries: 3,
  batchSize: 100,
  conflictResolution: 'client_wins'
}

export class SportAppDatabase extends Dexie {
  // Table definitions
  health_metrics!: Table<OfflineHealthMetric>
  health_profile!: Table<OfflineHealthProfile>
  health_goals!: Table<OfflineHealthGoal>
  health_events!: Table<OfflineHealthEvent>
  exercise_sessions!: Table<OfflineExerciseSession>
  exercise_types!: Table<OfflineExerciseType>
  exercise_logs!: Table<OfflineExerciseLog>
  exercise_sets!: Table<OfflineExerciseSet>
  user_profile!: Table<OfflineUserProfile>
  sync_changes!: Table<SyncChange>
  sync_metadata!: Table<SyncMetadata>

  private config: StorageConfig

  constructor(config: Partial<StorageConfig> = {}) {
    super(config.databaseName || DEFAULT_CONFIG.databaseName)
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.setupSchema()
    this.setupHooks()
    this.setupVersions()
  }

  private setupSchema() {
    // Version 1: Initial schema
    this.version(1).stores({
      health_metrics: '++id, userId, type, recordedAt, _syncStatus, _lastSyncAt, _version',
      health_profile: '++id, userId, _syncStatus, _lastSyncAt, _version',
      health_goals: '++id, userId, type, status, targetDate, _syncStatus, _lastSyncAt, _version',
      health_events: '++id, userId, type, date, _syncStatus, _lastSyncAt, _version',
      exercise_sessions: '++id, userId, date, status, _syncStatus, _lastSyncAt, _version',
      exercise_types: '++id, userId, category, name, _syncStatus, _lastSyncAt, _version',
      exercise_logs: '++id, sessionId, exerciseTypeId, _syncStatus, _lastSyncAt, _version',
      exercise_sets: '++id, exerciseLogId, setNumber, _syncStatus, _lastSyncAt, _version',
      user_profile: '++id, userId, email, _syncStatus, _lastSyncAt, _version',
      sync_changes: '++id, entityType, entityId, changeType, timestamp'
    })

    // Version 2: Add sync metadata
    this.version(2).stores({
      sync_metadata: '++id, entityType, lastFullSync, lastIncrementalSync'
    })

    // Version 3: Add indexes for user preferences and search
    this.version(3).stores({
      user_profile: '++id, userId, email, name, _syncStatus, _lastSyncAt, _version',
      health_metrics: '++id, userId, type, recordedAt, createdAt, _syncStatus, _lastSyncAt, _version',
      exercise_sessions: '++id, userId, date, name, status, _syncStatus, _lastSyncAt, _version'
    })

    // Version 4: Add compression and performance indexes
    this.version(4).stores({
      sync_changes: '++id, entityType, entityId, changeType, timestamp, retryCount',
      sync_metadata: '++id, entityType, lastFullSync, lastIncrementalSync, totalRecords, storageUsed'
    })
  }

  private setupHooks() {
    // Auto-set timestamps and sync status on create/update
    this.health_metrics.hook('creating', this.onCreating.bind(this))
    this.health_profile.hook('creating', this.onCreating.bind(this))
    this.health_goals.hook('creating', this.onCreating.bind(this))
    this.health_events.hook('creating', this.onCreating.bind(this))
    this.exercise_sessions.hook('creating', this.onCreating.bind(this))
    this.exercise_types.hook('creating', this.onCreating.bind(this))
    this.exercise_logs.hook('creating', this.onCreating.bind(this))
    this.exercise_sets.hook('creating', this.onCreating.bind(this))
    this.user_profile.hook('creating', this.onCreating.bind(this))

    this.health_metrics.hook('updating', this.onUpdating.bind(this))
    this.health_profile.hook('updating', this.onUpdating.bind(this))
    this.health_goals.hook('updating', this.onUpdating.bind(this))
    this.health_events.hook('updating', this.onUpdating.bind(this))
    this.exercise_sessions.hook('updating', this.onUpdating.bind(this))
    this.exercise_types.hook('updating', this.onUpdating.bind(this))
    this.exercise_logs.hook('updating', this.onUpdating.bind(this))
    this.exercise_sets.hook('updating', this.onUpdating.bind(this))
    this.user_profile.hook('updating', this.onUpdating.bind(this))

    // Global error handling
    this.on('blocked', () => console.warn('Database blocked - another tab may have it open'))
    this.on('versionchange', () => console.info('Database version change detected'))
  }

  private setupVersions() {
    // Setup migration handlers for each version
    this.version(2).upgrade(async (trans) => {
      console.log('Migrating to version 2: Adding sync metadata')
      // Initialize sync metadata for existing entity types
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
        await trans.table('sync_metadata').add({
          id: this.generateId(),
          entityType,
          totalRecords: 0,
          pendingChanges: 0,
          conflictCount: 0,
          storageUsed: 0,
          quotaUsed: 0
        })
      }
    })

    this.version(3).upgrade(async () => {
      console.log('Migrating to version 3: Adding search indexes')
      // Indexes are automatically handled by schema changes
    })

    this.version(4).upgrade(async () => {
      console.log('Migrating to version 4: Adding performance optimizations')
      // Performance indexes are automatically handled by schema changes
    })
  }

  private onCreating(primKey: any, obj: any, trans: any) {
    const now = new Date().toISOString()
    if (!obj.id) obj.id = this.generateId()
    if (!obj.createdAt) obj.createdAt = now
    if (!obj.updatedAt) obj.updatedAt = now
    if (!obj._syncStatus) obj._syncStatus = 'pending'
    if (!obj._version) obj._version = 1

    // Track change for sync
    this.trackChange(trans, this.getEntityTypeFromTable(trans.table), obj.id, 'create', obj)
  }

  private onUpdating(modifications: any, primKey: any, obj: any, trans: any) {
    const now = new Date().toISOString()
    modifications.updatedAt = now
    modifications._syncStatus = 'pending'
    modifications._version = (obj._version || 1) + 1

    // Track change for sync
    this.trackChange(trans, this.getEntityTypeFromTable(trans.table), obj.id, 'update', modifications, obj)
  }

  private trackChange(trans: any, entityType: StorageEntityType, entityId: string, changeType: string, data: any, previousData?: any) {
    const change: SyncChange = {
      id: this.generateId(),
      entityType,
      entityId,
      changeType: changeType as any,
      timestamp: new Date().toISOString(),
      data,
      previousData,
      retryCount: 0
    }

    trans.table('sync_changes').add(change)
  }

  private getEntityTypeFromTable(table: any): StorageEntityType {
    const tableMap: Record<string, StorageEntityType> = {
      'health_metrics': 'health_metrics',
      'health_profile': 'health_profile',
      'health_goals': 'health_goals',
      'health_events': 'health_events',
      'exercise_sessions': 'exercise_sessions',
      'exercise_types': 'exercise_types',
      'exercise_logs': 'exercise_logs',
      'exercise_sets': 'exercise_sets',
      'user_profile': 'user_profile'
    }
    return tableMap[table.name] || 'health_metrics'
  }

  // Utility methods
  public generateId(): string {
    return 'offline_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
  }

  public async getStorageStats() {
    try {
      const stats = {
        totalSize: 0,
        usedSize: 0,
        availableSize: 0,
        recordCounts: {} as Record<StorageEntityType, number>,
        syncStats: {
          pendingChanges: 0,
          conflictCount: 0,
          failedSyncs: 0
        },
        performance: {
          avgReadTime: 0,
          avgWriteTime: 0,
          avgSyncTime: 0
        }
      }

      // Get record counts
      stats.recordCounts = {
        health_metrics: await this.health_metrics.count(),
        health_profile: await this.health_profile.count(),
        health_goals: await this.health_goals.count(),
        health_events: await this.health_events.count(),
        exercise_sessions: await this.exercise_sessions.count(),
        exercise_types: await this.exercise_types.count(),
        exercise_logs: await this.exercise_logs.count(),
        exercise_sets: await this.exercise_sets.count(),
        user_profile: await this.user_profile.count()
      }

      // Get sync stats
      stats.syncStats.pendingChanges = await this.sync_changes.count()
      const pendingByStatus = await this.sync_changes.where('retryCount').above(0).count()
      stats.syncStats.failedSyncs = pendingByStatus

      // Estimate storage usage
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate()
        stats.usedSize = estimate.usage || 0
        stats.availableSize = (estimate.quota || 0) - stats.usedSize
        stats.totalSize = estimate.quota || 0
      }

      return stats
    } catch (error) {
      console.error('Failed to get storage stats:', error)
      throw new StorageError('Failed to get storage statistics', StorageErrorCode.NOT_FOUND)
    }
  }

  public async cleanup(maxAgeDays: number = this.config.maxAge) {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - maxAgeDays)
    const cutoffISO = cutoffDate.toISOString()

    let deletedCount = 0

    try {
      await this.transaction('rw', [
        this.health_metrics,
        this.health_events,
        this.exercise_sessions,
        this.exercise_logs,
        this.exercise_sets,
        this.sync_changes
      ], async () => {
        // Clean up old health metrics
        deletedCount += await this.health_metrics.where('createdAt').below(cutoffISO).delete()

        // Clean up old health events
        deletedCount += await this.health_events.where('createdAt').below(cutoffISO).delete()

        // Clean up old exercise sessions and related data
        const oldSessions = await this.exercise_sessions.where('createdAt').below(cutoffISO).toArray()
        for (const session of oldSessions) {
          // Delete related logs and sets
          const logs = await this.exercise_logs.where('sessionId').equals(session.id).toArray()
          for (const log of logs) {
            await this.exercise_sets.where('exerciseLogId').equals(log.id).delete()
          }
          await this.exercise_logs.where('sessionId').equals(session.id).delete()
        }
        deletedCount += await this.exercise_sessions.where('createdAt').below(cutoffISO).delete()

        // Clean up old sync changes (keep only recent ones)
        deletedCount += await this.sync_changes.where('timestamp').below(cutoffISO).delete()
      })

      console.log(`Cleaned up ${deletedCount} old records`)
      return deletedCount
    } catch (error) {
      console.error('Cleanup failed:', error)
      throw new StorageError('Failed to cleanup old data', StorageErrorCode.SYNC_FAILED)
    }
  }

  public async vacuum() {
    // IndexedDB doesn't have explicit vacuum, but we can optimize by rebuilding indexes
    try {
      console.log('Optimizing database...')
      // This is mainly for logging - IndexedDB handles optimization internally
      const stats = await this.getStorageStats()
      console.log('Database optimization complete', stats)
    } catch (error) {
      console.error('Database optimization failed:', error)
      throw new StorageError('Failed to optimize database', StorageErrorCode.SYNC_FAILED)
    }
  }

  public async resetDatabase() {
    try {
      await this.transaction('rw', Object.values(this.tables), async () => {
        for (const table of Object.values(this.tables)) {
          await table.clear()
        }
      })
      console.log('Database reset complete')
    } catch (error) {
      console.error('Database reset failed:', error)
      throw new StorageError('Failed to reset database', StorageErrorCode.SYNC_FAILED)
    }
  }

  public async exportData(entityTypes?: StorageEntityType[]) {
    const exportData: any = {}

    try {
      const types = entityTypes || [
        'health_metrics', 'health_profile', 'health_goals', 'health_events',
        'exercise_sessions', 'exercise_types', 'exercise_logs', 'exercise_sets',
        'user_profile'
      ]

      for (const type of types) {
        const table = this[type as keyof this] as Table
        if (table) {
          exportData[type] = await table.toArray()
        }
      }

      return exportData
    } catch (error) {
      console.error('Export failed:', error)
      throw new StorageError('Failed to export data', StorageErrorCode.SYNC_FAILED)
    }
  }

  public async importData(data: any) {
    try {
      await this.transaction('rw', Object.values(this.tables), async () => {
        for (const [entityType, records] of Object.entries(data)) {
          const table = this[entityType as keyof this] as Table
          if (table && Array.isArray(records)) {
            await table.clear()
            await table.bulkAdd(records)
          }
        }
      })
      console.log('Data import complete')
    } catch (error) {
      console.error('Import failed:', error)
      throw new StorageError('Failed to import data', StorageErrorCode.SYNC_FAILED)
    }
  }
}

// Create singleton instance
let dbInstance: SportAppDatabase | null = null

export function getDatabase(config?: Partial<StorageConfig>): SportAppDatabase {
  if (!dbInstance) {
    dbInstance = new SportAppDatabase(config)
  }
  return dbInstance
}

export function resetDatabase() {
  if (dbInstance) {
    dbInstance.close()
    dbInstance = null
  }
}

// Export utilities
export function estimateEntitySize(entity: any): number {
  return new Blob([JSON.stringify(entity)]).size
}

export function validateEntity<T>(entity: T, requiredFields: (keyof T)[]): boolean {
  return requiredFields.every(field => entity[field] !== undefined && entity[field] !== null)
}