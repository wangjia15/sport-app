// Conflict Resolver for Data Synchronization Edge Cases

import type {
  ConflictInfo,
  ConflictResolutionStrategy,
  OfflineEntity,
  StorageEntityType,
  StorageError,
  StorageErrorCode,
  OfflineHealthMetric,
  OfflineHealthProfile,
  OfflineHealthGoal,
  OfflineHealthEvent,
  OfflineExerciseSession,
  OfflineExerciseType,
  OfflineExerciseLog,
  OfflineExerciseSet,
  OfflineUserProfile
} from '@/types/storage'

import { OfflineStoreManager } from './offline-store'

export interface ConflictResolutionResult {
  success: boolean
  resolvedEntity?: OfflineEntity
  strategy: ConflictResolutionStrategy
  error?: string
}

// Type-specific merge strategies
interface FieldMergeStrategy {
  clientWins: string[]
  serverWins: string[]
  newer: string[]
  merge: string[]
  custom?: (clientValue: any, serverValue: any, field: string) => any
}

// Entity-specific merge strategies
const MERGE_STRATEGIES: Record<StorageEntityType, FieldMergeStrategy> = {
  health_metrics: {
    clientWins: ['notes'], // User notes should be preserved
    serverWins: ['id', 'userId'], // Server controls identity
    newer: ['value', 'systolic', 'diastolic', 'sleepQuality'], // Newer measurement wins
    merge: [], // No fields need complex merging
    custom: (clientValue, serverValue, field) => {
      // Custom logic for specific fields if needed
      if (field === 'recordedAt') {
        // For recorded time, prefer the client's time if within reasonable bounds
        const clientTime = new Date(clientValue).getTime()
        const serverTime = new Date(serverValue).getTime()
        const timeDiff = Math.abs(clientTime - serverTime)

        // If times are within 1 hour, prefer client time (user knows when they recorded)
        return timeDiff < 3600000 ? clientValue : serverValue
      }
      return serverValue
    }
  },

  health_profile: {
    clientWins: ['emergencyContact', 'preferences'], // Personal preferences stay with client
    serverWins: ['id', 'userId'],
    newer: ['height', 'activityLevel', 'medicalConditions', 'medications', 'allergies'],
    merge: [],
    custom: (clientValue, serverValue, field) => {
      if (field === 'dateOfBirth' || field === 'gender') {
        // These shouldn't change often - prefer server if different
        return serverValue
      }
      return serverValue
    }
  },

  health_goals: {
    clientWins: ['notes'], // User's personal notes
    serverWins: ['id', 'userId'],
    newer: ['status', 'progress', 'currentValue'], // Most recent progress
    merge: ['targetValue'], // Could be updated by both user and system
    custom: (clientValue, serverValue, field) => {
      if (field === 'targetValue') {
        // If both changed the target, prefer the one that's more recent based on updatedAt
        return serverValue // This will be handled by the newer strategy in practice
      }
      return serverValue
    }
  },

  health_events: {
    clientWins: ['notes', 'location'], // User-specific details
    serverWins: ['id', 'userId', 'provider'], // Healthcare provider info from server
    newer: ['date', 'time', 'title', 'description'], // Most recent scheduling
    merge: ['reminders'], // Both client and server might add reminders
    custom: (clientValue, serverValue, field) => {
      if (field === 'reminders' && Array.isArray(clientValue) && Array.isArray(serverValue)) {
        // Merge reminder arrays, removing duplicates
        const allReminders = [...clientValue, ...serverValue]
        const uniqueReminders = allReminders.filter((reminder, index, array) =>
          array.findIndex(r => r.datetime === reminder.datetime) === index
        )
        return uniqueReminders
      }
      return serverValue
    }
  },

  exercise_sessions: {
    clientWins: ['notes', 'location'], // User's personal details
    serverWins: ['id', 'userId'],
    newer: ['name', 'date', 'startTime', 'endTime', 'status'], // Most recent session details
    merge: ['duration'], // Could be calculated differently
    custom: (clientValue, serverValue, field) => {
      if (field === 'duration') {
        // Prefer calculated duration from endTime - startTime if available
        return Math.max(clientValue || 0, serverValue || 0)
      }
      return serverValue
    }
  },

  exercise_types: {
    clientWins: ['isCustom', 'notes'], // User customizations
    serverWins: ['id'],
    newer: ['name', 'description', 'instructions'], // Most recent updates
    merge: ['muscleGroups', 'equipment'], // Could be enhanced by both
    custom: (clientValue, serverValue, field) => {
      if ((field === 'muscleGroups' || field === 'equipment') && Array.isArray(clientValue) && Array.isArray(serverValue)) {
        // Merge arrays, removing duplicates
        return [...new Set([...clientValue, ...serverValue])]
      }
      return serverValue
    }
  },

  exercise_logs: {
    clientWins: ['notes'], // User's workout notes
    serverWins: ['id', 'sessionId', 'exerciseTypeId'],
    newer: [], // Most fields are relationship IDs
    merge: ['restTime'], // Could be updated by both
    custom: (clientValue, serverValue, field) => {
      if (field === 'restTime') {
        // Prefer user-set rest time over calculated
        return clientValue || serverValue
      }
      return serverValue
    }
  },

  exercise_sets: {
    clientWins: ['notes'], // User's set notes
    serverWins: ['id', 'exerciseLogId'],
    newer: ['reps', 'weight', 'duration', 'distance', 'completed'], // Most recent performance
    merge: ['restTime'],
    custom: (clientValue, serverValue, field) => {
      if (field === 'completed') {
        // If either says completed, it's completed
        return clientValue || serverValue
      }
      return serverValue
    }
  },

  user_profile: {
    clientWins: ['preferences'], // User preferences always client wins
    serverWins: ['id', 'userId', 'email'],
    newer: ['name', 'emailVerified'],
    merge: [],
    custom: (clientValue, serverValue, field) => {
      return serverValue
    }
  }
}

export class ConflictResolver {

  async resolveConflict(
    conflict: ConflictInfo,
    store: OfflineStoreManager,
    strategy?: ConflictResolutionStrategy
  ): Promise<ConflictResolutionResult> {

    const resolvedStrategy = strategy || this.determineStrategy(conflict)

    try {
      const result = await this.executeResolutionStrategy(conflict, store, resolvedStrategy)

      console.log(`Conflict resolved for ${conflict.entityType}/${conflict.entityId} using ${resolvedStrategy}`)

      return {
        success: true,
        resolvedEntity: result,
        strategy: resolvedStrategy
      }

    } catch (error) {
      console.error('Conflict resolution failed:', error)

      return {
        success: false,
        strategy: resolvedStrategy,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  private determineStrategy(conflict: ConflictInfo): ConflictResolutionStrategy {
    // Default strategy based on conflict type and entity type
    switch (conflict.conflictType) {
      case 'delete_update':
        // Server deleted but client updated - prefer server deletion
        return 'server_wins'

      case 'update_delete':
        // Client deleted but server updated - prefer client deletion
        return 'client_wins'

      case 'update_update':
        // Both updated - use merge strategy for most entities
        if (this.canMerge(conflict.entityType)) {
          return 'merge'
        }

        // For entities that can't merge well, prefer newer
        const clientTime = new Date(conflict.lastModifiedClient).getTime()
        const serverTime = new Date(conflict.lastModifiedServer).getTime()

        return serverTime > clientTime ? 'server_wins' : 'client_wins'

      default:
        return 'merge'
    }
  }

  private canMerge(entityType: StorageEntityType): boolean {
    // Check if entity type supports merging
    const strategy = MERGE_STRATEGIES[entityType]
    return strategy && (
      strategy.merge.length > 0 ||
      strategy.custom !== undefined ||
      strategy.clientWins.length > 0 ||
      strategy.newer.length > 0
    )
  }

  private async executeResolutionStrategy(
    conflict: ConflictInfo,
    store: OfflineStoreManager,
    strategy: ConflictResolutionStrategy
  ): Promise<OfflineEntity> {

    const entityStore = this.getStoreForEntity(conflict.entityType, store)

    switch (strategy) {
      case 'client_wins':
        return this.resolveClientWins(conflict, entityStore)

      case 'server_wins':
        return this.resolveServerWins(conflict, entityStore)

      case 'merge':
        return this.resolveMerge(conflict, entityStore)

      case 'manual':
        // For manual resolution, we just mark it as conflict and let user decide
        throw new Error('Manual resolution required')

      default:
        throw new Error(`Unknown resolution strategy: ${strategy}`)
    }
  }

  private async resolveClientWins(conflict: ConflictInfo, entityStore: any): Promise<OfflineEntity> {
    // Client data wins - mark as synced and keep client data
    const clientEntity = conflict.clientData as OfflineEntity

    await entityStore.markSynced(clientEntity.id, {
      _syncStatus: 'synced',
      _lastSyncAt: new Date().toISOString()
    })

    return clientEntity
  }

  private async resolveServerWins(conflict: ConflictInfo, entityStore: any): Promise<OfflineEntity> {
    // Server data wins - replace client data with server data
    const serverEntity = conflict.serverData
    const now = new Date().toISOString()

    const resolvedEntity = {
      ...serverEntity,
      _syncStatus: 'synced',
      _lastSyncAt: now,
      _version: (conflict.clientData._version || 1) + 1
    } as OfflineEntity

    await entityStore.update(conflict.entityId, resolvedEntity)

    return resolvedEntity
  }

  private async resolveMerge(conflict: ConflictInfo, entityStore: any): Promise<OfflineEntity> {
    // Merge client and server data using entity-specific strategies
    const mergeStrategy = MERGE_STRATEGIES[conflict.entityType]
    const clientData = conflict.clientData as OfflineEntity
    const serverData = conflict.serverData
    const now = new Date().toISOString()

    const mergedEntity = { ...clientData } // Start with client data

    // Apply merge strategy for each field
    for (const [field, value] of Object.entries(serverData)) {
      if (field.startsWith('_') && field !== '_version') {
        // Skip internal fields except version
        continue
      }

      const clientValue = (clientData as any)[field]
      const serverValue = value

      if (mergeStrategy.serverWins.includes(field)) {
        (mergedEntity as any)[field] = serverValue
      } else if (mergeStrategy.clientWins.includes(field)) {
        (mergedEntity as any)[field] = clientValue
      } else if (mergeStrategy.newer.includes(field)) {
        // Use the value from the more recently updated entity
        const clientTime = new Date(conflict.lastModifiedClient).getTime()
        const serverTime = new Date(conflict.lastModifiedServer).getTime()
        (mergedEntity as any)[field] = serverTime > clientTime ? serverValue : clientValue
      } else if (mergeStrategy.merge.includes(field)) {
        // Use custom merge logic
        (mergedEntity as any)[field] = this.mergeFieldValues(clientValue, serverValue, field, conflict.entityType)
      } else if (mergeStrategy.custom) {
        // Use custom resolution function
        (mergedEntity as any)[field] = mergeStrategy.custom(clientValue, serverValue, field)
      } else {
        // Default to server value
        (mergedEntity as any)[field] = serverValue
      }
    }

    // Update sync metadata
    mergedEntity._syncStatus = 'synced'
    mergedEntity._lastSyncAt = now
    mergedEntity._version = Math.max(clientData._version || 1, serverData._version || 1) + 1
    mergedEntity.updatedAt = now

    await entityStore.update(conflict.entityId, mergedEntity)

    return mergedEntity
  }

  private mergeFieldValues(clientValue: any, serverValue: any, field: string, entityType: StorageEntityType): any {
    // Default merge logic for common field types

    if (Array.isArray(clientValue) && Array.isArray(serverValue)) {
      // Merge arrays, removing duplicates
      return [...new Set([...clientValue, ...serverValue])]
    }

    if (typeof clientValue === 'number' && typeof serverValue === 'number') {
      // For numeric values, use the larger one (assumes progress/improvement)
      return Math.max(clientValue, serverValue)
    }

    if (typeof clientValue === 'string' && typeof serverValue === 'string') {
      // For strings, prefer non-empty values, or concatenate if both have content
      if (!clientValue) return serverValue
      if (!serverValue) return clientValue

      // If they're different, prefer server (more authoritative)
      return serverValue
    }

    // Default to server value
    return serverValue
  }

  private getStoreForEntity(entityType: StorageEntityType, store: OfflineStoreManager) {
    switch (entityType) {
      case 'health_metrics':
        return store.healthMetrics
      case 'health_profile':
        return store.healthProfile
      case 'health_goals':
        return store.healthGoals
      case 'health_events':
        return store.healthEvents
      case 'exercise_sessions':
        return store.exerciseSessions
      case 'exercise_types':
        return store.exerciseTypes
      case 'exercise_logs':
        return store.exerciseLogs
      case 'exercise_sets':
        return store.exerciseSets
      case 'user_profile':
        return store.userProfile
      default:
        throw new Error(`Unknown entity type: ${entityType}`)
    }
  }

  // Utility methods for conflict analysis
  analyzeConflict(conflict: ConflictInfo): {
    severity: 'low' | 'medium' | 'high'
    recommendation: ConflictResolutionStrategy
    reason: string
    affectedFields: string[]
  } {
    const clientData = conflict.clientData
    const serverData = conflict.serverData
    const affectedFields: string[] = []

    // Find fields that differ
    for (const [field, serverValue] of Object.entries(serverData)) {
      const clientValue = (clientData as any)[field]
      if (JSON.stringify(clientValue) !== JSON.stringify(serverValue)) {
        affectedFields.push(field)
      }
    }

    // Determine severity based on conflict type and affected fields
    let severity: 'low' | 'medium' | 'high' = 'low'
    let recommendation: ConflictResolutionStrategy = 'merge'
    let reason = 'Standard field differences'

    if (conflict.conflictType === 'delete_update' || conflict.conflictType === 'update_delete') {
      severity = 'high'
      recommendation = 'manual'
      reason = 'Deletion conflict requires user decision'
    } else if (affectedFields.some(field => ['id', 'userId'].includes(field))) {
      severity = 'high'
      recommendation = 'server_wins'
      reason = 'Identity fields conflict - server authoritative'
    } else if (affectedFields.length > 5) {
      severity = 'medium'
      reason = 'Many fields affected'
    }

    return {
      severity,
      recommendation,
      reason,
      affectedFields
    }
  }

  // Batch conflict resolution
  async resolveConflicts(
    conflicts: ConflictInfo[],
    store: OfflineStoreManager,
    strategy?: ConflictResolutionStrategy
  ): Promise<ConflictResolutionResult[]> {

    const results: ConflictResolutionResult[] = []

    // Sort conflicts by severity (high priority first)
    const sortedConflicts = conflicts.sort((a, b) => {
      const analysisA = this.analyzeConflict(a)
      const analysisB = this.analyzeConflict(b)

      const severityOrder = { high: 3, medium: 2, low: 1 }
      return severityOrder[analysisB.severity] - severityOrder[analysisA.severity]
    })

    for (const conflict of sortedConflicts) {
      try {
        const result = await this.resolveConflict(conflict, store, strategy)
        results.push(result)

        // Small delay to prevent overwhelming the system
        await new Promise(resolve => setTimeout(resolve, 10))

      } catch (error) {
        console.error('Failed to resolve conflict:', conflict.entityId, error)
        results.push({
          success: false,
          strategy: strategy || 'merge',
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return results
  }

  // Conflict prevention
  shouldPreventConflict(
    entityType: StorageEntityType,
    clientData: OfflineEntity,
    serverData: any
  ): boolean {
    // Check if this type of conflict can be automatically prevented
    const timeDiff = Math.abs(
      new Date(clientData.updatedAt).getTime() -
      new Date(serverData.updatedAt).getTime()
    )

    // If changes are within 1 minute, likely the same operation - no conflict
    return timeDiff < 60000
  }
}

// Export singleton instance
export const conflictResolver = new ConflictResolver()