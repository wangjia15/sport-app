import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useExerciseStore } from '@/store/exercise'
import { exerciseAPI } from '@/lib/api/exercise'
import type {
  ExerciseSession,
  ExerciseType,
  ExerciseLog,
  ExerciseTemplate,
  CreateExerciseSessionRequest,
  UpdateExerciseSessionRequest,
  CreateExerciseLogRequest,
  UpdateExerciseLogRequest,
  CreateExerciseTypeRequest,
  UpdateExerciseTypeRequest,
  ExerciseSessionFilter,
  ExerciseTypeFilter,
  SessionStatus
} from '@/types/exercise'

export function useExercise() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const {
    // State
    sessions,
    currentSession,
    sessionsLoading,
    sessionsError,
    exerciseTypes,
    exerciseTypesLoading,
    exerciseTypesError,
    templates,
    templatesLoading,
    templatesError,
    activeSessionId,
    workoutTimer,
    restTimer,
    stats,
    personalRecords,
    sessionFilters,
    typeFilters,

    // Actions
    setSessions,
    addSession,
    updateSession,
    removeSession,
    setCurrentSession,
    setSessionsLoading,
    setSessionsError,
    setExerciseTypes,
    addExerciseType,
    updateExerciseType,
    removeExerciseType,
    setExerciseTypesLoading,
    setExerciseTypesError,
    setTemplates,
    addTemplate,
    updateTemplate,
    removeTemplate,
    setTemplatesLoading,
    setTemplatesError,
    startWorkoutTimer,
    pauseWorkoutTimer,
    resumeWorkoutTimer,
    stopWorkoutTimer,
    updateWorkoutTimer,
    startRestTimer,
    pauseRestTimer,
    resumeRestTimer,
    stopRestTimer,
    updateRestTimer,
    addExerciseLog,
    updateExerciseLog,
    removeExerciseLog,
    setStats,
    setPersonalRecords,
    setSessionFilters,
    setTypeFilters,
    clearFilters,
  } = useExerciseStore()

  // Session operations
  const loadSessions = useCallback(async (filters?: ExerciseSessionFilter) => {
    setSessionsLoading(true)
    setSessionsError(null)

    try {
      const sessionsList = await exerciseAPI.getSessions(filters)
      setSessions(sessionsList)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load sessions'
      setSessionsError(errorMsg)
      throw err
    } finally {
      setSessionsLoading(false)
    }
  }, [setSessions, setSessionsLoading, setSessionsError])

  const loadSession = useCallback(async (id: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.getSession(id)
      setCurrentSession(session)
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [setCurrentSession])

  const createSession = useCallback(async (data: CreateExerciseSessionRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.createSession(data)
      addSession(session)
      router.push(`/exercises/${session.id}`)
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [addSession, router])

  const updateSessionData = useCallback(async (id: string, data: UpdateExerciseSessionRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.updateSession(id, data)
      updateSession(session)
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [updateSession])

  const deleteSession = useCallback(async (id: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await exerciseAPI.deleteSession(id)
      removeSession(id)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [removeSession])

  const startSession = useCallback(async (id: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.startSession(id)
      updateSession(session)
      startWorkoutTimer(id, session.name)
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to start session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [updateSession, startWorkoutTimer])

  const finishSession = useCallback(async (id: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.finishSession(id)
      updateSession(session)
      stopWorkoutTimer()
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to finish session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [updateSession, stopWorkoutTimer])

  // Exercise Type operations
  const loadExerciseTypes = useCallback(async (filters?: ExerciseTypeFilter) => {
    setExerciseTypesLoading(true)
    setExerciseTypesError(null)

    try {
      const types = await exerciseAPI.getExerciseTypes(filters)
      setExerciseTypes(types)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load exercise types'
      setExerciseTypesError(errorMsg)
      throw err
    } finally {
      setExerciseTypesLoading(false)
    }
  }, [setExerciseTypes, setExerciseTypesLoading, setExerciseTypesError])

  const createExerciseType = useCallback(async (data: CreateExerciseTypeRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const exerciseType = await exerciseAPI.createExerciseType(data)
      addExerciseType(exerciseType)
      return exerciseType
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create exercise type'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [addExerciseType])

  const updateExerciseTypeData = useCallback(async (id: string, data: UpdateExerciseTypeRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const exerciseType = await exerciseAPI.updateExerciseType(id, data)
      updateExerciseType(exerciseType)
      return exerciseType
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update exercise type'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [updateExerciseType])

  const deleteExerciseType = useCallback(async (id: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await exerciseAPI.deleteExerciseType(id)
      removeExerciseType(id)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete exercise type'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [removeExerciseType])

  // Exercise Log operations
  const createExerciseLog = useCallback(async (sessionId: string, data: CreateExerciseLogRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const log = await exerciseAPI.createExerciseLog(sessionId, data)
      addExerciseLog(sessionId, log)
      return log
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create exercise log'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [addExerciseLog])

  const updateExerciseLogData = useCallback(async (sessionId: string, logId: string, data: UpdateExerciseLogRequest) => {
    setIsLoading(true)
    setError(null)

    try {
      const log = await exerciseAPI.updateExerciseLog(sessionId, logId, data)
      updateExerciseLog(sessionId, log)
      return log
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update exercise log'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [updateExerciseLog])

  const deleteExerciseLog = useCallback(async (sessionId: string, logId: string) => {
    setIsLoading(true)
    setError(null)

    try {
      await exerciseAPI.deleteExerciseLog(sessionId, logId)
      removeExerciseLog(sessionId, logId)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to delete exercise log'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [removeExerciseLog])

  // Template operations
  const loadTemplates = useCallback(async () => {
    setTemplatesLoading(true)
    setTemplatesError(null)

    try {
      const templatesList = await exerciseAPI.getTemplates()
      setTemplates(templatesList)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load templates'
      setTemplatesError(errorMsg)
      throw err
    } finally {
      setTemplatesLoading(false)
    }
  }, [setTemplates, setTemplatesLoading, setTemplatesError])

  const createSessionFromTemplate = useCallback(async (templateId: string, sessionData: { date: string; startTime: string; location?: string; notes?: string }) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.createSessionFromTemplate(templateId, sessionData)
      addSession(session)
      router.push(`/exercises/${session.id}`)
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create session from template'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [addSession, router])

  // Statistics operations
  const loadStats = useCallback(async (startDate?: string, endDate?: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const statsData = await exerciseAPI.getStats(startDate, endDate)
      setStats(statsData)
      return statsData
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load stats'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [setStats])

  const loadPersonalRecords = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const records = await exerciseAPI.getPersonalRecords()
      setPersonalRecords(records)
      return records
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to load personal records'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [setPersonalRecords])

  // Timer utilities
  const startRest = useCallback((duration: number, onComplete?: () => void) => {
    startRestTimer(duration * 1000, onComplete) // Convert to milliseconds
  }, [startRestTimer])

  // Filter utilities
  const applySessionFilters = useCallback((filters: ExerciseSessionFilter) => {
    setSessionFilters(filters)
    loadSessions(filters)
  }, [setSessionFilters, loadSessions])

  const applyTypeFilters = useCallback((filters: ExerciseTypeFilter) => {
    setTypeFilters(filters)
    loadExerciseTypes(filters)
  }, [setTypeFilters, loadExerciseTypes])

  // Utility functions
  const searchExercises = useCallback(async (query: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const results = await exerciseAPI.searchExercises(query)
      return results
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to search exercises'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const duplicateSession = useCallback(async (id: string, newDate: string, newStartTime: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const session = await exerciseAPI.duplicateSession(id, newDate, newStartTime)
      addSession(session)
      return session
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to duplicate session'
      setError(errorMsg)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [addSession])

  // Timer effects for updating timers
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (workoutTimer.isRunning) {
      interval = setInterval(updateWorkoutTimer, 1000)
    }
    return () => clearInterval(interval)
  }, [workoutTimer.isRunning, updateWorkoutTimer])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (restTimer.isRunning) {
      interval = setInterval(updateRestTimer, 1000)
    }
    return () => clearInterval(interval)
  }, [restTimer.isRunning, updateRestTimer])

  return {
    // State
    sessions,
    currentSession,
    exerciseTypes,
    templates,
    activeSessionId,
    workoutTimer,
    restTimer,
    stats,
    personalRecords,
    sessionFilters,
    typeFilters,

    // Loading states
    isLoading,
    sessionsLoading,
    exerciseTypesLoading,
    templatesLoading,

    // Error states
    error,
    sessionsError,
    exerciseTypesError,
    templatesError,

    // Session operations
    loadSessions,
    loadSession,
    createSession,
    updateSession: updateSessionData,
    deleteSession,
    startSession,
    finishSession,

    // Exercise Type operations
    loadExerciseTypes,
    createExerciseType,
    updateExerciseType: updateExerciseTypeData,
    deleteExerciseType,

    // Exercise Log operations
    createExerciseLog,
    updateExerciseLog: updateExerciseLogData,
    deleteExerciseLog,

    // Template operations
    loadTemplates,
    createSessionFromTemplate,

    // Statistics
    loadStats,
    loadPersonalRecords,

    // Timer operations
    startWorkoutTimer,
    pauseWorkoutTimer,
    resumeWorkoutTimer,
    stopWorkoutTimer,
    startRest,
    pauseRestTimer,
    resumeRestTimer,
    stopRestTimer,

    // Filter operations
    applySessionFilters,
    applyTypeFilters,
    clearFilters,

    // Utilities
    searchExercises,
    duplicateSession,
    clearError: () => setError(null),
  }
}