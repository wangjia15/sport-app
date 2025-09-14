'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AlertCircle, Clock, Copy, Edit, ExternalLink, Heart, Play, Plus, Search, Share, Star, Trash2, Users } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { exerciseAPI } from '@/lib/api/exercise'
import { useExercise } from '@/hooks/useExercise'
import { ExerciseTemplate, ExerciseCategory, TemplateExercise } from '@/types/exercise'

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
  const [popularTemplates, setPopularTemplates] = useState<ExerciseTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTemplate, setNewTemplate] = useState<CreateTemplateData>(defaultTemplate)
  const [activeTab, setActiveTab] = useState<'my-templates' | 'public' | 'popular'>('my-templates')

  useEffect(() => {
    loadTemplates()
    loadPopularTemplates()
  }, [activeTab, searchTerm, categoryFilter, difficultyFilter])

  const loadTemplates = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (searchTerm.trim()) params.append('search', searchTerm.trim())
      if (categoryFilter !== 'all') params.append('category', categoryFilter)
      if (difficultyFilter !== 'all') params.append('difficulty', difficultyFilter)

      switch (activeTab) {
        case 'my-templates':
          params.append('ownOnly', 'true')
          break
        case 'public':
          params.append('publicOnly', 'true')
          break
        case 'popular':
          // Handle separately
          return
      }

      const result = await exerciseAPI.getTemplates({
        search: searchTerm.trim() || undefined,
        category: categoryFilter !== 'all' ? categoryFilter as any : undefined,
        difficulty: difficultyFilter !== 'all' ? difficultyFilter : undefined,
        ownOnly: activeTab === 'my-templates',
        publicOnly: activeTab === 'public'
      })

      setTemplates(result)
    } catch (err) {
      setError('Failed to load templates')
      console.error('Error loading templates:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadPopularTemplates = async () => {
    try {
      const result = await exerciseAPI.getTemplates({ publicOnly: true, limit: 10 })
      setPopularTemplates(result.sort((a, b) => (b.usedCount || 0) - (a.usedCount || 0)))
    } catch (err) {
      console.error('Error loading popular templates:', err)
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

  const handleDuplicateTemplate = async (template: ExerciseTemplate) => {
    try {
      await exerciseAPI.duplicateTemplate(template.id, `${template.name} (Copy)`)
      loadTemplates()
    } catch (err) {
      setError('Failed to duplicate template')
      console.error('Error duplicating template:', err)
    }
  }

  const handleDeleteTemplate = async (templateId: string) => {
    try {
      await exerciseAPI.deleteTemplate(templateId)
      loadTemplates()
    } catch (err) {
      setError('Failed to delete template')
      console.error('Error deleting template:', err)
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

  const removeExerciseFromTemplate = (exerciseId: string) => {
    setNewTemplate(prev => ({
      ...prev,
      exercises: prev.exercises.filter(ex => ex.id !== exerciseId)
    }))
  }

  const updateTemplateExercise = (exerciseId: string, field: keyof TemplateExercise, value: any) => {
    setNewTemplate(prev => ({
      ...prev,
      exercises: prev.exercises.map(ex =>
        ex.id === exerciseId ? { ...ex, [field]: value } : ex
      )
    }))
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800'
      case 'intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'strength': return 'bg-blue-100 text-blue-800'
      case 'cardio': return 'bg-orange-100 text-orange-800'
      case 'flexibility': return 'bg-purple-100 text-purple-800'
      case 'mixed': return 'bg-indigo-100 text-indigo-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTemplateExercises = (template: ExerciseTemplate): TemplateExercise[] => {
    try {
      const data = JSON.parse(template.exerciseData)
      return data.exercises || []
    } catch {
      return []
    }
  }

  const renderTemplateCard = (template: ExerciseTemplate) => {
    const exercises = getTemplateExercises(template)

    return (
      <Card key={template.id} className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <CardDescription className="mt-1">
                {template.description || 'No description provided'}
              </CardDescription>
            </div>
            <div className="flex gap-2 ml-4">
              {template.isPublic && <Badge variant="secondary"><Users className="w-3 h-3 mr-1" />Public</Badge>}
              <Badge className={getDifficultyColor(template.difficultyLevel || 'intermediate')}>
                {template.difficultyLevel || 'intermediate'}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {template.durationMinutes ? `${template.durationMinutes} min` : 'No estimate'}
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4" />
              {template.usedCount || 0} uses
            </div>
            <Badge variant="outline" className={getCategoryColor(template.category || 'mixed')}>
              {template.category || 'mixed'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-medium">Exercises ({exercises.length})</Label>
              <div className="mt-1 space-y-1">
                {exercises.slice(0, 3).map((exercise, idx) => (
                  <div key={idx} className="text-sm text-muted-foreground">
                    {exercise.exerciseType?.name || 'Unknown exercise'} - {exercise.defaultSets} sets
                  </div>
                ))}
                {exercises.length > 3 && (
                  <div className="text-sm text-muted-foreground">
                    +{exercises.length - 3} more exercises
                  </div>
                )}
              </div>
            </div>

            <Separator />

            <div className="flex gap-2">
              <Button
                onClick={() => handleUseTemplate(template)}
                className="flex-1"
                size="sm"
              >
                <Play className="w-4 h-4 mr-1" />
                Use Template
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDuplicateTemplate(template)}
              >
                <Copy className="w-4 h-4" />
              </Button>

              {template.userId === 'current-user' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteTemplate(template.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={className}>
      {error && (
        <Alert className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Exercise Templates</h2>
          <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Exercise Template</DialogTitle>
                <DialogDescription>
                  Create a reusable workout template with exercises and settings
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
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
                    <Label htmlFor="category">Category</Label>
                    <Select value={newTemplate.category} onValueChange={(value) => setNewTemplate(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="strength">Strength</SelectItem>
                        <SelectItem value="cardio">Cardio</SelectItem>
                        <SelectItem value="flexibility">Flexibility</SelectItem>
                        <SelectItem value="mixed">Mixed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="difficulty">Difficulty</Label>
                    <Select value={newTemplate.difficultyLevel} onValueChange={(value) => setNewTemplate(prev => ({ ...prev, difficultyLevel: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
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
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe your workout template..."
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Exercises</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addExerciseToTemplate}>
                      <Plus className="w-4 h-4 mr-1" />
                      Add Exercise
                    </Button>
                  </div>

                  <ScrollArea className="h-64 border rounded p-4">
                    {newTemplate.exercises.length === 0 ? (
                      <p className="text-muted-foreground text-center">No exercises added yet</p>
                    ) : (
                      <div className="space-y-3">
                        {newTemplate.exercises.map((exercise, idx) => (
                          <div key={exercise.id} className="border rounded p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">Exercise {idx + 1}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeExerciseFromTemplate(exercise.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Exercise Type</Label>
                                <Select
                                  value={exercise.exerciseTypeId}
                                  onValueChange={(value) => {
                                    const selectedType = exerciseTypes.find(t => t.id === value)
                                    if (selectedType) {
                                      updateTemplateExercise(exercise.id, 'exerciseTypeId', value)
                                      updateTemplateExercise(exercise.id, 'exerciseType', selectedType)
                                    }
                                  }}
                                >
                                  <SelectTrigger className="h-8">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {exerciseTypes.map(type => (
                                      <SelectItem key={type.id} value={type.id}>
                                        {type.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label className="text-xs">Sets</Label>
                                <Input
                                  type="number"
                                  className="h-8"
                                  value={exercise.defaultSets}
                                  onChange={(e) => updateTemplateExercise(exercise.id, 'defaultSets', parseInt(e.target.value) || 1)}
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <Label className="text-xs">Reps</Label>
                                <Input
                                  type="number"
                                  className="h-8"
                                  value={exercise.defaultReps}
                                  onChange={(e) => updateTemplateExercise(exercise.id, 'defaultReps', parseInt(e.target.value) || 1)}
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Weight (kg)</Label>
                                <Input
                                  type="number"
                                  className="h-8"
                                  value={exercise.defaultWeight || ''}
                                  onChange={(e) => updateTemplateExercise(exercise.id, 'defaultWeight', e.target.value ? parseFloat(e.target.value) : undefined)}
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Rest (sec)</Label>
                                <Input
                                  type="number"
                                  className="h-8"
                                  value={exercise.defaultRestTime || ''}
                                  onChange={(e) => updateTemplateExercise(exercise.id, 'defaultRestTime', e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTemplate}>
                    Create Template
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
          </div>

          <div className="flex gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="strength">Strength</SelectItem>
                <SelectItem value="cardio">Cardio</SelectItem>
                <SelectItem value="flexibility">Flexibility</SelectItem>
                <SelectItem value="mixed">Mixed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)} className="w-full">
        <TabsList>
          <TabsTrigger value="my-templates">My Templates</TabsTrigger>
          <TabsTrigger value="public">Public Templates</TabsTrigger>
          <TabsTrigger value="popular">Popular</TabsTrigger>
        </TabsList>

        <TabsContent value="my-templates" className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : templates.length === 0 ? (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                <h3 className="text-lg font-medium mb-2">No templates yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first workout template to get started
                </p>
                <Button onClick={() => setShowCreateModal(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Template
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map(renderTemplateCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="public" className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map(renderTemplateCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="popular" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularTemplates.map(renderTemplateCard)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}