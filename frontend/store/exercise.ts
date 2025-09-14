import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  ExerciseSession,
  ExerciseType,
  ExerciseLog,
  ExerciseTemplate,
  ExerciseStats,
  PersonalRecord,
  ExerciseSessionFilter,
  ExerciseTypeFilter,
  WorkoutTimer,
  RestTimer,
  SessionStatus
} from '@/types/exercise'

interface ExerciseState {
  // Sessions
  sessions: ExerciseSession[]
  currentSession: ExerciseSession | null
  sessionsLoading: boolean
  sessionsError: string | null

  // Exercise Types
  exerciseTypes: ExerciseType[]
  exerciseTypesLoading: boolean
  exerciseTypesError: string | null

  // Templates
  templates: ExerciseTemplate[]
  templatesLoading: boolean
  templatesError: string | null

  // Current workout state
  activeSessionId: string | null
  workoutTimer: WorkoutTimer
  restTimer: RestTimer
  currentExerciseLog: ExerciseLog | null

  // Statistics
  stats: ExerciseStats | null
  personalRecords: PersonalRecord[]

  // Filters
  sessionFilters: ExerciseSessionFilter
  typeFilters: ExerciseTypeFilter

  // Session actions
  setSessions: (sessions: ExerciseSession[]) => void
  addSession: (session: ExerciseSession) => void
  updateSession: (session: ExerciseSession) => void
  removeSession: (sessionId: string) => void
  setCurrentSession: (session: ExerciseSession | null) => void
  setSessionsLoading: (loading: boolean) => void
  setSessionsError: (error: string | null) => void

  // Exercise Type actions
  setExerciseTypes: (types: ExerciseType[]) => void
  addExerciseType: (type: ExerciseType) => void
  updateExerciseType: (type: ExerciseType) => void
  removeExerciseType: (typeId: string) => void
  setExerciseTypesLoading: (loading: boolean) => void
  setExerciseTypesError: (error: string | null) => void

  // Template actions
  setTemplates: (templates: ExerciseTemplate[]) => void
  addTemplate: (template: ExerciseTemplate) => void
  updateTemplate: (template: ExerciseTemplate) => void
  removeTemplate: (templateId: string) => void
  setTemplatesLoading: (loading: boolean) => void
  setTemplatesError: (error: string | null) => void

  // Workout timer actions
  startWorkoutTimer: (sessionId: string, exerciseName?: string) => void
  pauseWorkoutTimer: () => void
  resumeWorkoutTimer: () => void
  stopWorkoutTimer: () => void
  updateWorkoutTimer: () => void

  // Rest timer actions
  startRestTimer: (duration: number, onComplete?: () => void) => void
  pauseRestTimer: () => void
  resumeRestTimer: () => void
  stopRestTimer: () => void
  updateRestTimer: () => void

  // Exercise log actions
  setCurrentExerciseLog: (log: ExerciseLog | null) => void
  addExerciseLog: (sessionId: string, log: ExerciseLog) => void
  updateExerciseLog: (sessionId: string, log: ExerciseLog) => void
  removeExerciseLog: (sessionId: string, logId: string) => void

  // Stats and records
  setStats: (stats: ExerciseStats) => void
  setPersonalRecords: (records: PersonalRecord[]) => void

  // Filter actions
  setSessionFilters: (filters: ExerciseSessionFilter) => void
  setTypeFilters: (filters: ExerciseTypeFilter) => void
  clearFilters: () => void

  // Utility actions
  reset: () => void
}

export const useExerciseStore = create<ExerciseState>()(
  persist(
    (set, get) => ({
      // Initial state
      sessions: [],
      currentSession: null,
      sessionsLoading: false,
      sessionsError: null,

      exerciseTypes: [],
      exerciseTypesLoading: false,
      exerciseTypesError: null,

      templates: [],
      templatesLoading: false,
      templatesError: null,

      activeSessionId: null,
      workoutTimer: {
        isRunning: false,
        elapsedTime: 0,
      },
      restTimer: {
        isRunning: false,
        duration: 0,
        remaining: 0,
      },
      currentExerciseLog: null,

      stats: null,
      personalRecords: [],

      sessionFilters: {},
      typeFilters: {},

      // Session actions
      setSessions: (sessions) => set({ sessions }),

      addSession: (session) =>
        set((state) => ({
          sessions: [session, ...state.sessions],
        })),

      updateSession: (updatedSession) =>
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === updatedSession.id ? updatedSession : session
          ),
          currentSession:
            state.currentSession?.id === updatedSession.id
              ? updatedSession
              : state.currentSession,
        })),

      removeSession: (sessionId) =>
        set((state) => ({
          sessions: state.sessions.filter((session) => session.id !== sessionId),
          currentSession:
            state.currentSession?.id === sessionId ? null : state.currentSession,
          activeSessionId:
            state.activeSessionId === sessionId ? null : state.activeSessionId,
        })),

      setCurrentSession: (session) => set({ currentSession: session }),
      setSessionsLoading: (loading) => set({ sessionsLoading: loading }),
      setSessionsError: (error) => set({ sessionsError: error }),

      // Exercise Type actions
      setExerciseTypes: (types) => set({ exerciseTypes: types }),

      addExerciseType: (type) =>
        set((state) => ({
          exerciseTypes: [type, ...state.exerciseTypes],
        })),

      updateExerciseType: (updatedType) =>
        set((state) => ({
          exerciseTypes: state.exerciseTypes.map((type) =>
            type.id === updatedType.id ? updatedType : type
          ),
        })),

      removeExerciseType: (typeId) =>
        set((state) => ({
          exerciseTypes: state.exerciseTypes.filter((type) => type.id !== typeId),
        })),

      setExerciseTypesLoading: (loading) => set({ exerciseTypesLoading: loading }),
      setExerciseTypesError: (error) => set({ exerciseTypesError: error }),

      // Template actions
      setTemplates: (templates) => set({ templates }),

      addTemplate: (template) =>
        set((state) => ({
          templates: [template, ...state.templates],
        })),

      updateTemplate: (updatedTemplate) =>
        set((state) => ({
          templates: state.templates.map((template) =>
            template.id === updatedTemplate.id ? updatedTemplate : template
          ),
        })),

      removeTemplate: (templateId) =>
        set((state) => ({
          templates: state.templates.filter((template) => template.id !== templateId),
        })),

      setTemplatesLoading: (loading) => set({ templatesLoading: loading }),
      setTemplatesError: (error) => set({ templatesError: error }),

      // Workout timer actions
      startWorkoutTimer: (sessionId, exerciseName) =>
        set({
          activeSessionId: sessionId,
          workoutTimer: {
            isRunning: true,
            startTime: Date.now(),
            elapsedTime: 0,
            currentExercise: exerciseName,
          },
        }),

      pauseWorkoutTimer: () =>
        set((state) => ({
          workoutTimer: {
            ...state.workoutTimer,
            isRunning: false,
          },
        })),

      resumeWorkoutTimer: () =>
        set((state) => ({
          workoutTimer: {
            ...state.workoutTimer,
            isRunning: true,
            startTime: Date.now() - state.workoutTimer.elapsedTime,
          },
        })),

      stopWorkoutTimer: () =>
        set({
          activeSessionId: null,
          workoutTimer: {
            isRunning: false,
            elapsedTime: 0,
          },
        }),

      updateWorkoutTimer: () =>
        set((state) => {
          if (state.workoutTimer.isRunning && state.workoutTimer.startTime) {
            return {
              workoutTimer: {
                ...state.workoutTimer,
                elapsedTime: Date.now() - state.workoutTimer.startTime,
              },
            }
          }
          return state
        }),

      // Rest timer actions
      startRestTimer: (duration, onComplete) =>
        set({
          restTimer: {
            isRunning: true,
            duration,
            remaining: duration,
            onComplete,
          },
        }),

      pauseRestTimer: () =>
        set((state) => ({
          restTimer: {
            ...state.restTimer,
            isRunning: false,
          },
        })),

      resumeRestTimer: () =>
        set((state) => ({
          restTimer: {
            ...state.restTimer,
            isRunning: true,
          },
        })),

      stopRestTimer: () =>
        set({
          restTimer: {
            isRunning: false,
            duration: 0,
            remaining: 0,
          },
        }),

      updateRestTimer: () =>
        set((state) => {
          if (state.restTimer.isRunning && state.restTimer.remaining > 0) {
            const newRemaining = Math.max(0, state.restTimer.remaining - 1000)
            if (newRemaining === 0 && state.restTimer.onComplete) {
              state.restTimer.onComplete()
            }
            return {
              restTimer: {
                ...state.restTimer,
                remaining: newRemaining,
                isRunning: newRemaining > 0,
              },
            }
          }
          return state
        }),

      // Exercise log actions
      setCurrentExerciseLog: (log) => set({ currentExerciseLog: log }),

      addExerciseLog: (sessionId, log) =>
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === sessionId
              ? { ...session, exerciseLogs: [...session.exerciseLogs, log] }
              : session
          ),
          currentSession:
            state.currentSession?.id === sessionId
              ? {
                  ...state.currentSession,
                  exerciseLogs: [...state.currentSession.exerciseLogs, log],
                }
              : state.currentSession,
        })),

      updateExerciseLog: (sessionId, updatedLog) =>
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  exerciseLogs: session.exerciseLogs.map((log) =>
                    log.id === updatedLog.id ? updatedLog : log
                  ),
                }
              : session
          ),
          currentSession:
            state.currentSession?.id === sessionId
              ? {
                  ...state.currentSession,
                  exerciseLogs: state.currentSession.exerciseLogs.map((log) =>
                    log.id === updatedLog.id ? updatedLog : log
                  ),
                }
              : state.currentSession,
        })),

      removeExerciseLog: (sessionId, logId) =>
        set((state) => ({
          sessions: state.sessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  exerciseLogs: session.exerciseLogs.filter((log) => log.id !== logId),
                }
              : session
          ),
          currentSession:
            state.currentSession?.id === sessionId
              ? {
                  ...state.currentSession,
                  exerciseLogs: state.currentSession.exerciseLogs.filter(
                    (log) => log.id !== logId
                  ),
                }
              : state.currentSession,
        })),

      // Stats and records
      setStats: (stats) => set({ stats }),
      setPersonalRecords: (records) => set({ personalRecords: records }),

      // Filter actions
      setSessionFilters: (filters) => set({ sessionFilters: filters }),
      setTypeFilters: (filters) => set({ typeFilters: filters }),
      clearFilters: () => set({ sessionFilters: {}, typeFilters: {} }),

      // Utility actions
      reset: () =>
        set({
          sessions: [],
          currentSession: null,
          sessionsLoading: false,
          sessionsError: null,
          exerciseTypes: [],
          exerciseTypesLoading: false,
          exerciseTypesError: null,
          templates: [],
          templatesLoading: false,
          templatesError: null,
          activeSessionId: null,
          workoutTimer: { isRunning: false, elapsedTime: 0 },
          restTimer: { isRunning: false, duration: 0, remaining: 0 },
          currentExerciseLog: null,
          stats: null,
          personalRecords: [],
          sessionFilters: {},
          typeFilters: {},
        }),
    }),
    {
      name: 'exercise-storage',
      partialize: (state) => ({
        // Persist only necessary data, not loading states or errors
        sessions: state.sessions,
        exerciseTypes: state.exerciseTypes.filter(type => type.isCustom), // Only persist custom exercises
        templates: state.templates,
        activeSessionId: state.activeSessionId,
        workoutTimer: state.workoutTimer,
        personalRecords: state.personalRecords,
        sessionFilters: state.sessionFilters,
        typeFilters: state.typeFilters,
      }),
    }
  )
)