'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { exerciseSessionSchema, type ExerciseSessionFormData } from '@/lib/exercise/validation'
import type { ExerciseSession } from '@/types/exercise'

interface ExerciseSessionFormProps {
  session?: ExerciseSession
  onSubmit: (data: ExerciseSessionFormData) => Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  error?: string | null
}

export function ExerciseSessionForm({
  session,
  onSubmit,
  onCancel,
  isLoading = false,
  error
}: ExerciseSessionFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(error || null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ExerciseSessionFormData>({
    resolver: zodResolver(exerciseSessionSchema),
    defaultValues: {
      name: session?.name || '',
      date: session?.date ? session.date.split('T')[0] : new Date().toISOString().split('T')[0],
      startTime: session?.startTime ? session.startTime.slice(0, 5) : new Date().toTimeString().slice(0, 5),
      location: session?.location || '',
      notes: session?.notes || '',
    },
  })

  const handleFormSubmit = async (data: ExerciseSessionFormData) => {
    try {
      setSubmitError(null)
      await onSubmit(data)
      if (!session) {
        reset() // Clear form only for new sessions
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save session')
    }
  }

  const currentError = submitError || error

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">
          {session ? 'Edit Workout Session' : 'New Workout Session'}
        </h2>
        <p className="text-gray-600">
          {session ? 'Update your workout details' : 'Plan your next workout'}
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {currentError && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            {currentError}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name">Session Name *</Label>
          <Input
            id="name"
            type="text"
            placeholder="e.g., Upper Body Strength, Morning Run"
            {...register('name')}
            className={errors.name ? 'border-red-500' : ''}
            disabled={isLoading}
          />
          {errors.name && (
            <p className="text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date *</Label>
            <Input
              id="date"
              type="date"
              {...register('date')}
              className={errors.date ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.date && (
              <p className="text-sm text-red-600">{errors.date.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="startTime">Start Time *</Label>
            <Input
              id="startTime"
              type="time"
              {...register('startTime')}
              className={errors.startTime ? 'border-red-500' : ''}
              disabled={isLoading}
            />
            {errors.startTime && (
              <p className="text-sm text-red-600">{errors.startTime.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            type="text"
            placeholder="e.g., Home Gym, Local Park, XYZ Fitness Center"
            {...register('location')}
            className={errors.location ? 'border-red-500' : ''}
            disabled={isLoading}
          />
          {errors.location && (
            <p className="text-sm text-red-600">{errors.location.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            placeholder="Any additional notes about this workout session..."
            {...register('notes')}
            className={`w-full px-3 py-2 border rounded-md resize-none h-20 ${
              errors.notes ? 'border-red-500' : 'border-gray-300'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isLoading}
          />
          {errors.notes && (
            <p className="text-sm text-red-600">{errors.notes.message}</p>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            className="flex-1"
            disabled={isLoading}
          >
            {isLoading ? (
              session ? 'Updating...' : 'Creating...'
            ) : (
              session ? 'Update Session' : 'Create Session'
            )}
          </Button>

          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div className="text-xs text-gray-500 text-center space-y-1">
        <p>* Required fields</p>
        {!session && (
          <p>You can add exercises after creating the session</p>
        )}
      </div>
    </div>
  )
}