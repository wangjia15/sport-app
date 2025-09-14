import { useAuthStore } from '@/store/auth'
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
  HealthDashboardData,
  MetricTrendData,
  TimeRange,
  MetricType
} from '@/types/health'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'

interface ApiResponse<T> {
  data: T
  message?: string
}

interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

class HealthAPI {
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    // Add auth token if available
    const token = useAuthStore.getState().token
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      }
    }

    const response = await fetch(url, config)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `API Error: ${response.status}`)
    }

    return response.json()
  }

  // Health Metrics API
  async getHealthMetrics(params?: {
    type?: MetricType
    startDate?: string
    endDate?: string
    limit?: number
    page?: number
  }): Promise<PaginatedResponse<HealthMetric>> {
    const searchParams = new URLSearchParams()
    if (params?.type) searchParams.append('type', params.type)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.page) searchParams.append('page', params.page.toString())

    const queryString = searchParams.toString()
    const endpoint = `/health/metrics${queryString ? `?${queryString}` : ''}`

    return this.request<PaginatedResponse<HealthMetric>>(endpoint)
  }

  async getHealthMetric(id: string): Promise<ApiResponse<HealthMetric>> {
    return this.request<ApiResponse<HealthMetric>>(`/health/metrics/${id}`)
  }

  async createHealthMetric(data: CreateHealthMetricRequest): Promise<ApiResponse<HealthMetric>> {
    return this.request<ApiResponse<HealthMetric>>('/health/metrics', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateHealthMetric(data: UpdateHealthMetricRequest): Promise<ApiResponse<HealthMetric>> {
    const { id, ...updateData } = data
    return this.request<ApiResponse<HealthMetric>>(`/health/metrics/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    })
  }

  async deleteHealthMetric(id: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<ApiResponse<{ message: string }>>(`/health/metrics/${id}`, {
      method: 'DELETE',
    })
  }

  // Health Profile API
  async getHealthProfile(): Promise<ApiResponse<HealthProfile>> {
    return this.request<ApiResponse<HealthProfile>>('/health/profile')
  }

  async createHealthProfile(data: CreateHealthProfileRequest): Promise<ApiResponse<HealthProfile>> {
    return this.request<ApiResponse<HealthProfile>>('/health/profile', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateHealthProfile(data: UpdateHealthProfileRequest): Promise<ApiResponse<HealthProfile>> {
    return this.request<ApiResponse<HealthProfile>>('/health/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  // Health Goals API
  async getHealthGoals(params?: {
    status?: string
    type?: string
    limit?: number
    page?: number
  }): Promise<PaginatedResponse<HealthGoal>> {
    const searchParams = new URLSearchParams()
    if (params?.status) searchParams.append('status', params.status)
    if (params?.type) searchParams.append('type', params.type)
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.page) searchParams.append('page', params.page.toString())

    const queryString = searchParams.toString()
    const endpoint = `/health/goals${queryString ? `?${queryString}` : ''}`

    return this.request<PaginatedResponse<HealthGoal>>(endpoint)
  }

  async getHealthGoal(id: string): Promise<ApiResponse<HealthGoal>> {
    return this.request<ApiResponse<HealthGoal>>(`/health/goals/${id}`)
  }

  async createHealthGoal(data: CreateHealthGoalRequest): Promise<ApiResponse<HealthGoal>> {
    return this.request<ApiResponse<HealthGoal>>('/health/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateHealthGoal(data: UpdateHealthGoalRequest): Promise<ApiResponse<HealthGoal>> {
    const { id, ...updateData } = data
    return this.request<ApiResponse<HealthGoal>>(`/health/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    })
  }

  async deleteHealthGoal(id: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<ApiResponse<{ message: string }>>(`/health/goals/${id}`, {
      method: 'DELETE',
    })
  }

  // Health Events API
  async getHealthEvents(params?: {
    type?: string
    startDate?: string
    endDate?: string
    limit?: number
    page?: number
  }): Promise<PaginatedResponse<HealthEvent>> {
    const searchParams = new URLSearchParams()
    if (params?.type) searchParams.append('type', params.type)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.page) searchParams.append('page', params.page.toString())

    const queryString = searchParams.toString()
    const endpoint = `/health/events${queryString ? `?${queryString}` : ''}`

    return this.request<PaginatedResponse<HealthEvent>>(endpoint)
  }

  async getHealthEvent(id: string): Promise<ApiResponse<HealthEvent>> {
    return this.request<ApiResponse<HealthEvent>>(`/health/events/${id}`)
  }

  async createHealthEvent(data: CreateHealthEventRequest): Promise<ApiResponse<HealthEvent>> {
    return this.request<ApiResponse<HealthEvent>>('/health/events', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateHealthEvent(data: UpdateHealthEventRequest): Promise<ApiResponse<HealthEvent>> {
    const { id, ...updateData } = data
    return this.request<ApiResponse<HealthEvent>>(`/health/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    })
  }

  async deleteHealthEvent(id: string): Promise<ApiResponse<{ message: string }>> {
    return this.request<ApiResponse<{ message: string }>>(`/health/events/${id}`, {
      method: 'DELETE',
    })
  }

  // Dashboard and Analytics API
  async getHealthDashboard(): Promise<ApiResponse<HealthDashboardData>> {
    return this.request<ApiResponse<HealthDashboardData>>('/health/dashboard')
  }

  async getMetricTrends(params: {
    type: MetricType
    timeRange: TimeRange
    startDate?: string
    endDate?: string
  }): Promise<ApiResponse<MetricTrendData>> {
    const searchParams = new URLSearchParams()
    searchParams.append('type', params.type)
    searchParams.append('timeRange', params.timeRange)
    if (params.startDate) searchParams.append('startDate', params.startDate)
    if (params.endDate) searchParams.append('endDate', params.endDate)

    const queryString = searchParams.toString()
    return this.request<ApiResponse<MetricTrendData>>(`/health/trends?${queryString}`)
  }

  // Export functionality
  async exportHealthData(params?: {
    format?: 'csv' | 'pdf'
    startDate?: string
    endDate?: string
    types?: MetricType[]
  }): Promise<Blob> {
    const searchParams = new URLSearchParams()
    if (params?.format) searchParams.append('format', params.format)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.types) {
      params.types.forEach(type => searchParams.append('types', type))
    }

    const queryString = searchParams.toString()
    const endpoint = `/health/export${queryString ? `?${queryString}` : ''}`

    const token = useAuthStore.getState().token
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || `Export failed: ${response.status}`)
    }

    return response.blob()
  }

  // Bulk operations
  async bulkCreateHealthMetrics(metrics: CreateHealthMetricRequest[]): Promise<ApiResponse<HealthMetric[]>> {
    return this.request<ApiResponse<HealthMetric[]>>('/health/metrics/bulk', {
      method: 'POST',
      body: JSON.stringify({ metrics }),
    })
  }

  async bulkDeleteHealthMetrics(ids: string[]): Promise<ApiResponse<{ deletedCount: number }>> {
    return this.request<ApiResponse<{ deletedCount: number }>>('/health/metrics/bulk', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    })
  }
}

export const healthAPI = new HealthAPI()

// Export types for convenience
export type {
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
  HealthDashboardData,
  MetricTrendData,
  ApiResponse,
  PaginatedResponse
}