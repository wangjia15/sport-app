'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HealthMetricForm } from '@/components/health/health-metric-form'
import { MetricChart } from '@/components/health/metric-chart'
import { GoalTracker } from '@/components/health/goal-tracker'
import { HealthExport } from '@/components/health/health-export'
import { useHealth } from '@/hooks/useHealth'
import { useAuth } from '@/hooks/useAuth'
import type { HealthMetric, HealthGoal } from '@/types/health'

export default function HealthPage() {
  const { isAuthenticated } = useAuth()
  const {
    metrics,
    goals,
    profile,
    fetchHealthMetrics,
    fetchHealthGoals,
    fetchHealthProfile,
    createHealthMetric,
    deleteHealthMetric,
    isLoading,
    error,
  } = useHealth()

  const [showMetricForm, setShowMetricForm] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [selectedMetricType, setSelectedMetricType] = useState<string>('weight')

  // Load data on component mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchHealthProfile()
      fetchHealthMetrics()
      fetchHealthGoals()
    }
  }, [isAuthenticated, fetchHealthProfile, fetchHealthMetrics, fetchHealthGoals])

  const handleCreateMetric = async (data: Omit<HealthMetric, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createHealthMetric(data)
      setShowMetricForm(false)
    } catch (err) {
      console.error('Failed to create metric:', err)
    }
  }

  const handleDeleteMetric = async (metricId: string) => {
    if (confirm('Are you sure you want to delete this health metric? This action cannot be undone.')) {
      try {
        await deleteHealthMetric(metricId)
      } catch (err) {
        console.error('Failed to delete metric:', err)
      }
    }
  }

  const recentMetrics = metrics.slice(0, 10)
  const activeGoals = goals.filter(goal => goal.status === 'active')
  const completedGoals = goals.filter(goal => goal.status === 'completed')

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Health Tracking</h1>
          <p className="text-gray-600 mb-6">Please sign in to track your health metrics and monitor your progress.</p>
          <Link href="/auth/login">
            <Button>Sign In</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold">Health Dashboard</h1>
            <p className="text-gray-600">Track your health metrics and monitor your wellness journey</p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => setShowMetricForm(true)}
              className="bg-green-600 hover:bg-green-700"
              disabled={showMetricForm}
            >
              + Add Metric
            </Button>
            <Link href="/health/profile">
              <Button variant="outline">
                Health Profile
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{metrics.length}</div>
            <div className="text-sm text-gray-600">Health Metrics</div>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-green-600">{activeGoals.length}</div>
            <div className="text-sm text-gray-600">Active Goals</div>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-purple-600">{completedGoals.length}</div>
            <div className="text-sm text-gray-600">Completed Goals</div>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-orange-600">
              {'--'}
            </div>
            <div className="text-sm text-gray-600">BMI (Coming Soon)</div>
          </div>
        </div>
      </div>

      {/* Add Metric Form */}
      {showMetricForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm mb-8">
          <h2 className="text-xl font-semibold mb-4">Record Health Metric</h2>
          <HealthMetricForm
            onCancel={() => setShowMetricForm(false)}
            onSuccess={() => {
              setShowMetricForm(false)
              fetchHealthMetrics()
            }}
          />
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Health Metrics Chart */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Health Trends</h2>
            <select
              value={selectedMetricType}
              onChange={(e) => setSelectedMetricType(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            >
              <option value="weight">Weight</option>
              <option value="blood_pressure_systolic">Blood Pressure</option>
              <option value="heart_rate">Heart Rate</option>
              <option value="sleep_hours">Sleep Hours</option>
              <option value="steps">Steps</option>
            </select>
          </div>

          {metrics.length > 0 ? (
            <MetricChart
              metrics={metrics}
              metricType={selectedMetricType as any}
              timeRange="month"
              height={300}
            />
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📊</div>
              <p className="text-gray-600 mb-4">No health metrics recorded yet</p>
              <Button
                onClick={() => setShowMetricForm(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                Record Your First Metric
              </Button>
            </div>
          )}
        </div>

        {/* Goals Tracker */}
        <div className="bg-white p-6 rounded-lg border shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Health Goals</h2>

          {goals.length > 0 ? (
            <GoalTracker
              goals={activeGoals}
              onGoalUpdated={() => fetchHealthGoals()}
            />
          ) : (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">🎯</div>
              <p className="text-gray-600 mb-4">No health goals set yet</p>
              <Link href="/health/profile">
                <Button className="bg-blue-600 hover:bg-blue-700">
                  Set Your First Goal
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Metrics */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold">Recent Health Metrics</h2>
          <p className="text-sm text-gray-600">
            Your latest health data recordings
          </p>
        </div>

        <div className="p-4">
          {recentMetrics.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">❤️</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No health metrics yet</h3>
              <p className="text-gray-600 mb-6">
                Start tracking your health by recording your first metric.
              </p>
              <Button
                onClick={() => setShowMetricForm(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                Record First Metric
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4">Type</th>
                    <th className="text-left py-2 px-4">Value</th>
                    <th className="text-left py-2 px-4">Date</th>
                    <th className="text-left py-2 px-4">Notes</th>
                    <th className="text-left py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {recentMetrics.map((metric) => (
                    <tr key={metric.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 capitalize">{metric.type.replace('_', ' ')}</td>
                      <td className="py-3 px-4 font-medium">
                        {metric.value} {metric.unit}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(metric.recordedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {metric.notes ? metric.notes.slice(0, 50) + (metric.notes.length > 50 ? '...' : '') : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <Button
                          onClick={() => handleDeleteMetric(metric.id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {metrics.length > 10 && (
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-600">
                    Showing {recentMetrics.length} of {metrics.length} metrics
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Health Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <HealthExport onClose={() => setShowExportDialog(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/health/profile" className="block">
          <div className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="text-2xl mb-2">👤</div>
            <h3 className="font-semibold">Health Profile</h3>
            <p className="text-sm text-gray-600">Update your health information and goals</p>
          </div>
        </Link>

        <div
          onClick={() => setShowMetricForm(true)}
          className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-2xl mb-2">📈</div>
          <h3 className="font-semibold">Track Metrics</h3>
          <p className="text-sm text-gray-600">Record weight, blood pressure, and more</p>
        </div>

        <div
          onClick={() => setShowExportDialog(true)}
          className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        >
          <div className="text-2xl mb-2">📊</div>
          <h3 className="font-semibold">Export Health Data</h3>
          <p className="text-sm text-gray-600">Download reports for healthcare providers</p>
        </div>
      </div>
    </div>
  )
}