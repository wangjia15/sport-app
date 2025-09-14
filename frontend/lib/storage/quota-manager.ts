// Storage Quota Management and Cleanup Strategies

import type {
  StorageStats,
  StorageEntityType,
  StorageError,
  StorageErrorCode,
  StorageEvent,
  SyncMetadata
} from '@/types/storage'

import { getDatabase, SportAppDatabase } from './indexeddb'
import { offlineStore } from './offline-store'

export interface QuotaManagementConfig {
  maxStorageSize: number // in bytes
  warningThreshold: 0.8 // 80% of quota
  criticalThreshold: 0.9 // 90% of quota
  cleanupStrategies: CleanupStrategy[]
  autoCleanup: boolean
  compressionEnabled: boolean
}

export interface CleanupStrategy {
  name: string
  priority: number // 1 = highest priority
  enabled: boolean
  ageDays?: number
  entityTypes?: StorageEntityType[]
  condition?: (stats: StorageStats) => boolean
  action: (manager: QuotaManager) => Promise<number> // returns bytes freed
}

export interface QuotaStatus {
  total: number
  used: number
  available: number
  percentage: number
  status: 'ok' | 'warning' | 'critical' | 'full'
  needsCleanup: boolean
}

// Default cleanup strategies
const DEFAULT_CLEANUP_STRATEGIES: CleanupStrategy[] = [
  {
    name: 'old_sync_changes',
    priority: 1,
    enabled: true,
    ageDays: 7,
    condition: (stats) => stats.syncStats.pendingChanges > 1000,
    action: async (manager) => {
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - 7)
      const db = getDatabase()
      const deleted = await db.sync_changes
        .where('timestamp')
        .below(cutoff.toISOString())
        .delete()
      return deleted * 100 // Estimate bytes per record
    }
  },
  {
    name: 'old_health_metrics',
    priority: 2,
    enabled: true,
    ageDays: 365, // Keep 1 year of health data
    entityTypes: ['health_metrics'],
    action: async (manager) => {
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - 365)
      const db = getDatabase()

      // Get old records first to estimate size
      const oldRecords = await db.health_metrics
        .where('createdAt')
        .below(cutoff.toISOString())
        .toArray()

      const estimatedSize = oldRecords.reduce((size, record) =>
        size + JSON.stringify(record).length, 0)

      // Delete old records
      await db.health_metrics
        .where('createdAt')
        .below(cutoff.toISOString())
        .delete()

      return estimatedSize
    }
  },
  {
    name: 'old_exercise_sessions',
    priority: 3,
    enabled: true,
    ageDays: 180, // Keep 6 months of exercise data
    entityTypes: ['exercise_sessions', 'exercise_logs', 'exercise_sets'],
    action: async (manager) => {
      const cutoff = new Date()
      cutoff.setDate(cutoff.getDate() - 180)
      const db = getDatabase()

      let freedBytes = 0

      // Get old sessions and estimate size
      const oldSessions = await db.exercise_sessions
        .where('createdAt')
        .below(cutoff.toISOString())
        .toArray()

      // Calculate size and cascade delete related data
      for (const session of oldSessions) {
        // Get related logs and sets
        const logs = await db.exercise_logs
          .where('sessionId')
          .equals(session.id)
          .toArray()

        for (const log of logs) {
          const sets = await db.exercise_sets
            .where('exerciseLogId')
            .equals(log.id)
            .toArray()

          freedBytes += sets.reduce((size, set) =>
            size + JSON.stringify(set).length, 0)

          await db.exercise_sets
            .where('exerciseLogId')
            .equals(log.id)
            .delete()
        }

        freedBytes += logs.reduce((size, log) =>
          size + JSON.stringify(log).length, 0)

        await db.exercise_logs
          .where('sessionId')
          .equals(session.id)
          .delete()

        freedBytes += JSON.stringify(session).length
      }

      await db.exercise_sessions
        .where('createdAt')
        .below(cutoff.toISOString())
        .delete()

      return freedBytes
    }
  },
  {
    name: 'duplicate_health_metrics',
    priority: 4,
    enabled: true,
    entityTypes: ['health_metrics'],
    condition: (stats) => stats.recordCounts.health_metrics > 10000,
    action: async (manager) => {
      const db = getDatabase()
      let freedBytes = 0

      // Find and remove duplicate metrics (same type, user, and day)
      const metrics = await db.health_metrics.orderBy('recordedAt').toArray()
      const seenKeys = new Set<string>()
      const duplicates: string[] = []

      for (const metric of metrics) {
        const key = `${metric.userId}-${metric.type}-${metric.recordedAt.split('T')[0]}`
        if (seenKeys.has(key)) {
          duplicates.push(metric.id)
          freedBytes += JSON.stringify(metric).length
        } else {
          seenKeys.add(key)
        }
      }

      // Delete duplicates
      for (const id of duplicates) {
        await db.health_metrics.delete(id)
      }

      return freedBytes
    }
  },
  {
    name: 'compress_large_notes',
    priority: 5,
    enabled: true,
    condition: (stats) => stats.usedSize > stats.totalSize * 0.7,
    action: async (manager) => {
      // This would implement compression for large text fields
      // For now, just return estimated savings
      return 0 // Would need actual compression implementation
    }
  }
]

export class QuotaManager {
  private db: SportAppDatabase
  private config: QuotaManagementConfig
  private eventListeners: ((event: StorageEvent) => void)[] = []

  constructor(config: Partial<QuotaManagementConfig> = {}) {
    this.db = getDatabase()
    this.config = {
      maxStorageSize: 500 * 1024 * 1024, // 500MB
      warningThreshold: 0.8,
      criticalThreshold: 0.9,
      cleanupStrategies: DEFAULT_CLEANUP_STRATEGIES,
      autoCleanup: true,
      compressionEnabled: false,
      ...config
    }

    // Setup periodic quota checks
    if (this.config.autoCleanup) {
      this.startPeriodicCleanup()
    }
  }

  async getQuotaStatus(): Promise<QuotaStatus> {
    try {
      let total = this.config.maxStorageSize
      let used = 0

      // Try to get actual browser storage quota
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate()
        total = estimate.quota || total
        used = estimate.usage || 0
      } else {
        // Fallback: estimate from IndexedDB
        const stats = await this.estimateIndexedDBUsage()
        used = stats.estimatedSize
      }

      const available = total - used
      const percentage = used / total

      let status: QuotaStatus['status'] = 'ok'
      if (percentage >= this.config.criticalThreshold) {
        status = 'critical'
      } else if (percentage >= this.config.warningThreshold) {
        status = 'warning'
      }

      if (available < 10 * 1024 * 1024) { // Less than 10MB
        status = 'full'
      }

      return {
        total,
        used,
        available,
        percentage,
        status,
        needsCleanup: status === 'critical' || status === 'full'
      }
    } catch (error) {
      console.error('Failed to get quota status:', error)
      throw new StorageError('Failed to get storage quota status', StorageErrorCode.QUOTA_EXCEEDED)
    }
  }

  async checkQuotaAndCleanup(): Promise<{ quotaStatus: QuotaStatus, cleanedUp: boolean, bytesFreed: number }> {
    const quotaStatus = await this.getQuotaStatus()
    let cleanedUp = false
    let bytesFreed = 0

    if (quotaStatus.needsCleanup || quotaStatus.status === 'warning') {
      console.log('Storage quota needs attention:', quotaStatus)

      this.emitEvent({
        type: quotaStatus.status === 'critical' || quotaStatus.status === 'full'
          ? 'quota_exceeded'
          : 'storage_full',
        data: quotaStatus,
        timestamp: new Date().toISOString()
      })

      bytesFreed = await this.runCleanupStrategies(quotaStatus)
      cleanedUp = bytesFreed > 0
    }

    return { quotaStatus, cleanedUp, bytesFreed }
  }

  async runCleanupStrategies(quotaStatus?: QuotaStatus): Promise<number> {
    if (!quotaStatus) {
      quotaStatus = await this.getQuotaStatus()
    }

    const stats = await offlineStore.getStorageStats()
    let totalBytesFreed = 0

    // Sort strategies by priority
    const enabledStrategies = this.config.cleanupStrategies
      .filter(strategy => strategy.enabled)
      .sort((a, b) => a.priority - b.priority)

    console.log(`Running ${enabledStrategies.length} cleanup strategies`)

    for (const strategy of enabledStrategies) {
      try {
        // Check if strategy condition is met
        if (strategy.condition && !strategy.condition(stats)) {
          console.log(`Skipping strategy '${strategy.name}' - condition not met`)
          continue
        }

        console.log(`Running cleanup strategy: ${strategy.name}`)
        const bytesFreed = await strategy.action(this)

        if (bytesFreed > 0) {
          totalBytesFreed += bytesFreed
          console.log(`Strategy '${strategy.name}' freed ${this.formatBytes(bytesFreed)}`)
        }

        // Check if we've freed enough space
        const newQuotaStatus = await this.getQuotaStatus()
        if (newQuotaStatus.status === 'ok') {
          console.log('Cleanup successful - quota status is now OK')
          break
        }

      } catch (error) {
        console.error(`Cleanup strategy '${strategy.name}' failed:`, error)
      }
    }

    if (totalBytesFreed > 0) {
      console.log(`Total storage freed: ${this.formatBytes(totalBytesFreed)}`)

      // Vacuum the database to reclaim space
      await this.db.vacuum()
    }

    return totalBytesFreed
  }

  async addCustomCleanupStrategy(strategy: CleanupStrategy): Promise<void> {
    this.config.cleanupStrategies.push(strategy)

    // Re-sort by priority
    this.config.cleanupStrategies.sort((a, b) => a.priority - b.priority)
  }

  async removeCleanupStrategy(name: string): Promise<boolean> {
    const index = this.config.cleanupStrategies.findIndex(s => s.name === name)
    if (index >= 0) {
      this.config.cleanupStrategies.splice(index, 1)
      return true
    }
    return false
  }

  async enableStrategy(name: string): Promise<boolean> {
    const strategy = this.config.cleanupStrategies.find(s => s.name === name)
    if (strategy) {
      strategy.enabled = true
      return true
    }
    return false
  }

  async disableStrategy(name: string): Promise<boolean> {
    const strategy = this.config.cleanupStrategies.find(s => s.name === name)
    if (strategy) {
      strategy.enabled = false
      return true
    }
    return false
  }

  private async estimateIndexedDBUsage(): Promise<{ estimatedSize: number, recordCounts: Record<StorageEntityType, number> }> {
    const recordCounts: Record<StorageEntityType, number> = {
      health_metrics: await this.db.health_metrics.count(),
      health_profile: await this.db.health_profile.count(),
      health_goals: await this.db.health_goals.count(),
      health_events: await this.db.health_events.count(),
      exercise_sessions: await this.db.exercise_sessions.count(),
      exercise_types: await this.db.exercise_types.count(),
      exercise_logs: await this.db.exercise_logs.count(),
      exercise_sets: await this.db.exercise_sets.count(),
      user_profile: await this.db.user_profile.count()
    }

    // Estimate size based on sampling
    let estimatedSize = 0

    // Sample a few records from each table to estimate average size
    const sampleSize = 10

    for (const [entityType, count] of Object.entries(recordCounts)) {
      if (count > 0) {
        const table = this.db[entityType as StorageEntityType]
        const sample = await table.limit(Math.min(sampleSize, count)).toArray()

        if (sample.length > 0) {
          const avgSize = sample.reduce((total, record) =>
            total + JSON.stringify(record).length, 0) / sample.length

          estimatedSize += avgSize * count
        }
      }
    }

    // Add overhead for indexes and metadata (roughly 30%)
    estimatedSize *= 1.3

    return { estimatedSize, recordCounts }
  }

  private startPeriodicCleanup(): void {
    // Check quota every 5 minutes
    setInterval(async () => {
      try {
        await this.checkQuotaAndCleanup()
      } catch (error) {
        console.error('Periodic cleanup failed:', error)
      }
    }, 5 * 60 * 1000)

    // Also check when the page becomes visible
    document.addEventListener('visibilitychange', async () => {
      if (!document.hidden) {
        try {
          await this.checkQuotaAndCleanup()
        } catch (error) {
          console.error('Visibility cleanup failed:', error)
        }
      }
    })
  }

  private formatBytes(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB']
    let size = bytes
    let unitIndex = 0

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024
      unitIndex++
    }

    return `${size.toFixed(1)} ${units[unitIndex]}`
  }

  addEventListener(callback: (event: StorageEvent) => void): void {
    this.eventListeners.push(callback)
  }

  removeEventListener(callback: (event: StorageEvent) => void): void {
    const index = this.eventListeners.indexOf(callback)
    if (index > -1) {
      this.eventListeners.splice(index, 1)
    }
  }

  private emitEvent(event: StorageEvent): void {
    this.eventListeners.forEach(callback => {
      try {
        callback(event)
      } catch (error) {
        console.error('Error in quota manager event listener:', error)
      }
    })
  }

  // Compression utilities (placeholder for future implementation)
  async compressData(data: string): Promise<string> {
    if (!this.config.compressionEnabled) {
      return data
    }

    // Placeholder - would implement actual compression
    // Could use libraries like pako for gzip compression
    return data
  }

  async decompressData(compressedData: string): Promise<string> {
    if (!this.config.compressionEnabled) {
      return compressedData
    }

    // Placeholder - would implement actual decompression
    return compressedData
  }

  // Utilities for manual management
  async forceCleanup(): Promise<number> {
    return this.runCleanupStrategies()
  }

  async getCleanupStrategies(): Promise<CleanupStrategy[]> {
    return [...this.config.cleanupStrategies]
  }

  async updateConfig(updates: Partial<QuotaManagementConfig>): Promise<void> {
    this.config = { ...this.config, ...updates }
  }

  getConfig(): QuotaManagementConfig {
    return { ...this.config }
  }
}

// Export singleton instance
export const quotaManager = new QuotaManager()

// Hook for React components to use quota management
export function useQuotaManager() {
  return {
    getStatus: () => quotaManager.getQuotaStatus(),
    cleanup: () => quotaManager.forceCleanup(),
    checkAndCleanup: () => quotaManager.checkQuotaAndCleanup(),
    getStrategies: () => quotaManager.getCleanupStrategies(),
    enableStrategy: (name: string) => quotaManager.enableStrategy(name),
    disableStrategy: (name: string) => quotaManager.disableStrategy(name)
  }
}