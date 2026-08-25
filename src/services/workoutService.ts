import { differenceInSeconds } from 'date-fns'
import { workoutMenus } from '../data/workoutMenus'
import type { ActiveWorkout, MenuType, WorkoutSession } from '../types'

export function getNextMenu(workouts: WorkoutSession[]): MenuType {
  const lastCompleted = workouts
    .filter((workout) => workout.status === 'completed' && workout.completedAt)
    .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())[0]
  if (!lastCompleted) return 'A'
  return lastCompleted.menuType === 'A' ? 'B' : 'A'
}

export function createActiveWorkout(menuType: MenuType): ActiveWorkout {
  return {
    id: crypto.randomUUID(),
    menuType,
    startedAt: new Date().toISOString(),
    status: 'active',
    exercises: workoutMenus[menuType].map((exerciseId) => ({ exerciseId, sets: [] })),
    exerciseIndex: 0,
    currentSetIndex: 0,
    phase: 'exercise',
  }
}

export function completeWorkout(active: ActiveWorkout): WorkoutSession {
  const completedAt = new Date().toISOString()
  return {
    id: active.id,
    menuType: active.menuType,
    startedAt: active.startedAt,
    completedAt,
    exercises: active.exercises,
    totalVolume: active.exercises.flatMap((record) => record.sets).reduce((sum, set) => sum + set.weightKg * set.reps, 0),
    durationSeconds: Math.max(0, differenceInSeconds(new Date(completedAt), new Date(active.startedAt))),
    status: 'completed',
  }
}
