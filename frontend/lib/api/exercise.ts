import { useAuthStore } from '@/store/auth'
import type {
  ExerciseSession,
  ExerciseType,
  ExerciseLog,
  ExerciseTemplate,
  ExerciseStats,
  PersonalRecord,
  CreateExerciseSessionRequest,
  UpdateExerciseSessionRequest,
  CreateExerciseLogRequest,
  UpdateExerciseLogRequest,
  CreateExerciseTypeRequest,
  UpdateExerciseTypeRequest,
  ExerciseTypeFilters,
  ExerciseSessionFilters
} from '@/types/exercise'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'

interface ApiError {
  message: string
  field?: string
}

class ExerciseAPI {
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
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred')
    }

    return data
  }

  // Exercise Sessions
  async getSessions(filters?: ExerciseSessionFilters): Promise<ExerciseSession[]> {
    const params = new URLSearchParams()
    if (filters?.startDate) params.append('startDate', filters.startDate)
    if (filters?.endDate) params.append('endDate', filters.endDate)
    if (filters?.status) params.append('status', filters.status)
    if (filters?.search) params.append('search', filters.search)
    if (filters?.limit) params.append('limit', filters.limit.toString())
    if (filters?.offset) params.append('offset', filters.offset.toString())

    const query = params.toString()
    return this.request<ExerciseSession[]>(`/exercises/sessions${query ? `?${query}` : ''}`)
  }

  async getSession(id: string): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/sessions/${id}`)
  }

  async createSession(data: CreateExerciseSessionRequest): Promise<ExerciseSession> {
    return this.request<ExerciseSession>('/exercises/sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateSession(id: string, data: UpdateExerciseSessionRequest): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/sessions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteSession(id: string): Promise<void> {
    return this.request<void>(`/exercises/sessions/${id}`, {
      method: 'DELETE',
    })
  }

  async startSession(id: string): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/sessions/${id}/start`, {
      method: 'POST',
    })
  }

  async finishSession(id: string): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/sessions/${id}/finish`, {
      method: 'POST',
    })
  }

  async cancelSession(id: string): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/sessions/${id}/cancel`, {
      method: 'POST',
    })
  }

  // Exercise Types
  async getExerciseTypes(filters?: ExerciseTypeFilters): Promise<ExerciseType[]> {
    const params = new URLSearchParams()
    if (filters?.category) params.append('category', filters.category)
    if (filters?.muscleGroup) params.append('muscleGroup', filters.muscleGroup)
    if (filters?.isCustom !== undefined) params.append('isCustom', filters.isCustom.toString())
    if (filters?.search) params.append('search', filters.search)

    const query = params.toString()
    return this.request<ExerciseType[]>(`/exercises/types${query ? `?${query}` : ''}`)
  }

  async getExerciseType(id: string): Promise<ExerciseType> {
    return this.request<ExerciseType>(`/exercises/types/${id}`)
  }

  async createExerciseType(data: CreateExerciseTypeRequest): Promise<ExerciseType> {
    return this.request<ExerciseType>('/exercises/types', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateExerciseType(id: string, data: UpdateExerciseTypeRequest): Promise<ExerciseType> {
    return this.request<ExerciseType>(`/exercises/types/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteExerciseType(id: string): Promise<void> {
    return this.request<void>(`/exercises/types/${id}`, {
      method: 'DELETE',
    })
  }

  // Exercise Logs
  async getExerciseLogs(sessionId: string): Promise<ExerciseLog[]> {
    return this.request<ExerciseLog[]>(`/exercises/sessions/${sessionId}/logs`)
  }

  async getExerciseLog(sessionId: string, logId: string): Promise<ExerciseLog> {
    return this.request<ExerciseLog>(`/exercises/sessions/${sessionId}/logs/${logId}`)
  }

  async createExerciseLog(sessionId: string, data: CreateExerciseLogRequest): Promise<ExerciseLog> {
    return this.request<ExerciseLog>(`/exercises/sessions/${sessionId}/logs`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateExerciseLog(sessionId: string, logId: string, data: UpdateExerciseLogRequest): Promise<ExerciseLog> {
    return this.request<ExerciseLog>(`/exercises/sessions/${sessionId}/logs/${logId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteExerciseLog(sessionId: string, logId: string): Promise<void> {
    return this.request<void>(`/exercises/sessions/${sessionId}/logs/${logId}`, {
      method: 'DELETE',
    })
  }

  async reorderExerciseLogs(sessionId: string, logIds: string[]): Promise<ExerciseLog[]> {
    return this.request<ExerciseLog[]>(`/exercises/sessions/${sessionId}/logs/reorder`, {
      method: 'POST',
      body: JSON.stringify({ logIds }),
    })
  }

  // Exercise Templates
  async getTemplates(filters?: {
    category?: string
    difficulty?: string
    search?: string
    tag?: string
    minDuration?: number
    maxDuration?: number
    ownOnly?: boolean
    publicOnly?: boolean
    limit?: number
  }): Promise<ExerciseTemplate[]> {
    const params = new URLSearchParams()
    if (filters?.category) params.append('category', filters.category)
    if (filters?.difficulty) params.append('difficulty', filters.difficulty)
    if (filters?.search) params.append('search', filters.search)
    if (filters?.tag) params.append('tag', filters.tag)
    if (filters?.minDuration) params.append('minDuration', filters.minDuration.toString())
    if (filters?.maxDuration) params.append('maxDuration', filters.maxDuration.toString())
    if (filters?.ownOnly) params.append('ownOnly', 'true')
    if (filters?.publicOnly) params.append('publicOnly', 'true')
    if (filters?.limit) params.append('limit', filters.limit.toString())

    const query = params.toString()
    return this.request<ExerciseTemplate[]>(`/exercises/templates${query ? `?${query}` : ''}`)
  }

  async getTemplate(id: string): Promise<ExerciseTemplate> {
    return this.request<ExerciseTemplate>(`/exercises/templates/${id}`)
  }

  async createTemplate(data: Omit<ExerciseTemplate, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<ExerciseTemplate> {
    return this.request<ExerciseTemplate>('/exercises/templates', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateTemplate(id: string, data: Partial<Omit<ExerciseTemplate, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>): Promise<ExerciseTemplate> {
    return this.request<ExerciseTemplate>(`/exercises/templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteTemplate(id: string): Promise<void> {
    return this.request<void>(`/exercises/templates/${id}`, {
      method: 'DELETE',
    })
  }

  async duplicateTemplate(id: string, newName?: string): Promise<ExerciseTemplate> {
    const params = new URLSearchParams()
    if (newName) params.append('newName', newName)

    const query = params.toString()
    return this.request<ExerciseTemplate>(`/exercises/templates/${id}/duplicate${query ? `?${query}` : ''}`, {
      method: 'POST',
    })
  }

  async createSessionFromTemplate(templateId: string, sessionData: Pick<CreateExerciseSessionRequest, 'date' | 'startTime' | 'location' | 'notes'>): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/templates/${templateId}/create-session`, {
      method: 'POST',
      body: JSON.stringify(sessionData),
    })
  }

  // Statistics and Progress
  async getStats(startDate?: string, endDate?: string): Promise<ExerciseStats> {
    const params = new URLSearchParams()
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)

    const query = params.toString()
    return this.request<ExerciseStats>(`/exercises/stats${query ? `?${query}` : ''}`)
  }

  async getPersonalRecords(): Promise<PersonalRecord[]> {
    return this.request<PersonalRecord[]>('/exercises/records')
  }

  async getPersonalRecordsByExercise(exerciseTypeId: string): Promise<PersonalRecord[]> {
    return this.request<PersonalRecord[]>(`/exercises/records?exerciseTypeId=${exerciseTypeId}`)
  }

  // Utility methods
  async searchExercises(query: string): Promise<ExerciseType[]> {
    return this.request<ExerciseType[]>(`/exercises/types/search?q=${encodeURIComponent(query)}`)
  }

  async getMuscleGroups(): Promise<string[]> {
    return this.request<string[]>('/exercises/muscle-groups')
  }

  async duplicateSession(id: string, newDate: string, newStartTime: string): Promise<ExerciseSession> {
    return this.request<ExerciseSession>(`/exercises/sessions/${id}/duplicate`, {
      method: 'POST',
      body: JSON.stringify({ date: newDate, startTime: newStartTime }),
    })
  }

  // Bulk operations
  async bulkDeleteSessions(sessionIds: string[]): Promise<void> {
    return this.request<void>('/exercises/sessions/bulk-delete', {
      method: 'POST',
      body: JSON.stringify({ sessionIds }),
    })
  }

  async exportSessions(startDate?: string, endDate?: string, format: 'json' | 'csv' = 'json'): Promise<Blob> {
    const params = new URLSearchParams()
    if (startDate) params.append('startDate', startDate)
    if (endDate) params.append('endDate', endDate)
    params.append('format', format)

    const query = params.toString()
    const response = await fetch(`${API_BASE_URL}/exercises/sessions/export${query ? `?${query}` : ''}`, {
      headers: {
        Authorization: `Bearer ${useAuthStore.getState().token}`,
      },
    })

    if (!response.ok) {
      throw new Error('Export failed')
    }

    return response.blob()
  }
}

export const exerciseAPI = new ExerciseAPI()
export type { ApiError }