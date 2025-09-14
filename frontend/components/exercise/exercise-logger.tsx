'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { exerciseLogSchema, quickSetSchema, type ExerciseLogFormData, type QuickSetInputData } from '@/lib/exercise/validation'
import type { ExerciseLog, ExerciseType, ExerciseSet, ExerciseCategory } from '@/types/exercise'
import { ExerciseCategory as ExerciseCategoryEnum } from '@/types/exercise'

interface ExerciseLoggerProps {
  exerciseType: ExerciseType
  existingLog?: ExerciseLog
  onSave: (data: ExerciseLogFormData) => Promise<void>
  onCancel?: () => void
  onStartRestTimer?: (duration: number, setNumber: number) => void
  isLoading?: boolean
  error?: string | null
}

export function ExerciseLogger({
  exerciseType,
  existingLog,
  onSave,
  onCancel,
  onStartRestTimer,
  isLoading = false,
  error
}: ExerciseLoggerProps) {
  const [submitError, setSubmitError] = useState<string | null>(error || null)
  const [quickEntryMode, setQuickEntryMode] = useState(false)
  const [completedSets, setCompletedSets] = useState<Set<number>>(new Set())

  const isStrengthExercise = exerciseType.category === ExerciseCategoryEnum.STRENGTH
  const isCardioExercise = exerciseType.category === ExerciseCategoryEnum.CARDIO

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
  } = useForm<ExerciseLogFormData>({
    resolver: zodResolver(exerciseLogSchema),
    defaultValues: {
      exerciseTypeId: exerciseType.id,
      sets: existingLog?.sets.map(set => ({
        setNumber: set.setNumber,
        reps: set.reps,
        weight: set.weight,
        duration: set.duration,
        distance: set.distance,
        restTime: set.restTime,
        completed: set.completed,
        notes: set.notes || '',
      })) || [
        {
          setNumber: 1,
          completed: false,
          reps: isStrengthExercise ? 8 : undefined,
          weight: isStrengthExercise ? 0 : undefined,
          duration: isCardioExercise ? 300 : undefined, // 5 minutes default
          distance: undefined,
          restTime: isStrengthExercise ? 90 : 30, // 90s for strength, 30s for others
          notes: '',
        }
      ],
      restTime: isStrengthExercise ? 90 : 30,
      notes: existingLog?.notes || '',
    },
  })

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'sets',
  })

  const watchedSets = watch('sets')

  // Quick entry form for rapid set logging
  const quickForm = useForm<QuickSetInputData>({
    defaultValues: {
      weight: '',
      reps: '',
      duration: '',
    },
  })

  const handleFormSubmit = async (data: ExerciseLogFormData) => {
    try {
      setSubmitError(null)
      await onSave(data)
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save exercise log')
    }
  }

  const addSet = () => {
    const lastSet = fields[fields.length - 1]
    const newSet = {
      setNumber: fields.length + 1,
      completed: false,
      reps: lastSet?.reps || (isStrengthExercise ? 8 : undefined),
      weight: lastSet?.weight || (isStrengthExercise ? 0 : undefined),
      duration: lastSet?.duration || (isCardioExercise ? 300 : undefined),
      distance: lastSet?.distance,
      restTime: lastSet?.restTime || (isStrengthExercise ? 90 : 30),
      notes: '',
    }
    append(newSet)
  }

  const removeSet = (index: number) => {
    if (fields.length > 1) {
      remove(index)
      // Update set numbers
      setTimeout(() => {
        fields.forEach((_, i) => {
          if (i >= index) {
            setValue(`sets.${i}.setNumber`, i + 1)
          }
        })
      }, 0)
    }
  }

  const toggleSetCompletion = (index: number) => {
    const currentSet = watchedSets[index]
    const isCompleting = !currentSet.completed

    setValue(`sets.${index}.completed`, isCompleting)

    if (isCompleting) {
      setCompletedSets(prev => new Set(prev).add(index))

      // Start rest timer if specified and there's another set
      const restTime = currentSet.restTime
      if (restTime && restTime > 0 && index < fields.length - 1 && onStartRestTimer) {
        onStartRestTimer(restTime, index + 1)
      }
    } else {
      setCompletedSets(prev => {
        const newSet = new Set(prev)
        newSet.delete(index)
        return newSet
      })
    }
  }

  const handleQuickSetAdd = (data: QuickSetInputData) => {
    const newSet = {
      setNumber: fields.length + 1,
      completed: true,
      reps: data.reps && data.reps !== '' ? parseInt(data.reps) : undefined,
      weight: data.weight && data.weight !== '' ? parseFloat(data.weight) : undefined,
      duration: data.duration && data.duration !== '' ?
        (data.duration.includes(':') ?
          data.duration.split(':').map(Number).reduce((mins, secs) => mins * 60 + secs) :
          parseInt(data.duration)) : undefined,
      restTime: isStrengthExercise ? 90 : 30,
      notes: '',
    }
    append(newSet)
    setCompletedSets(prev => new Set(prev).add(fields.length))
    quickForm.reset()
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return ''
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const currentError = submitError || error

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Exercise Header */}
      <div className="text-center border-b pb-4">
        <h2 className="text-xl font-bold">{exerciseType.name}</h2>
        <p className="text-sm text-gray-600">
          {exerciseType.category} • {exerciseType.muscleGroups.join(', ')}
        </p>
        {exerciseType.instructions && (
          <details className="mt-2 text-left">
            <summary className="cursor-pointer text-sm text-blue-600 hover:text-blue-800">
              View Instructions
            </summary>
            <p className="text-xs text-gray-600 mt-2 p-2 bg-gray-50 rounded">
              {exerciseType.instructions}
            </p>
          </details>
        )}
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        {currentError && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            {currentError}
          </div>
        )}

        {/* Quick Entry Mode Toggle */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Sets</h3>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={quickEntryMode}
                onChange={(e) => setQuickEntryMode(e.target.checked)}
                className="rounded"
              />
              Quick Entry
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSet}
              disabled={isLoading}
            >
              Add Set
            </Button>
          </div>
        </div>

        {/* Quick Entry Form */}
        {quickEntryMode && (
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium mb-3">Quick Set Entry</h4>
            <form
              onSubmit={quickForm.handleSubmit(handleQuickSetAdd)}
              className="grid grid-cols-3 gap-3"
            >
              {isStrengthExercise && (
                <>
                  <div>
                    <Label className="text-xs">Weight (kg)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      placeholder="Weight"
                      {...quickForm.register('weight')}
                      className="h-8"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Reps</Label>
                    <Input
                      type="number"
                      placeholder="Reps"
                      {...quickForm.register('reps')}
                      className="h-8"
                    />
                  </div>
                </>
              )}
              {isCardioExercise && (
                <div>
                  <Label className="text-xs">Duration (MM:SS)</Label>
                  <Input
                    type="text"
                    placeholder="5:00"
                    {...quickForm.register('duration')}
                    className="h-8"
                  />
                </div>
              )}
              <div className="flex items-end">
                <Button type="submit" size="sm" className="h-8">
                  Add
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Sets List */}
        <div className="space-y-3">
          {fields.map((field, index) => (
            <div
              key={field.id}
              className={`p-4 border rounded-lg transition-colors ${
                watchedSets[index]?.completed
                  ? 'border-green-300 bg-green-50'
                  : 'border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Set {index + 1}</h4>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={watchedSets[index]?.completed ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleSetCompletion(index)}
                    disabled={isLoading}
                  >
                    {watchedSets[index]?.completed ? '✓ Completed' : 'Mark Complete'}
                  </Button>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeSet(index)}
                      disabled={isLoading}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {isStrengthExercise && (
                  <>
                    <div>
                      <Label className="text-xs">Weight (kg)</Label>
                      <Input
                        type="number"
                        step="0.5"
                        placeholder="0"
                        {...register(`sets.${index}.weight`, { valueAsNumber: true })}
                        disabled={isLoading}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Reps</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        {...register(`sets.${index}.reps`, { valueAsNumber: true })}
                        disabled={isLoading}
                        className="h-8"
                      />
                    </div>
                  </>
                )}

                {isCardioExercise && (
                  <>
                    <div>
                      <Label className="text-xs">Duration (sec)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        {...register(`sets.${index}.duration`, { valueAsNumber: true })}
                        disabled={isLoading}
                        className="h-8"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Distance (m)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0"
                        {...register(`sets.${index}.distance`, { valueAsNumber: true })}
                        disabled={isLoading}
                        className="h-8"
                      />
                    </div>
                  </>
                )}

                <div>
                  <Label className="text-xs">Rest After (sec)</Label>
                  <Input
                    type="number"
                    placeholder="90"
                    {...register(`sets.${index}.restTime`, { valueAsNumber: true })}
                    disabled={isLoading}
                    className="h-8"
                  />
                </div>
              </div>

              {/* Set Notes */}
              <div className="mt-3">
                <Label className="text-xs">Notes (optional)</Label>
                <Input
                  type="text"
                  placeholder="Any notes about this set..."
                  {...register(`sets.${index}.notes`)}
                  disabled={isLoading}
                  className="h-8"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Exercise Notes */}
        <div className="space-y-2">
          <Label htmlFor="exercise-notes">Exercise Notes</Label>
          <textarea
            id="exercise-notes"
            placeholder="Any overall notes about this exercise..."
            {...register('notes')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none h-20"
            disabled={isLoading}
          />
          {errors.notes && (
            <p className="text-sm text-red-600">{errors.notes.message}</p>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            className="flex-1"
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : existingLog ? 'Update Exercise' : 'Save Exercise'}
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

      {/* Progress Summary */}
      <div className="text-center text-sm text-gray-600 border-t pt-4">
        <p>
          {completedSets.size} of {fields.length} sets completed
        </p>
        {completedSets.size === fields.length && fields.length > 0 && (
          <p className="text-green-600 font-medium">🎉 All sets completed!</p>
        )}
      </div>
    </div>
  )
}