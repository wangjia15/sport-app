'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useHealth } from '@/hooks/useHealth'
import {
  exportToCSV,
  exportToJSON,
  generateMedicalSummary,
  downloadHealthData,
  generateExportFilename,
  type HealthExportOptions,
  type HealthExportData
} from '@/lib/health/export'
import type { TimeRange } from '@/types/health'

interface HealthExportProps {
  onClose?: () => void
}

export function HealthExport({ onClose }: HealthExportProps) {
  const { metrics, profile, goals, events } = useHealth()
  const [options, setOptions] = useState<HealthExportOptions>({
    format: 'csv',
    includeMetrics: true,
    includeGoals: true,
    includeEvents: false,
    includeProfile: true
  })
  const [dateRange, setDateRange] = useState<'all' | '30days' | '90days' | 'year' | 'custom'>('all')
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')
  const [isExporting, setIsExporting] = useState(false)

  const filterDataByDateRange = (): HealthExportData => {
    let filteredMetrics = metrics
    let filteredEvents = events
    let exportDateRange: { start: string, end: string } | undefined

    if (dateRange !== 'all') {
      const now = new Date()
      let startDate: Date

      switch (dateRange) {
        case '30days':
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
          break
        case '90days':
          startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
          break
        case 'year':
          startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
          break
        case 'custom':
          if (!customStartDate || !customEndDate) {
            startDate = new Date(0) // Include all if custom dates not set
            break
          }
          startDate = new Date(customStartDate)
          const endDate = new Date(customEndDate)

          filteredMetrics = metrics.filter(m => {
            const recordedDate = new Date(m.recordedAt)
            return recordedDate >= startDate && recordedDate <= endDate
          })

          filteredEvents = events.filter(e => {
            const eventDate = new Date(e.date)
            return eventDate >= startDate && eventDate <= endDate
          })

          exportDateRange = {
            start: startDate.toISOString().slice(0, 10),
            end: endDate.toISOString().slice(0, 10)
          }

          return {
            profile: options.includeProfile ? (profile || undefined) : undefined,
            metrics: options.includeMetrics ? filteredMetrics : undefined,
            goals: options.includeGoals ? goals : undefined,
            events: options.includeEvents ? filteredEvents : undefined,
            generatedAt: new Date().toISOString(),
            dateRange: exportDateRange
          }
      }

      const endDate = now
      filteredMetrics = metrics.filter(m => {
        const recordedDate = new Date(m.recordedAt)
        return recordedDate >= startDate && recordedDate <= endDate
      })

      filteredEvents = events.filter(e => {
        const eventDate = new Date(e.date)
        return eventDate >= startDate && eventDate <= endDate
      })

      exportDateRange = {
        start: startDate.toISOString().slice(0, 10),
        end: endDate.toISOString().slice(0, 10)
      }
    }

    return {
      profile: options.includeProfile ? (profile || undefined) : undefined,
      metrics: options.includeMetrics ? filteredMetrics : undefined,
      goals: options.includeGoals ? goals : undefined,
      events: options.includeEvents ? filteredEvents : undefined,
      generatedAt: new Date().toISOString(),
      dateRange: exportDateRange
    }
  }

  const handleExport = async () => {
    setIsExporting(true)

    try {
      const exportData = filterDataByDateRange()
      let exportedContent: string
      let mimeType: string
      let fileExtension: string

      switch (options.format) {
        case 'csv':
          exportedContent = exportToCSV(exportData)
          mimeType = 'text/csv'
          fileExtension = 'csv'
          break
        case 'json':
          exportedContent = exportToJSON(exportData)
          mimeType = 'application/json'
          fileExtension = 'json'
          break
        case 'pdf':
          // For now, export as formatted text (PDF generation would require additional library)
          exportedContent = generateMedicalSummary(exportData)
          mimeType = 'text/plain'
          fileExtension = 'txt'
          break
        default:
          throw new Error('Unsupported export format')
      }

      const filename = generateExportFilename(fileExtension, exportData.dateRange)
      downloadHealthData(exportedContent, filename, mimeType)

    } catch (error) {
      console.error('Export failed:', error)
      alert('Export failed. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const getDataSummary = () => {
    const filteredData = filterDataByDateRange()
    const metricsCount = filteredData.metrics?.length || 0
    const goalsCount = filteredData.goals?.length || 0
    const eventsCount = filteredData.events?.length || 0

    return {
      metricsCount,
      goalsCount,
      eventsCount,
      hasProfile: !!filteredData.profile
    }
  }

  const summary = getDataSummary()

  return (
    <div className="space-y-6">
      <div className="border-b pb-4">
        <h2 className="text-xl font-semibold">Export Health Data</h2>
        <p className="text-sm text-gray-600 mt-1">
          Download your health information for sharing with healthcare providers or personal backup.
        </p>
      </div>

      {/* Export Format Selection */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Export Format</Label>
        <div className="grid grid-cols-3 gap-3">
          {(['csv', 'json', 'pdf'] as const).map((format) => (
            <label key={format} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="format"
                value={format}
                checked={options.format === format}
                onChange={(e) => setOptions({ ...options, format: e.target.value as any })}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm font-medium">
                {format.toUpperCase()}
                {format === 'pdf' && (
                  <span className="text-xs text-gray-500 ml-1">(Text format)</span>
                )}
              </span>
            </label>
          ))}
        </div>
        <div className="text-xs text-gray-600 space-y-1">
          <p>• <strong>CSV</strong>: Spreadsheet compatible, best for data analysis</p>
          <p>• <strong>JSON</strong>: Machine readable, complete data structure</p>
          <p>• <strong>PDF</strong>: Medical summary format, readable text report</p>
        </div>
      </div>

      {/* Date Range Selection */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Date Range</Label>
        <div className="grid grid-cols-2 gap-3">
          {(['all', '30days', '90days', 'year'] as const).map((range) => (
            <label key={range} className="flex items-center space-x-2 cursor-pointer">
              <input
                type="radio"
                name="dateRange"
                value={range}
                checked={dateRange === range}
                onChange={(e) => setDateRange(e.target.value as any)}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-sm">
                {range === 'all' ? 'All time' :
                 range === '30days' ? 'Last 30 days' :
                 range === '90days' ? 'Last 90 days' :
                 'Last year'}
              </span>
            </label>
          ))}
        </div>

        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="radio"
            name="dateRange"
            value="custom"
            checked={dateRange === 'custom'}
            onChange={(e) => setDateRange('custom')}
            className="w-4 h-4 text-blue-600"
          />
          <span className="text-sm">Custom date range</span>
        </label>

        {dateRange === 'custom' && (
          <div className="ml-6 grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="startDate" className="text-sm">Start Date</Label>
              <input
                id="startDate"
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
            <div>
              <Label htmlFor="endDate" className="text-sm">End Date</Label>
              <input
                id="endDate"
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Data Selection */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Include Data</Label>
        <div className="space-y-2">
          {([
            { key: 'includeProfile' as const, label: 'Health Profile', count: summary.hasProfile ? 1 : 0 },
            { key: 'includeMetrics' as const, label: 'Health Metrics', count: summary.metricsCount },
            { key: 'includeGoals' as const, label: 'Health Goals', count: summary.goalsCount },
            { key: 'includeEvents' as const, label: 'Health Events', count: summary.eventsCount }
          ]).map(({ key, label, count }) => (
            <label key={key} className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={options[key] || false}
                  onChange={(e) => setOptions({ ...options, [key]: e.target.checked })}
                  className="w-4 h-4 text-blue-600"
                />
                <span className="text-sm">{label}</span>
              </div>
              <span className="text-xs text-gray-500">
                ({count} {count === 1 ? 'item' : 'items'})
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Export Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">Export Summary</h3>
        <div className="text-xs text-blue-700 space-y-1">
          <p>Format: {options.format.toUpperCase()}</p>
          <p>Date Range: {dateRange === 'all' ? 'All time' :
                          dateRange === '30days' ? 'Last 30 days' :
                          dateRange === '90days' ? 'Last 90 days' :
                          dateRange === 'year' ? 'Last year' :
                          dateRange === 'custom' && customStartDate && customEndDate ?
                            `${customStartDate} to ${customEndDate}` : 'Custom (dates not set)'}</p>
          <p>Total items: {
            (options.includeProfile && summary.hasProfile ? 1 : 0) +
            (options.includeMetrics ? summary.metricsCount : 0) +
            (options.includeGoals ? summary.goalsCount : 0) +
            (options.includeEvents ? summary.eventsCount : 0)
          }</p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        {onClose && (
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        )}
        <Button
          onClick={handleExport}
          disabled={isExporting || (dateRange === 'custom' && (!customStartDate || !customEndDate))}
          className="bg-green-600 hover:bg-green-700"
        >
          {isExporting ? 'Exporting...' : 'Export Data'}
        </Button>
      </div>

      {/* Privacy Notice */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start space-x-2">
          <div className="text-yellow-600 mt-0.5">⚠️</div>
          <div>
            <h4 className="text-sm font-medium text-yellow-900">Privacy Notice</h4>
            <p className="text-xs text-yellow-700 mt-1">
              Exported health data contains sensitive personal information. Please handle and share responsibly.
              Ensure secure transmission when sharing with healthcare providers.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}