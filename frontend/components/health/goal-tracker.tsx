'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, differenceInDays } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProgressChart } from './metric-chart'
import { useHealth } from '@/hooks/useHealth'
import { calculateGoalProgress } from '@/lib/health/calculations'
import type {
  HealthGoal,
  GoalType,
  GoalStatus,
  MetricType,
  MetricUnit,
  HealthGoalFormData
} from '@/types/health'
import { METRIC_TYPE_CONFIGS } from '@/types/health'

// Validation schema
const goalSchema = z.object({
  type: z.enum(['weight_loss', 'weight_gain', 'maintain_weight', 'blood_pressure', 'heart_rate', 'sleep', 'custom']),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  targetValue: z.string().min(1, 'Target value is required').refine(val => !isNaN(Number(val)), {
    message: 'Target value must be a number'
  }),
  targetUnit: z.enum(['kg', 'lbs', 'mmHg', 'bpm', 'hours', 'percent', 'custom']),
  targetDate: z.string().optional(),
  customName: z.string().optional(),
  customUnit: z.string().optional(),
})

interface GoalTrackerProps {
  goals?: HealthGoal[]
  onGoalCreated?: (goal: HealthGoal) => void
  onGoalUpdated?: (goal: HealthGoal) => void
  showCreateForm?: boolean
}

export function GoalTracker({
  goals: propGoals,
  onGoalCreated,
  onGoalUpdated,
  showCreateForm = false
}: GoalTrackerProps) {
  const [showForm, setShowForm] = useState(showCreateForm)
  const [editingGoal, setEditingGoal] = useState<HealthGoal | null>(null)

  const {
    goals: storeGoals,
    metrics,
    createHealthGoal,
    updateHealthGoal,
    deleteHealthGoal,
    isCreatingGoal,
    isUpdatingGoal,
    isDeletingGoal,
  } = useHealth()

  const goals = propGoals || storeGoals

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<HealthGoalFormData>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      type: 'weight_loss',
      title: '',
      description: '',
      targetValue: '',
      targetUnit: 'kg',
      targetDate: '',
      customName: '',
      customUnit: '',
    },
  })

  const watchedType = watch('type')

  const handleCreateGoal = () => {
    setEditingGoal(null)
    setShowForm(true)
    reset()
  }

  const handleEditGoal = (goal: HealthGoal) => {
    setEditingGoal(goal)
    setShowForm(true)
    reset({
      type: goal.type,
      title: goal.title,
      description: goal.description || '',
      targetValue: goal.targetValue.toString(),
      targetUnit: goal.targetUnit,
      targetDate: goal.targetDate || '',
      customName: goal.customName || '',
      customUnit: goal.customUnit || '',
    })
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingGoal(null)
    reset()
  }

  const onSubmit = async (data: HealthGoalFormData) => {
    try {
      const goalData = {
        type: data.type,
        title: data.title,
        description: data.description || undefined,
        targetValue: Number(data.targetValue),
        targetUnit: data.targetUnit,
        targetDate: data.targetDate || undefined,
        ...(data.type === 'custom' && {
          customName: data.customName || undefined,
          customUnit: data.customUnit || undefined,
        }),
      }

      let result: HealthGoal

      if (editingGoal) {
        result = await updateHealthGoal({
          id: editingGoal.id,
          ...goalData,
        })
        onGoalUpdated?.(result)
      } else {
        result = await createHealthGoal(goalData)
        onGoalCreated?.(result)
      }

      setShowForm(false)
      setEditingGoal(null)
      reset()
    } catch (error) {
      console.error('Failed to save goal:', error)
    }
  }

  const handleDeleteGoal = async (goalId: string) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      try {
        await deleteHealthGoal(goalId)
      } catch (error) {
        console.error('Failed to delete goal:', error)
      }
    }
  }

  const handleStatusChange = async (goal: HealthGoal, newStatus: GoalStatus) => {
    try {
      const result = await updateHealthGoal({
        id: goal.id,
        status: newStatus,
      })
      onGoalUpdated?.(result)
    } catch (error) {
      console.error('Failed to update goal status:', error)
    }
  }

  const getGoalTypeColor = (type: GoalType): string => {
    const colors: Record<GoalType, string> = {
      weight_loss: '#ef4444',
      weight_gain: '#10b981',
      maintain_weight: '#3b82f6',
      blood_pressure: '#f59e0b',
      heart_rate: '#ec4899',
      sleep: '#8b5cf6',
      custom: '#6b7280',
    }
    return colors[type] || '#6b7280'
  }

  const getStatusColor = (status: GoalStatus): string => {
    const colors: Record<GoalStatus, string> = {
      active: '#10b981',
      paused: '#f59e0b',
      completed: '#3b82f6',
      cancelled: '#6b7280',
    }
    return colors[status]
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Health Goals</h2>
          <p className="text-gray-600">Track your progress towards health targets</p>
        </div>
        {!showForm && (
          <Button onClick={handleCreateGoal}>
            Add New Goal
          </Button>
        )}
      </div>

      {/* Create/Edit Goal Form */}
      {showForm && (
        <div className="p-6 bg-white border rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold mb-4">
            {editingGoal ? 'Edit Goal' : 'Create New Goal'}
          </h3>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Goal Type</Label>
                <select
                  id="type"
                  {...register('type')}
                  onChange={(e) => {
                    const newType = e.target.value as GoalType
                    setValue('type', newType)
                    // Set default unit based on type
                    if (newType.includes('weight')) {
                      setValue('targetUnit', 'kg')
                    } else if (newType === 'blood_pressure') {
                      setValue('targetUnit', 'mmHg')
                    } else if (newType === 'heart_rate') {
                      setValue('targetUnit', 'bpm')
                    } else if (newType === 'sleep') {
                      setValue('targetUnit', 'hours')
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="weight_loss">Weight Loss</option>
                  <option value="weight_gain">Weight Gain</option>
                  <option value="maintain_weight">Maintain Weight</option>
                  <option value="blood_pressure">Blood Pressure</option>
                  <option value="heart_rate">Heart Rate</option>
                  <option value="sleep">Sleep</option>
                  <option value="custom">Custom Goal</option>
                </select>
                {errors.type && (
                  <p className="text-sm text-red-600">{errors.type.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Goal Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Lose 5kg by summer"
                  {...register('title')}
                  className={errors.title ? 'border-red-500' : ''}
                />
                {errors.title && (
                  <p className="text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <textarea
                id="description"
                rows={2}
                placeholder="Describe your goal and motivation..."
                {...register('description')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="targetValue">Target Value</Label>
                <Input
                  id="targetValue"
                  type="number"
                  step="0.1"
                  placeholder="75"
                  {...register('targetValue')}
                  className={errors.targetValue ? 'border-red-500' : ''}
                />
                {errors.targetValue && (
                  <p className="text-sm text-red-600">{errors.targetValue.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetUnit">Unit</Label>
                <select
                  id="targetUnit"
                  {...register('targetUnit')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                  <option value="mmHg">mmHg</option>
                  <option value="bpm">bpm</option>
                  <option value="hours">hours</option>
                  <option value="percent">%</option>
                  {watchedType === 'custom' && <option value="custom">custom</option>}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetDate">Target Date (Optional)</Label>
                <Input
                  id="targetDate"
                  type="date"
                  {...register('targetDate')}
                />
              </div>
            </div>

            {watchedType === 'custom' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="customName">Custom Metric Name</Label>
                  <Input
                    id="customName"
                    placeholder="e.g., Body Fat Percentage"
                    {...register('customName')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customUnit">Custom Unit</Label>
                  <Input
                    id="customUnit"
                    placeholder="e.g., %"
                    {...register('customUnit')}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isCreatingGoal || isUpdatingGoal}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isCreatingGoal || isUpdatingGoal}
              >
                {isCreatingGoal || isUpdatingGoal
                  ? editingGoal
                    ? 'Updating...'
                    : 'Creating...'
                  : editingGoal
                  ? 'Update Goal'
                  : 'Create Goal'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Goals List */}
      <div className="space-y-4">
        {goals.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">No goals yet</h3>
            <p className="text-gray-600 mb-4">
              Start by creating your first health goal to track your progress
            </p>
            {!showForm && (
              <Button onClick={handleCreateGoal}>
                Create Your First Goal
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {goals.map((goal) => {
              const progressData = calculateGoalProgress(goal, metrics)
              const daysRemaining = goal.targetDate
                ? differenceInDays(new Date(goal.targetDate), new Date())
                : null

              return (
                <div
                  key={goal.id}
                  className="p-6 bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-gray-600 text-sm mb-2">{goal.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span
                          className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: getGoalTypeColor(goal.type) + '20',
                            color: getGoalTypeColor(goal.type),
                          }}
                        >
                          {goal.type.replace('_', ' ')}
                        </span>
                        <span
                          className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: getStatusColor(goal.status) + '20',
                            color: getStatusColor(goal.status),
                          }}
                        >
                          {goal.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditGoal(goal)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteGoal(goal.id)}
                        disabled={isDeletingGoal}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-2xl font-bold">
                          {progressData.progress}%
                        </span>
                        <span className="text-sm text-gray-600">complete</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Target: {goal.targetValue} {goal.targetUnit}
                      </div>
                      {goal.targetDate && (
                        <div className="text-sm text-gray-600">
                          {daysRemaining !== null && daysRemaining >= 0
                            ? `${daysRemaining} days remaining`
                            : 'Target date passed'}
                        </div>
                      )}
                    </div>

                    <ProgressChart
                      progress={progressData.progress}
                      color={getGoalTypeColor(goal.type)}
                      size={80}
                      showPercentage={false}
                    />
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(progressData.progress, 100)}%`,
                          backgroundColor: getGoalTypeColor(goal.type),
                        }}
                      />
                    </div>
                  </div>

                  {/* Recommendation */}
                  <div className="text-sm text-gray-600 mb-4">
                    {progressData.recommendation}
                  </div>

                  {/* Status Controls */}
                  {goal.status === 'active' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(goal, 'paused')}
                        disabled={isUpdatingGoal}
                      >
                        Pause
                      </Button>
                      {progressData.progress >= 100 && (
                        <Button
                          size="sm"
                          onClick={() => handleStatusChange(goal, 'completed')}
                          disabled={isUpdatingGoal}
                        >
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  )}

                  {goal.status === 'paused' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(goal, 'active')}
                      disabled={isUpdatingGoal}
                    >
                      Resume
                    </Button>
                  )}

                  {goal.status === 'completed' && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <span>🎉</span>
                      <span>Goal completed!</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}