import { describe, expect, it } from 'vitest'
import type { WorkoutSession } from '../types'
import { getNextMenu } from './workoutService'

const session = (menuType: 'A' | 'B', status: WorkoutSession['status'] = 'completed', offset = 0): WorkoutSession => ({ id: crypto.randomUUID(), menuType, startedAt: new Date(Date.now() + offset).toISOString(), completedAt: status === 'completed' ? new Date(Date.now() + offset).toISOString() : undefined, exercises: [], status })

describe('getNextMenu', () => {
  it('履歴なしはA', () => expect(getNextMenu([])).toBe('A'))
  it('A完了後はB', () => expect(getNextMenu([session('A')])).toBe('B'))
  it('B完了後はA', () => expect(getNextMenu([session('B')])).toBe('A'))
  it('途中キャンセルは切替に使用しない', () => expect(getNextMenu([session('A', 'completed'), session('B', 'cancelled', 1000)])).toBe('B'))
})
