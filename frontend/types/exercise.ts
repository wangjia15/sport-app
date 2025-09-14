// Exercise Type Definitions for Sport App

export interface ExerciseType {
  id: string
  name: string
  category: ExerciseCategory
  description?: string
  instructions?: string
  muscleGroups: string[]
  equipment: string[]
  isCustom: boolean
  userId?: string // Only for custom exercises
  createdAt: string
  updatedAt: string
}

export interface ExerciseSession {
  id: string
  userId: string
  name: string
  date: string // ISO date string
  startTime: string // HH:MM format
  endTime?: string // HH:MM format
  duration?: number // in minutes
  location?: string
  notes?: string
  status: SessionStatus
  exerciseLogs: ExerciseLog[]
  createdAt: string
  updatedAt: string
}

export interface ExerciseLog {
  id: string
  sessionId: string
  exerciseTypeId: string
  exerciseType: ExerciseType
  sets: ExerciseSet[]
  notes?: string
  restTime?: number // in seconds
  createdAt: string
  updatedAt: string
}

export interface ExerciseSet {
  id: string
  exerciseLogId: string
  setNumber: number
  reps?: number
  weight?: number // in kg
  duration?: number // in seconds (for time-based exercises)
  distance?: number // in meters (for cardio exercises)
  restTime?: number // in seconds
  completed: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

// Enums
export enum ExerciseCategory {
  STRENGTH = 'strength',
  CARDIO = 'cardio',
  FLEXIBILITY = 'flexibility',
  SPORTS = 'sports',
  FUNCTIONAL = 'functional',
  BALANCE = 'balance',
  OTHER = 'other'
}

export enum SessionStatus {
  PLANNED = 'planned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum MuscleGroup {
  CHEST = 'chest',
  BACK = 'back',
  SHOULDERS = 'shoulders',
  ARMS = 'arms',
  LEGS = 'legs',
  CORE = 'core',
  GLUTES = 'glutes',
  CARDIO = 'cardio',
  FULL_BODY = 'full_body'
}

// Form Data Types
export interface ExerciseSessionFormData {
  name: string
  date: string
  startTime: string
  location?: string
  notes?: string
}

export interface ExerciseTypeFormData {
  name: string
  category: ExerciseCategory
  description?: string
  instructions?: string
  muscleGroups: string[]
  equipment: string[]
}

export interface ExerciseLogFormData {
  exerciseTypeId: string
  notes?: string
  sets: ExerciseSetFormData[]
}

export interface ExerciseSetFormData {
  reps?: number
  weight?: number
  duration?: number
  distance?: number
  restTime?: number
  notes?: string
}

// API Response Types
export interface ExerciseSessionsResponse {
  sessions: ExerciseSession[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export interface ExerciseTypesResponse {
  exerciseTypes: ExerciseType[]
  pagination?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

// Filter and Query Types
export interface ExerciseSessionFilter {
  startDate?: string
  endDate?: string
  status?: SessionStatus
  location?: string
  search?: string
}

export interface ExerciseTypeFilter {
  category?: ExerciseCategory
  muscleGroup?: MuscleGroup
  equipment?: string
  isCustom?: boolean
  search?: string
}

// Timer Types
export interface WorkoutTimer {
  isRunning: boolean
  startTime?: number
  elapsedTime: number
  currentExercise?: string
  currentSet?: number
}

export interface RestTimer {
  isRunning: boolean
  duration: number
  remaining: number
  onComplete?: () => void
}

// Statistics Types
export interface ExerciseStats {
  totalSessions: number
  totalExercises: number
  totalSets: number
  totalWorkoutTime: number // in minutes
  averageSessionDuration: number // in minutes
  favoriteExercises: Array<{
    exerciseType: ExerciseType
    count: number
  }>
  recentActivity: ExerciseSession[]
}

export interface ExerciseProgress {
  exerciseTypeId: string
  exerciseType: ExerciseType
  sessions: Array<{
    date: string
    maxWeight?: number
    maxReps?: number
    totalVolume?: number // weight * reps
    bestTime?: number
    bestDistance?: number
  }>
  personalBests: {
    maxWeight?: number
    maxReps?: number
    bestTime?: number
    bestDistance?: number
    maxVolume?: number
  }
}

// Template Types
export interface ExerciseTemplate {
  id: string
  userId: string
  name: string
  description?: string
  category?: string
  durationMinutes?: number
  difficultyLevel?: string
  isPublic: boolean
  exerciseData: string // JSON string containing exercise data
  tags?: string // JSON string containing tags
  usedCount?: number
  createdAt: string
  updatedAt: string
}

export interface TemplateExercise {
  id: string
  exerciseTypeId: string
  exerciseType: ExerciseType
  order: number
  defaultSets: number
  defaultReps: number
  defaultWeight?: number
  defaultRestTime?: number
  notes?: string
}

// Personal Records Types
export interface PersonalRecord {
  id: string
  userId: string
  exerciseTypeId: string
  exerciseType: ExerciseType
  recordType: RecordType
  value: number
  unit: string
  achievedAt: string
  sessionId?: string
  createdAt: string
}

export enum RecordType {
  MAX_WEIGHT = 'max_weight',
  MAX_REPS = 'max_reps',
  MAX_VOLUME = 'max_volume',
  BEST_TIME = 'best_time',
  MAX_DISTANCE = 'max_distance'
}

// API Request Types
export interface CreateExerciseSessionRequest {
  name: string
  date: string
  startTime: string
  location?: string
  notes?: string
}

export interface UpdateExerciseSessionRequest {
  name?: string
  date?: string
  startTime?: string
  endTime?: string
  location?: string
  notes?: string
  status?: SessionStatus
}

export interface CreateExerciseTypeRequest {
  name: string
  category: ExerciseCategory
  description?: string
  instructions?: string
  muscleGroups: string[]
  equipment: string[]
}

export interface UpdateExerciseTypeRequest {
  name?: string
  category?: ExerciseCategory
  description?: string
  instructions?: string
  muscleGroups?: string[]
  equipment?: string[]
}

export interface CreateExerciseLogRequest {
  exerciseTypeId: string
  sets: CreateExerciseSetRequest[]
  notes?: string
  restTime?: number
}

export interface UpdateExerciseLogRequest {
  exerciseTypeId?: string
  sets?: UpdateExerciseSetRequest[]
  notes?: string
  restTime?: number
}

export interface CreateExerciseSetRequest {
  setNumber: number
  reps?: number
  weight?: number
  duration?: number
  distance?: number
  restTime?: number
  notes?: string
}

export interface UpdateExerciseSetRequest extends CreateExerciseSetRequest {
  id?: string
  completed?: boolean
}

// Filter Types (already defined above but making sure they're properly typed)
export interface ExerciseTypeFilters {
  category?: ExerciseCategory
  muscleGroup?: MuscleGroup
  equipment?: string
  isCustom?: boolean
  search?: string
}

export interface ExerciseSessionFilters {
  startDate?: string
  endDate?: string
  status?: SessionStatus
  location?: string
  search?: string
  limit?: number
  offset?: number
}

// Component Props Types
export interface ExerciseComponentProps {
  className?: string
  disabled?: boolean
  loading?: boolean
}

export interface ExerciseFormProps extends ExerciseComponentProps {
  onSubmit: (data: any) => Promise<void>
  onCancel?: () => void
  error?: string | null
}