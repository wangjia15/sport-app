'use client'

import { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ExerciseType, ExerciseCategory } from '@/types/exercise'
import { ExerciseCategory as ExerciseCategoryEnum } from '@/types/exercise'

interface ExerciseTypeSelectorProps {
  exerciseTypes: ExerciseType[]
  selectedTypes: ExerciseType[]
  onSelectionChange: (selectedTypes: ExerciseType[]) => void
  onCreateNew?: () => void
  isLoading?: boolean
  allowMultiple?: boolean
  showFilters?: boolean
  showCreateButton?: boolean
}

export function ExerciseTypeSelector({
  exerciseTypes,
  selectedTypes,
  onSelectionChange,
  onCreateNew,
  isLoading = false,
  allowMultiple = true,
  showFilters = true,
  showCreateButton = true
}: ExerciseTypeSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'all'>('all')
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState<string | 'all'>('all')
  const [showCustomOnly, setShowCustomOnly] = useState(false)

  // Get unique muscle groups from exercise types
  const muscleGroups = useMemo(() => {
    const groups = new Set<string>()
    exerciseTypes.forEach(exercise => {
      exercise.muscleGroups.forEach(group => groups.add(group))
    })
    return Array.from(groups).sort()
  }, [exerciseTypes])

  // Filter exercise types based on current filters
  const filteredExerciseTypes = useMemo(() => {
    return exerciseTypes.filter(exercise => {
      const matchesSearch = exercise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exercise.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exercise.muscleGroups.some(group =>
          group.toLowerCase().includes(searchQuery.toLowerCase())
        )

      const matchesCategory = selectedCategory === 'all' || exercise.category === selectedCategory

      const matchesMuscleGroup = selectedMuscleGroup === 'all' ||
        exercise.muscleGroups.includes(selectedMuscleGroup)

      const matchesCustomFilter = !showCustomOnly || exercise.isCustom

      return matchesSearch && matchesCategory && matchesMuscleGroup && matchesCustomFilter
    })
  }, [exerciseTypes, searchQuery, selectedCategory, selectedMuscleGroup, showCustomOnly])

  // Group filtered exercise types by category
  const exercisesByCategory = useMemo(() => {
    const grouped: Record<ExerciseCategory, ExerciseType[]> = {
      [ExerciseCategoryEnum.STRENGTH]: [],
      [ExerciseCategoryEnum.CARDIO]: [],
      [ExerciseCategoryEnum.FLEXIBILITY]: [],
      [ExerciseCategoryEnum.SPORTS]: [],
      [ExerciseCategoryEnum.BALANCE]: [],
      [ExerciseCategoryEnum.FUNCTIONAL]: [],
      [ExerciseCategoryEnum.OTHER]: []
    }

    filteredExerciseTypes.forEach(exercise => {
      grouped[exercise.category].push(exercise)
    })

    return grouped
  }, [filteredExerciseTypes])

  const handleExerciseSelect = (exercise: ExerciseType) => {
    if (!allowMultiple) {
      onSelectionChange([exercise])
      return
    }

    const isSelected = selectedTypes.some(selected => selected.id === exercise.id)

    if (isSelected) {
      onSelectionChange(selectedTypes.filter(selected => selected.id !== exercise.id))
    } else {
      onSelectionChange([...selectedTypes, exercise])
    }
  }

  const isSelected = (exercise: ExerciseType) =>
    selectedTypes.some(selected => selected.id === exercise.id)

  const clearSelection = () => onSelectionChange([])

  const formatCategoryName = (category: ExerciseCategory) => {
    return category.charAt(0) + category.slice(1).toLowerCase().replace('_', ' ')
  }

  const getCategoryIcon = (category: ExerciseCategory) => {
    const icons = {
      [ExerciseCategoryEnum.STRENGTH]: '💪',
      [ExerciseCategoryEnum.CARDIO]: '❤️',
      [ExerciseCategoryEnum.FLEXIBILITY]: '🤸',
      [ExerciseCategoryEnum.SPORTS]: '⚽',
      [ExerciseCategoryEnum.BALANCE]: '⚖️',
      [ExerciseCategoryEnum.FUNCTIONAL]: '🏃',
      [ExerciseCategoryEnum.OTHER]: '🏋️'
    }
    return icons[category] || '🏋️'
  }

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Select Exercises</h3>
          {selectedTypes.length > 0 && (
            <p className="text-sm text-gray-600">
              {selectedTypes.length} exercise{selectedTypes.length !== 1 ? 's' : ''} selected
            </p>
          )}
        </div>
        {selectedTypes.length > 0 && allowMultiple && (
          <Button variant="outline" size="sm" onClick={clearSelection}>
            Clear All
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="space-y-2">
        <Label htmlFor="exercise-search">Search exercises</Label>
        <Input
          id="exercise-search"
          type="text"
          placeholder="Search by name, muscle group, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          disabled={isLoading}
        />
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category-filter">Category</Label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ExerciseCategory | 'all')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={isLoading}
            >
              <option value="all">All Categories</option>
              {Object.values(ExerciseCategoryEnum).map(category => (
                <option key={category} value={category}>
                  {getCategoryIcon(category)} {formatCategoryName(category)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="muscle-group-filter">Muscle Group</Label>
            <select
              id="muscle-group-filter"
              value={selectedMuscleGroup}
              onChange={(e) => setSelectedMuscleGroup(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={isLoading}
            >
              <option value="all">All Muscle Groups</option>
              {muscleGroups.map(group => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label>Options</Label>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="custom-only"
                checked={showCustomOnly}
                onChange={(e) => setShowCustomOnly(e.target.checked)}
                disabled={isLoading}
                className="rounded"
              />
              <label htmlFor="custom-only" className="text-sm">
                Show only custom exercises
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Create New Button */}
      {showCreateButton && onCreateNew && (
        <Button variant="outline" onClick={onCreateNew} className="w-full" disabled={isLoading}>
          + Create New Exercise Type
        </Button>
      )}

      {/* Exercise List */}
      <div className="space-y-4 max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="text-center py-8 text-gray-500">Loading exercises...</div>
        ) : filteredExerciseTypes.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>No exercises found matching your criteria.</p>
            {searchQuery && (
              <Button
                variant="link"
                onClick={() => setSearchQuery('')}
                className="text-sm mt-2"
              >
                Clear search to see all exercises
              </Button>
            )}
          </div>
        ) : (
          Object.entries(exercisesByCategory).map(([category, exercises]) => {
            if (exercises.length === 0) return null

            return (
              <div key={category} className="space-y-2">
                <h4 className="font-medium text-gray-700 flex items-center gap-2 sticky top-0 bg-white py-1">
                  {getCategoryIcon(category as ExerciseCategory)}
                  {formatCategoryName(category as ExerciseCategory)}
                  <span className="text-sm text-gray-500">({exercises.length})</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {exercises.map(exercise => (
                    <div
                      key={exercise.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        isSelected(exercise)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => handleExerciseSelect(exercise)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-sm truncate">
                            {exercise.name}
                            {exercise.isCustom && (
                              <span className="ml-1 text-xs text-blue-600">(Custom)</span>
                            )}
                          </h5>

                          {exercise.muscleGroups.length > 0 && (
                            <p className="text-xs text-gray-600 mt-1">
                              {exercise.muscleGroups.join(', ')}
                            </p>
                          )}

                          {exercise.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                              {exercise.description}
                            </p>
                          )}
                        </div>

                        {isSelected(exercise) && (
                          <div className="flex-shrink-0 ml-2">
                            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Selection Summary */}
      {selectedTypes.length > 0 && (
        <div className="border-t pt-4">
          <h4 className="font-medium mb-2">Selected Exercises:</h4>
          <div className="flex flex-wrap gap-2">
            {selectedTypes.map(exercise => (
              <div
                key={exercise.id}
                className="flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                <span>{exercise.name}</span>
                {allowMultiple && (
                  <button
                    onClick={() => handleExerciseSelect(exercise)}
                    className="ml-1 hover:bg-blue-200 rounded-full p-0.5"
                  >
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}