import * as z from 'zod'
import { ExerciseCategory, SessionStatus } from '@/types/exercise'

export const exerciseSessionSchema = z.object({
  name: z
    .string()
    .min(1, 'Session name is required')
    .max(100, 'Session name must be less than 100 characters'),
  date: z
    .string()
    .min(1, 'Date is required')
    .refine((date) => !isNaN(Date.parse(date)), 'Please enter a valid date'),
  startTime: z
    .string()
    .min(1, 'Start time is required')
    .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter time in HH:MM format'),
  location: z
    .string()
    .max(200, 'Location must be less than 200 characters')
    .optional(),
  notes: z
    .string()
    .max(1000, 'Notes must be less than 1000 characters')
    .optional(),
})

export const exerciseTypeSchema = z.object({
  name: z
    .string()
    .min(1, 'Exercise name is required')
    .max(100, 'Exercise name must be less than 100 characters'),
  category: z.nativeEnum(ExerciseCategory, {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }),
  targetMuscleGroups: z
    .array(z.string())
    .min(1, 'At least one muscle group is required')
    .max(10, 'Maximum 10 muscle groups allowed'),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  instructions: z
    .string()
    .max(2000, 'Instructions must be less than 2000 characters')
    .optional(),
})

export const exerciseSetSchema = z.object({
  setNumber: z.number().min(1, 'Set number must be at least 1'),
  reps: z
    .number()
    .min(1, 'Reps must be at least 1')
    .max(1000, 'Reps must be less than 1000')
    .optional(),
  weight: z
    .number()
    .min(0, 'Weight cannot be negative')
    .max(1000, 'Weight must be less than 1000kg')
    .optional(),
  duration: z
    .number()
    .min(1, 'Duration must be at least 1 second')
    .max(86400, 'Duration must be less than 24 hours')
    .optional(),
  distance: z
    .number()
    .min(0.01, 'Distance must be at least 0.01 meters')
    .max(100000, 'Distance must be less than 100km')
    .optional(),
  restTime: z
    .number()
    .min(0, 'Rest time cannot be negative')
    .max(3600, 'Rest time must be less than 1 hour')
    .optional(),
  completed: z.boolean().default(false),
  notes: z
    .string()
    .max(200, 'Notes must be less than 200 characters')
    .optional(),
})

export const exerciseLogSchema = z.object({
  exerciseTypeId: z
    .string()
    .min(1, 'Exercise type is required'),
  sets: z
    .array(exerciseSetSchema)
    .min(1, 'At least one set is required')
    .max(20, 'Maximum 20 sets allowed'),
  restTime: z
    .number()
    .min(0, 'Rest time cannot be negative')
    .max(3600, 'Rest time must be less than 1 hour')
    .optional(),
  notes: z
    .string()
    .max(500, 'Notes must be less than 500 characters')
    .optional(),
})

export const exerciseTemplateSchema = z.object({
  name: z
    .string()
    .min(1, 'Template name is required')
    .max(100, 'Template name must be less than 100 characters'),
  description: z
    .string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
  exercises: z
    .array(z.object({
      exerciseTypeId: z.string().min(1, 'Exercise type is required'),
      order: z.number().min(1, 'Order must be at least 1'),
      defaultSets: z.number().min(1, 'Sets must be at least 1').max(20, 'Maximum 20 sets'),
      defaultReps: z.number().min(1, 'Reps must be at least 1').max(1000, 'Maximum 1000 reps'),
      defaultWeight: z.number().min(0, 'Weight cannot be negative').optional(),
      defaultRestTime: z.number().min(0, 'Rest time cannot be negative').optional(),
      notes: z.string().max(200, 'Notes must be less than 200 characters').optional(),
    }))
    .min(1, 'At least one exercise is required')
    .max(50, 'Maximum 50 exercises allowed'),
  isPublic: z.boolean().default(false),
})

// Filter schemas
export const exerciseTypeFiltersSchema = z.object({
  category: z.nativeEnum(ExerciseCategory).optional(),
  muscleGroup: z.string().optional(),
  isCustom: z.boolean().optional(),
  search: z.string().optional(),
})

export const exerciseSessionFiltersSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.nativeEnum(SessionStatus).optional(),
  search: z.string().optional(),
  limit: z.number().min(1).max(100).optional(),
  offset: z.number().min(0).optional(),
})

// Quick set entry schema for rapid logging (input type with strings)
const quickSetInputSchema = z.object({
  weight: z.string().optional(),
  reps: z.string().optional(),
  duration: z.string().optional(),
})

// Quick set entry schema with transforms (output type with numbers)
export const quickSetSchema = quickSetInputSchema.transform((data) => ({
  weight: data.weight === '' || !data.weight ? undefined : parseFloat(data.weight),
  reps: data.reps === '' || !data.reps ? undefined : parseInt(data.reps),
  duration: data.duration === '' || !data.duration ? undefined :
    data.duration.includes(':') ?
      data.duration.split(':').map(Number).reduce((mins, secs) => mins * 60 + secs) :
      parseInt(data.duration),
}))

export type ExerciseSessionFormData = z.infer<typeof exerciseSessionSchema>
export type ExerciseTypeFormData = z.infer<typeof exerciseTypeSchema>
export type ExerciseSetFormData = z.infer<typeof exerciseSetSchema>
export type ExerciseLogFormData = z.infer<typeof exerciseLogSchema>
export type ExerciseTemplateFormData = z.infer<typeof exerciseTemplateSchema>
export type ExerciseTypeFiltersData = z.infer<typeof exerciseTypeFiltersSchema>
export type ExerciseSessionFiltersData = z.infer<typeof exerciseSessionFiltersSchema>
export type QuickSetInputData = z.infer<typeof quickSetInputSchema>
export type QuickSetFormData = z.infer<typeof quickSetSchema>

// Helper types that map to API requests
export type CreateExerciseLogFormData = ExerciseLogFormData
export type UpdateExerciseLogFormData = Partial<ExerciseLogFormData>
export type CreateExerciseSetFormData = ExerciseSetFormData
export type UpdateExerciseSetFormData = ExerciseSetFormData & { id?: string }