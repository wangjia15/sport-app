'use client'

import { useEffect, useRef, useState } from 'react'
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
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type {
  HealthMetric,
  MetricType,
  TimeRange,
  ChartType
} from '@/types/health'
import {
  buildWeightChart,
  buildBloodPressureChart,
  buildHeartRateChart,
  buildSleepChart,
  buildGoalProgressChart,
  getMetricColor,
  exportChartAsImage
} from '@/lib/health/charts'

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
  ArcElement
)

interface MetricChartProps {
  metrics: HealthMetric[]
  metricType: MetricType
  timeRange: TimeRange
  chartType?: ChartType
  title?: string
  height?: number
  showControls?: boolean
  showExport?: boolean
  className?: string
}

export function MetricChart({
  metrics,
  metricType,
  timeRange,
  chartType = 'line',
  title,
  height = 300,
  showControls = true,
  showExport = false,
  className = ''
}: MetricChartProps) {
  const chartRef = useRef<any>(null)
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>(timeRange)
  const [selectedChartType, setSelectedChartType] = useState<ChartType>(chartType)

  // Filter metrics by type and time range
  const filteredMetrics = metrics.filter(metric => {
    if (metric.type !== metricType) return false

    const now = new Date()
    const metricDate = new Date(metric.recordedAt)
    let startDate: Date

    switch (selectedTimeRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        break
      case 'quarter':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
        break
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
        break
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    }

    return metricDate >= startDate
  })

  // Build chart configuration based on metric type
  const getChartConfig = () => {
    switch (metricType) {
      case 'weight':
        return buildWeightChart(filteredMetrics, selectedTimeRange)
      case 'blood_pressure':
        return buildBloodPressureChart(filteredMetrics, selectedTimeRange)
      case 'heart_rate':
        return buildHeartRateChart(filteredMetrics, selectedTimeRange)
      case 'sleep':
        return buildSleepChart(filteredMetrics, selectedTimeRange)
      default:
        // Generic chart for other metric types
        return buildGenericChart(filteredMetrics, metricType, selectedTimeRange)
    }
  }

  // Generic chart builder for custom metrics
  const buildGenericChart = (metrics: HealthMetric[], type: MetricType, range: TimeRange) => {
    const sortedMetrics = [...metrics].sort(
      (a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime()
    )

    const labels = sortedMetrics.map(m =>
      new Date(m.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    )
    const data = sortedMetrics.map(m => m.value)

    const chartData = {
      labels,
      datasets: [
        {
          label: type.charAt(0).toUpperCase() + type.slice(1),
          data,
          borderColor: getMetricColor(type),
          backgroundColor: getMetricColor(type) + '20',
          fill: selectedChartType === 'line',
          tension: 0.3,
        },
      ],
    }

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: !!title,
          text: title || `${type} Trend`,
        },
        legend: {
          display: true,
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
        },
      },
    }

    return { data: chartData, options }
  }

  const chartConfig = getChartConfig()

  // Handle export
  const handleExport = () => {
    const filename = `${metricType}-chart-${selectedTimeRange}-${new Date().toISOString().split('T')[0]}.png`
    exportChartAsImage(chartRef, filename)
  }

  // Render appropriate chart component
  const renderChart = () => {
    const commonProps = {
      ref: chartRef,
      data: chartConfig.data,
      options: {
        ...chartConfig.options,
        maintainAspectRatio: false,
      },
      height,
    }

    switch (selectedChartType) {
      case 'bar':
        return <Bar {...commonProps} />
      case 'doughnut':
        // Special handling for doughnut charts (typically used for progress)
        if (filteredMetrics.length > 0) {
          const latestMetric = filteredMetrics[filteredMetrics.length - 1]
          const progressConfig = buildGoalProgressChart(latestMetric.value, getMetricColor(metricType))
          return <Doughnut {...commonProps} data={progressConfig.data} options={progressConfig.options} />
        }
        return <div className="flex items-center justify-center h-full text-gray-500">No data available</div>
      case 'line':
      default:
        return <Line {...commonProps} />
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Chart Controls */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Time Range Selector */}
            <div className="flex items-center gap-2">
              <Label className="text-sm font-medium">Time Range:</Label>
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value as TimeRange)}
                className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
              </select>
            </div>

            {/* Chart Type Selector */}
            <div className="flex items-center gap-2">
              <Label className="text-sm font-medium">Chart Type:</Label>
              <select
                value={selectedChartType}
                onChange={(e) => setSelectedChartType(e.target.value as ChartType)}
                className="px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="line">Line</option>
                <option value="bar">Bar</option>
                {metricType !== 'blood_pressure' && <option value="doughnut">Progress</option>}
              </select>
            </div>
          </div>

          {/* Export Button */}
          {showExport && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleExport}
            >
              Export Chart
            </Button>
          )}
        </div>
      )}

      {/* Chart Container */}
      <div
        className="relative bg-white rounded-lg border p-4"
        style={{ height: `${height}px` }}
      >
        {filteredMetrics.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-2">
            <div className="text-2xl">📊</div>
            <div className="text-lg font-medium">No data available</div>
            <div className="text-sm">
              Start tracking {metricType.replace('_', ' ')} metrics to see your trends
            </div>
          </div>
        ) : (
          renderChart()
        )}
      </div>

      {/* Chart Stats */}
      {filteredMetrics.length > 0 && (
        <div className="grid grid-cols-2 gap-4 text-sm lg:grid-cols-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-600">Total Records</div>
            <div className="text-lg font-bold text-gray-900">{filteredMetrics.length}</div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-600">Average</div>
            <div className="text-lg font-bold text-gray-900">
              {(filteredMetrics.reduce((sum, m) => sum + m.value, 0) / filteredMetrics.length).toFixed(1)}
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-600">Minimum</div>
            <div className="text-lg font-bold text-gray-900">
              {Math.min(...filteredMetrics.map(m => m.value)).toFixed(1)}
            </div>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-600">Maximum</div>
            <div className="text-lg font-bold text-gray-900">
              {Math.max(...filteredMetrics.map(m => m.value)).toFixed(1)}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Progress Chart Component for Goals
interface ProgressChartProps {
  progress: number
  title?: string
  color?: string
  size?: number
  showPercentage?: boolean
  className?: string
}

export function ProgressChart({
  progress,
  title,
  color,
  size = 150,
  showPercentage = true,
  className = ''
}: ProgressChartProps) {
  const chartRef = useRef<any>(null)
  const { data, options } = buildGoalProgressChart(progress, color)

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <Doughnut
        ref={chartRef}
        data={data}
        options={{
          ...options,
          maintainAspectRatio: false,
        }}
      />
      {showPercentage && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-2xl font-bold" style={{ color }}>
            {progress}%
          </div>
          {title && <div className="text-xs text-gray-600 text-center">{title}</div>}
        </div>
      )}
    </div>
  )
}

// Mini Chart Component for Dashboard Cards
interface MiniChartProps {
  metrics: HealthMetric[]
  metricType: MetricType
  height?: number
  showAxes?: boolean
  className?: string
}

export function MiniChart({
  metrics,
  metricType,
  height = 60,
  showAxes = false,
  className = ''
}: MiniChartProps) {
  const recentMetrics = metrics
    .filter(m => m.type === metricType)
    .sort((a, b) => new Date(a.recordedAt).getTime() - new Date(b.recordedAt).getTime())
    .slice(-7) // Last 7 data points

  if (recentMetrics.length === 0) {
    return (
      <div
        className={`flex items-center justify-center text-gray-400 ${className}`}
        style={{ height }}
      >
        No data
      </div>
    )
  }

  const data = {
    labels: recentMetrics.map(() => ''),
    datasets: [
      {
        data: recentMetrics.map(m => m.value),
        borderColor: getMetricColor(metricType),
        backgroundColor: getMetricColor(metricType) + '20',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        enabled: true,
        mode: 'nearest' as const,
        intersect: false,
      },
    },
    scales: {
      x: {
        display: showAxes,
        grid: { display: false },
      },
      y: {
        display: showAxes,
        grid: { display: false },
      },
    },
    elements: {
      point: { radius: 0 },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
    },
  }

  return (
    <div className={className} style={{ height }}>
      <Line data={data} options={options} />
    </div>
  )
}