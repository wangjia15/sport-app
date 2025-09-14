'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ExerciseHistory } from '@/components/exercise/exercise-history'
import { ExerciseSessionForm } from '@/components/exercise/exercise-session-form'
import { useExercise } from '@/hooks/useExercise'
import { useAuth } from '@/hooks/useAuth'
import type { ExerciseSessionFormData, SessionStatus } from '@/types/exercise'

export default function ExercisesPage() {
  const { isAuthenticated } = useAuth()
  const {
    sessions,
    loadSessions,
    createSession,
    deleteSession,
    duplicateSession,
    applySessionFilters,
    isLoading,
    sessionsLoading,
    error,
  } = useExercise()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<SessionStatus | 'all'>('all')

  // Load sessions on component mount
  useEffect(() => {
    if (isAuthenticated) {
      loadSessions()
    }
  }, [isAuthenticated, loadSessions])

  const handleCreateSession = async (data: ExerciseSessionFormData) => {
    try {
      await createSession(data)
      setShowCreateForm(false)
    } catch (err) {
      // Error is handled by the hook
      console.error('Failed to create session:', err)
    }
  }

  const handleDeleteSession = async (sessionId: string) => {
    if (confirm('Are you sure you want to delete this session? This action cannot be undone.')) {
      try {
        await deleteSession(sessionId)
      } catch (err) {
        console.error('Failed to delete session:', err)
      }
    }
  }

  const handleDuplicateSession = async (sessionId: string) => {
    const today = new Date().toISOString().split('T')[0]
    const now = new Date().toTimeString().slice(0, 5)

    try {
      await duplicateSession(sessionId, today, now)
    } catch (err) {
      console.error('Failed to duplicate session:', err)
    }
  }

  const handleSearch = () => {
    const filters: any = {}
    if (searchQuery.trim()) filters.search = searchQuery.trim()
    if (statusFilter !== 'all') filters.status = statusFilter

    applySessionFilters(filters)
  }

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    loadSessions()
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Exercise Tracking</h1>
          <p className="text-gray-600 mb-6">Please sign in to track your exercises and workouts.</p>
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
            <h1 className="text-3xl font-bold">Exercise Tracking</h1>
            <p className="text-gray-600">Track your workouts and monitor your progress</p>
          </div>

          <Button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700"
            disabled={showCreateForm}
          >
            + New Workout Session
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-blue-600">{sessions.length}</div>
            <div className="text-sm text-gray-600">Total Sessions</div>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-green-600">
              {sessions.filter(s => s.status === 'completed').length}
            </div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-orange-600">
              {sessions.filter(s => s.status === 'in_progress').length}
            </div>
            <div className="text-sm text-gray-600">In Progress</div>
          </div>
          <div className="bg-white p-4 rounded-lg border shadow-sm">
            <div className="text-2xl font-bold text-purple-600">
              {sessions.filter(s => s.status === 'planned').length}
            </div>
            <div className="text-sm text-gray-600">Planned</div>
          </div>
        </div>
      </div>

      {/* Create Session Form */}
      {showCreateForm && (
        <div className="bg-white p-6 rounded-lg border shadow-sm mb-8">
          <h2 className="text-xl font-semibold mb-4">Create New Workout Session</h2>
          <ExerciseSessionForm
            onSubmit={handleCreateSession}
            onCancel={() => setShowCreateForm(false)}
            isLoading={isLoading}
            error={error}
          />
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg border shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="space-y-2">
            <Label htmlFor="search">Search Sessions</Label>
            <Input
              id="search"
              type="text"
              placeholder="Search by name, location, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status-filter">Status Filter</Label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as SessionStatus | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Statuses</option>
              <option value="planned">Planned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={handleSearch} className="flex-1">
              Search
            </Button>
            <Button onClick={clearFilters} variant="outline">
              Clear
            </Button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Exercise History */}
      <div className="bg-white rounded-lg border shadow-sm">
        <div className="p-4 border-b">
          <h2 className="text-xl font-semibold">Workout History</h2>
          <p className="text-sm text-gray-600">
            View and manage your exercise sessions
          </p>
        </div>

        <div className="p-4">
          {sessionsLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Loading sessions...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏋️</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No workout sessions yet</h3>
              <p className="text-gray-600 mb-6">
                Create your first workout session to start tracking your exercises.
              </p>
              <Button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Create Your First Session
              </Button>
            </div>
          ) : (
            <ExerciseHistory
              sessions={sessions}
              onSessionSelect={(session) => window.location.href = `/exercises/${session.id}`}
              onSessionEdit={(session) => window.location.href = `/exercises/${session.id}/edit`}
              onSessionDelete={handleDeleteSession}
              onSessionDuplicate={handleDuplicateSession}
              isLoading={isLoading}
              showActions={true}
            />
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/exercises/types" className="block">
          <div className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="text-2xl mb-2">💪</div>
            <h3 className="font-semibold">Exercise Library</h3>
            <p className="text-sm text-gray-600">Browse and manage exercise types</p>
          </div>
        </Link>

        <Link href="/exercises/templates" className="block">
          <div className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="text-2xl mb-2">📋</div>
            <h3 className="font-semibold">Workout Templates</h3>
            <p className="text-sm text-gray-600">Create and use workout templates</p>
          </div>
        </Link>

        <Link href="/exercises/stats" className="block">
          <div className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <div className="text-2xl mb-2">📊</div>
            <h3 className="font-semibold">Progress & Stats</h3>
            <p className="text-sm text-gray-600">View your workout statistics</p>
          </div>
        </Link>
      </div>
    </div>
  )
}