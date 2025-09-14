import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  HealthMetric,
  HealthProfile,
  HealthGoal,
  HealthEvent,
  HealthDashboardData,
  MetricTrendData,
  MetricType,
  TimeRange
} from '@/types/health'

interface HealthState {
  // Data state
  metrics: HealthMetric[]
  profile: HealthProfile | null
  goals: HealthGoal[]
  events: HealthEvent[]
  dashboardData: HealthDashboardData | null
  trendData: Record<string, MetricTrendData>

  // UI state
  isLoading: boolean
  error: string | null
  selectedTimeRange: TimeRange
  selectedMetricType: MetricType | null

  // Pagination state
  metricsPagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  goalsPagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  eventsPagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }

  // Actions for metrics
  setMetrics: (metrics: HealthMetric[]) => void
  addMetric: (metric: HealthMetric) => void
  updateMetric: (id: string, metric: Partial<HealthMetric>) => void
  removeMetric: (id: string) => void
  clearMetrics: () => void

  // Actions for profile
  setProfile: (profile: HealthProfile) => void
  updateProfile: (profileData: Partial<HealthProfile>) => void
  clearProfile: () => void

  // Actions for goals
  setGoals: (goals: HealthGoal[]) => void
  addGoal: (goal: HealthGoal) => void
  updateGoal: (id: string, goal: Partial<HealthGoal>) => void
  removeGoal: (id: string) => void
  clearGoals: () => void

  // Actions for events
  setEvents: (events: HealthEvent[]) => void
  addEvent: (event: HealthEvent) => void
  updateEvent: (id: string, event: Partial<HealthEvent>) => void
  removeEvent: (id: string) => void
  clearEvents: () => void

  // Actions for dashboard and trends
  setDashboardData: (data: HealthDashboardData) => void
  setTrendData: (type: MetricType, timeRange: TimeRange, data: MetricTrendData) => void
  clearTrendData: () => void

  // Actions for UI state
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void
  setSelectedTimeRange: (timeRange: TimeRange) => void
  setSelectedMetricType: (type: MetricType | null) => void

  // Actions for pagination
  setMetricsPagination: (pagination: Partial<HealthState['metricsPagination']>) => void
  setGoalsPagination: (pagination: Partial<HealthState['goalsPagination']>) => void
  setEventsPagination: (pagination: Partial<HealthState['eventsPagination']>) => void

  // Utility actions
  reset: () => void
  getMetricsByType: (type: MetricType) => HealthMetric[]
  getActiveGoals: () => HealthGoal[]
  getUpcomingEvents: (days?: number) => HealthEvent[]
  getRecentMetrics: (count?: number) => HealthMetric[]
}

const initialState = {
  // Data state
  metrics: [],
  profile: null,
  goals: [],
  events: [],
  dashboardData: null,
  trendData: {},

  // UI state
  isLoading: false,
  error: null,
  selectedTimeRange: 'month' as TimeRange,
  selectedMetricType: null,

  // Pagination state
  metricsPagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  goalsPagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
  eventsPagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
}

export const useHealthStore = create<HealthState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Actions for metrics
      setMetrics: (metrics) => set({ metrics }),
      addMetric: (metric) =>
        set((state) => ({
          metrics: [metric, ...state.metrics],
        })),
      updateMetric: (id, metricData) =>
        set((state) => ({
          metrics: state.metrics.map((metric) =>
            metric.id === id ? { ...metric, ...metricData } : metric
          ),
        })),
      removeMetric: (id) =>
        set((state) => ({
          metrics: state.metrics.filter((metric) => metric.id !== id),
        })),
      clearMetrics: () => set({ metrics: [] }),

      // Actions for profile
      setProfile: (profile) => set({ profile }),
      updateProfile: (profileData) =>
        set((state) => ({
          profile: state.profile
            ? { ...state.profile, ...profileData }
            : null,
        })),
      clearProfile: () => set({ profile: null }),

      // Actions for goals
      setGoals: (goals) => set({ goals }),
      addGoal: (goal) =>
        set((state) => ({
          goals: [goal, ...state.goals],
        })),
      updateGoal: (id, goalData) =>
        set((state) => ({
          goals: state.goals.map((goal) =>
            goal.id === id ? { ...goal, ...goalData } : goal
          ),
        })),
      removeGoal: (id) =>
        set((state) => ({
          goals: state.goals.filter((goal) => goal.id !== id),
        })),
      clearGoals: () => set({ goals: [] }),

      // Actions for events
      setEvents: (events) => set({ events }),
      addEvent: (event) =>
        set((state) => ({
          events: [event, ...state.events],
        })),
      updateEvent: (id, eventData) =>
        set((state) => ({
          events: state.events.map((event) =>
            event.id === id ? { ...event, ...eventData } : event
          ),
        })),
      removeEvent: (id) =>
        set((state) => ({
          events: state.events.filter((event) => event.id !== id),
        })),
      clearEvents: () => set({ events: [] }),

      // Actions for dashboard and trends
      setDashboardData: (dashboardData) => set({ dashboardData }),
      setTrendData: (type, timeRange, data) =>
        set((state) => ({
          trendData: {
            ...state.trendData,
            [`${type}-${timeRange}`]: data,
          },
        })),
      clearTrendData: () => set({ trendData: {} }),

      // Actions for UI state
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
      setSelectedTimeRange: (selectedTimeRange) => set({ selectedTimeRange }),
      setSelectedMetricType: (selectedMetricType) => set({ selectedMetricType }),

      // Actions for pagination
      setMetricsPagination: (pagination) =>
        set((state) => ({
          metricsPagination: { ...state.metricsPagination, ...pagination },
        })),
      setGoalsPagination: (pagination) =>
        set((state) => ({
          goalsPagination: { ...state.goalsPagination, ...pagination },
        })),
      setEventsPagination: (pagination) =>
        set((state) => ({
          eventsPagination: { ...state.eventsPagination, ...pagination },
        })),

      // Utility actions
      reset: () => set(initialState),

      getMetricsByType: (type) => {
        const state = get()
        return state.metrics.filter((metric) => metric.type === type)
      },

      getActiveGoals: () => {
        const state = get()
        return state.goals.filter((goal) => goal.status === 'active')
      },

      getUpcomingEvents: (days = 7) => {
        const state = get()
        const now = new Date()
        const futureDate = new Date()
        futureDate.setDate(now.getDate() + days)

        return state.events.filter((event) => {
          const eventDate = new Date(event.date)
          return eventDate >= now && eventDate <= futureDate
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      },

      getRecentMetrics: (count = 5) => {
        const state = get()
        return [...state.metrics]
          .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
          .slice(0, count)
      },
    }),
    {
      name: 'health-storage',
      partialize: (state) => ({
        // Only persist essential data, not UI state
        profile: state.profile,
        selectedTimeRange: state.selectedTimeRange,
        selectedMetricType: state.selectedMetricType,
      }),
    }
  )
)

// Selectors for easier access to computed state
export const useHealthSelectors = () => {
  const store = useHealthStore()

  return {
    // Data selectors
    metrics: store.metrics,
    profile: store.profile,
    goals: store.goals,
    events: store.events,
    dashboardData: store.dashboardData,
    trendData: store.trendData,

    // UI selectors
    isLoading: store.isLoading,
    error: store.error,
    selectedTimeRange: store.selectedTimeRange,
    selectedMetricType: store.selectedMetricType,

    // Computed selectors
    activeGoals: store.getActiveGoals(),
    upcomingEvents: store.getUpcomingEvents(),
    recentMetrics: store.getRecentMetrics(),

    // Pagination selectors
    metricsPagination: store.metricsPagination,
    goalsPagination: store.goalsPagination,
    eventsPagination: store.eventsPagination,

    // Metric type counts
    metricCounts: store.metrics.reduce((acc, metric) => {
      acc[metric.type] = (acc[metric.type] || 0) + 1
      return acc
    }, {} as Record<MetricType, number>),

    // Goal progress summary
    goalProgress: {
      total: store.goals.length,
      active: store.goals.filter(g => g.status === 'active').length,
      completed: store.goals.filter(g => g.status === 'completed').length,
      avgProgress: store.goals.length > 0
        ? store.goals.reduce((sum, goal) => sum + goal.progress, 0) / store.goals.length
        : 0,
    },
  }
}