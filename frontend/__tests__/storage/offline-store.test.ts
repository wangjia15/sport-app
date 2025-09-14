// Tests for Offline Data Store

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals'
import {
  HealthMetricStore,
  HealthProfileStore,
  ExerciseSessionStore,
  OfflineStoreManager,
  offlineStore
} from '@/lib/storage/offline-store'
import { getDatabase, resetDatabase } from '@/lib/storage/indexeddb'
import type {
  OfflineHealthMetric,
  OfflineHealthProfile,
  OfflineExerciseSession,
  SyncStatus
} from '@/types/storage'

// Mock IndexedDB for testing
import 'fake-indexeddb/auto'

describe('OfflineStore', () => {
  beforeEach(async () => {
    resetDatabase()
    const db = getDatabase({ databaseName: 'test-offline-store' })
    await db.open()
  })

  afterEach(async () => {
    resetDatabase()
  })

  describe('HealthMetricStore', () => {
    let store: HealthMetricStore

    beforeEach(() => {
      store = new HealthMetricStore()
    })

    it('should create health metric with proper defaults', async () => {
      const metricData = {
        userId: 'test-user',
        type: 'weight' as const,
        value: 70.5,
        unit: 'kg' as const,
        recordedAt: new Date().toISOString()
      }

      const created = await store.create(metricData)

      expect(created.id).toBeDefined()
      expect(created.id).toMatch(/^offline_/)
      expect(created.createdAt).toBeDefined()
      expect(created.updatedAt).toBeDefined()
      expect(created._syncStatus).toBe('pending')
      expect(created._version).toBe(1)
      expect(created._isDeleted).toBe(false)
      expect(created.type).toBe('weight')
      expect(created.value).toBe(70.5)
    })

    it('should retrieve metric by ID', async () => {
      const metric = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      const retrieved = await store.get(metric.id)

      expect(retrieved).toBeDefined()
      expect(retrieved?.id).toBe(metric.id)
      expect(retrieved?.value).toBe(70.5)
    })

    it('should update metric and increment version', async () => {
      const metric = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      const updated = await store.update(metric.id, {
        value: 71.0,
        notes: 'After breakfast'
      })

      expect(updated.value).toBe(71.0)
      expect(updated.notes).toBe('After breakfast')
      expect(updated._version).toBe(2) // Incremented
      expect(updated._syncStatus).toBe('pending')
      expect(updated.updatedAt).not.toBe(metric.updatedAt)
    })

    it('should soft delete metric', async () => {
      const metric = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      await store.delete(metric.id)

      // Direct get should return undefined (filtered out)
      const deleted = await store.get(metric.id)
      expect(deleted).toBeUndefined()

      // But it still exists in database, just marked as deleted
      const db = getDatabase()
      const dbRecord = await db.health_metrics.get(metric.id)
      expect(dbRecord?._isDeleted).toBe(true)
    })

    it('should filter out deleted entities in getAll', async () => {
      const metric1 = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      const metric2 = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 71.0,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      let allMetrics = await store.getAll({ userId: 'test-user' })
      expect(allMetrics).toHaveLength(2)

      await store.delete(metric1.id)

      allMetrics = await store.getAll({ userId: 'test-user' })
      expect(allMetrics).toHaveLength(1)
      expect(allMetrics[0].id).toBe(metric2.id)
    })

    it('should get metrics by type', async () => {
      await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      await store.create({
        userId: 'test-user',
        type: 'heart_rate',
        value: 72,
        unit: 'bpm',
        recordedAt: new Date().toISOString()
      })

      const weightMetrics = await store.getByType('weight', 'test-user')
      expect(weightMetrics).toHaveLength(1)
      expect(weightMetrics[0].type).toBe('weight')

      const heartRateMetrics = await store.getByType('heart_rate', 'test-user')
      expect(heartRateMetrics).toHaveLength(1)
      expect(heartRateMetrics[0].type).toBe('heart_rate')
    })

    it('should get metrics by date range', async () => {
      const today = new Date()
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000)

      await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: yesterday.toISOString()
      })

      await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 71.0,
        unit: 'kg',
        recordedAt: today.toISOString()
      })

      const rangeMetrics = await store.getByDateRange(
        'test-user',
        yesterday.toISOString(),
        today.toISOString()
      )

      expect(rangeMetrics).toHaveLength(2)
    })

    it('should handle bulk operations', async () => {
      const metricsData = [
        {
          userId: 'test-user',
          type: 'weight' as const,
          value: 70.0,
          unit: 'kg' as const,
          recordedAt: new Date().toISOString()
        },
        {
          userId: 'test-user',
          type: 'weight' as const,
          value: 71.0,
          unit: 'kg' as const,
          recordedAt: new Date().toISOString()
        }
      ]

      const created = await store.bulkCreate(metricsData)

      expect(created).toHaveLength(2)
      expect(created[0].id).toBeDefined()
      expect(created[1].id).toBeDefined()
      expect(created[0].id).not.toBe(created[1].id)

      // Bulk update
      const updates = [
        { id: created[0].id, data: { value: 69.5 } },
        { id: created[1].id, data: { value: 70.5 } }
      ]

      const updated = await store.bulkUpdate(updates)
      expect(updated).toHaveLength(2)
      expect(updated[0].value).toBe(69.5)
      expect(updated[1].value).toBe(70.5)

      // Bulk delete
      await store.bulkDelete([created[0].id, created[1].id])

      const remaining = await store.getAll({ userId: 'test-user' })
      expect(remaining).toHaveLength(0)
    })

    it('should search metrics by text', async () => {
      await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString(),
        notes: 'Morning weight after exercise'
      })

      await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 71.0,
        unit: 'kg',
        recordedAt: new Date().toISOString(),
        notes: 'Evening weight before dinner'
      })

      const exerciseResults = await store.search('exercise', ['notes'])
      expect(exerciseResults).toHaveLength(1)
      expect(exerciseResults[0].notes).toContain('exercise')

      const weightResults = await store.search('weight', ['notes'])
      expect(weightResults).toHaveLength(2)
    })

    it('should track sync status', async () => {
      const metric = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      // Initially pending
      expect(metric._syncStatus).toBe('pending')

      // Mark as synced
      await store.markSynced(metric.id, { serverField: 'server-value' })

      const synced = await store.get(metric.id)
      expect(synced?._syncStatus).toBe('synced')
      expect(synced?._lastSyncAt).toBeDefined()
      expect((synced as any)?.serverField).toBe('server-value')

      // Mark as conflict
      await store.markConflict(metric.id)

      const conflicted = await store.get(metric.id)
      expect(conflicted?._syncStatus).toBe('conflict')
    })
  })

  describe('HealthProfileStore', () => {
    let store: HealthProfileStore

    beforeEach(() => {
      store = new HealthProfileStore()
    })

    it('should create and retrieve profile by user ID', async () => {
      const profile = await store.create({
        userId: 'test-user',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        height: 175,
        heightUnit: 'cm'
      })

      const retrieved = await store.getByUserId('test-user')
      expect(retrieved).toBeDefined()
      expect(retrieved?.userId).toBe('test-user')
      expect(retrieved?.height).toBe(175)
    })

    it('should return only one profile per user', async () => {
      await store.create({
        userId: 'test-user',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        height: 175,
        heightUnit: 'cm'
      })

      // Second profile for same user - should still return first one
      await store.create({
        userId: 'test-user',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        height: 180,
        heightUnit: 'cm'
      })

      const profile = await store.getByUserId('test-user')
      expect(profile).toBeDefined()
      // Should return the first one created
      expect(profile?.height).toBe(175)
    })
  })

  describe('ExerciseSessionStore', () => {
    let store: ExerciseSessionStore

    beforeEach(() => {
      store = new ExerciseSessionStore()
    })

    it('should get sessions by date range', async () => {
      const today = new Date().toISOString().split('T')[0]
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

      await store.create({
        userId: 'test-user',
        name: 'Workout 1',
        date: yesterday,
        startTime: '09:00',
        status: 'completed',
        exerciseLogs: []
      })

      await store.create({
        userId: 'test-user',
        name: 'Workout 2',
        date: today,
        startTime: '10:00',
        status: 'completed',
        exerciseLogs: []
      })

      const sessions = await store.getByDateRange('test-user', yesterday, today)
      expect(sessions).toHaveLength(2)
    })

    it('should get sessions by status', async () => {
      await store.create({
        userId: 'test-user',
        name: 'Active Workout',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        status: 'in_progress',
        exerciseLogs: []
      })

      await store.create({
        userId: 'test-user',
        name: 'Completed Workout',
        date: new Date().toISOString().split('T')[0],
        startTime: '10:00',
        status: 'completed',
        exerciseLogs: []
      })

      const activeSessions = await store.getByStatus('test-user', 'in_progress')
      expect(activeSessions).toHaveLength(1)
      expect(activeSessions[0].name).toBe('Active Workout')

      const completedSessions = await store.getByStatus('test-user', 'completed')
      expect(completedSessions).toHaveLength(1)
      expect(completedSessions[0].name).toBe('Completed Workout')
    })
  })

  describe('OfflineStoreManager', () => {
    it('should provide access to all stores', () => {
      expect(offlineStore.healthMetrics).toBeInstanceOf(HealthMetricStore)
      expect(offlineStore.healthProfile).toBeInstanceOf(HealthProfileStore)
      expect(offlineStore.exerciseSessions).toBeInstanceOf(ExerciseSessionStore)
      expect(offlineStore.healthGoals).toBeDefined()
      expect(offlineStore.healthEvents).toBeDefined()
      expect(offlineStore.exerciseTypes).toBeDefined()
      expect(offlineStore.exerciseLogs).toBeDefined()
      expect(offlineStore.exerciseSets).toBeDefined()
      expect(offlineStore.userProfile).toBeDefined()
    })

    it('should get storage statistics', async () => {
      // Add some test data
      await offlineStore.healthMetrics.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      const stats = await offlineStore.getStorageStats()

      expect(stats).toBeDefined()
      expect(stats.recordCounts).toBeDefined()
      expect(stats.recordCounts.health_metrics).toBeGreaterThan(0)
      expect(stats.syncStats).toBeDefined()
    })

    it('should export and import data', async () => {
      // Add test data
      await offlineStore.healthMetrics.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      await offlineStore.healthProfile.create({
        userId: 'test-user',
        height: 175,
        heightUnit: 'cm'
      })

      // Export
      const exportedData = await offlineStore.exportData(['health_metrics', 'health_profile'])

      expect(exportedData.health_metrics).toHaveLength(1)
      expect(exportedData.health_profile).toHaveLength(1)

      // Clear data
      await offlineStore.resetAll()

      let metrics = await offlineStore.healthMetrics.getAll()
      let profiles = await offlineStore.healthProfile.getAll()
      expect(metrics).toHaveLength(0)
      expect(profiles).toHaveLength(0)

      // Import
      await offlineStore.importData(exportedData)

      metrics = await offlineStore.healthMetrics.getAll()
      profiles = await offlineStore.healthProfile.getAll()
      expect(metrics).toHaveLength(1)
      expect(profiles).toHaveLength(1)
      expect(metrics[0].value).toBe(70.5)
      expect(profiles[0].height).toBe(175)
    })

    it('should handle cleanup', async () => {
      // Add old data
      const oldDate = new Date()
      oldDate.setDate(oldDate.getDate() - 400) // Very old

      const db = getDatabase()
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

      const initialCount = await offlineStore.healthMetrics.count()
      expect(initialCount).toBe(1)

      const deletedCount = await offlineStore.cleanup(365) // 1 year
      expect(deletedCount).toBeGreaterThan(0)

      const finalCount = await offlineStore.healthMetrics.count()
      expect(finalCount).toBe(0)
    })
  })

  describe('Error Handling', () => {
    let store: HealthMetricStore

    beforeEach(() => {
      store = new HealthMetricStore()
    })

    it('should handle entity not found', async () => {
      const result = await store.get('non-existent-id')
      expect(result).toBeUndefined()
    })

    it('should handle invalid updates', async () => {
      await expect(store.update('non-existent-id', { value: 100 }))
        .rejects.toThrow()
    })

    it('should validate required fields', async () => {
      await expect(store.create({} as any))
        .rejects.toThrow()
    })

    it('should handle bulk operation failures gracefully', async () => {
      // Create valid metric first
      const validMetric = await store.create({
        userId: 'test-user',
        type: 'weight',
        value: 70.5,
        unit: 'kg',
        recordedAt: new Date().toISOString()
      })

      // Try bulk update with invalid ID
      const updates = [
        { id: validMetric.id, data: { value: 71.0 } },
        { id: 'invalid-id', data: { value: 72.0 } }
      ]

      // Should not throw, but should return only successful updates
      const results = await store.bulkUpdate(updates)
      expect(results).toHaveLength(1)
      expect(results[0].value).toBe(71.0)
    })
  })
})