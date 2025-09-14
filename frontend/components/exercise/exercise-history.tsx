'use client'

import { useState, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ExerciseSession, ExerciseLog, SessionStatus, ExerciseSessionFilter } from '@/types/exercise'
import { SessionStatus as SessionStatusEnum } from '@/types/exercise'

interface ExerciseHistoryProps {
  sessions: ExerciseSession[]
  onSessionSelect?: (session: ExerciseSession) => void
  onSessionEdit?: (session: ExerciseSession) => void
  onSessionDelete?: (sessionId: string) => void
  onSessionDuplicate?: (sessionId: string) => void
  onFiltersChange?: (filters: ExerciseSessionFilter) => void
  isLoading?: boolean
  showActions?: boolean
  compact?: boolean
}

export function ExerciseHistory({
  sessions,
  onSessionSelect,
  onSessionEdit,
  onSessionDelete,
  onSessionDuplicate,
  onFiltersChange,
  isLoading = false,
  showActions = true,
  compact = false
}: ExerciseHistoryProps) {
  const [filters, setFilters] = useState<ExerciseSessionFilter>({
    search: '',
    status: undefined,
    startDate: '',
    endDate: '',
  })

  const [selectedSessions, setSelectedSessions] = useState<Set<string>>(new Set())
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'duration'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Filter and sort sessions
  const filteredSessions = useMemo(() => {
    let filtered = sessions.filter(session => {
      const matchesSearch = !filters.search ||
        session.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        session.location?.toLowerCase().includes(filters.search.toLowerCase()) ||
        session.notes?.toLowerCase().includes(filters.search.toLowerCase())

      const matchesStatus = !filters.status || session.status === filters.status

      const matchesStartDate = !filters.startDate ||
        new Date(session.date) >= new Date(filters.startDate)

      const matchesEndDate = !filters.endDate ||
        new Date(session.date) <= new Date(filters.endDate)

      return matchesSearch && matchesStatus && matchesStartDate && matchesEndDate
    })

    // Sort sessions
    filtered.sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime()
          break
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'duration':
          const aDuration = a.duration || 0
          const bDuration = b.duration || 0
          comparison = aDuration - bDuration
          break
      }

      return sortOrder === 'desc' ? -comparison : comparison
    })

    return filtered
  }, [sessions, filters, sortBy, sortOrder])

  const handleFilterChange = (newFilters: Partial<ExerciseSessionFilter>) => {
    const updatedFilters = { ...filters, ...newFilters }
    setFilters(updatedFilters)
    onFiltersChange?.(updatedFilters)
  }

  const handleSessionToggle = (sessionId: string) => {
    const newSelected = new Set(selectedSessions)
    if (newSelected.has(sessionId)) {
      newSelected.delete(sessionId)
    } else {
      newSelected.add(sessionId)
    }
    setSelectedSessions(newSelected)
  }

  const handleSelectAll = () => {
    if (selectedSessions.size === filteredSessions.length) {
      setSelectedSessions(new Set())
    } else {
      setSelectedSessions(new Set(filteredSessions.map(s => s.id)))
    }
  }

  const handleBulkDelete = () => {
    if (selectedSessions.size > 0 && onSessionDelete) {
      if (confirm(`Delete ${selectedSessions.size} selected sessions?`)) {
        selectedSessions.forEach(sessionId => onSessionDelete(sessionId))
        setSelectedSessions(new Set())
      }
    }
  }

  const getStatusBadge = (status: SessionStatus) => {
    const styles = {
      [SessionStatusEnum.PLANNED]: 'bg-blue-100 text-blue-800',
      [SessionStatusEnum.IN_PROGRESS]: 'bg-orange-100 text-orange-800',
      [SessionStatusEnum.COMPLETED]: 'bg-green-100 text-green-800',
      [SessionStatusEnum.CANCELLED]: 'bg-gray-100 text-gray-800',
    }

    const labels = {
      [SessionStatusEnum.PLANNED]: 'Planned',
      [SessionStatusEnum.IN_PROGRESS]: 'In Progress',
      [SessionStatusEnum.COMPLETED]: 'Completed',
      [SessionStatusEnum.CANCELLED]: 'Cancelled',
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}>
        {labels[status]}
      </span>
    )
  }

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    })
  }

  const getExerciseCount = (session: ExerciseSession) => {
    return session.exerciseLogs?.length || 0
  }

  const getTotalSets = (session: ExerciseSession) => {
    return session.exerciseLogs?.reduce((total, exercise) => total + (exercise.sets?.length || 0), 0) || 0
  }

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-500">Loading workout history...</p>
      </div>
    )
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Workout History</h2>
          <p className="text-sm text-gray-600">
            {filteredSessions.length} of {sessions.length} sessions
          </p>
        </div>
        {selectedSessions.size > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleBulkDelete}
            className="text-red-600"
          >
            Delete Selected ({selectedSessions.size})
          </Button>
        )}
      </div>

      {/* Filters */}
      {!compact && (
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <Input
                type="text"
                placeholder="Search sessions..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange({ search: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <select
                value={filters.status || ''}
                onChange={(e) => handleFilterChange({
                  status: e.target.value as SessionStatus || undefined
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">All Statuses</option>
                {Object.values(SessionStatusEnum).map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0) + status.slice(1).toLowerCase().replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>From Date</Label>
              <Input
                type="date"
                value={filters.startDate || ''}
                onChange={(e) => handleFilterChange({ startDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>To Date</Label>
              <Input
                type="date"
                value={filters.endDate || ''}
                onChange={(e) => handleFilterChange({ endDate: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label>Sort by:</Label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'name' | 'duration')}
                className="px-2 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="date">Date</option>
                <option value="name">Name</option>
                <option value="duration">Duration</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-1 hover:bg-gray-200 rounded"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            {filteredSessions.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
              >
                {selectedSessions.size === filteredSessions.length ? 'Deselect All' : 'Select All'}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Sessions List */}
      <div className="space-y-3">
        {filteredSessions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-2">No workout sessions found</p>
            <p className="text-sm">
              {filters.search || filters.status || filters.startDate || filters.endDate
                ? 'Try adjusting your filters'
                : 'Start your first workout to see it here'
              }
            </p>
          </div>
        ) : (
          filteredSessions.map(session => (
            <div
              key={session.id}
              className={`border rounded-lg p-4 transition-colors ${
                selectedSessions.has(session.id)
                  ? 'border-blue-300 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  {showActions && (
                    <input
                      type="checkbox"
                      checked={selectedSessions.has(session.id)}
                      onChange={() => handleSessionToggle(session.id)}
                      className="mt-1 rounded"
                    />
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3
                        className="font-semibold text-lg truncate cursor-pointer hover:text-blue-600"
                        onClick={() => onSessionSelect?.(session)}
                      >
                        {session.name}
                      </h3>
                      {getStatusBadge(session.status)}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                      <div>
                        <span className="font-medium">Date:</span> {formatDate(session.date)}
                      </div>
                      <div>
                        <span className="font-medium">Duration:</span> {formatDuration(session.duration)}
                      </div>
                      <div>
                        <span className="font-medium">Exercises:</span> {getExerciseCount(session)}
                      </div>
                      <div>
                        <span className="font-medium">Total Sets:</span> {getTotalSets(session)}
                      </div>
                    </div>

                    {session.location && (
                      <p className="text-sm text-gray-600 mb-2">
                        📍 {session.location}
                      </p>
                    )}

                    {session.notes && (
                      <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                        {session.notes}
                      </p>
                    )}

                    {/* Exercise Summary */}
                    {!compact && session.exerciseLogs && session.exerciseLogs.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Exercises:</h4>
                        <div className="flex flex-wrap gap-2">
                          {session.exerciseLogs.slice(0, 5).map((exercise, index) => (
                            <div
                              key={exercise.id || index}
                              className="text-xs bg-gray-100 px-2 py-1 rounded"
                            >
                              {exercise.exerciseType?.name || `Exercise ${index + 1}`}
                              <span className="ml-1 text-gray-500">
                                ({exercise.sets?.length || 0} sets)
                              </span>
                            </div>
                          ))}
                          {session.exerciseLogs.length > 5 && (
                            <div className="text-xs text-gray-500 px-2 py-1">
                              +{session.exerciseLogs.length - 5} more
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {showActions && (
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSessionSelect?.(session)}
                    >
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSessionEdit?.(session)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSessionDuplicate?.(session.id)}
                    >
                      Duplicate
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSessionDelete?.(session.id)}
                      className="text-red-600"
                    >
                      Delete
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Load More / Pagination could go here */}
      {filteredSessions.length >= 10 && (
        <div className="text-center">
          <Button variant="outline" size="sm">
            Load More Sessions
          </Button>
        </div>
      )}
    </div>
  )
}