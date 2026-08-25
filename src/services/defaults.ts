import { exercises } from '../data/exercises'
import type { AppSettings, ExerciseProgress, UserProfile } from '../types'

export const defaultProfile: UserProfile = {
  name: '', heightCm: 177, weightKg: 64, primaryTargetWeightKg: 67, secondaryTargetWeightKg: 70,
  trainingExperience: 'beginner', weeklyTargetMin: 2, weeklyTargetMax: 3,
}

export const defaultSettings: AppSettings = {
  exerciseWeights: Object.fromEntries(exercises.map((exercise) => [exercise.id, exercise.defaultWeightKg])),
  weightSteps: Object.fromEntries(exercises.map((exercise) => [exercise.id, exercise.weightStepKg])),
  restSeconds: Object.fromEntries(exercises.map((exercise) => [exercise.id, exercise.restSeconds])),
  proteinMinFactor: 1.6,
  proteinMaxFactor: 2,
  soundEnabled: true,
}

export const defaultProgress: ExerciseProgress[] = exercises.map((exercise) => ({
  exerciseId: exercise.id,
  currentWeightKg: exercise.defaultWeightKg,
  recommendedWeightKg: exercise.defaultWeightKg,
  status: 'maintain',
  reason: '初回設定の重量です。無理のない範囲でフォームを確認しましょう。',
}))
