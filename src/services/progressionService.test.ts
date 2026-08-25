import { describe, expect, it } from 'vitest'
import { exercises } from '../data/exercises'
import type { ExerciseRecord } from '../types'
import { determineProgression } from './progressionService'

const exercise = exercises.find((item) => item.id === 'chest-press')!
const record = (reps: number[], formRating: ExerciseRecord['formRating'] = 'normal'): ExerciseRecord => ({
  exerciseId: exercise.id,
  formRating,
  sets: reps.map((value, index) => ({ setNumber: index + 1, weightKg: 20, reps: value, completedAt: new Date().toISOString() })),
})
const run = (latest: ExerciseRecord, previous?: ExerciseRecord) => determineProgression({ exercise, latestRecord: latest, previousRecord: previous, currentWeightKg: 20, weightStepKg: 2.5 })

describe('determineProgression', () => {
  it('12回×3とnormalなら1段階上げる', () => expect(run(record([12, 12, 12])).recommendedWeightKg).toBe(22.5))
  it('12回×3でもフォームbadなら維持する', () => expect(run(record([12, 12, 12], 'bad')).recommendedWeightKg).toBe(20))
  it('目標範囲なら維持する', () => expect(run(record([10, 10, 9])).status).toBe('maintain'))
  it('低回数が初回なら維持する', () => expect(run(record([8, 7, 6])).recommendedWeightKg).toBe(20))
  it('低回数が2回連続なら1段階下げる', () => expect(run(record([7, 7, 6]), record([8, 7, 6])).recommendedWeightKg).toBe(17.5))
})
