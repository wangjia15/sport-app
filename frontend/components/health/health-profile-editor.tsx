'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useHealth } from '@/hooks/useHealth'
import type { Gender, ActivityLevel, HealthProfileFormData, HealthProfile } from '@/types/health'

// Validation schema
const healthProfileSchema = z.object({
  dateOfBirth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional(),
  height: z.string().optional().refine((val) => !val || (!isNaN(Number(val)) && Number(val) > 0), {
    message: 'Height must be a positive number'
  }),
  heightUnit: z.enum(['cm', 'ft_in']),
  activityLevel: z.enum(['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extremely_active']).optional(),
  medicalConditions: z.string().optional(),
  medications: z.string().optional(),
  allergies: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
  emergencyContactRelationship: z.string().optional(),
})

interface HealthProfileEditorProps {
  onSuccess?: (profile: HealthProfile) => void
  onCancel?: () => void
}

export function HealthProfileEditor({ onSuccess, onCancel }: HealthProfileEditorProps) {
  const [isEditing, setIsEditing] = useState(false)
  const {
    profile,
    fetchHealthProfile,
    createHealthProfile,
    updateHealthProfile,
    isCreatingProfile,
    isUpdatingProfile,
    error
  } = useHealth()

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<HealthProfileFormData>({
    resolver: zodResolver(healthProfileSchema),
    defaultValues: {
      dateOfBirth: '',
      gender: 'prefer_not_to_say',
      height: '',
      heightUnit: 'cm',
      activityLevel: 'moderately_active',
      medicalConditions: '',
      medications: '',
      allergies: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelationship: '',
    },
  })

  const watchedHeightUnit = watch('heightUnit')

  // Load profile data on mount
  useEffect(() => {
    fetchHealthProfile().catch(() => {
      // Profile doesn't exist yet, which is fine
    })
  }, [fetchHealthProfile])

  // Reset form when profile data is loaded
  useEffect(() => {
    if (profile) {
      reset({
        dateOfBirth: profile.dateOfBirth || '',
        gender: profile.gender || 'prefer_not_to_say',
        height: profile.height?.toString() || '',
        heightUnit: profile.heightUnit || 'cm',
        activityLevel: profile.activityLevel || 'moderately_active',
        medicalConditions: profile.medicalConditions?.join(', ') || '',
        medications: profile.medications?.join(', ') || '',
        allergies: profile.allergies?.join(', ') || '',
        emergencyContactName: profile.emergencyContact?.name || '',
        emergencyContactPhone: profile.emergencyContact?.phone || '',
        emergencyContactRelationship: profile.emergencyContact?.relationship || '',
      })
    }
  }, [profile, reset])

  const onSubmit = async (data: HealthProfileFormData) => {
    try {
      const profileData = {
        dateOfBirth: data.dateOfBirth || undefined,
        gender: data.gender,
        height: data.height ? Number(data.height) : undefined,
        heightUnit: data.heightUnit,
        activityLevel: data.activityLevel,
        medicalConditions: data.medicalConditions
          ? data.medicalConditions.split(',').map(item => item.trim()).filter(Boolean)
          : [],
        medications: data.medications
          ? data.medications.split(',').map(item => item.trim()).filter(Boolean)
          : [],
        allergies: data.allergies
          ? data.allergies.split(',').map(item => item.trim()).filter(Boolean)
          : [],
        emergencyContact: (data.emergencyContactName && data.emergencyContactPhone) ? {
          name: data.emergencyContactName,
          phone: data.emergencyContactPhone,
          relationship: data.emergencyContactRelationship || 'Not specified',
        } : undefined,
      }

      let result: HealthProfile

      if (profile) {
        result = await updateHealthProfile(profileData)
      } else {
        result = await createHealthProfile(profileData)
      }

      setIsEditing(false)
      onSuccess?.(result)
    } catch (error) {
      console.error('Failed to save health profile:', error)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleCancel = () => {
    if (profile) {
      reset()
      setIsEditing(false)
    }
    onCancel?.()
  }

  const isSubmitting = isCreatingProfile || isUpdatingProfile

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Health Profile</h2>
          <p className="text-gray-600">Manage your personal health information</p>
        </div>
        {profile && !isEditing && (
          <Button onClick={handleEdit}>Edit Profile</Button>
        )}
      </div>

      {error && (
        <div className="p-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Basic Information</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                {...register('dateOfBirth')}
                disabled={!isEditing && profile}
                className={errors.dateOfBirth ? 'border-red-500' : ''}
              />
              {errors.dateOfBirth && (
                <p className="text-sm text-red-600">{errors.dateOfBirth.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <select
                id="gender"
                {...register('gender')}
                disabled={!isEditing && profile}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="height">Height</Label>
              <div className="flex gap-2">
                <Input
                  id="height"
                  type="number"
                  step="0.1"
                  placeholder={watchedHeightUnit === 'cm' ? '170' : '68'}
                  {...register('height')}
                  disabled={!isEditing && profile}
                  className={errors.height ? 'border-red-500' : ''}
                />
                <select
                  {...register('heightUnit')}
                  disabled={!isEditing && profile}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="cm">cm</option>
                  <option value="ft_in">inches</option>
                </select>
              </div>
              {errors.height && (
                <p className="text-sm text-red-600">{errors.height.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="activityLevel">Activity Level</Label>
            <select
              id="activityLevel"
              {...register('activityLevel')}
              disabled={!isEditing && profile}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100"
            >
              <option value="sedentary">Sedentary (little/no exercise)</option>
              <option value="lightly_active">Lightly active (light exercise 1-3 days/week)</option>
              <option value="moderately_active">Moderately active (moderate exercise 3-5 days/week)</option>
              <option value="very_active">Very active (hard exercise 6-7 days/week)</option>
              <option value="extremely_active">Extremely active (very hard exercise & physical job)</option>
            </select>
          </div>
        </div>

        {/* Medical Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Medical Information</h3>
          <p className="text-sm text-gray-600">
            Separate multiple items with commas (e.g., "Diabetes, Hypertension")
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="medicalConditions">Medical Conditions</Label>
              <textarea
                id="medicalConditions"
                rows={2}
                placeholder="e.g., Diabetes, Hypertension, Asthma"
                {...register('medicalConditions')}
                disabled={!isEditing && profile}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-100"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="medications">Current Medications</Label>
              <textarea
                id="medications"
                rows={2}
                placeholder="e.g., Metformin 500mg, Lisinopril 10mg"
                {...register('medications')}
                disabled={!isEditing && profile}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-100"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="allergies">Allergies</Label>
              <textarea
                id="allergies"
                rows={2}
                placeholder="e.g., Penicillin, Shellfish, Pollen"
                {...register('allergies')}
                disabled={!isEditing && profile}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none disabled:bg-gray-100"
              />
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Emergency Contact</h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="emergencyContactName">Name</Label>
              <Input
                id="emergencyContactName"
                type="text"
                placeholder="John Doe"
                {...register('emergencyContactName')}
                disabled={!isEditing && profile}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContactPhone">Phone Number</Label>
              <Input
                id="emergencyContactPhone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                {...register('emergencyContactPhone')}
                disabled={!isEditing && profile}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContactRelationship">Relationship</Label>
              <Input
                id="emergencyContactRelationship"
                type="text"
                placeholder="Spouse, Parent, Friend"
                {...register('emergencyContactRelationship')}
                disabled={!isEditing && profile}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {(isEditing || !profile) && (
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || (!profile && !isDirty)}
            >
              {isSubmitting
                ? profile
                  ? 'Updating...'
                  : 'Creating...'
                : profile
                ? 'Update Profile'
                : 'Create Profile'}
            </Button>
          </div>
        )}
      </form>

      {/* Profile Summary (Read-only view) */}
      {profile && !isEditing && (
        <div className="mt-6 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Profile Summary</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-sm">
            {profile.dateOfBirth && (
              <div>
                <span className="font-medium">Date of Birth:</span>{' '}
                {new Date(profile.dateOfBirth).toLocaleDateString()}
              </div>
            )}
            {profile.gender && (
              <div>
                <span className="font-medium">Gender:</span>{' '}
                {profile.gender.replace('_', ' ')}
              </div>
            )}
            {profile.height && (
              <div>
                <span className="font-medium">Height:</span>{' '}
                {profile.height} {profile.heightUnit}
              </div>
            )}
            {profile.activityLevel && (
              <div>
                <span className="font-medium">Activity Level:</span>{' '}
                {profile.activityLevel.replace('_', ' ')}
              </div>
            )}
            {profile.emergencyContact && (
              <div className="sm:col-span-2">
                <span className="font-medium">Emergency Contact:</span>{' '}
                {profile.emergencyContact.name} ({profile.emergencyContact.relationship}) - {profile.emergencyContact.phone}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}