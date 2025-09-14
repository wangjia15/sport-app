// Storage Type Definitions for Offline-First Sport App

import type {
  HealthMetric,
  HealthProfile,
  HealthGoal,
  HealthEvent,
  MetricType,
  GoalStatus
} from './health'
import type {
  ExerciseSession,
  ExerciseType,
  ExerciseLog,
  ExerciseSet,
  SessionStatus,
  ExerciseCategory
} from './exercise'

// Sync Status Types
export type SyncStatus = 'synced' | 'pending' | 'conflict' | 'failed'
export type ChangeType = 'create' | 'update' | 'delete'
export type ConflictResolutionStrategy = 'server_wins' | 'client_wins' | 'merge' | 'manual'

// Base Offline Entity Interface
export interface OfflineEntity {
  id: string
  userId: string
  createdAt: string
  updatedAt: string
  _syncStatus: SyncStatus
  _lastSyncAt?: string
  _version: number
  _isDeleted?: boolean
}

// Offline Health Types
export interface OfflineHealthMetric extends Omit<HealthMetric, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, OfflineEntity {}
export interface OfflineHealthProfile extends Omit<HealthProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, OfflineEntity {}
export interface OfflineHealthGoal extends Omit<HealthGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, OfflineEntity {}
export interface OfflineHealthEvent extends Omit<HealthEvent, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, OfflineEntity {}

// Offline Exercise Types
export interface OfflineExerciseSession extends Omit<ExerciseSession, 'id' | 'userId' | 'createdAt' | 'updatedAt'>, OfflineEntity {}
export interface OfflineExerciseType extends Omit<ExerciseType, 'id' | 'createdAt' | 'updatedAt'>, OfflineEntity {}
export interface OfflineExerciseLog extends Omit<ExerciseLog, 'id' | 'createdAt' | 'updatedAt'>, OfflineEntity {}
export interface OfflineExerciseSet extends Omit<ExerciseSet, 'id' | 'createdAt' | 'updatedAt'>, OfflineEntity {}

// Offline User Profile
export interface OfflineUserProfile extends OfflineEntity {
  email: string
  name: string
  emailVerified?: boolean
  preferences?: UserPreferences
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  units: {
    weight: 'kg' | 'lbs'
    distance: 'km' | 'miles'
    temperature: 'celsius' | 'fahrenheit'
  }
  notifications: {
    workoutReminders: boolean
    goalDeadlines: boolean
    healthCheckIns: boolean
  }
  privacy: {
    shareWorkouts: boolean
    shareProgress: boolean
    publicProfile: boolean
  }
}

// Sync Change Tracking
export interface SyncChange {
  id: string
  entityType: StorageEntityType
  entityId: string
  changeType: ChangeType
  timestamp: string
  data: any
  previousData?: any
  conflictResolution?: ConflictResolutionStrategy
  retryCount: number
  lastAttemptAt?: string
  error?: string
}

// Storage Entity Types
export type StorageEntityType =
  | 'health_metrics'
  | 'health_profile'
  | 'health_goals'
  | 'health_events'
  | 'exercise_sessions'
  | 'exercise_types'
  | 'exercise_logs'
  | 'exercise_sets'
  | 'user_profile'

// Database Schema Definition
export interface DatabaseSchema {
  health_metrics: OfflineHealthMetric
  health_profile: OfflineHealthProfile
  health_goals: OfflineHealthGoal
  health_events: OfflineHealthEvent
  exercise_sessions: OfflineExerciseSession
  exercise_types: OfflineExerciseType
  exercise_logs: OfflineExerciseLog
  exercise_sets: OfflineExerciseSet
  user_profile: OfflineUserProfile
  sync_changes: SyncChange
  sync_metadata: SyncMetadata
}

// Sync Metadata
export interface SyncMetadata {
  id: string
  entityType: StorageEntityType
  lastFullSync?: string
  lastIncrementalSync?: string
  totalRecords: number
  pendingChanges: number
  conflictCount: number
  storageUsed: number
  quotaUsed: number
  compressionRatio?: number
}

// Storage Configuration
export interface StorageConfig {
  databaseName: string
  version: number
  maxStorageSize: number // in MB
  maxAge: number // in days
  compressionEnabled: boolean
  encryptionEnabled: boolean
  autoSync: boolean
  syncInterval: number // in milliseconds
  maxRetries: number
  batchSize: number
  conflictResolution: ConflictResolutionStrategy
}

// Storage Operations
export interface StorageOperations<T extends OfflineEntity> {
  get(id: string): Promise<T | undefined>
  getAll(filter?: Partial<T>): Promise<T[]>
  create(entity: Omit<T, keyof OfflineEntity>): Promise<T>
  update(id: string, updates: Partial<T>): Promise<T>
  delete(id: string): Promise<void>
  bulkCreate(entities: Omit<T, keyof OfflineEntity>[]): Promise<T[]>
  bulkUpdate(updates: { id: string; data: Partial<T> }[]): Promise<T[]>
  bulkDelete(ids: string[]): Promise<void>
  search(query: string, fields: (keyof T)[]): Promise<T[]>
  count(filter?: Partial<T>): Promise<number>
}

// Sync Operations
export interface SyncOperations {
  pushChanges(): Promise<SyncResult>
  pullChanges(lastSyncTime?: string): Promise<SyncResult>
  resolveConflicts(conflicts: ConflictInfo[]): Promise<void>
  getConflicts(): Promise<ConflictInfo[]>
  getPendingChanges(): Promise<SyncChange[]>
  resetSync(entityType?: StorageEntityType): Promise<void>
}

// Sync Results
export interface SyncResult {
  success: boolean
  pushedChanges: number
  pulledChanges: number
  conflicts: ConflictInfo[]
  errors: string[]
  duration: number
  timestamp: string
}

export interface ConflictInfo {
  id: string
  entityType: StorageEntityType
  entityId: string
  clientData: any
  serverData: any
  lastModifiedClient: string
  lastModifiedServer: string
  conflictType: 'update_update' | 'update_delete' | 'delete_update'
}

// Storage Events
export type StorageEventType =
  | 'sync_started'
  | 'sync_completed'
  | 'sync_failed'
  | 'conflict_detected'
  | 'storage_full'
  | 'quota_exceeded'
  | 'offline_detected'
  | 'online_detected'

export interface StorageEvent {
  type: StorageEventType
  entityType?: StorageEntityType
  entityId?: string
  data?: any
  error?: string
  timestamp: string
}

// Storage Statistics
export interface StorageStats {
  totalSize: number
  usedSize: number
  availableSize: number
  recordCounts: Record<StorageEntityType, number>
  syncStats: {
    lastSyncTime?: string
    pendingChanges: number
    conflictCount: number
    failedSyncs: number
  }
  performance: {
    avgReadTime: number
    avgWriteTime: number
    avgSyncTime: number
    compressionRatio?: number
  }
}

// Storage Hooks Configuration
export interface UseOfflineStorageConfig {
  autoSync?: boolean
  syncOnReconnect?: boolean
  conflictResolution?: ConflictResolutionStrategy
  retryFailedSyncs?: boolean
  enableCompression?: boolean
  maxAge?: number
}

// Storage Hook Return Type
export interface UseOfflineStorageReturn<T extends OfflineEntity> {
  // Data
  data: T[]
  item: T | null
  isLoading: boolean
  error: string | null

  // Operations
  get: (id: string) => Promise<T | undefined>
  getAll: (filter?: Partial<T>) => Promise<T[]>
  create: (entity: Omit<T, keyof OfflineEntity>) => Promise<T>
  update: (id: string, updates: Partial<T>) => Promise<T>
  remove: (id: string) => Promise<void>

  // Sync
  sync: () => Promise<SyncResult>
  pushChanges: () => Promise<SyncResult>
  pullChanges: () => Promise<SyncResult>

  // Status
  syncStatus: SyncStatus
  isOnline: boolean
  pendingChanges: number
  conflicts: ConflictInfo[]

  // Utilities
  search: (query: string, fields: (keyof T)[]) => Promise<T[]>
  export: (format: 'json' | 'csv') => Promise<Blob>
  import: (data: any[]) => Promise<void>
}

// Compression Types
export interface CompressionConfig {
  enabled: boolean
  algorithm: 'gzip' | 'lz4' | 'brotli'
  level: number // 1-9
  threshold: number // minimum size in bytes to compress
}

// Encryption Types
export interface EncryptionConfig {
  enabled: boolean
  algorithm: 'AES-GCM' | 'AES-CBC'
  keySize: 128 | 192 | 256
  iterations: number
}

// Background Sync Types
export interface BackgroundSyncConfig {
  enabled: boolean
  interval: number // milliseconds
  retryDelay: number // milliseconds
  maxRetries: number
  syncOnVisibilityChange: boolean
  syncOnNetworkChange: boolean
}

// Storage Utilities
export interface StorageUtils {
  estimateSize(entity: any): number
  compress(data: string): Promise<string>
  decompress(data: string): Promise<string>
  encrypt(data: string, key: string): Promise<string>
  decrypt(data: string, key: string): Promise<string>
  generateId(): string
  validateEntity<T>(entity: T, schema: any): boolean
  migrateData(oldVersion: number, newVersion: number): Promise<void>
  cleanup(maxAge: number): Promise<number>
  vacuum(): Promise<void>
}

// Migration Types
export interface Migration {
  version: number
  up: (db: any) => Promise<void>
  down: (db: any) => Promise<void>
  description: string
}

// Error Types
export class StorageError extends Error {
  constructor(
    message: string,
    public code: StorageErrorCode,
    public entityType?: StorageEntityType,
    public entityId?: string
  ) {
    super(message)
    this.name = 'StorageError'
  }
}

export enum StorageErrorCode {
  NOT_FOUND = 'NOT_FOUND',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  SYNC_FAILED = 'SYNC_FAILED',
  CONFLICT = 'CONFLICT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  ENCRYPTION_ERROR = 'ENCRYPTION_ERROR',
  COMPRESSION_ERROR = 'COMPRESSION_ERROR',
  MIGRATION_ERROR = 'MIGRATION_ERROR'
}