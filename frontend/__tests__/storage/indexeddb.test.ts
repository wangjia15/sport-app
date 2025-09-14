// Tests for IndexedDB Database Setup

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals'
import { SportAppDatabase, getDatabase, resetDatabase } from '@/lib/storage/indexeddb'
import type { OfflineHealthMetric, OfflineUserProfile } from '@/types/storage'

// Mock IndexedDB for testing
import 'fake-indexeddb/auto'

describe('SportAppDatabase', () => {
  let db: SportAppDatabase

  beforeEach(async () => {
    resetDatabase()
    db = getDatabase({ databaseName: 'test-sport-app' })
    await db.open()
  })

  afterEach(async () => {
    if (db && db.isOpen()) {
      await db.close()
    }
    resetDatabase()
  })

  describe('Database Setup', () => {
    it('should create database with correct schema', async () => {
      expect(db).toBeDefined()
      expect(db.isOpen()).toBe(true)

      // Check that all tables exist
      expect(db.health_metrics).toBeDefined()
      expect(db.health_profile).toBeDefined()
      expect(db.health_goals).toBeDefined()
      expect(db.health_events).toBeDefined()
      expect(db.exercise_sessions).toBeDefined()
      expect(db.exercise_types).toBeDefined()
      expect(db.exercise_logs).toBeDefined()
      expect(db.exercise_sets).toBeDefined()
      expect(db.user_profile).toBeDefined()
      expect(db.sync_changes).toBeDefined()
      expect(db.sync_metadata).toBeDefined()
    })

    it('should generate unique IDs', () => {
      const id1 = db.generateId()
      const id2 = db.generateId()

      expect(id1).toBeDefined()
      expect(id2).toBeDefined()
      expect(id1).not.toBe(id2)
      expect(id1).toMatch(/^offline_\d+_[a-z0-9]+$/)
    })

    it('should handle database versions correctly', async () => {
      expect(db.verno).toBe(4) // Current version
    })
  })

  describe('CRUD Operations', () => {
    it('should create and retrieve health metric', async () => {
      const metric: Omit<OfflineHealthMetric, keyof import('@/types/storage').OfflineEntity> = {
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      }

      const result = await db.health_metrics.add({
        ...metric,
        id: db.generateId(),
        userId: 'test-user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _syncStatus: 'pending',
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric)

      expect(result).toBeDefined()

      const retrieved = await db.health_metrics.get(result)
      expect(retrieved).toBeDefined()
      expect(retrieved?.type).toBe('weight')
      expect(retrieved?.value).toBe(70.5)
      expect(retrieved?._syncStatus).toBe('pending')
    })

    it('should update entity with version increment', async () => {
      const entity = await db.health_metrics.add({
        id: db.generateId(),
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _syncStatus: 'synced',
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric)

      await db.health_metrics.update(entity, {
        value: 71.0,
        _version: 2
      })

      const updated = await db.health_metrics.get(entity)
      expect(updated?.value).toBe(71.0)
      expect(updated?._version).toBe(2)
    })

    it('should soft delete entities', async () => {
      const entity = await db.health_metrics.add({
        id: db.generateId(),
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _syncStatus: 'synced',
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric)

      await db.health_metrics.update(entity, {
        _isDeleted: true
      })

      const deleted = await db.health_metrics.get(entity)
      expect(deleted?._isDeleted).toBe(true)
    })
  })

  describe('Storage Management', () => {
    it('should calculate storage statistics', async () => {
      // Add some test data
      await db.health_metrics.bulkAdd([
        {
          id: db.generateId(),
          userId: 'test-user',
          type: 'weight',
          value: 70.0,
          unit: 'kg',
          recordedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _syncStatus: 'synced',
          _version: 1,
          _isDeleted: false
        },
        {
          id: db.generateId(),
          userId: 'test-user',
          type: 'weight',
          value: 71.0,
          unit: 'kg',
          recordedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          _syncStatus: 'synced',
          _version: 1,
          _isDeleted: false
        }
      ] as OfflineHealthMetric[])

      const stats = await db.getStorageStats()

      expect(stats).toBeDefined()
      expect(stats.recordCounts.health_metrics).toBe(2)
      expect(stats.recordCounts.health_profile).toBe(0)
      expect(stats.syncStats).toBeDefined()
      expect(stats.syncStats.pendingChanges).toBeGreaterThanOrEqual(0)
    })

    it('should cleanup old data', async () => {
      const oldDate = new Date()
      oldDate.setDate(oldDate.getDate() - 400) // Very old

      await db.health_metrics.add({
        id: db.generateId(),
        userId: 'test-user',
        type: 'weight',
        value: 70.0,
        unit: 'kg',
        recordedAt: oldDate.toISOString(),
        createdAt: oldDate.toISOString(),
        updatedAt: oldDate.toISOString(),
        _syncStatus: 'synced',
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric)

      const initialCount = await db.health_metrics.count()
      expect(initialCount).toBe(1)

      const deletedCount = await db.cleanup(365) // 1 year
      expect(deletedCount).toBe(1)

      const finalCount = await db.health_metrics.count()
      expect(finalCount).toBe(0)
    })

    it('should export and import data', async () => {
      const testData = {
        id: db.generateId(),
        userId: 'test-user',
        type: 'weight' as const,
        value: 70.0,
        unit: 'kg' as const,
        recordedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _syncStatus: 'synced' as const,
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric

      await db.health_metrics.add(testData)

      const exportedData = await db.exportData(['health_metrics'])
      expect(exportedData.health_metrics).toHaveLength(1)
      expect(exportedData.health_metrics[0].value).toBe(70.0)

      // Clear and import
      await db.health_metrics.clear()
      expect(await db.health_metrics.count()).toBe(0)

      await db.importData(exportedData)
      expect(await db.health_metrics.count()).toBe(1)

      const imported = await db.health_metrics.toArray()
      expect(imported[0].value).toBe(70.0)
    })
  })

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      await db.close()

      // Attempting operations on closed database should not crash
      await expect(async () => {
        await db.health_metrics.count()
      }).rejects.toThrow()
    })

    it('should handle invalid data gracefully', async () => {
      // This should not crash the application
      await expect(async () => {
        await db.health_metrics.add({} as any)
      }).rejects.toThrow()
    })
  })

  describe('Sync Change Tracking', () => {
    it('should track sync changes on create', async () => {
      const initialChanges = await db.sync_changes.count()

      await db.health_metrics.add({
        id: db.generateId(),
        userId: 'test-user',
        type: 'weight',
        value: 70.0,
        unit: 'kg',
        recordedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _syncStatus: 'pending',
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric)

      const finalChanges = await db.sync_changes.count()
      expect(finalChanges).toBeGreaterThan(initialChanges)

      const changes = await db.sync_changes.toArray()
      const lastChange = changes[changes.length - 1]
      expect(lastChange.changeType).toBe('create')
      expect(lastChange.entityType).toBe('health_metrics')
    })

    it('should track sync changes on update', async () => {
      const entity = await db.health_metrics.add({
        id: db.generateId(),
        userId: 'test-user',
        type: 'weight',
        value: 70.0,
        unit: 'kg',
        recordedAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _syncStatus: 'synced',
        _version: 1,
        _isDeleted: false
      } as OfflineHealthMetric)

      const initialChanges = await db.sync_changes.count()

      await db.health_metrics.update(entity, { value: 71.0 })

      const finalChanges = await db.sync_changes.count()
      expect(finalChanges).toBeGreaterThan(initialChanges)

      const changes = await db.sync_changes.where('entityId').equals(entity.toString()).toArray()
      expect(changes.length).toBeGreaterThan(0)

      const updateChange = changes.find(c => c.changeType === 'update')
      expect(updateChange).toBeDefined()
      expect(updateChange?.data.value).toBe(71.0)
    })
  })
})