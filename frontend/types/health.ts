// Health Metric Types
export type MetricType =
  | 'weight'
  | 'blood_pressure'
  | 'heart_rate'
  | 'sleep'
  | 'body_fat'
  | 'bmi'
  | 'custom'

export type MetricUnit =
  | 'kg'
  | 'lbs'
  | 'mmHg'
  | 'bpm'
  | 'hours'
  | 'percent'
  | 'custom'

export interface HealthMetric {
  id: string
  userId: string
  type: MetricType
  value: number
  unit: MetricUnit
  notes?: string
  recordedAt: string
  createdAt: string
  updatedAt: string

  // For blood pressure metrics
  systolic?: number
  diastolic?: number

  // For sleep metrics
  sleepQuality?: 1 | 2 | 3 | 4 | 5 // 1=poor, 5=excellent
  sleepStartTime?: string
  sleepEndTime?: string

  // For custom metrics
  customName?: string
  customUnit?: string
}

// Health Profile Types
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say'
export type ActivityLevel = 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active'

export interface HealthProfile {
  id: string
  userId: string
  dateOfBirth?: string
  gender?: Gender
  height?: number // in cm
  heightUnit: 'cm' | 'ft_in'
  activityLevel?: ActivityLevel
  medicalConditions?: string[]
  medications?: string[]
  allergies?: string[]
  emergencyContact?: {
    name: string
    phone: string
    relationship: string
  }
  createdAt: string
  updatedAt: string
}

// Health Goal Types
export type GoalType = 'weight_loss' | 'weight_gain' | 'maintain_weight' | 'blood_pressure' | 'heart_rate' | 'sleep' | 'custom'
export type GoalStatus = 'active' | 'paused' | 'completed' | 'cancelled'

export interface HealthGoal {
  id: string
  userId: string
  type: GoalType
  title: string
  description?: string
  targetValue: number
  targetUnit: MetricUnit
  currentValue?: number
  startValue?: number
  targetDate?: string
  status: GoalStatus
  progress: number // 0-100 percentage
  createdAt: string
  updatedAt: string

  // Custom goal fields
  customName?: string
  customUnit?: string
}

// Health Event Types
export type EventType = 'appointment' | 'medication' | 'symptom' | 'treatment' | 'test_result' | 'custom'

export interface HealthEvent {
  id: string
  userId: string
  type: EventType
  title: string
  description?: string
  date: string
  time?: string
  location?: string
  provider?: string
  notes?: string
  attachments?: string[] // file URLs
  reminders?: {
    datetime: string
    sent: boolean
  }[]
  createdAt: string
  updatedAt: string
}

// API Request/Response Types
export interface CreateHealthMetricRequest {
  type: MetricType
  value: number
  unit: MetricUnit
  notes?: string
  recordedAt?: string
  systolic?: number
  diastolic?: number
  sleepQuality?: 1 | 2 | 3 | 4 | 5
  sleepStartTime?: string
  sleepEndTime?: string
  customName?: string
  customUnit?: string
}

export interface UpdateHealthMetricRequest extends Partial<CreateHealthMetricRequest> {
  id: string
}

export interface CreateHealthProfileRequest {
  dateOfBirth?: string
  gender?: Gender
  height?: number
  heightUnit: 'cm' | 'ft_in'
  activityLevel?: ActivityLevel
  medicalConditions?: string[]
  medications?: string[]
  allergies?: string[]
  emergencyContact?: {
    name: string
    phone: string
    relationship: string
  }
}

export interface UpdateHealthProfileRequest extends Partial<CreateHealthProfileRequest> {}

export interface CreateHealthGoalRequest {
  type: GoalType
  title: string
  description?: string
  targetValue: number
  targetUnit: MetricUnit
  targetDate?: string
  customName?: string
  customUnit?: string
}

export interface UpdateHealthGoalRequest extends Partial<CreateHealthGoalRequest> {
  id: string
  status?: GoalStatus
}

export interface CreateHealthEventRequest {
  type: EventType
  title: string
  description?: string
  date: string
  time?: string
  location?: string
  provider?: string
  notes?: string
  reminders?: {
    datetime: string
  }[]
}

export interface UpdateHealthEventRequest extends Partial<CreateHealthEventRequest> {
  id: string
}

// Chart Data Types
export interface ChartDataPoint {
  x: string | number // date or timestamp
  y: number
  label?: string
}

export interface MetricTrendData {
  metricType: MetricType
  data: ChartDataPoint[]
  timeRange: 'week' | 'month' | 'quarter' | 'year'
  unit: MetricUnit
}

export interface HealthDashboardData {
  recentMetrics: HealthMetric[]
  activeGoals: HealthGoal[]
  upcomingEvents: HealthEvent[]
  trendData: MetricTrendData[]
  statistics: {
    totalMetrics: number
    activeGoals: number
    completedGoals: number
    upcomingEvents: number
  }
}

// Form Types
export interface HealthMetricFormData {
  type: MetricType
  value: string
  unit: MetricUnit
  notes: string
  recordedAt: string
  systolic?: string
  diastolic?: string
  sleepQuality?: string
  sleepStartTime?: string
  sleepEndTime?: string
  customName?: string
  customUnit?: string
}

export interface HealthProfileFormData {
  dateOfBirth: string
  gender: Gender
  height: string
  heightUnit: 'cm' | 'ft_in'
  activityLevel: ActivityLevel
  medicalConditions: string
  medications: string
  allergies: string
  emergencyContactName: string
  emergencyContactPhone: string
  emergencyContactRelationship: string
}

export interface HealthGoalFormData {
  type: GoalType
  title: string
  description: string
  targetValue: string
  targetUnit: MetricUnit
  targetDate: string
  customName?: string
  customUnit?: string
}

export interface HealthEventFormData {
  type: EventType
  title: string
  description: string
  date: string
  time: string
  location: string
  provider: string
  notes: string
}

// Utility Types
export interface MetricTypeConfig {
  label: string
  defaultUnit: MetricUnit
  availableUnits: MetricUnit[]
  hasSubfields?: boolean
  icon?: string
  color?: string
}

export const METRIC_TYPE_CONFIGS: Record<MetricType, MetricTypeConfig> = {
  weight: {
    label: 'Weight',
    defaultUnit: 'kg',
    availableUnits: ['kg', 'lbs'],
    icon: '⚖️',
    color: '#3b82f6'
  },
  blood_pressure: {
    label: 'Blood Pressure',
    defaultUnit: 'mmHg',
    availableUnits: ['mmHg'],
    hasSubfields: true,
    icon: '💓',
    color: '#ef4444'
  },
  heart_rate: {
    label: 'Heart Rate',
    defaultUnit: 'bpm',
    availableUnits: ['bpm'],
    icon: '💗',
    color: '#f59e0b'
  },
  sleep: {
    label: 'Sleep',
    defaultUnit: 'hours',
    availableUnits: ['hours'],
    hasSubfields: true,
    icon: '😴',
    color: '#8b5cf6'
  },
  body_fat: {
    label: 'Body Fat',
    defaultUnit: 'percent',
    availableUnits: ['percent'],
    icon: '📊',
    color: '#06b6d4'
  },
  bmi: {
    label: 'BMI',
    defaultUnit: 'kg',
    availableUnits: ['kg'],
    icon: '📈',
    color: '#10b981'
  },
  custom: {
    label: 'Custom Metric',
    defaultUnit: 'custom',
    availableUnits: ['custom'],
    icon: '📋',
    color: '#6b7280'
  }
}

export type TimeRange = 'week' | 'month' | 'quarter' | 'year'
export type ChartType = 'line' | 'bar' | 'doughnut' | 'radar'