'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HealthProfileEditor } from '@/components/health/health-profile-editor'
import { GoalTracker } from '@/components/health/goal-tracker'
import { HealthExport } from '@/components/health/health-export'
import { useHealth } from '@/hooks/useHealth'
import { useAuth } from '@/hooks/useAuth'
import type { HealthProfile, HealthGoal } from '@/types/health'

export default function HealthProfilePage() {
  const { isAuthenticated } = useAuth()
  const {
    profile,
    goals,
    metrics,
    fetchHealthProfile,
    fetchHealthGoals,
    fetchHealthMetrics,
    updateHealthProfile,
    createHealthGoal,
    updateHealthGoal,
    deleteHealthGoal,
    isLoading,
    error,
  } = useHealth()

  const [isEditing, setIsEditing] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)

  // Load data on component mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchHealthProfile()
      fetchHealthGoals()
      fetchHealthMetrics()
    }
  }, [isAuthenticated, fetchHealthProfile, fetchHealthGoals, fetchHealthMetrics])

  // If no profile exists, enable editing mode by default
  useEffect(() => {
    if (!profile && !isLoading && isAuthenticated) {
      setIsEditing(true)
    }
  }, [profile, isLoading, isAuthenticated])

  const handleSaveProfile = async (profileData: Omit<HealthProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      await updateHealthProfile(profileData)
      setIsEditing(false)
    } catch (err) {
      console.error('Failed to save profile:', err)
    }
  }

  const handleCreateGoal = async (goalData: Omit<HealthGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => {
    try {
      await createHealthGoal(goalData)
    } catch (err) {
      console.error('Failed to create goal:', err)
    }
  }

  const handleUpdateGoal = async (goalId: string, goalData: Partial<HealthGoal>) => {
    try {
      await updateHealthGoal({ id: goalId, ...goalData })
    } catch (err) {
      console.error('Failed to update goal:', err)
    }
  }

  const handleDeleteGoal = async (goalId: string) => {
    if (confirm('Are you sure you want to delete this goal? This action cannot be undone.')) {
      try {
        await deleteHealthGoal(goalId)
      } catch (err) {
        console.error('Failed to delete goal:', err)
      }
    }
  }

  const activeGoals = goals.filter(goal => goal.status === 'active')
  const completedGoals = goals.filter(goal => goal.status === 'completed')
  const pausedGoals = goals.filter(goal => goal.status === 'paused')

  const calculateAge = (dateOfBirth: string | undefined) => {
    if (!dateOfBirth) return null
    const today = new Date()
    const birthDate = new Date(dateOfBirth)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    return age
  }

  const getLatestWeight = () => {
    const weightMetrics = metrics.filter(m => m.type === 'weight').sort((a, b) =>
      new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
    )
    return weightMetrics[0]?.value || null
  }

  const calculateBMI = () => {
    const weight = getLatestWeight()
    if (!profile?.height || !weight) return null
    const heightInM = profile.height / 100
    return (weight / (heightInM * heightInM)).toFixed(1)
  }

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: 'Underweight', color: 'text-blue-600' }
    if (bmi < 25) return { category: 'Normal weight', color: 'text-green-600' }
    if (bmi < 30) return { category: 'Overweight', color: 'text-yellow-600' }
    return { category: 'Obese', color: 'text-red-600' }
  }

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto text-center">
          <h1 className="text-2xl font-bold mb-4">Health Profile</h1>
          <p className="text-gray-600 mb-6">Please sign in to manage your health profile.</p>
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
            <h1 className="text-3xl font-bold">Health Profile</h1>
            <p className="text-gray-600">Manage your health information and wellness goals</p>
          </div>

          <div className="flex gap-2">
            <Link href="/health">
              <Button variant="outline">
                ← Back to Dashboard
              </Button>
            </Link>
            {profile && !isEditing && (
              <Button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Information */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Personal Information</h2>
            </div>

            {isEditing || !profile ? (
              <HealthProfileEditor
                onCancel={() => profile && setIsEditing(false)}
                onSuccess={() => {
                  setIsEditing(false)
                  fetchHealthProfile()
                }}
              />
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Age</label>
                    <p className="text-lg">{profile.dateOfBirth ? `${calculateAge(profile.dateOfBirth)} years` : 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Gender</label>
                    <p className="text-lg capitalize">{profile.gender || 'Not specified'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Height</label>
                    <p className="text-lg">{profile.height ? `${profile.height} cm` : 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Weight</label>
                    <p className="text-lg">{getLatestWeight() ? `${getLatestWeight()} kg` : 'Use metrics to track'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Activity Level</label>
                    <p className="text-lg capitalize">{profile.activityLevel?.replace('_', ' ') || 'Not set'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">BMI</label>
                    <div>
                      {calculateBMI() ? (
                        <div>
                          <p className="text-lg font-medium">{calculateBMI()}</p>
                          <p className={`text-sm ${getBMICategory(Number(calculateBMI())).color}`}>
                            {getBMICategory(Number(calculateBMI())).category}
                          </p>
                        </div>
                      ) : (
                        <p className="text-lg">Need height & weight metrics</p>
                      )}
                    </div>
                  </div>
                </div>

                {profile.medicalConditions && profile.medicalConditions.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Medical Conditions</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {profile.medicalConditions.map((condition, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                        >
                          {condition}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.allergies && profile.allergies.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Allergies</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {profile.allergies.map((allergy, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm"
                        >
                          {allergy}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.medications && profile.medications.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Current Medications</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {profile.medications.map((medication, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                        >
                          {medication}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.emergencyContact && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Emergency Contact</label>
                    <p className="text-lg">{profile.emergencyContact.name} - {profile.emergencyContact.phone} ({profile.emergencyContact.relationship})</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Health Stats */}
          {profile && (
            <div className="bg-white p-6 rounded-lg border shadow-sm">
              <h2 className="text-xl font-semibold mb-4">Health Statistics</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{goals.length}</div>
                  <div className="text-sm text-gray-600">Total Goals</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{completedGoals.length}</div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{activeGoals.length}</div>
                  <div className="text-sm text-gray-600">Active Goals</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{metrics.length}</div>
                  <div className="text-sm text-gray-600">Health Metrics</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Goals Management */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Health Goals</h2>

            {goals.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🎯</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No health goals yet</h3>
                <p className="text-gray-600 mb-4">
                  Set your first health goal to start tracking your progress.
                </p>
                <p className="text-sm text-gray-500">
                  Create goals using the goal tracker component after setting up your profile.
                </p>
              </div>
            ) : (
              <div>
                <GoalTracker
                  goals={goals}
                  onGoalUpdated={() => {
                    fetchHealthGoals()
                    fetchHealthMetrics()
                  }}
                />

                {/* Goals Summary */}
                <div className="mt-6 pt-4 border-t">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-green-600">{activeGoals.length}</div>
                      <div className="text-sm text-gray-600">Active</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-blue-600">{pausedGoals.length}</div>
                      <div className="text-sm text-gray-600">Paused</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-purple-600">{completedGoals.length}</div>
                      <div className="text-sm text-gray-600">Completed</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/health" className="block">
                <Button className="w-full justify-start" variant="outline">
                  <span className="mr-2">📊</span>
                  View Health Dashboard
                </Button>
              </Link>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => window.location.reload()}
              >
                <span className="mr-2">🔄</span>
                Refresh Data
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => setShowExportDialog(true)}
              >
                <span className="mr-2">📄</span>
                Export Health Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Health Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <HealthExport onClose={() => setShowExportDialog(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Profile Completion Reminder */}
      {profile && (
        <div className="mt-8">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="text-blue-600 mr-3">ℹ️</div>
              <div>
                <h3 className="text-sm font-medium text-blue-900">Keep Your Profile Updated</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Regular updates to your health profile help provide more accurate insights and recommendations.
                  Consider updating your weight and other metrics regularly.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}