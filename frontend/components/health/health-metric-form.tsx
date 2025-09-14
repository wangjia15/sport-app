'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useHealthMetricForm } from '@/hooks/useHealth'
import type { MetricType, HealthMetricFormData, HealthMetric } from '@/types/health'
import { METRIC_TYPE_CONFIGS } from '@/types/health'

// Validation schema
const healthMetricSchema = z.object({
  type: z.enum(['weight', 'blood_pressure', 'heart_rate', 'sleep', 'body_fat', 'bmi', 'custom']),
  value: z.string().min(1, 'Value is required').refine(val => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Value must be a positive number'
  }),
  unit: z.enum(['kg', 'lbs', 'mmHg', 'bpm', 'hours', 'percent', 'custom']),
  notes: z.string().optional(),
  recordedAt: z.string().min(1, 'Date is required'),
  systolic: z.string().optional().refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
    message: 'Systolic must be a positive number'
  }),
  diastolic: z.string().optional().refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
    message: 'Diastolic must be a positive number'
  }),
  sleepQuality: z.string().optional().refine((val) => !val || ['1', '2', '3', '4', '5'].includes(val), {
    message: 'Sleep quality must be between 1-5'
  }),
  sleepStartTime: z.string().optional(),
  sleepEndTime: z.string().optional(),
  customName: z.string().optional(),
  customUnit: z.string().optional(),
})

interface HealthMetricFormProps {
  onSuccess?: (metric: HealthMetric) => void
  onCancel?: () => void
  initialData?: Partial<HealthMetricFormData>
  metricType?: MetricType
  mode?: 'create' | 'edit'
}

export function HealthMetricForm({
  onSuccess,
  onCancel,
  initialData,
  metricType,
  mode = 'create'
}: HealthMetricFormProps) {
  const [selectedType, setSelectedType] = useState<MetricType>(
    metricType || initialData?.type || 'weight'
  )

  const { submitMetric, updateMetric, isSubmitting } = useHealthMetricForm()

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<HealthMetricFormData>({
    resolver: zodResolver(healthMetricSchema),
    defaultValues: {
      type: selectedType,
      value: initialData?.value || '',
      unit: initialData?.unit || METRIC_TYPE_CONFIGS[selectedType].defaultUnit,
      notes: initialData?.notes || '',
      recordedAt: initialData?.recordedAt || new Date().toISOString().split('T')[0],
      systolic: initialData?.systolic || '',
      diastolic: initialData?.diastolic || '',
      sleepQuality: initialData?.sleepQuality || '',
      sleepStartTime: initialData?.sleepStartTime || '',
      sleepEndTime: initialData?.sleepEndTime || '',
      customName: initialData?.customName || '',
      customUnit: initialData?.customUnit || '',
    },
  })

  const watchedType = watch('type')

  const handleTypeChange = (newType: MetricType) => {
    setSelectedType(newType)
    setValue('type', newType)
    setValue('unit', METRIC_TYPE_CONFIGS[newType].defaultUnit)
  }

  const onSubmit = async (data: HealthMetricFormData) => {
    try {
      const metricData = {
        type: data.type,
        value: Number(data.value),
        unit: data.unit,
        notes: data.notes || undefined,
        recordedAt: data.recordedAt,
        ...(data.type === 'blood_pressure' && {
          systolic: data.systolic ? Number(data.systolic) : undefined,
          diastolic: data.diastolic ? Number(data.diastolic) : undefined,
        }),
        ...(data.type === 'sleep' && {
          sleepQuality: data.sleepQuality ? (Number(data.sleepQuality) as 1 | 2 | 3 | 4 | 5) : undefined,
          sleepStartTime: data.sleepStartTime || undefined,
          sleepEndTime: data.sleepEndTime || undefined,
        }),
        ...(data.type === 'custom' && {
          customName: data.customName || undefined,
          customUnit: data.customUnit || undefined,
        }),
      }

      let result: HealthMetric

      if (mode === 'edit' && initialData?.id) {
        result = await updateMetric({
          id: initialData.id,
          ...metricData,
        })
      } else {
        result = await submitMetric(metricData)
      }

      onSuccess?.(result)
    } catch (error) {
      console.error('Failed to save health metric:', error)
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">
          {mode === 'edit' ? 'Edit Health Metric' : 'Add Health Metric'}
        </h2>
        <p className="text-gray-600">Track your health measurements</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Metric Type Selection */}
        {!metricType && (
          <div className="space-y-2">
            <Label htmlFor="type">Metric Type</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(Object.keys(METRIC_TYPE_CONFIGS) as MetricType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleTypeChange(type)}
                  className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                    selectedType === type
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="text-lg mb-1">
                    {METRIC_TYPE_CONFIGS[type].icon}
                  </div>
                  {METRIC_TYPE_CONFIGS[type].label}
                </button>
              ))}
            </div>
            {errors.type && (
              <p className="text-sm text-red-600">{errors.type.message}</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Primary Value */}
          <div className="space-y-2">
            <Label htmlFor="value">
              Value ({METRIC_TYPE_CONFIGS[selectedType].defaultUnit})
            </Label>
            <Input
              id="value"
              type="number"
              step="0.1"
              placeholder="Enter value"
              {...register('value')}
              className={errors.value ? 'border-red-500' : ''}
            />
            {errors.value && (
              <p className="text-sm text-red-600">{errors.value.message}</p>
            )}
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="recordedAt">Date</Label>
            <Input
              id="recordedAt"
              type="date"
              {...register('recordedAt')}
              className={errors.recordedAt ? 'border-red-500' : ''}
            />
            {errors.recordedAt && (
              <p className="text-sm text-red-600">{errors.recordedAt.message}</p>
            )}
          </div>
        </div>

        {/* Blood Pressure specific fields */}
        {selectedType === 'blood_pressure' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="systolic">Systolic (mmHg)</Label>
              <Input
                id="systolic"
                type="number"
                placeholder="120"
                {...register('systolic')}
                className={errors.systolic ? 'border-red-500' : ''}
              />
              {errors.systolic && (
                <p className="text-sm text-red-600">{errors.systolic.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="diastolic">Diastolic (mmHg)</Label>
              <Input
                id="diastolic"
                type="number"
                placeholder="80"
                {...register('diastolic')}
                className={errors.diastolic ? 'border-red-500' : ''}
              />
              {errors.diastolic && (
                <p className="text-sm text-red-600">{errors.diastolic.message}</p>
              )}
            </div>
          </div>
        )}

        {/* Sleep specific fields */}
        {selectedType === 'sleep' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="sleepStartTime">Sleep Start Time</Label>
                <Input
                  id="sleepStartTime"
                  type="time"
                  {...register('sleepStartTime')}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sleepEndTime">Sleep End Time</Label>
                <Input
                  id="sleepEndTime"
                  type="time"
                  {...register('sleepEndTime')}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sleepQuality">Sleep Quality (1-5)</Label>
              <select
                id="sleepQuality"
                {...register('sleepQuality')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">Select quality</option>
                <option value="1">1 - Very Poor</option>
                <option value="2">2 - Poor</option>
                <option value="3">3 - Fair</option>
                <option value="4">4 - Good</option>
                <option value="5">5 - Excellent</option>
              </select>
              {errors.sleepQuality && (
                <p className="text-sm text-red-600">{errors.sleepQuality.message}</p>
              )}
            </div>
          </div>
        )}

        {/* Custom metric fields */}
        {selectedType === 'custom' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customName">Custom Metric Name</Label>
              <Input
                id="customName"
                type="text"
                placeholder="e.g., Blood Sugar"
                {...register('customName')}
                className={errors.customName ? 'border-red-500' : ''}
              />
              {errors.customName && (
                <p className="text-sm text-red-600">{errors.customName.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customUnit">Unit</Label>
              <Input
                id="customUnit"
                type="text"
                placeholder="e.g., mg/dL"
                {...register('customUnit')}
                className={errors.customUnit ? 'border-red-500' : ''}
              />
              {errors.customUnit && (
                <p className="text-sm text-red-600">{errors.customUnit.message}</p>
              )}
            </div>
          </div>
        )}

        {/* Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Notes (Optional)</Label>
          <textarea
            id="notes"
            rows={3}
            placeholder="Add any additional notes..."
            {...register('notes')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? mode === 'edit'
                ? 'Updating...'
                : 'Saving...'
              : mode === 'edit'
              ? 'Update Metric'
              : 'Save Metric'}
          </Button>
        </div>
      </form>
    </div>
  )
}