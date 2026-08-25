import type { Exercise, ExerciseProgress, ExerciseRecord, WorkoutSession } from '../types'

export interface ProgressionInput {
  exercise: Exercise
  latestRecord: ExerciseRecord
  previousRecord?: ExerciseRecord
  currentWeightKg: number
  weightStepKg: number
}

function hasMultipleLowSets(record: ExerciseRecord | undefined, minReps: number): boolean {
  return Boolean(record && record.sets.filter((set) => set.reps < minReps).length >= 2)
}

export function determineProgression(input: ProgressionInput): ExerciseProgress {
  const { exercise, latestRecord, previousRecord, currentWeightKg, weightStepKg } = input
  const reps = latestRecord.sets.map((set) => set.reps)
  const allAtMax = reps.length >= exercise.targetSets && reps.every((value) => value >= exercise.maxReps)
  const multipleLowSets = hasMultipleLowSets(latestRecord, exercise.minReps)

  if (allAtMax && latestRecord.formRating !== 'bad') {
    return {
      exerciseId: exercise.id,
      currentWeightKg,
      recommendedWeightKg: currentWeightKg + weightStepKg,
      status: 'increase',
      reason: `すべてのセットで${exercise.maxReps}回を達成し、フォームも安定していたため、1段階アップを提案しています。`,
    }
  }

  if (latestRecord.formRating === 'bad') {
    return {
      exerciseId: exercise.id,
      currentWeightKg,
      recommendedWeightKg: currentWeightKg,
      status: 'maintain',
      reason: '前回はフォームが崩れた記録があるため、同じ重量でフォームを優先します。',
    }
  }

  if (multipleLowSets && hasMultipleLowSets(previousRecord, exercise.minReps)) {
    return {
      exerciseId: exercise.id,
      currentWeightKg,
      recommendedWeightKg: Math.max(weightStepKg, currentWeightKg - weightStepKg),
      status: 'decrease',
      reason: `${exercise.minReps}回未満のセットが2回連続で複数あったため、安全側に1段階下げる提案です。`,
    }
  }

  if (multipleLowSets) {
    return {
      exerciseId: exercise.id,
      currentWeightKg,
      recommendedWeightKg: currentWeightKg,
      status: 'maintain',
      reason: `少し重量が重い可能性があります。次回も${exercise.minReps}回未満が続く場合は重量を1段階下げます。`,
    }
  }

  return {
    exerciseId: exercise.id,
    currentWeightKg,
    recommendedWeightKg: currentWeightKg,
    status: 'maintain',
    reason: '目標回数の範囲で取り組めています。次回も同じ重量で安定した動作を目指します。',
  }
}

export function getExerciseRecords(workouts: WorkoutSession[], exerciseId: string): ExerciseRecord[] {
  return workouts
    .filter((workout) => workout.status === 'completed')
    .sort((a, b) => new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime())
    .map((workout) => workout.exercises.find((record) => record.exerciseId === exerciseId))
    .filter((record): record is ExerciseRecord => Boolean(record && record.sets.length))
}

export function buildProgressAfterWorkout(
  exercise: Exercise,
  workoutsIncludingLatest: WorkoutSession[],
  fallbackWeightKg: number,
  weightStepKg: number,
): ExerciseProgress {
  const records = getExerciseRecords(workoutsIncludingLatest, exercise.id)
  const latestRecord = records[0]
  if (!latestRecord) {
    return {
      exerciseId: exercise.id,
      currentWeightKg: fallbackWeightKg,
      recommendedWeightKg: fallbackWeightKg,
      status: 'maintain',
      reason: '初回設定の重量です。無理のない範囲でフォームを確認しましょう。',
    }
  }
  const currentWeightKg = latestRecord.sets[0]?.weightKg ?? fallbackWeightKg
  return determineProgression({ exercise, latestRecord, previousRecord: records[1], currentWeightKg, weightStepKg })
}
