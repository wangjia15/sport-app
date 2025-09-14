import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler,
} from 'chart.js'
import type { ChartOptions, ChartData } from 'chart.js'
import { format, subDays, subWeeks, subMonths, subYears } from 'date-fns'
import type {
  HealthMetric,
  MetricType,
  TimeRange,
  ChartType,
  METRIC_TYPE_CONFIGS
} from '@/types/health'

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler
)

// Color palette for charts
export const CHART_COLORS = {
  primary: '#3b82f6',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4',
  purple: '#8b5cf6',
  pink: '#ec4899',
  gray: '#6b7280',
} as const

// Get color for metric type
export function getMetricColor(metricType: MetricType): string {
  const colors: Record<MetricType, string> = {
    weight: CHART_COLORS.primary,
    blood_pressure: CHART_COLORS.danger,
    heart_rate: CHART_COLORS.warning,
    sleep: CHART_COLORS.purple,
    body_fat: CHART_COLORS.info,
    bmi: CHART_COLORS.success,
    custom: CHART_COLORS.gray,
  }
  return colors[metricType] || CHART_COLORS.gray
}

// Generate color variants for multiple datasets
export function generateColorVariants(baseColor: string, count: number): string[] {
  const colors: string[] = []

  // Extract RGB values from hex color
  const hex = baseColor.replace('#', '')
  const r = parseInt(hex.substr(0, 2), 16)
  const g = parseInt(hex.substr(2, 2), 16)
  const b = parseInt(hex.substr(4, 2), 16)

  for (let i = 0; i < count; i++) {
    const opacity = 0.8 - (i * 0.15)
    colors.push(`rgba(${r}, ${g}, ${b}, ${Math.max(opacity, 0.2)})`)
  }

  return colors
}

// Time range utilities
export function getTimeRangeStart(timeRange: TimeRange): Date {
  const now = new Date()
  switch (timeRange) {
    case 'week':
      return subDays(now, 7)
    case 'month':
      return subMonths(now, 1)
    case 'quarter':
      return subMonths(now, 3)
    case 'year':
      return subYears(now, 1)
    default:
      return subMonths(now, 1)
  }
}

export function getTimeRangeLabels(timeRange: TimeRange): string[] {
  const now = new Date()
  const labels: string[] = []

  switch (timeRange) {
    case 'week':
      for (let i = 6; i >= 0; i--) {
        labels.push(format(subDays(now, i), 'EEE'))
      }
      break
    case 'month':
      for (let i = 29; i >= 0; i--) {
        labels.push(format(subDays(now, i), 'dd'))
      }
      break
    case 'quarter':
      for (let i = 11; i >= 0; i--) {
        labels.push(format(subWeeks(now, i), 'MMM dd'))
      }
      break
    case 'year':
      for (let i = 11; i >= 0; i--) {
        labels.push(format(subMonths(now, i), 'MMM'))
      }
      break
  }

  return labels
}

// Process metrics data for charts
export function processMetricsForChart(
  metrics: HealthMetric[],
  timeRange: TimeRange,
  metricType: MetricType
): {
  labels: string[]
  data: number[]
  processedData: { date: Date; value: number; metric: HealthMetric }[]
} {
  const startDate = getTimeRangeStart(timeRange)
  const relevantMetrics = metrics
    .filter(m => m.type === metricType && new Date(m.recordedAt) >= startDate)
    .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())

  const labels = getTimeRangeLabels(timeRange)
  const data: number[] = new Array(labels.length).fill(null)
  const processedData: { date: Date; value: number; metric: HealthMetric }[] = []

  // Group metrics by time period
  relevantMetrics.forEach(metric => {
    const metricDate = new Date(metric.recordedAt)
    let labelIndex = -1

    switch (timeRange) {
      case 'week':
        labelIndex = Math.floor((Date.now() - metricDate.getTime()) / (1000 * 60 * 60 * 24))
        labelIndex = 6 - labelIndex
        break
      case 'month':
        labelIndex = Math.floor((Date.now() - metricDate.getTime()) / (1000 * 60 * 60 * 24))
        labelIndex = 29 - labelIndex
        break
      case 'quarter':
        labelIndex = Math.floor((Date.now() - metricDate.getTime()) / (1000 * 60 * 60 * 24 * 7))
        labelIndex = 11 - labelIndex
        break
      case 'year':
        const monthsDiff = (new Date().getFullYear() - metricDate.getFullYear()) * 12 +
          (new Date().getMonth() - metricDate.getMonth())
        labelIndex = 11 - monthsDiff
        break
    }

    if (labelIndex >= 0 && labelIndex < labels.length) {
      data[labelIndex] = metric.value
      processedData.push({
        date: metricDate,
        value: metric.value,
        metric
      })
    }
  })

  return { labels, data, processedData }
}

// Chart configuration generators
export function createLineChartConfig(
  data: ChartData<'line'>,
  options?: Partial<ChartOptions<'line'>>
): { data: ChartData<'line'>; options: ChartOptions<'line'> } {
  const defaultOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: false,
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false,
        },
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
    },
    elements: {
      point: {
        radius: 4,
        hoverRadius: 6,
      },
      line: {
        tension: 0.3,
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  }

  return {
    data,
    options: { ...defaultOptions, ...options }
  }
}

export function createBarChartConfig(
  data: ChartData<'bar'>,
  options?: Partial<ChartOptions<'bar'>>
): { data: ChartData<'bar'>; options: ChartOptions<'bar'> } {
  const defaultOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false,
        },
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        beginAtZero: true,
      },
    },
  }

  return {
    data,
    options: { ...defaultOptions, ...options }
  }
}

export function createDoughnutChartConfig(
  data: ChartData<'doughnut'>,
  options?: Partial<ChartOptions<'doughnut'>>
): { data: ChartData<'doughnut'>; options: ChartOptions<'doughnut'> } {
  const defaultOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'right',
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
      },
    },
    cutout: '60%',
  }

  return {
    data,
    options: { ...defaultOptions, ...options }
  }
}

// Specific health metric chart builders
export function buildWeightChart(
  metrics: HealthMetric[],
  timeRange: TimeRange
): { data: ChartData<'line'>; options: ChartOptions<'line'> } {
  const { labels, data } = processMetricsForChart(metrics, timeRange, 'weight')

  const chartData: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'Weight',
        data,
        borderColor: getMetricColor('weight'),
        backgroundColor: getMetricColor('weight') + '20',
        fill: true,
        tension: 0.3,
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    plugins: {
      title: {
        display: true,
        text: `Weight Trend - ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}`,
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Weight (kg)',
        },
      },
    },
  }

  return createLineChartConfig(chartData, options)
}

export function buildBloodPressureChart(
  metrics: HealthMetric[],
  timeRange: TimeRange
): { data: ChartData<'line'>; options: ChartOptions<'line'> } {
  const { labels } = processMetricsForChart(metrics, timeRange, 'blood_pressure')

  const startDate = getTimeRangeStart(timeRange)
  const bpMetrics = metrics
    .filter(m => m.type === 'blood_pressure' && new Date(m.recordedAt) >= startDate)
    .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())

  const systolicData: (number | null)[] = new Array(labels.length).fill(null)
  const diastolicData: (number | null)[] = new Array(labels.length).fill(null)

  // Process blood pressure data
  bpMetrics.forEach(metric => {
    if (metric.systolic && metric.diastolic) {
      const metricDate = new Date(metric.recordedAt)
      let labelIndex = -1

      switch (timeRange) {
        case 'week':
          labelIndex = Math.floor((Date.now() - metricDate.getTime()) / (1000 * 60 * 60 * 24))
          labelIndex = 6 - labelIndex
          break
        case 'month':
          labelIndex = Math.floor((Date.now() - metricDate.getTime()) / (1000 * 60 * 60 * 24))
          labelIndex = 29 - labelIndex
          break
        case 'quarter':
          labelIndex = Math.floor((Date.now() - metricDate.getTime()) / (1000 * 60 * 60 * 24 * 7))
          labelIndex = 11 - labelIndex
          break
        case 'year':
          const monthsDiff = (new Date().getFullYear() - metricDate.getFullYear()) * 12 +
            (new Date().getMonth() - metricDate.getMonth())
          labelIndex = 11 - monthsDiff
          break
      }

      if (labelIndex >= 0 && labelIndex < labels.length) {
        systolicData[labelIndex] = metric.systolic
        diastolicData[labelIndex] = metric.diastolic
      }
    }
  })

  const chartData: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'Systolic',
        data: systolicData,
        borderColor: '#ef4444',
        backgroundColor: '#ef444420',
        tension: 0.3,
      },
      {
        label: 'Diastolic',
        data: diastolicData,
        borderColor: '#f59e0b',
        backgroundColor: '#f59e0b20',
        tension: 0.3,
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    plugins: {
      title: {
        display: true,
        text: `Blood Pressure Trend - ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}`,
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Pressure (mmHg)',
        },
        min: 60,
        max: 180,
      },
    },
  }

  return createLineChartConfig(chartData, options)
}

export function buildHeartRateChart(
  metrics: HealthMetric[],
  timeRange: TimeRange
): { data: ChartData<'line'>; options: ChartOptions<'line'> } {
  const { labels, data } = processMetricsForChart(metrics, timeRange, 'heart_rate')

  const chartData: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'Heart Rate',
        data,
        borderColor: getMetricColor('heart_rate'),
        backgroundColor: getMetricColor('heart_rate') + '20',
        fill: true,
        tension: 0.3,
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    plugins: {
      title: {
        display: true,
        text: `Heart Rate Trend - ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}`,
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'BPM',
        },
        min: 40,
        max: 200,
      },
    },
  }

  return createLineChartConfig(chartData, options)
}

export function buildSleepChart(
  metrics: HealthMetric[],
  timeRange: TimeRange
): { data: ChartData<'line'>; options: ChartOptions<'line'> } {
  const { labels, data } = processMetricsForChart(metrics, timeRange, 'sleep')

  const chartData: ChartData<'line'> = {
    labels,
    datasets: [
      {
        label: 'Sleep Hours',
        data,
        borderColor: getMetricColor('sleep'),
        backgroundColor: getMetricColor('sleep') + '20',
        fill: true,
        tension: 0.3,
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    plugins: {
      title: {
        display: true,
        text: `Sleep Trend - ${timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}`,
      },
    },
    scales: {
      y: {
        title: {
          display: true,
          text: 'Hours',
        },
        min: 0,
        max: 12,
      },
    },
  }

  return createLineChartConfig(chartData, options)
}

// Progress chart for goals
export function buildGoalProgressChart(
  progress: number,
  color: string = CHART_COLORS.primary
): { data: ChartData<'doughnut'>; options: ChartOptions<'doughnut'> } {
  const chartData: ChartData<'doughnut'> = {
    labels: ['Progress', 'Remaining'],
    datasets: [
      {
        data: [progress, 100 - progress],
        backgroundColor: [color, '#e5e7eb'],
        borderWidth: 0,
        cutout: '75%',
      },
    ],
  }

  const options: ChartOptions<'doughnut'> = {
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            return `${context.label}: ${context.parsed}%`
          },
        },
      },
    },
  }

  return createDoughnutChartConfig(chartData, options)
}

// Export chart as image
export function exportChartAsImage(chartRef: any, filename: string = 'chart.png'): void {
  if (chartRef?.current) {
    const canvas = chartRef.current.canvas
    const url = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = filename
    link.href = url
    link.click()
  }
}