import type { HealthMetric, HealthProfile, HealthGoal, HealthEvent } from '@/types/health'

export interface HealthExportOptions {
  format: 'csv' | 'pdf' | 'json'
  dateRange?: {
    start: string
    end: string
  }
  includeMetrics?: boolean
  includeGoals?: boolean
  includeEvents?: boolean
  includeProfile?: boolean
}

export interface HealthExportData {
  profile?: HealthProfile
  metrics?: HealthMetric[]
  goals?: HealthGoal[]
  events?: HealthEvent[]
  generatedAt: string
  dateRange?: {
    start: string
    end: string
  }
}

/**
 * Convert health data to CSV format
 */
export function exportToCSV(data: HealthExportData): string {
  const lines: string[] = []

  // Add header
  lines.push('# Health Data Export')
  lines.push(`# Generated: ${data.generatedAt}`)
  if (data.dateRange) {
    lines.push(`# Date Range: ${data.dateRange.start} to ${data.dateRange.end}`)
  }
  lines.push('')

  // Export Profile
  if (data.profile) {
    lines.push('## HEALTH PROFILE')
    lines.push('Field,Value')
    lines.push(`User ID,${data.profile.userId}`)
    lines.push(`Date of Birth,${data.profile.dateOfBirth || 'Not set'}`)
    lines.push(`Gender,${data.profile.gender || 'Not specified'}`)
    lines.push(`Height,${data.profile.height ? `${data.profile.height} cm` : 'Not set'}`)
    lines.push(`Activity Level,${data.profile.activityLevel || 'Not set'}`)

    if (data.profile.medicalConditions && data.profile.medicalConditions.length > 0) {
      lines.push(`Medical Conditions,"${data.profile.medicalConditions.join(', ')}"`)
    }
    if (data.profile.allergies && data.profile.allergies.length > 0) {
      lines.push(`Allergies,"${data.profile.allergies.join(', ')}"`)
    }
    if (data.profile.medications && data.profile.medications.length > 0) {
      lines.push(`Medications,"${data.profile.medications.join(', ')}"`)
    }
    if (data.profile.emergencyContact) {
      lines.push(`Emergency Contact,"${data.profile.emergencyContact.name} - ${data.profile.emergencyContact.phone} (${data.profile.emergencyContact.relationship})"`)
    }
    lines.push('')
  }

  // Export Metrics
  if (data.metrics && data.metrics.length > 0) {
    lines.push('## HEALTH METRICS')
    lines.push('Date,Type,Value,Unit,Notes,Systolic,Diastolic,Sleep Quality,Sleep Start,Sleep End,Custom Name,Custom Unit')

    data.metrics.forEach(metric => {
      const row = [
        new Date(metric.recordedAt).toLocaleDateString(),
        metric.type,
        metric.value.toString(),
        metric.unit,
        `"${metric.notes || ''}"`,
        metric.systolic?.toString() || '',
        metric.diastolic?.toString() || '',
        metric.sleepQuality?.toString() || '',
        metric.sleepStartTime || '',
        metric.sleepEndTime || '',
        metric.customName || '',
        metric.customUnit || ''
      ]
      lines.push(row.join(','))
    })
    lines.push('')
  }

  // Export Goals
  if (data.goals && data.goals.length > 0) {
    lines.push('## HEALTH GOALS')
    lines.push('Title,Type,Status,Target Value,Target Unit,Current Progress %,Start Date,Target Date,Description')

    data.goals.forEach(goal => {
      const row = [
        `"${goal.title}"`,
        goal.type,
        goal.status,
        goal.targetValue.toString(),
        goal.targetUnit,
        goal.progress.toString(),
        new Date(goal.createdAt).toLocaleDateString(),
        goal.targetDate ? new Date(goal.targetDate).toLocaleDateString() : '',
        `"${goal.description || ''}"`
      ]
      lines.push(row.join(','))
    })
    lines.push('')
  }

  // Export Events
  if (data.events && data.events.length > 0) {
    lines.push('## HEALTH EVENTS')
    lines.push('Date,Time,Type,Title,Description,Location,Provider,Notes')

    data.events.forEach(event => {
      const row = [
        new Date(event.date).toLocaleDateString(),
        event.time || '',
        event.type,
        `"${event.title}"`,
        `"${event.description || ''}"`,
        `"${event.location || ''}"`,
        `"${event.provider || ''}"`,
        `"${event.notes || ''}"`
      ]
      lines.push(row.join(','))
    })
  }

  return lines.join('\n')
}

/**
 * Convert health data to JSON format
 */
export function exportToJSON(data: HealthExportData): string {
  return JSON.stringify({
    exportInfo: {
      generatedAt: data.generatedAt,
      dateRange: data.dateRange,
      format: 'json',
      version: '1.0'
    },
    healthData: {
      profile: data.profile,
      metrics: data.metrics || [],
      goals: data.goals || [],
      events: data.events || []
    }
  }, null, 2)
}

/**
 * Generate a medical summary for healthcare providers
 */
export function generateMedicalSummary(data: HealthExportData): string {
  const lines: string[] = []

  lines.push('HEALTH SUMMARY REPORT')
  lines.push('='.repeat(50))
  lines.push(`Generated: ${new Date(data.generatedAt).toLocaleDateString()}`)
  if (data.dateRange) {
    lines.push(`Period: ${data.dateRange.start} to ${data.dateRange.end}`)
  }
  lines.push('')

  // Patient Information
  if (data.profile) {
    lines.push('PATIENT INFORMATION')
    lines.push('-'.repeat(20))
    if (data.profile.dateOfBirth) {
      const age = calculateAge(data.profile.dateOfBirth)
      lines.push(`Age: ${age} years`)
    }
    if (data.profile.gender) {
      lines.push(`Gender: ${data.profile.gender}`)
    }
    if (data.profile.height) {
      lines.push(`Height: ${data.profile.height} cm`)
    }
    if (data.profile.activityLevel) {
      lines.push(`Activity Level: ${data.profile.activityLevel}`)
    }
    lines.push('')

    // Medical History
    if (data.profile.medicalConditions && data.profile.medicalConditions.length > 0) {
      lines.push('MEDICAL CONDITIONS')
      lines.push('-'.repeat(18))
      data.profile.medicalConditions.forEach(condition => {
        lines.push(`• ${condition}`)
      })
      lines.push('')
    }

    if (data.profile.medications && data.profile.medications.length > 0) {
      lines.push('CURRENT MEDICATIONS')
      lines.push('-'.repeat(19))
      data.profile.medications.forEach(medication => {
        lines.push(`• ${medication}`)
      })
      lines.push('')
    }

    if (data.profile.allergies && data.profile.allergies.length > 0) {
      lines.push('KNOWN ALLERGIES')
      lines.push('-'.repeat(15))
      data.profile.allergies.forEach(allergy => {
        lines.push(`• ${allergy}`)
      })
      lines.push('')
    }
  }

  // Vital Signs Summary
  if (data.metrics && data.metrics.length > 0) {
    lines.push('VITAL SIGNS SUMMARY')
    lines.push('-'.repeat(19))

    const metricsByType = groupMetricsByType(data.metrics)

    Object.entries(metricsByType).forEach(([type, metrics]) => {
      if (metrics.length > 0) {
        const latest = metrics[0]
        const average = metrics.reduce((sum, m) => sum + m.value, 0) / metrics.length

        lines.push(`${type.toUpperCase().replace('_', ' ')}:`)
        lines.push(`  Latest: ${latest.value} ${latest.unit} (${new Date(latest.recordedAt).toLocaleDateString()})`)
        lines.push(`  Average: ${average.toFixed(1)} ${latest.unit} (${metrics.length} readings)`)

        if (type === 'blood_pressure' && latest.systolic && latest.diastolic) {
          lines.push(`  Blood Pressure: ${latest.systolic}/${latest.diastolic} mmHg`)
        }
        lines.push('')
      }
    })
  }

  // Health Goals Progress
  if (data.goals && data.goals.length > 0) {
    lines.push('HEALTH GOALS PROGRESS')
    lines.push('-'.repeat(21))

    const activeGoals = data.goals.filter(g => g.status === 'active')
    const completedGoals = data.goals.filter(g => g.status === 'completed')

    lines.push(`Active Goals: ${activeGoals.length}`)
    lines.push(`Completed Goals: ${completedGoals.length}`)
    lines.push('')

    activeGoals.forEach(goal => {
      lines.push(`• ${goal.title} (${goal.progress}% complete)`)
      if (goal.targetDate) {
        lines.push(`  Target: ${goal.targetValue} ${goal.targetUnit} by ${new Date(goal.targetDate).toLocaleDateString()}`)
      }
    })
    lines.push('')
  }

  // Recent Health Events
  if (data.events && data.events.length > 0) {
    lines.push('RECENT HEALTH EVENTS')
    lines.push('-'.repeat(20))

    const recentEvents = data.events
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5)

    recentEvents.forEach(event => {
      lines.push(`• ${new Date(event.date).toLocaleDateString()}: ${event.title} (${event.type})`)
      if (event.description) {
        lines.push(`  ${event.description}`)
      }
    })
  }

  return lines.join('\n')
}

/**
 * Download exported data as a file
 */
export function downloadHealthData(data: string, filename: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([data], { type: mimeType })
  const url = window.URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()

  // Cleanup
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

/**
 * Helper function to calculate age from date of birth
 */
function calculateAge(dateOfBirth: string): number {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }

  return age
}

/**
 * Helper function to group metrics by type
 */
function groupMetricsByType(metrics: HealthMetric[]): Record<string, HealthMetric[]> {
  return metrics.reduce((groups, metric) => {
    if (!groups[metric.type]) {
      groups[metric.type] = []
    }
    groups[metric.type].push(metric)
    return groups
  }, {} as Record<string, HealthMetric[]>)
}

/**
 * Generate formatted filename for export
 */
export function generateExportFilename(format: string, dateRange?: { start: string, end: string }): string {
  const date = new Date().toISOString().slice(0, 10)
  const baseFilename = 'health-data-export'

  if (dateRange) {
    return `${baseFilename}-${dateRange.start}-to-${dateRange.end}.${format}`
  }

  return `${baseFilename}-${date}.${format}`
}