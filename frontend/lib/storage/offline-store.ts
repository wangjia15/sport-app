// Offline-First Data Store for Sport App

import type {
  StorageOperations,
  OfflineEntity,
  StorageEntityType,
  SyncStatus,
  OfflineHealthMetric,
  OfflineHealthProfile,
  OfflineHealthGoal,
  OfflineHealthEvent,
  OfflineExerciseSession,
  OfflineExerciseType,
  OfflineExerciseLog,
  OfflineExerciseSet,
  OfflineUserProfile,
  StorageError,
  StorageErrorCode,
  StorageConfig
} from '@/types/storage'

import { getDatabase, SportAppDatabase, estimateEntitySize, validateEntity } from './indexeddb'

// Base offline store implementation
export class BaseOfflineStore<T extends OfflineEntity> implements StorageOperations<T> {
  protected db: SportAppDatabase
  protected tableName: StorageEntityType
  protected requiredFields: (keyof T)[]

  constructor(
    tableName: StorageEntityType,
    requiredFields: (keyof T)[] = ['id', 'userId', 'createdAt', 'updatedAt']
  ) {
    this.db = getDatabase()
    this.tableName = tableName
    this.requiredFields = requiredFields
  }

  private get table() {
    return this.db[this.tableName] as any
  }

  async get(id: string): Promise<T | undefined> {
    try {
      const entity = await this.table.get(id)
      if (entity && entity._isDeleted) {
        return undefined
      }
      return entity
    } catch (error) {
      console.error(`Failed to get ${this.tableName} with id ${id}:`, error)
      throw new StorageError(
        `Failed to retrieve ${this.tableName}`,
        StorageErrorCode.NOT_FOUND,
        this.tableName,
        id
      )
    }
  }

  async getAll(filter?: Partial<T>): Promise<T[]> {
    try {
      let query = this.table.where('_isDeleted').notEqual(true)

      // Apply filters
      if (filter) {
        for (const [key, value] of Object.entries(filter)) {
          if (value !== undefined && value !== null) {
            query = query.and((entity: T) => (entity as any)[key] === value)
          }
        }
      }

      return await query.toArray()
    } catch (error) {
      console.error(`Failed to get all ${this.tableName}:`, error)
      throw new StorageError(
        `Failed to retrieve ${this.tableName} records`,
        StorageErrorCode.NOT_FOUND,
        this.tableName
      )
    }
  }

  async create(entity: Omit<T, keyof OfflineEntity>): Promise<T> {
    try {
      const now = new Date().toISOString()
      const newEntity: T = {
        ...entity,
        id: this.db.generateId(),
        createdAt: now,
        updatedAt: now,
        _syncStatus: 'pending' as SyncStatus,
        _version: 1,
        _isDeleted: false
      } as T

      // Validate entity
      if (!validateEntity(newEntity, this.requiredFields)) {
        throw new StorageError(
          'Entity validation failed',
          StorageErrorCode.VALIDATION_ERROR,
          this.tableName
        )
      }

      await this.table.add(newEntity)
      return newEntity
    } catch (error) {
      console.error(`Failed to create ${this.tableName}:`, error)
      if (error instanceof StorageError) throw error
      throw new StorageError(
        `Failed to create ${this.tableName}`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName
      )
    }
  }

  async update(id: string, updates: Partial<T>): Promise<T> {
    try {
      const existing = await this.get(id)
      if (!existing) {
        throw new StorageError(
          `${this.tableName} not found`,
          StorageErrorCode.NOT_FOUND,
          this.tableName,
          id
        )
      }

      const now = new Date().toISOString()
      const updatedEntity = {
        ...existing,
        ...updates,
        updatedAt: now,
        _syncStatus: 'pending' as SyncStatus,
        _version: existing._version + 1
      }

      // Validate updated entity
      if (!validateEntity(updatedEntity, this.requiredFields)) {
        throw new StorageError(
          'Entity validation failed',
          StorageErrorCode.VALIDATION_ERROR,
          this.tableName,
          id
        )
      }

      await this.table.update(id, updatedEntity)
      return updatedEntity
    } catch (error) {
      console.error(`Failed to update ${this.tableName} ${id}:`, error)
      if (error instanceof StorageError) throw error
      throw new StorageError(
        `Failed to update ${this.tableName}`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName,
        id
      )
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const existing = await this.get(id)
      if (!existing) {
        return // Already deleted or doesn't exist
      }

      // Soft delete - mark as deleted for sync
      const now = new Date().toISOString()
      await this.table.update(id, {
        _isDeleted: true,
        updatedAt: now,
        _syncStatus: 'pending' as SyncStatus,
        _version: existing._version + 1
      })
    } catch (error) {
      console.error(`Failed to delete ${this.tableName} ${id}:`, error)
      throw new StorageError(
        `Failed to delete ${this.tableName}`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName,
        id
      )
    }
  }

  async bulkCreate(entities: Omit<T, keyof OfflineEntity>[]): Promise<T[]> {
    try {
      const now = new Date().toISOString()
      const newEntities: T[] = entities.map(entity => ({
        ...entity,
        id: this.db.generateId(),
        createdAt: now,
        updatedAt: now,
        _syncStatus: 'pending' as SyncStatus,
        _version: 1,
        _isDeleted: false
      })) as T[]

      // Validate all entities
      for (const entity of newEntities) {
        if (!validateEntity(entity, this.requiredFields)) {
          throw new StorageError(
            'Bulk entity validation failed',
            StorageErrorCode.VALIDATION_ERROR,
            this.tableName
          )
        }
      }

      await this.table.bulkAdd(newEntities)
      return newEntities
    } catch (error) {
      console.error(`Failed to bulk create ${this.tableName}:`, error)
      if (error instanceof StorageError) throw error
      throw new StorageError(
        `Failed to bulk create ${this.tableName}`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName
      )
    }
  }

  async bulkUpdate(updates: { id: string; data: Partial<T> }[]): Promise<T[]> {
    try {
      const now = new Date().toISOString()
      const updatedEntities: T[] = []

      await this.db.transaction('rw', this.table, async () => {
        for (const { id, data } of updates) {
          const existing = await this.table.get(id)
          if (existing && !existing._isDeleted) {
            const updated = {
              ...existing,
              ...data,
              updatedAt: now,
              _syncStatus: 'pending' as SyncStatus,
              _version: existing._version + 1
            }

            if (validateEntity(updated, this.requiredFields)) {
              await this.table.update(id, updated)
              updatedEntities.push(updated)
            }
          }
        }
      })

      return updatedEntities
    } catch (error) {
      console.error(`Failed to bulk update ${this.tableName}:`, error)
      throw new StorageError(
        `Failed to bulk update ${this.tableName}`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName
      )
    }
  }

  async bulkDelete(ids: string[]): Promise<void> {
    try {
      const now = new Date().toISOString()

      await this.db.transaction('rw', this.table, async () => {
        for (const id of ids) {
          const existing = await this.table.get(id)
          if (existing && !existing._isDeleted) {
            await this.table.update(id, {
              _isDeleted: true,
              updatedAt: now,
              _syncStatus: 'pending' as SyncStatus,
              _version: existing._version + 1
            })
          }
        }
      })
    } catch (error) {
      console.error(`Failed to bulk delete ${this.tableName}:`, error)
      throw new StorageError(
        `Failed to bulk delete ${this.tableName}`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName
      )
    }
  }

  async search(query: string, fields: (keyof T)[]): Promise<T[]> {
    try {
      const lowercaseQuery = query.toLowerCase()

      return await this.table
        .where('_isDeleted').notEqual(true)
        .filter((entity: T) => {
          return fields.some(field => {
            const value = (entity as any)[field]
            return value &&
              value.toString().toLowerCase().includes(lowercaseQuery)
          })
        })
        .toArray()
    } catch (error) {
      console.error(`Failed to search ${this.tableName}:`, error)
      throw new StorageError(
        `Failed to search ${this.tableName}`,
        StorageErrorCode.NOT_FOUND,
        this.tableName
      )
    }
  }

  async count(filter?: Partial<T>): Promise<number> {
    try {
      let query = this.table.where('_isDeleted').notEqual(true)

      if (filter) {
        for (const [key, value] of Object.entries(filter)) {
          if (value !== undefined && value !== null) {
            query = query.and((entity: T) => (entity as any)[key] === value)
          }
        }
      }

      return await query.count()
    } catch (error) {
      console.error(`Failed to count ${this.tableName}:`, error)
      throw new StorageError(
        `Failed to count ${this.tableName}`,
        StorageErrorCode.NOT_FOUND,
        this.tableName
      )
    }
  }

  // Get entities by sync status
  async getBySyncStatus(status: SyncStatus): Promise<T[]> {
    try {
      return await this.table
        .where('_syncStatus').equals(status)
        .and((entity: T) => !entity._isDeleted)
        .toArray()
    } catch (error) {
      console.error(`Failed to get ${this.tableName} by sync status:`, error)
      throw new StorageError(
        `Failed to get ${this.tableName} by sync status`,
        StorageErrorCode.NOT_FOUND,
        this.tableName
      )
    }
  }

  // Mark entity as synced
  async markSynced(id: string, serverData?: Partial<T>): Promise<void> {
    try {
      const now = new Date().toISOString()
      const updates: any = {
        _syncStatus: 'synced' as SyncStatus,
        _lastSyncAt: now
      }

      if (serverData) {
        Object.assign(updates, serverData)
      }

      await this.table.update(id, updates)
    } catch (error) {
      console.error(`Failed to mark ${this.tableName} ${id} as synced:`, error)
      throw new StorageError(
        `Failed to mark ${this.tableName} as synced`,
        StorageErrorCode.SYNC_FAILED,
        this.tableName,
        id
      )
    }
  }

  // Mark entity with conflict
  async markConflict(id: string): Promise<void> {
    try {
      await this.table.update(id, {
        _syncStatus: 'conflict' as SyncStatus
      })
    } catch (error) {
      console.error(`Failed to mark ${this.tableName} ${id} as conflict:`, error)
      throw new StorageError(
        `Failed to mark ${this.tableName} as conflict`,
        StorageErrorCode.CONFLICT,
        this.tableName,
        id
      )
    }
  }

  // Get modified entities since last sync
  async getModifiedSince(timestamp: string): Promise<T[]> {
    try {
      return await this.table
        .where('updatedAt').above(timestamp)
        .and((entity: T) => entity._syncStatus === 'pending')
        .toArray()
    } catch (error) {
      console.error(`Failed to get modified ${this.tableName}:`, error)
      throw new StorageError(
        `Failed to get modified ${this.tableName}`,
        StorageErrorCode.NOT_FOUND,
        this.tableName
      )
    }
  }
}

// Specific store implementations
export class HealthMetricStore extends BaseOfflineStore<OfflineHealthMetric> {
  constructor() {
    super('health_metrics', ['id', 'userId', 'type', 'value', 'unit', 'recordedAt'])
  }

  async getByType(type: string, userId: string): Promise<OfflineHealthMetric[]> {
    return this.getAll({ type: type as any, userId })
  }

  async getByDateRange(userId: string, startDate: string, endDate: string): Promise<OfflineHealthMetric[]> {
    try {
      return await this.table
        .where('[userId+recordedAt]')
        .between([userId, startDate], [userId, endDate])
        .and((entity: OfflineHealthMetric) => !entity._isDeleted)
        .toArray()
    } catch (error) {
      console.error('Failed to get health metrics by date range:', error)
      throw new StorageError('Failed to get health metrics', StorageErrorCode.NOT_FOUND, 'health_metrics')
    }
  }
}

export class HealthProfileStore extends BaseOfflineStore<OfflineHealthProfile> {
  constructor() {
    super('health_profile', ['id', 'userId'])
  }

  async getByUserId(userId: string): Promise<OfflineHealthProfile | undefined> {
    const profiles = await this.getAll({ userId })
    return profiles[0] // Should only be one profile per user
  }
}

export class HealthGoalStore extends BaseOfflineStore<OfflineHealthGoal> {
  constructor() {
    super('health_goals', ['id', 'userId', 'type', 'title', 'targetValue'])
  }

  async getActiveGoals(userId: string): Promise<OfflineHealthGoal[]> {
    return this.getAll({ userId, status: 'active' as any })
  }
}

export class HealthEventStore extends BaseOfflineStore<OfflineHealthEvent> {
  constructor() {
    super('health_events', ['id', 'userId', 'type', 'title', 'date'])
  }

  async getUpcoming(userId: string, days: number = 30): Promise<OfflineHealthEvent[]> {
    const now = new Date()
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

    try {
      return await this.table
        .where('userId').equals(userId)
        .and((entity: OfflineHealthEvent) => {
          if (entity._isDeleted) return false
          const eventDate = new Date(entity.date)
          return eventDate >= now && eventDate <= futureDate
        })
        .toArray()
    } catch (error) {
      console.error('Failed to get upcoming health events:', error)
      throw new StorageError('Failed to get upcoming events', StorageErrorCode.NOT_FOUND, 'health_events')
    }
  }
}

export class ExerciseSessionStore extends BaseOfflineStore<OfflineExerciseSession> {
  constructor() {
    super('exercise_sessions', ['id', 'userId', 'name', 'date'])
  }

  async getByDateRange(userId: string, startDate: string, endDate: string): Promise<OfflineExerciseSession[]> {
    try {
      return await this.table
        .where('[userId+date]')
        .between([userId, startDate], [userId, endDate])
        .and((entity: OfflineExerciseSession) => !entity._isDeleted)
        .toArray()
    } catch (error) {
      console.error('Failed to get exercise sessions by date range:', error)
      throw new StorageError('Failed to get exercise sessions', StorageErrorCode.NOT_FOUND, 'exercise_sessions')
    }
  }

  async getByStatus(userId: string, status: string): Promise<OfflineExerciseSession[]> {
    return this.getAll({ userId, status: status as any })
  }
}

export class ExerciseTypeStore extends BaseOfflineStore<OfflineExerciseType> {
  constructor() {
    super('exercise_types', ['id', 'name', 'category'])
  }

  async getByCategory(category: string, userId?: string): Promise<OfflineExerciseType[]> {
    const filter: any = { category }
    if (userId) {
      // Get both global and user-specific exercises
      const userExercises = await this.getAll({ category, userId })
      const globalExercises = await this.table
        .where('category').equals(category)
        .and((entity: OfflineExerciseType) => !entity._isDeleted && !entity.userId)
        .toArray()
      return [...userExercises, ...globalExercises]
    }
    return this.getAll(filter)
  }
}

export class ExerciseLogStore extends BaseOfflineStore<OfflineExerciseLog> {
  constructor() {
    super('exercise_logs', ['id', 'sessionId', 'exerciseTypeId'])
  }

  async getBySessionId(sessionId: string): Promise<OfflineExerciseLog[]> {
    return this.getAll({ sessionId })
  }
}

export class ExerciseSetStore extends BaseOfflineStore<OfflineExerciseSet> {
  constructor() {
    super('exercise_sets', ['id', 'exerciseLogId', 'setNumber'])
  }

  async getByExerciseLogId(exerciseLogId: string): Promise<OfflineExerciseSet[]> {
    return this.getAll({ exerciseLogId })
  }
}

export class UserProfileStore extends BaseOfflineStore<OfflineUserProfile> {
  constructor() {
    super('user_profile', ['id', 'userId', 'email', 'name'])
  }

  async getCurrentUser(): Promise<OfflineUserProfile | undefined> {
    const profiles = await this.getAll()
    return profiles[0] // Should only be one current user
  }
}

// Store manager for unified access
export class OfflineStoreManager {
  public healthMetrics = new HealthMetricStore()
  public healthProfile = new HealthProfileStore()
  public healthGoals = new HealthGoalStore()
  public healthEvents = new HealthEventStore()
  public exerciseSessions = new ExerciseSessionStore()
  public exerciseTypes = new ExerciseTypeStore()
  public exerciseLogs = new ExerciseLogStore()
  public exerciseSets = new ExerciseSetStore()
  public userProfile = new UserProfileStore()

  async getStorageStats() {
    const db = getDatabase()
    return await db.getStorageStats()
  }

  async cleanup(maxAgeDays?: number) {
    const db = getDatabase()
    return await db.cleanup(maxAgeDays)
  }

  async exportData(entityTypes?: StorageEntityType[]) {
    const db = getDatabase()
    return await db.exportData(entityTypes)
  }

  async importData(data: any) {
    const db = getDatabase()
    return await db.importData(data)
  }

  async resetAll() {
    const db = getDatabase()
    return await db.resetDatabase()
  }
}

// Export singleton instance
export const offlineStore = new OfflineStoreManager()