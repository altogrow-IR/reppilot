import type { StoredData } from '../types'

export const STORAGE_KEYS = {
  settings: 'reppilot.settings.v1',
  profile: 'reppilot.profile.v1',
  workouts: 'reppilot.workouts.v1',
  activeWorkout: 'reppilot.activeWorkout.v1',
  bodyWeight: 'reppilot.bodyWeight.v1',
  protein: 'reppilot.protein.v1',
  exerciseProgress: 'reppilot.exerciseProgress.v1',
  achievements: 'reppilot.achievements.v1',
} as const

const CURRENT_VERSION = 1

export function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<StoredData<T>>
    if (parsed.version !== CURRENT_VERSION || parsed.data === undefined) {
      console.warn(`[RepPilot] ${key} の保存形式が不正なため初期値を使用します。`)
      return fallback
    }
    return parsed.data
  } catch (error) {
    console.warn(`[RepPilot] ${key} の読み込みに失敗したため初期値を使用します。`, error)
    return fallback
  }
}

export function saveStored<T>(key: string, data: T): void {
  try {
    const value: StoredData<T> = { version: CURRENT_VERSION, data }
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`[RepPilot] ${key} の保存に失敗しました。`, error)
  }
}

export function removeStored(key: string): void {
  localStorage.removeItem(key)
}

export function resetAllStoredData(): void {
  Object.values(STORAGE_KEYS).forEach(removeStored)
}
