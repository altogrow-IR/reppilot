import { endOfWeek, format, isAfter, isBefore, startOfMonth, startOfWeek } from 'date-fns'
import { ja } from 'date-fns/locale'
import type { BodyWeightRecord, ExerciseRecord, ProteinRecord, WorkoutSession } from '../types'

export const calculateVolume = (record: ExerciseRecord): number =>
  record.sets.reduce((sum, set) => sum + set.weightKg * set.reps, 0)

export const estimateOneRepMax = (weightKg: number, reps: number): number =>
  Math.round(weightKg * (1 + reps / 30) * 10) / 10

export function countWeeklyWorkouts(workouts: WorkoutSession[], now = new Date()): number {
  const start = startOfWeek(now, { weekStartsOn: 1 })
  const end = endOfWeek(now, { weekStartsOn: 1 })
  return workouts.filter((workout) => {
    if (workout.status !== 'completed' || !workout.completedAt) return false
    const date = new Date(workout.completedAt)
    return !isBefore(date, start) && !isAfter(date, end)
  }).length
}

export function calculateProteinTarget(weightKg: number, minFactor: number, maxFactor: number): [number, number] {
  return [Math.round(weightKg * minFactor), Math.round(weightKg * maxFactor)]
}

export function getCurrentWeight(records: BodyWeightRecord[], fallback: number): number {
  return [...records].sort((a, b) => b.date.localeCompare(a.date))[0]?.weightKg ?? fallback
}

export function getTodayProtein(records: ProteinRecord[], now = new Date()): number {
  return records.find((record) => record.date === format(now, 'yyyy-MM-dd'))?.grams ?? 0
}

export function formatDuration(seconds = 0): string {
  const minutes = Math.max(1, Math.round(seconds / 60))
  return `${minutes}分`
}

export function formatWorkoutDate(iso: string): string {
  return format(new Date(iso), 'M月d日（E）', { locale: ja })
}

export function getMonthGrowth(workouts: WorkoutSession[], exerciseId: string, now = new Date()): { from: number; to: number; percent: number } | null {
  const records = workouts
    .filter((workout) => workout.status === 'completed' && workout.completedAt && !isBefore(new Date(workout.completedAt), startOfMonth(now)))
    .sort((a, b) => new Date(a.completedAt ?? 0).getTime() - new Date(b.completedAt ?? 0).getTime())
    .map((workout) => workout.exercises.find((record) => record.exerciseId === exerciseId)?.sets[0]?.weightKg)
    .filter((value): value is number => value !== undefined)
  if (records.length < 2 || records[0] === 0) return null
  return { from: records[0], to: records.at(-1)!, percent: Math.round(((records.at(-1)! - records[0]) / records[0]) * 100) }
}
