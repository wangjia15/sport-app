'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ExerciseTypeSelector } from '@/components/exercise/exercise-type-selector'
import { ExerciseLogger } from '@/components/exercise/exercise-logger'
import { SessionTimer } from '@/components/exercise/session-timer'
import { useExercise } from '@/hooks/useExercise'
import { useAuth } from '@/hooks/useAuth'
import type {
  ExerciseType,
  ExerciseLog,
  ExerciseLogFormData,
  SessionStatus
} from '@/types/exercise'
import type { ExerciseSetFormData } from '@/lib/exercise/validation'

export default function ExerciseSessionPage() {
  const params = useParams()
  const router = useRouter()
  const sessionId = params?.id as string
  const { isAuthenticated } = useAuth()

  const {
    currentSession,
    exerciseTypes,
    loadSession,
    loadExerciseTypes,
    updateSession,
    startSession,
    finishSession,
    createExerciseLog,
    updateExerciseLog,
    deleteExerciseLog,
    workoutTimer,
    restTimer,
    startWorkoutTimer,
    pauseWorkoutTimer,
    resumeWorkoutTimer,
    stopWorkoutTimer,
    startRest,
    stopRestTimer,
    isLoading,
    error,
  } = useExercise()

  const [showAddExercise, setShowAddExercise] = useState(false)
  const [selectedExerciseTypes, setSelectedExerciseTypes] = useState<ExerciseType[]>([])
  const [editingLog, setEditingLog] = useState<ExerciseLog | null>(null)
  const [activeTab, setActiveTab] = useState<'workout' | 'timer'>('workout')

  // Load session and exercise types on component mount
  useEffect(() => {
    if (isAuthenticated && sessionId) {
      loadSession(sessionId)
      loadExerciseTypes()
    }
  }, [isAuthenticated, sessionId, loadSession, loadExerciseTypes])

  const handleStartSession = async () => {
    if (currentSession && currentSession.status === 'planned') {
      try {
        await startSession(currentSession.id)
      } catch (err) {
        console.error('Failed to start session:', err)
      }
    }
  }

  const handleFinishSession = async () => {
    if (currentSession && currentSession.status === 'in_progress') {
      try {
        await finishSession(currentSession.id)
      } catch (err) {
        console.error('Failed to finish session:', err)
      }
    }
  }

  const handleAddExercises = () => {
    if (selectedExerciseTypes.length === 0) {
      alert('Please select at least one exercise type.')
      return
    }

    // Create exercise logs for selected types
    selectedExerciseTypes.forEach(async (exerciseType) => {
      const setData: ExerciseSetFormData = {
        setNumber: 1,
        completed: false,
        reps: exerciseType.category === 'strength' ? 8 : undefined,
        weight: exerciseType.category === 'strength' ? 0 : undefined,
        duration: exerciseType.category === 'cardio' ? 300 : undefined,
        distance: undefined,
        restTime: exerciseType.category === 'strength' ? 90 : 30,
        notes: '',
      }

      const logData = {
        exerciseTypeId: exerciseType.id,
        sets: [setData],
        notes: '',
        restTime: exerciseType.category === 'strength' ? 90 : 30,
      }

      try {
        await createExerciseLog(sessionId, logData as any)
      } catch (err) {
        console.error('Failed to add exercise:', err)
      }
    })

    setSelectedExerciseTypes([])
    setShowAddExercise(false)
  }

  const handleSaveExerciseLog = async (data: ExerciseLogFormData) => {
    if (editingLog) {
      try {
        await updateExerciseLog(sessionId, editingLog.id, data as any)
        setEditingLog(null)
      } catch (err) {
        console.error('Failed to update exercise log:', err)
      }
    }
  }

  const handleDeleteExerciseLog = async (logId: string) => {
    if (confirm('Are you sure you want to delete this exercise? This action cannot be undone.')) {
      try {
        await deleteExerciseLog(sessionId, logId)
      } catch (err) {
        console.error('Failed to delete exercise log:', err)
      }
    }
  }

  const handleStartRestTimer = (duration: number) => {
    startRest(duration)
  }

  const getStatusColor = (status: SessionStatus) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800'
      case 'in_progress': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const formatDuration = (minutes?: number) => {
    if (!minutes) return '0 min'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins} min`
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Exercise Session</h1>
          <p className="text-gray-600 mb-6">Please sign in to view this session.</p>
          <Link href="/auth/login">
            <Button>Sign In</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (isLoading && !currentSession) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-2 text-gray-600">Loading session...</p>
        </div>
      </div>
    )
  }

  if (!currentSession) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Session Not Found</h1>
          <p className="text-gray-600 mb-6">The requested exercise session could not be found.</p>
          <Link href="/exercises">
            <Button>Back to Exercises</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <Link href="/exercises" className="text-blue-600 hover:text-blue-800">
              ← Back to Sessions
            </Link>
          </div>
          <h1 className="text-3xl font-bold">{currentSession.name}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span>{new Date(currentSession.date).toLocaleDateString()}</span>
            <span>{currentSession.startTime}</span>
            {currentSession.location && <span>• {currentSession.location}</span>}
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(currentSession.status)}`}>
              {currentSession.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {currentSession.status === 'planned' && (
            <Button
              onClick={handleStartSession}
              className="bg-green-600 hover:bg-green-700"
              disabled={isLoading}
            >
              Start Workout
            </Button>
          )}
          {currentSession.status === 'in_progress' && (
            <Button
              onClick={handleFinishSession}
              className="bg-blue-600 hover:bg-blue-700"
              disabled={isLoading}
            >
              Finish Workout
            </Button>
          )}
          <Link href={`/exercises/${sessionId}/edit`}>
            <Button variant="outline">Edit Session</Button>
          </Link>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('workout')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'workout'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Workout
            </button>
            <button
              onClick={() => setActiveTab('timer')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'timer'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Timer
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 'workout' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Workout Area */}
          <div className="lg:col-span-2">
            {/* Add Exercise Button */}
            {currentSession.status !== 'completed' && !showAddExercise && !editingLog && (
              <div className="bg-white p-6 rounded-lg border shadow-sm mb-6">
                <Button
                  onClick={() => setShowAddExercise(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  + Add Exercise
                </Button>
              </div>
            )}

            {/* Add Exercise Form */}
            {showAddExercise && (
              <div className="bg-white p-6 rounded-lg border shadow-sm mb-6">
                <h3 className="text-lg font-semibold mb-4">Add Exercise to Session</h3>
                <ExerciseTypeSelector
                  exerciseTypes={exerciseTypes}
                  selectedTypes={selectedExerciseTypes}
                  onSelectionChange={setSelectedExerciseTypes}
                  allowMultiple={true}
                  showFilters={true}
                  showCreateButton={false}
                />
                <div className="flex gap-3 mt-4">
                  <Button
                    onClick={handleAddExercises}
                    disabled={selectedExerciseTypes.length === 0 || isLoading}
                  >
                    Add Selected Exercises
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowAddExercise(false)
                      setSelectedExerciseTypes([])
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {/* Exercise Logger */}
            {editingLog && (
              <div className="bg-white p-6 rounded-lg border shadow-sm mb-6">
                <h3 className="text-lg font-semibold mb-4">Edit Exercise</h3>
                <ExerciseLogger
                  exerciseType={editingLog.exerciseType}
                  existingLog={editingLog}
                  onSave={handleSaveExerciseLog}
                  onCancel={() => setEditingLog(null)}
                  onStartRestTimer={handleStartRestTimer}
                  isLoading={isLoading}
                  error={error}
                />
              </div>
            )}

            {/* Exercise List */}
            <div className="space-y-4">
              {currentSession.exerciseLogs.length === 0 ? (
                <div className="bg-white p-8 rounded-lg border shadow-sm text-center">
                  <div className="text-4xl mb-4">💪</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No exercises added yet</h3>
                  <p className="text-gray-600 mb-4">
                    Add exercises to this session to start tracking your workout.
                  </p>
                  {!showAddExercise && (
                    <Button
                      onClick={() => setShowAddExercise(true)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Add Your First Exercise
                    </Button>
                  )}
                </div>
              ) : (
                currentSession.exerciseLogs.map((log) => (
                  <div key={log.id} className="bg-white p-6 rounded-lg border shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">{log.exerciseType.name}</h3>
                        <p className="text-sm text-gray-600">
                          {log.exerciseType.category} • {log.exerciseType.muscleGroups.join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingLog(log)}
                          disabled={currentSession.status === 'completed'}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteExerciseLog(log.id)}
                          disabled={currentSession.status === 'completed'}
                          className="text-red-600 hover:text-red-700"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>

                    {/* Sets Display */}
                    <div className="space-y-2">
                      <h4 className="font-medium">Sets ({log.sets.length})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {log.sets.map((set, index) => (
                          <div
                            key={set.id}
                            className={`p-3 rounded border ${
                              set.completed
                                ? 'border-green-200 bg-green-50'
                                : 'border-gray-200'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">Set {set.setNumber}</span>
                              {set.completed && <span className="text-green-600 text-xs">✓ Completed</span>}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">
                              {set.weight && `${set.weight}kg × `}
                              {set.reps && `${set.reps} reps`}
                              {set.duration && `${Math.floor(set.duration / 60)}:${(set.duration % 60).toString().padStart(2, '0')}`}
                              {set.distance && ` • ${set.distance}m`}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {log.notes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded">
                        <div className="text-sm text-gray-600">{log.notes}</div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Session Summary */}
            <div className="bg-white p-4 rounded-lg border shadow-sm">
              <h3 className="font-semibold mb-3">Session Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Exercises:</span>
                  <span>{currentSession.exerciseLogs.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Sets:</span>
                  <span>{currentSession.exerciseLogs.reduce((acc, log) => acc + log.sets.length, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Completed Sets:</span>
                  <span>{currentSession.exerciseLogs.reduce((acc, log) => acc + log.sets.filter(s => s.completed).length, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span>{formatDuration(currentSession.duration)}</span>
                </div>
              </div>
            </div>

            {/* Quick Timer */}
            <div className="bg-white p-4 rounded-lg border shadow-sm">
              <h3 className="font-semibold mb-3">Quick Timer</h3>
              <SessionTimer
                sessionTimer={workoutTimer}
                restTimer={restTimer}
                onStartTimer={() => startWorkoutTimer(sessionId, currentSession.name)}
                onPauseTimer={pauseWorkoutTimer}
                onResetTimer={stopWorkoutTimer}
                onStopRestTimer={stopRestTimer}
                showRestTimer={false}
                className="border-0 shadow-none p-0"
              />
            </div>

            {/* Session Notes */}
            {currentSession.notes && (
              <div className="bg-white p-4 rounded-lg border shadow-sm">
                <h3 className="font-semibold mb-3">Session Notes</h3>
                <p className="text-sm text-gray-600">{currentSession.notes}</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Timer Tab */
        <div className="max-w-md mx-auto">
          <SessionTimer
            sessionTimer={workoutTimer}
            restTimer={restTimer}
            onStartTimer={() => startWorkoutTimer(sessionId, currentSession.name)}
            onPauseTimer={pauseWorkoutTimer}
            onResetTimer={stopWorkoutTimer}
            onStopRestTimer={stopRestTimer}
            showRestTimer={true}
          />
        </div>
      )}
    </div>
  )
}