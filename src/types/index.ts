export type MenuType = 'A' | 'B'
export type FormRating = 'easy' | 'normal' | 'bad'
export type ProgressionStatus = 'increase' | 'maintain' | 'decrease'
export type WorkoutStatus = 'active' | 'completed' | 'cancelled'
export type WorkoutPhase = 'exercise' | 'rest' | 'rating' | 'transition'

export interface ExerciseGuide {
  setup: string[]
  movement: string[]
  breathing: string
  mistakes: string[]
  cautions: string[]
  imagePath?: string
}

export interface Exercise {
  id: string
  name: string
  targetMuscles: string[]
  defaultWeightKg: number
  weightStepKg: number
  minReps: number
  maxReps: number
  targetSets: number
  restSeconds: number
  guide: ExerciseGuide
}

export interface SetRecord {
  setNumber: number
  weightKg: number
  reps: number
  completedAt: string
}

export interface ExerciseRecord {
  exerciseId: string
  sets: SetRecord[]
  formRating?: FormRating
}

export interface WorkoutSession {
  id: string
  menuType: MenuType
  startedAt: string
  completedAt?: string
  exercises: ExerciseRecord[]
  totalVolume?: number
  durationSeconds?: number
  status: WorkoutStatus
  personalRecords?: string[]
}

export interface ActiveWorkout extends WorkoutSession {
  status: 'active'
  exerciseIndex: number
  currentSetIndex: number
  phase: WorkoutPhase
  restEndsAt?: string
}

export interface ExerciseProgress {
  exerciseId: string
  currentWeightKg: number
  recommendedWeightKg: number
  status: ProgressionStatus
  reason: string
}

export interface BodyWeightRecord { id: string; date: string; weightKg: number }
export interface ProteinRecord { date: string; grams: number }

export interface UserProfile {
  name: string
  heightCm: number
  weightKg: number
  primaryTargetWeightKg: number
  secondaryTargetWeightKg: number
  trainingExperience: 'beginner'
  weeklyTargetMin: number
  weeklyTargetMax: number
}

export interface AppSettings {
  exerciseWeights: Record<string, number>
  weightSteps: Record<string, number>
  restSeconds: Record<string, number>
  proteinMinFactor: number
  proteinMaxFactor: number
  soundEnabled: boolean
}

export interface Achievement {
  id: string
  title: string
  description: string
  unlockedAt?: string
}

export interface StoredData<T> { version: number; data: T }
