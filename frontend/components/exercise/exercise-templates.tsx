'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { exerciseAPI } from '@/lib/api/exercise'
import { useExercise } from '@/hooks/useExercise'
import { ExerciseTemplate, TemplateExercise } from '@/types/exercise'

interface ExerciseTemplatesProps {
  className?: string
}

interface CreateTemplateData {
  name: string
  description: string
  category: string
  difficultyLevel: string
  durationMinutes: number | null
  exercises: TemplateExercise[]
  isPublic: boolean
  tags: string[]
}

const defaultTemplate: CreateTemplateData = {
  name: '',
  description: '',
  category: 'mixed',
  difficultyLevel: 'intermediate',
  durationMinutes: null,
  exercises: [],
  isPublic: false,
  tags: []
}

export function ExerciseTemplates({ className }: ExerciseTemplatesProps) {
  const router = useRouter()
  const { exerciseTypes } = useExercise()

  const [templates, setTemplates] = useState<ExerciseTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [activeTab, setActiveTab] = useState<'my-templates' | 'public' | 'popular'>('my-templates')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTemplate, setNewTemplate] = useState<CreateTemplateData>(defaultTemplate)

  useEffect(() => {
    loadTemplates()
  }, [activeTab, searchTerm, categoryFilter])

  const loadTemplates = async () => {
    try {
      setLoading(true)
      setError(null)

      const filters: any = {}
      if (searchTerm.trim()) filters.search = searchTerm.trim()
      if (categoryFilter !== 'all') filters.category = categoryFilter

      switch (activeTab) {
        case 'my-templates':
          filters.ownOnly = true
          break
        case 'public':
          filters.publicOnly = true
          break
      }

      const result = await exerciseAPI.getTemplates(filters)
      setTemplates(result)
    } catch (err) {
      setError('Failed to load templates')
      console.error('Error loading templates:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTemplate = async () => {
    try {
      setError(null)

      if (!newTemplate.name.trim()) {
        setError('Template name is required')
        return
      }

      const templateData = {
        ...newTemplate,
        durationMinutes: newTemplate.durationMinutes || undefined,
        exerciseData: JSON.stringify({
          exercises: newTemplate.exercises,
          metadata: {
            totalExercises: newTemplate.exercises.length,
            estimatedDuration: newTemplate.durationMinutes
          }
        }),
        tags: JSON.stringify(newTemplate.tags)
      }

      await exerciseAPI.createTemplate(templateData)
      setShowCreateModal(false)
      setNewTemplate(defaultTemplate)
      loadTemplates()
    } catch (err) {
      setError('Failed to create template')
      console.error('Error creating template:', err)
    }
  }

  const handleUseTemplate = async (template: ExerciseTemplate) => {
    try {
      const sessionDate = new Date()
      const session = await exerciseAPI.createSessionFromTemplate(template.id, {
        date: sessionDate.toISOString().split('T')[0],
        startTime: sessionDate.toTimeString().slice(0, 5),
        location: '',
        notes: `Created from template: ${template.name}`
      })

      router.push(`/exercises/${session.id}`)
    } catch (err) {
      setError('Failed to create session from template')
      console.error('Error using template:', err)
    }
  }

  const addExerciseToTemplate = () => {
    if (exerciseTypes.length === 0) return

    const newExercise: TemplateExercise = {
      id: Date.now().toString(),
      exerciseTypeId: exerciseTypes[0].id,
      exerciseType: exerciseTypes[0],
      order: newTemplate.exercises.length + 1,
      defaultSets: 3,
      defaultReps: 10,
      defaultWeight: undefined,
      defaultRestTime: 60,
      notes: ''
    }

    setNewTemplate(prev => ({
      ...prev,
      exercises: [...prev.exercises, newExercise]
    }))
  }

  const getTemplateExercises = (template: ExerciseTemplate): TemplateExercise[] => {
    try {
      const data = JSON.parse(template.exerciseData)
      return data.exercises || []
    } catch {
      return []
    }
  }

  return (
    <div className={`p-6 ${className}`}>
      <div className="max-w-6xl mx-auto">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Exercise Templates</h2>
            <Button onClick={() => setShowCreateModal(true)}>
              Create Template
            </Button>
          </div>

          <div className="flex gap-4 items-center">
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Categories</option>
              <option value="strength">Strength</option>
              <option value="cardio">Cardio</option>
              <option value="flexibility">Flexibility</option>
              <option value="mixed">Mixed</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('my-templates')}
              className={`px-4 py-2 rounded-md ${
                activeTab === 'my-templates'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              My Templates
            </button>
            <button
              onClick={() => setActiveTab('public')}
              className={`px-4 py-2 rounded-md ${
                activeTab === 'public'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Public Templates
            </button>
            <button
              onClick={() => setActiveTab('popular')}
              className={`px-4 py-2 rounded-md ${
                activeTab === 'popular'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Popular
            </button>
          </div>
        </div>

        {/* Create Template Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold mb-4">Create Exercise Template</h3>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Template Name</Label>
                  <Input
                    id="name"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Morning Strength Routine"
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <textarea
                    id="description"
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your workout template..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <select
                      id="category"
                      value={newTemplate.category}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="strength">Strength</option>
                      <option value="cardio">Cardio</option>
                      <option value="flexibility">Flexibility</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <select
                      id="difficulty"
                      value={newTemplate.difficultyLevel}
                      onChange={(e) => setNewTemplate(prev => ({ ...prev, difficultyLevel: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={newTemplate.durationMinutes || ''}
                    onChange={(e) => setNewTemplate(prev => ({
                      ...prev,
                      durationMinutes: e.target.value ? parseInt(e.target.value) : null
                    }))}
                    placeholder="30"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Exercises</Label>
                    <Button type="button" onClick={addExerciseToTemplate}>
                      Add Exercise
                    </Button>
                  </div>

                  <div className="max-h-64 overflow-y-auto border rounded p-4 space-y-2">
                    {newTemplate.exercises.length === 0 ? (
                      <p className="text-gray-500 text-center">No exercises added yet</p>
                    ) : (
                      newTemplate.exercises.map((exercise, idx) => (
                        <div key={exercise.id} className="border rounded p-3 bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">Exercise {idx + 1}</span>
                            <button
                              type="button"
                              onClick={() => setNewTemplate(prev => ({
                                ...prev,
                                exercises: prev.exercises.filter(ex => ex.id !== exercise.id)
                              }))}
                              className="text-red-500 hover:text-red-700"
                            >
                              Remove
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <Label className="text-xs">Exercise Type</Label>
                              <select
                                value={exercise.exerciseTypeId}
                                onChange={(e) => {
                                  const selectedType = exerciseTypes.find(t => t.id === e.target.value)
                                  if (selectedType) {
                                    setNewTemplate(prev => ({
                                      ...prev,
                                      exercises: prev.exercises.map(ex =>
                                        ex.id === exercise.id
                                          ? { ...ex, exerciseTypeId: e.target.value, exerciseType: selectedType }
                                          : ex
                                      )
                                    }))
                                  }
                                }}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                              >
                                {exerciseTypes.map(type => (
                                  <option key={type.id} value={type.id}>
                                    {type.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <Label className="text-xs">Sets</Label>
                              <Input
                                type="number"
                                className="h-8 text-xs"
                                value={exercise.defaultSets}
                                onChange={(e) => setNewTemplate(prev => ({
                                  ...prev,
                                  exercises: prev.exercises.map(ex =>
                                    ex.id === exercise.id
                                      ? { ...ex, defaultSets: parseInt(e.target.value) || 1 }
                                      : ex
                                  )
                                }))}
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="bg-gray-500 hover:bg-gray-600"
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTemplate}>
                    Create Template
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Templates Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="border rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-medium mb-2">No templates found</h3>
              <p className="text-gray-500 mb-4">
                {activeTab === 'my-templates'
                  ? "Create your first workout template to get started"
                  : "No templates available in this category"
                }
              </p>
              {activeTab === 'my-templates' && (
                <Button onClick={() => setShowCreateModal(true)}>
                  Create Template
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map(template => {
              const exercises = getTemplateExercises(template)
              return (
                <div key={template.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold">{template.name}</h3>
                      <p className="text-gray-600 text-sm">
                        {template.description || 'No description provided'}
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {template.isPublic && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          Public
                        </span>
                      )}
                      <span className={`text-xs px-2 py-1 rounded ${
                        template.difficultyLevel === 'beginner' ? 'bg-green-100 text-green-800' :
                        template.difficultyLevel === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {template.difficultyLevel || 'intermediate'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                    <span>
                      ⏱️ {template.durationMinutes ? `${template.durationMinutes} min` : 'No estimate'}
                    </span>
                    <span>
                      ⭐ {template.usedCount || 0} uses
                    </span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      template.category === 'strength' ? 'bg-blue-100 text-blue-800' :
                      template.category === 'cardio' ? 'bg-orange-100 text-orange-800' :
                      template.category === 'flexibility' ? 'bg-purple-100 text-purple-800' :
                      'bg-indigo-100 text-indigo-800'
                    }`}>
                      {template.category || 'mixed'}
                    </span>
                  </div>

                  <div className="mb-4">
                    <Label className="text-sm font-medium">Exercises ({exercises.length})</Label>
                    <div className="mt-1 space-y-1">
                      {exercises.slice(0, 3).map((exercise, idx) => (
                        <div key={idx} className="text-sm text-gray-600">
                          {exercise.exerciseType?.name || 'Unknown exercise'} - {exercise.defaultSets} sets
                        </div>
                      ))}
                      {exercises.length > 3 && (
                        <div className="text-sm text-gray-600">
                          +{exercises.length - 3} more exercises
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUseTemplate(template)}
                        className="flex-1"
                        size="sm"
                      >
                        Use Template
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          try {
                            await exerciseAPI.duplicateTemplate(template.id, `${template.name} (Copy)`)
                            loadTemplates()
                          } catch (err) {
                            setError('Failed to duplicate template')
                          }
                        }}
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}