import { useState, useCallback, useEffect } from 'react'
import { useHealthStore } from '@/store/health'
import { healthAPI } from '@/lib/api/health'
import type {
  HealthMetric,
  HealthProfile,
  HealthGoal,
  HealthEvent,
  CreateHealthMetricRequest,
  UpdateHealthMetricRequest,
  CreateHealthProfileRequest,
  UpdateHealthProfileRequest,
  CreateHealthGoalRequest,
  UpdateHealthGoalRequest,
  CreateHealthEventRequest,
  UpdateHealthEventRequest,
  MetricType,
  TimeRange
} from '@/types/health'

export function useHealth() {
  const [actionLoading, setActionLoading] = useState<Record<string, boolean>>({})

  const {
    // State
    metrics,
    profile,
    goals,
    events,
    dashboardData,
    trendData,
    isLoading,
    error,
    selectedTimeRange,
    selectedMetricType,
    metricsPagination,
    goalsPagination,
    eventsPagination,

    // Actions
    setMetrics,
    addMetric,
    updateMetric,
    removeMetric,
    setProfile,
    updateProfile,
    setGoals,
    addGoal,
    updateGoal,
    removeGoal,
    setEvents,
    addEvent,
    updateEvent,
    removeEvent,
    setDashboardData,
    setTrendData,
    setLoading,
    setError,
    clearError,
    setSelectedTimeRange,
    setSelectedMetricType,
    setMetricsPagination,
    setGoalsPagination,
    setEventsPagination,

    // Utility functions
    getMetricsByType,
    getActiveGoals,
    getUpcomingEvents,
    getRecentMetrics
  } = useHealthStore()

  // Helper function to manage action loading states
  const withLoading = useCallback(async <T>(
    actionKey: string,
    action: () => Promise<T>
  ): Promise<T> => {
    setActionLoading(prev => ({ ...prev, [actionKey]: true }))
    setError(null)

    try {
      const result = await action()
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred'
      setError(errorMessage)
      throw err
    } finally {
      setActionLoading(prev => ({ ...prev, [actionKey]: false }))
    }
  }, [setError])

  // Health Metrics Operations
  const fetchHealthMetrics = useCallback(async (params?: {
    type?: MetricType
    startDate?: string
    endDate?: string
    limit?: number
    page?: number
  }) => {
    return withLoading('fetchMetrics', async () => {
      const response = await healthAPI.getHealthMetrics(params)
      setMetrics(response.data)
      setMetricsPagination(response.pagination)
      return response
    })
  }, [withLoading, setMetrics, setMetricsPagination])

  const createHealthMetric = useCallback(async (data: CreateHealthMetricRequest) => {
    return withLoading('createMetric', async () => {
      const response = await healthAPI.createHealthMetric(data)
      addMetric(response.data)
      return response.data
    })
  }, [withLoading, addMetric])

  const updateHealthMetric = useCallback(async (data: UpdateHealthMetricRequest) => {
    return withLoading('updateMetric', async () => {
      const response = await healthAPI.updateHealthMetric(data)
      updateMetric(data.id, response.data)
      return response.data
    })
  }, [withLoading, updateMetric])

  const deleteHealthMetric = useCallback(async (id: string) => {
    return withLoading('deleteMetric', async () => {
      await healthAPI.deleteHealthMetric(id)
      removeMetric(id)
    })
  }, [withLoading, removeMetric])

  // Health Profile Operations
  const fetchHealthProfile = useCallback(async () => {
    return withLoading('fetchProfile', async () => {
      const response = await healthAPI.getHealthProfile()
      setProfile(response.data)
      return response.data
    })
  }, [withLoading, setProfile])

  const createHealthProfile = useCallback(async (data: CreateHealthProfileRequest) => {
    return withLoading('createProfile', async () => {
      const response = await healthAPI.createHealthProfile(data)
      setProfile(response.data)
      return response.data
    })
  }, [withLoading, setProfile])

  const updateHealthProfile = useCallback(async (data: UpdateHealthProfileRequest) => {
    return withLoading('updateProfile', async () => {
      const response = await healthAPI.updateHealthProfile(data)
      setProfile(response.data)
      return response.data
    })
  }, [withLoading, setProfile])

  // Health Goals Operations
  const fetchHealthGoals = useCallback(async (params?: {
    status?: string
    type?: string
    limit?: number
    page?: number
  }) => {
    return withLoading('fetchGoals', async () => {
      const response = await healthAPI.getHealthGoals(params)
      setGoals(response.data)
      setGoalsPagination(response.pagination)
      return response
    })
  }, [withLoading, setGoals, setGoalsPagination])

  const createHealthGoal = useCallback(async (data: CreateHealthGoalRequest) => {
    return withLoading('createGoal', async () => {
      const response = await healthAPI.createHealthGoal(data)
      addGoal(response.data)
      return response.data
    })
  }, [withLoading, addGoal])

  const updateHealthGoal = useCallback(async (data: UpdateHealthGoalRequest) => {
    return withLoading('updateGoal', async () => {
      const response = await healthAPI.updateHealthGoal(data)
      updateGoal(data.id, response.data)
      return response.data
    })
  }, [withLoading, updateGoal])

  const deleteHealthGoal = useCallback(async (id: string) => {
    return withLoading('deleteGoal', async () => {
      await healthAPI.deleteHealthGoal(id)
      removeGoal(id)
    })
  }, [withLoading, removeGoal])

  // Health Events Operations
  const fetchHealthEvents = useCallback(async (params?: {
    type?: string
    startDate?: string
    endDate?: string
    limit?: number
    page?: number
  }) => {
    return withLoading('fetchEvents', async () => {
      const response = await healthAPI.getHealthEvents(params)
      setEvents(response.data)
      setEventsPagination(response.pagination)
      return response
    })
  }, [withLoading, setEvents, setEventsPagination])

  const createHealthEvent = useCallback(async (data: CreateHealthEventRequest) => {
    return withLoading('createEvent', async () => {
      const response = await healthAPI.createHealthEvent(data)
      addEvent(response.data)
      return response.data
    })
  }, [withLoading, addEvent])

  const updateHealthEvent = useCallback(async (data: UpdateHealthEventRequest) => {
    return withLoading('updateEvent', async () => {
      const response = await healthAPI.updateHealthEvent(data)
      updateEvent(data.id, response.data)
      return response.data
    })
  }, [withLoading, updateEvent])

  const deleteHealthEvent = useCallback(async (id: string) => {
    return withLoading('deleteEvent', async () => {
      await healthAPI.deleteHealthEvent(id)
      removeEvent(id)
    })
  }, [withLoading, removeEvent])

  // Dashboard and Analytics
  const fetchDashboardData = useCallback(async () => {
    return withLoading('fetchDashboard', async () => {
      const response = await healthAPI.getHealthDashboard()
      setDashboardData(response.data)
      return response.data
    })
  }, [withLoading, setDashboardData])

  const fetchMetricTrends = useCallback(async (params: {
    type: MetricType
    timeRange: TimeRange
    startDate?: string
    endDate?: string
  }) => {
    return withLoading('fetchTrends', async () => {
      const response = await healthAPI.getMetricTrends(params)
      setTrendData(params.type, params.timeRange, response.data)
      return response.data
    })
  }, [withLoading, setTrendData])

  // Export functionality
  const exportHealthData = useCallback(async (params?: {
    format?: 'csv' | 'pdf'
    startDate?: string
    endDate?: string
    types?: MetricType[]
  }) => {
    return withLoading('exportData', async () => {
      const blob = await healthAPI.exportHealthData(params)

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `health-data-${new Date().toISOString().split('T')[0]}.${params?.format || 'csv'}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      return blob
    })
  }, [withLoading])

  // Bulk operations
  const bulkCreateMetrics = useCallback(async (metricsData: CreateHealthMetricRequest[]) => {
    return withLoading('bulkCreateMetrics', async () => {
      const response = await healthAPI.bulkCreateHealthMetrics(metricsData)
      // Refresh metrics after bulk operation
      await fetchHealthMetrics()
      return response.data
    })
  }, [withLoading, fetchHealthMetrics])

  const bulkDeleteMetrics = useCallback(async (ids: string[]) => {
    return withLoading('bulkDeleteMetrics', async () => {
      const response = await healthAPI.bulkDeleteHealthMetrics(ids)
      // Remove metrics from store
      ids.forEach(id => removeMetric(id))
      return response.data
    })
  }, [withLoading, removeMetric])

  // Utility functions
  const refreshAllData = useCallback(async () => {
    setLoading(true)
    try {
      await Promise.all([
        fetchHealthMetrics(),
        fetchHealthProfile(),
        fetchHealthGoals(),
        fetchHealthEvents(),
        fetchDashboardData()
      ])
    } catch (err) {
      console.error('Error refreshing health data:', err)
    } finally {
      setLoading(false)
    }
  }, [
    setLoading,
    fetchHealthMetrics,
    fetchHealthProfile,
    fetchHealthGoals,
    fetchHealthEvents,
    fetchDashboardData
  ])

  const getMetricsByTypeAndRange = useCallback((
    type: MetricType,
    timeRange: TimeRange
  ): HealthMetric[] => {
    const now = new Date()
    let startDate: Date

    switch (timeRange) {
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

    return metrics
      .filter(m => m.type === type && new Date(m.recordedAt) >= startDate)
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
  }, [metrics])

  // Auto-refresh dashboard data on mount and periodically
  useEffect(() => {
    fetchDashboardData()

    // Set up periodic refresh every 5 minutes
    const interval = setInterval(fetchDashboardData, 5 * 60 * 1000)

    return () => clearInterval(interval)
  }, [fetchDashboardData])

  return {
    // State
    metrics,
    profile,
    goals,
    events,
    dashboardData,
    trendData,
    isLoading,
    error,
    selectedTimeRange,
    selectedMetricType,
    metricsPagination,
    goalsPagination,
    eventsPagination,
    actionLoading,

    // Metrics operations
    fetchHealthMetrics,
    createHealthMetric,
    updateHealthMetric,
    deleteHealthMetric,
    bulkCreateMetrics,
    bulkDeleteMetrics,

    // Profile operations
    fetchHealthProfile,
    createHealthProfile,
    updateHealthProfile,

    // Goals operations
    fetchHealthGoals,
    createHealthGoal,
    updateHealthGoal,
    deleteHealthGoal,

    // Events operations
    fetchHealthEvents,
    createHealthEvent,
    updateHealthEvent,
    deleteHealthEvent,

    // Dashboard and analytics
    fetchDashboardData,
    fetchMetricTrends,

    // Utility operations
    exportHealthData,
    refreshAllData,
    clearError,
    setSelectedTimeRange,
    setSelectedMetricType,

    // Computed data
    getMetricsByType,
    getMetricsByTypeAndRange,
    getActiveGoals,
    getUpcomingEvents,
    getRecentMetrics,

    // Loading states for specific actions
    isCreatingMetric: actionLoading.createMetric || false,
    isUpdatingMetric: actionLoading.updateMetric || false,
    isDeletingMetric: actionLoading.deleteMetric || false,
    isCreatingProfile: actionLoading.createProfile || false,
    isUpdatingProfile: actionLoading.updateProfile || false,
    isCreatingGoal: actionLoading.createGoal || false,
    isUpdatingGoal: actionLoading.updateGoal || false,
    isDeletingGoal: actionLoading.deleteGoal || false,
    isCreatingEvent: actionLoading.createEvent || false,
    isUpdatingEvent: actionLoading.updateEvent || false,
    isDeletingEvent: actionLoading.deleteEvent || false,
    isExportingData: actionLoading.exportData || false,
  }
}

// Hook for managing health metric forms
export function useHealthMetricForm() {
  const { createHealthMetric, updateHealthMetric, isCreatingMetric, isUpdatingMetric } = useHealth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submitMetric = useCallback(async (
    data: CreateHealthMetricRequest,
    options?: { onSuccess?: (metric: HealthMetric) => void; onError?: (error: string) => void }
  ) => {
    setIsSubmitting(true)
    try {
      const metric = await createHealthMetric(data)
      options?.onSuccess?.(metric)
      return metric
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save metric'
      options?.onError?.(errorMessage)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }, [createHealthMetric])

  const updateMetric = useCallback(async (
    data: UpdateHealthMetricRequest,
    options?: { onSuccess?: (metric: HealthMetric) => void; onError?: (error: string) => void }
  ) => {
    setIsSubmitting(true)
    try {
      const metric = await updateHealthMetric(data)
      options?.onSuccess?.(metric)
      return metric
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update metric'
      options?.onError?.(errorMessage)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }, [updateHealthMetric])

  return {
    submitMetric,
    updateMetric,
    isSubmitting: isSubmitting || isCreatingMetric || isUpdatingMetric,
  }
}