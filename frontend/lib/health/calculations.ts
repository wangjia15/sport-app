import type {
  HealthMetric,
  HealthGoal,
  MetricType,
  Gender,
  ActivityLevel
} from '@/types/health'

// BMI Calculations
export function calculateBMI(weightKg: number, heightCm: number): number {
  if (heightCm === 0) return 0
  const heightM = heightCm / 100
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10
}

export function getBMICategory(bmi: number): {
  category: string
  color: string
  description: string
} {
  if (bmi < 18.5) {
    return {
      category: 'Underweight',
      color: '#3b82f6',
      description: 'Below normal weight range'
    }
  } else if (bmi < 25) {
    return {
      category: 'Normal',
      color: '#10b981',
      description: 'Healthy weight range'
    }
  } else if (bmi < 30) {
    return {
      category: 'Overweight',
      color: '#f59e0b',
      description: 'Above normal weight range'
    }
  } else {
    return {
      category: 'Obese',
      color: '#ef4444',
      description: 'Significantly above normal weight range'
    }
  }
}

// Blood Pressure Analysis
export function analyzeBP(systolic: number, diastolic: number): {
  category: string
  color: string
  description: string
  risk: 'low' | 'moderate' | 'high' | 'very_high'
} {
  if (systolic < 90 || diastolic < 60) {
    return {
      category: 'Low',
      color: '#3b82f6',
      description: 'Blood pressure may be too low',
      risk: 'moderate'
    }
  } else if (systolic < 120 && diastolic < 80) {
    return {
      category: 'Normal',
      color: '#10b981',
      description: 'Optimal blood pressure',
      risk: 'low'
    }
  } else if (systolic < 130 && diastolic < 80) {
    return {
      category: 'Elevated',
      color: '#f59e0b',
      description: 'Slightly elevated, monitor closely',
      risk: 'moderate'
    }
  } else if (systolic < 140 || diastolic < 90) {
    return {
      category: 'Stage 1 High',
      color: '#ef4444',
      description: 'High blood pressure - consult doctor',
      risk: 'high'
    }
  } else if (systolic < 180 && diastolic < 120) {
    return {
      category: 'Stage 2 High',
      color: '#dc2626',
      description: 'Very high - immediate medical attention',
      risk: 'very_high'
    }
  } else {
    return {
      category: 'Crisis',
      color: '#991b1b',
      description: 'Emergency - seek immediate medical care',
      risk: 'very_high'
    }
  }
}

// Heart Rate Analysis
export function analyzeHeartRate(
  heartRate: number,
  age: number,
  isResting: boolean = true
): {
  category: string
  color: string
  description: string
  targetZone?: { min: number; max: number }
} {
  const maxHR = 220 - age

  if (isResting) {
    if (heartRate < 60) {
      return {
        category: 'Low',
        color: '#3b82f6',
        description: 'Below normal resting range'
      }
    } else if (heartRate <= 100) {
      return {
        category: 'Normal',
        color: '#10b981',
        description: 'Healthy resting heart rate'
      }
    } else {
      return {
        category: 'High',
        color: '#ef4444',
        description: 'Above normal resting range'
      }
    }
  } else {
    // Exercise heart rate zones
    const zone1 = { min: Math.round(maxHR * 0.5), max: Math.round(maxHR * 0.6) }
    const zone2 = { min: Math.round(maxHR * 0.6), max: Math.round(maxHR * 0.7) }
    const zone3 = { min: Math.round(maxHR * 0.7), max: Math.round(maxHR * 0.8) }
    const zone4 = { min: Math.round(maxHR * 0.8), max: Math.round(maxHR * 0.9) }
    const zone5 = { min: Math.round(maxHR * 0.9), max: maxHR }

    if (heartRate < zone1.min) {
      return {
        category: 'Very Light',
        color: '#3b82f6',
        description: 'Recovery zone',
        targetZone: zone1
      }
    } else if (heartRate <= zone1.max) {
      return {
        category: 'Light',
        color: '#06b6d4',
        description: 'Active recovery zone',
        targetZone: zone1
      }
    } else if (heartRate <= zone2.max) {
      return {
        category: 'Moderate',
        color: '#10b981',
        description: 'Aerobic base zone',
        targetZone: zone2
      }
    } else if (heartRate <= zone3.max) {
      return {
        category: 'Vigorous',
        color: '#f59e0b',
        description: 'Aerobic zone',
        targetZone: zone3
      }
    } else if (heartRate <= zone4.max) {
      return {
        category: 'Hard',
        color: '#ef4444',
        description: 'Anaerobic zone',
        targetZone: zone4
      }
    } else {
      return {
        category: 'Maximum',
        color: '#dc2626',
        description: 'Maximum effort zone',
        targetZone: zone5
      }
    }
  }
}

// Sleep Analysis
export function analyzeSleep(
  hoursSlept: number,
  sleepQuality: 1 | 2 | 3 | 4 | 5
): {
  durationCategory: string
  qualityCategory: string
  overallScore: number
  color: string
  recommendations: string[]
} {
  let durationCategory: string
  let durationScore: number

  if (hoursSlept < 6) {
    durationCategory = 'Insufficient'
    durationScore = 2
  } else if (hoursSlept < 7) {
    durationCategory = 'Short'
    durationScore = 3
  } else if (hoursSlept <= 9) {
    durationCategory = 'Optimal'
    durationScore = 5
  } else if (hoursSlept <= 10) {
    durationCategory = 'Long'
    durationScore = 3
  } else {
    durationCategory = 'Excessive'
    durationScore = 2
  }

  const qualityCategories = {
    1: 'Very Poor',
    2: 'Poor',
    3: 'Fair',
    4: 'Good',
    5: 'Excellent'
  }

  const qualityCategory = qualityCategories[sleepQuality]
  const overallScore = Math.round((durationScore + sleepQuality) / 2)

  let color: string
  if (overallScore >= 4) color = '#10b981'
  else if (overallScore >= 3) color = '#f59e0b'
  else color = '#ef4444'

  const recommendations: string[] = []

  if (hoursSlept < 7) {
    recommendations.push('Try to get at least 7 hours of sleep')
  }
  if (hoursSlept > 9) {
    recommendations.push('Consider if you need this much sleep or if quality is poor')
  }
  if (sleepQuality <= 3) {
    recommendations.push('Focus on improving sleep environment and bedtime routine')
  }

  return {
    durationCategory,
    qualityCategory,
    overallScore,
    color,
    recommendations
  }
}

// Goal Progress Calculations
export function calculateGoalProgress(
  goal: HealthGoal,
  currentMetrics: HealthMetric[]
): {
  progress: number
  isOnTrack: boolean
  daysRemaining?: number
  projectedCompletion?: Date
  recommendation: string
} {
  // Get recent metrics of the same type as the goal
  const relevantMetrics = currentMetrics
    .filter(m => m.type === goal.type)
    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())

  if (relevantMetrics.length === 0) {
    return {
      progress: 0,
      isOnTrack: false,
      recommendation: 'Start tracking metrics to monitor progress'
    }
  }

  const latestMetric = relevantMetrics[0]
  const currentValue = latestMetric.value
  const startValue = goal.startValue || currentValue
  const targetValue = goal.targetValue

  // Calculate progress percentage
  const totalChange = targetValue - startValue
  const currentChange = currentValue - startValue
  const progress = Math.min(100, Math.max(0, (currentChange / totalChange) * 100))

  let isOnTrack = true
  let daysRemaining: number | undefined
  let projectedCompletion: Date | undefined
  let recommendation: string

  if (goal.targetDate) {
    const targetDate = new Date(goal.targetDate)
    const now = new Date()
    daysRemaining = Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

    if (daysRemaining > 0) {
      const daysElapsed = Math.ceil((now.getTime() - new Date(goal.createdAt).getTime()) / (1000 * 60 * 60 * 24))
      const expectedProgress = (daysElapsed / (daysElapsed + daysRemaining)) * 100
      isOnTrack = progress >= expectedProgress * 0.8 // 80% of expected progress

      // Project completion based on current rate
      if (relevantMetrics.length >= 2) {
        const secondLatest = relevantMetrics[1]
        const daysBetween = Math.ceil((new Date(latestMetric.recordedAt).getTime() - new Date(secondLatest.recordedAt).getTime()) / (1000 * 60 * 60 * 24))
        const rateOfChange = (latestMetric.value - secondLatest.value) / daysBetween

        if (rateOfChange !== 0) {
          const remainingChange = targetValue - currentValue
          const daysToCompletion = remainingChange / rateOfChange
          projectedCompletion = new Date(now.getTime() + daysToCompletion * 24 * 60 * 60 * 1000)
        }
      }
    }

    if (progress >= 100) {
      recommendation = 'Congratulations! Goal achieved!'
    } else if (isOnTrack) {
      recommendation = 'You\'re on track to meet your goal'
    } else if (daysRemaining > 0) {
      recommendation = 'Consider increasing effort to reach your target on time'
    } else {
      recommendation = 'Goal deadline has passed. Consider adjusting the target date'
    }
  } else {
    recommendation = progress >= 100
      ? 'Congratulations! Goal achieved!'
      : 'Keep up the good work towards your target'
  }

  return {
    progress: Math.round(progress),
    isOnTrack,
    daysRemaining,
    projectedCompletion,
    recommendation
  }
}

// Calorie and Metabolic Calculations
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  // Mifflin-St Jeor Equation
  if (gender === 'male') {
    return (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5
  } else if (gender === 'female') {
    return (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161
  } else {
    // Use average for other genders
    const maleEq = (10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5
    const femaleEq = (10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161
    return (maleEq + femaleEq) / 2
  }
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extremely_active: 1.9
  }

  return Math.round(bmr * multipliers[activityLevel])
}

// Trend Analysis
export function analyzeTrend(metrics: HealthMetric[]): {
  direction: 'increasing' | 'decreasing' | 'stable'
  strength: 'weak' | 'moderate' | 'strong'
  slope: number
  correlation: number
} {
  if (metrics.length < 2) {
    return {
      direction: 'stable',
      strength: 'weak',
      slope: 0,
      correlation: 0
    }
  }

  // Sort by date
  const sortedMetrics = [...metrics].sort((a, b) =>
    new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
  )

  // Simple linear regression
  const n = sortedMetrics.length
  const x = sortedMetrics.map((_, i) => i)
  const y = sortedMetrics.map(m => m.value)

  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0)
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0)
  const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0)

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX)
  const correlation = (n * sumXY - sumX * sumY) /
    Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY))

  let direction: 'increasing' | 'decreasing' | 'stable'
  if (Math.abs(slope) < 0.01) {
    direction = 'stable'
  } else if (slope > 0) {
    direction = 'increasing'
  } else {
    direction = 'decreasing'
  }

  let strength: 'weak' | 'moderate' | 'strong'
  const absCorrelation = Math.abs(correlation)
  if (absCorrelation < 0.3) {
    strength = 'weak'
  } else if (absCorrelation < 0.7) {
    strength = 'moderate'
  } else {
    strength = 'strong'
  }

  return {
    direction,
    strength,
    slope,
    correlation
  }
}

// Unit Conversions
export function convertWeight(value: number, fromUnit: 'kg' | 'lbs', toUnit: 'kg' | 'lbs'): number {
  if (fromUnit === toUnit) return value

  if (fromUnit === 'kg' && toUnit === 'lbs') {
    return Math.round(value * 2.20462 * 10) / 10
  } else if (fromUnit === 'lbs' && toUnit === 'kg') {
    return Math.round(value * 0.453592 * 10) / 10
  }

  return value
}

export function convertHeight(value: number, fromUnit: 'cm' | 'ft_in', toUnit: 'cm' | 'ft_in'): number {
  if (fromUnit === toUnit) return value

  if (fromUnit === 'cm' && toUnit === 'ft_in') {
    return Math.round(value * 0.393701 * 10) / 10 // inches
  } else if (fromUnit === 'ft_in' && toUnit === 'cm') {
    return Math.round(value * 2.54 * 10) / 10 // from inches to cm
  }

  return value
}