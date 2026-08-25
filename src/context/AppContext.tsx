import { format } from 'date-fns'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { achievementDefinitions } from '../data/achievements'
import { exerciseMap } from '../data/exercises'
import { defaultProfile, defaultProgress, defaultSettings } from '../services/defaults'
import { buildProgressAfterWorkout } from '../services/progressionService'
import { loadStored, resetAllStoredData, saveStored, STORAGE_KEYS } from '../services/storageService'
import { calculateVolume, estimateOneRepMax } from '../services/statisticsService'
import { completeWorkout, createActiveWorkout, getNextMenu } from '../services/workoutService'
import type { Achievement, ActiveWorkout, AppSettings, BodyWeightRecord, ExerciseProgress, ProteinRecord, UserProfile, WorkoutSession } from '../types'

interface AppContextValue {
  profile: UserProfile
  settings: AppSettings
  workouts: WorkoutSession[]
  activeWorkout: ActiveWorkout | null
  bodyWeights: BodyWeightRecord[]
  protein: ProteinRecord[]
  progress: ExerciseProgress[]
  achievements: Achievement[]
  updateProfile: (patch: Partial<UserProfile>) => void
  updateSettings: (patch: Partial<AppSettings>) => void
  updateExerciseConfig: (exerciseId: string, weightKg: number, stepKg: number, restSeconds: number) => void
  startWorkout: () => ActiveWorkout
  setActiveWorkout: (workout: ActiveWorkout | null) => void
  finishWorkout: (workout?: ActiveWorkout) => WorkoutSession | null
  cancelActiveWorkout: () => void
  addBodyWeight: (weightKg: number) => void
  addProtein: (grams: number) => void
  resetData: () => void
}

const AppContext = createContext<AppContextValue | null>(null)

function getPersonalRecords(session: WorkoutSession, previous: WorkoutSession[]): string[] {
  return session.exercises.flatMap((record) => {
    const pastRecords = previous.filter((workout) => workout.status === 'completed').flatMap((workout) => workout.exercises).filter((item) => item.exerciseId === record.exerciseId)
    if (!pastRecords.length) return [record.exerciseId]
    const pastSets = pastRecords.flatMap((item) => item.sets)
    const newMaxWeight = Math.max(...record.sets.map((set) => set.weightKg)) > Math.max(...pastSets.map((set) => set.weightKg))
    const newMaxOneRm = Math.max(...record.sets.map((set) => estimateOneRepMax(set.weightKg, set.reps))) > Math.max(...pastSets.map((set) => estimateOneRepMax(set.weightKg, set.reps)))
    const newMaxVolume = calculateVolume(record) > Math.max(...pastRecords.map(calculateVolume))
    return newMaxWeight || newMaxOneRm || newMaxVolume ? [record.exerciseId] : []
  })
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(() => loadStored(STORAGE_KEYS.profile, defaultProfile))
  const [settings, setSettings] = useState(() => loadStored(STORAGE_KEYS.settings, defaultSettings))
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(() => loadStored(STORAGE_KEYS.workouts, []))
  const [activeWorkout, setActiveWorkoutState] = useState<ActiveWorkout | null>(() => loadStored(STORAGE_KEYS.activeWorkout, null))
  const [bodyWeights, setBodyWeights] = useState<BodyWeightRecord[]>(() => loadStored(STORAGE_KEYS.bodyWeight, []))
  const [protein, setProtein] = useState<ProteinRecord[]>(() => loadStored(STORAGE_KEYS.protein, []))
  const [progress, setProgress] = useState<ExerciseProgress[]>(() => loadStored(STORAGE_KEYS.exerciseProgress, defaultProgress))
  const [achievements, setAchievements] = useState<Achievement[]>(() => loadStored(STORAGE_KEYS.achievements, achievementDefinitions))

  useEffect(() => saveStored(STORAGE_KEYS.profile, profile), [profile])
  useEffect(() => saveStored(STORAGE_KEYS.settings, settings), [settings])
  useEffect(() => saveStored(STORAGE_KEYS.workouts, workouts), [workouts])
  useEffect(() => activeWorkout ? saveStored(STORAGE_KEYS.activeWorkout, activeWorkout) : localStorage.removeItem(STORAGE_KEYS.activeWorkout), [activeWorkout])
  useEffect(() => saveStored(STORAGE_KEYS.bodyWeight, bodyWeights), [bodyWeights])
  useEffect(() => saveStored(STORAGE_KEYS.protein, protein), [protein])
  useEffect(() => saveStored(STORAGE_KEYS.exerciseProgress, progress), [progress])
  useEffect(() => saveStored(STORAGE_KEYS.achievements, achievements), [achievements])

  const updateProfile = useCallback((patch: Partial<UserProfile>) => setProfile((current) => ({ ...current, ...patch })), [])
  const updateSettings = useCallback((patch: Partial<AppSettings>) => setSettings((current) => ({ ...current, ...patch })), [])
  const setActiveWorkout = useCallback((workout: ActiveWorkout | null) => setActiveWorkoutState(workout), [])

  const updateExerciseConfig = useCallback((exerciseId: string, weightKg: number, stepKg: number, restSeconds: number) => {
    setSettings((current) => ({
      ...current,
      exerciseWeights: { ...current.exerciseWeights, [exerciseId]: weightKg },
      weightSteps: { ...current.weightSteps, [exerciseId]: stepKg },
      restSeconds: { ...current.restSeconds, [exerciseId]: restSeconds },
    }))
    setProgress((current) => current.map((item) => item.exerciseId === exerciseId ? {
      ...item, currentWeightKg: weightKg, recommendedWeightKg: weightKg, status: 'maintain', reason: '設定画面で指定した重量です。',
    } : item))
  }, [])

  const startWorkout = useCallback(() => {
    const workout = createActiveWorkout(getNextMenu(workouts))
    setActiveWorkoutState(workout)
    return workout
  }, [workouts])

  const finishWorkout = useCallback((workout?: ActiveWorkout) => {
    const target = workout ?? activeWorkout
    if (!target) return null
    const baseCompleted = completeWorkout(target)
    const completed = { ...baseCompleted, personalRecords: getPersonalRecords(baseCompleted, workouts) }
    const nextWorkouts = [completed, ...workouts]
    setWorkouts(nextWorkouts)
    setProgress((current) => current.map((item) => {
      const exercise = exerciseMap[item.exerciseId]
      if (!exercise || !completed.exercises.some((record) => record.exerciseId === item.exerciseId)) return item
      return buildProgressAfterWorkout(exercise, nextWorkouts, settings.exerciseWeights[item.exerciseId], settings.weightSteps[item.exerciseId])
    }))
    setAchievements((current) => current.map((achievement) => {
      if (achievement.unlockedAt) return achievement
      const count = nextWorkouts.filter((workout) => workout.status === 'completed').length
      const shouldUnlock = achievement.id === 'first-workout' && count >= 1 || achievement.id === 'habit-eight' && count >= 8 || achievement.id === 'workout-thirty' && count >= 30
      return shouldUnlock ? { ...achievement, unlockedAt: new Date().toISOString() } : achievement
    }))
    setActiveWorkoutState(null)
    return completed
  }, [activeWorkout, settings.exerciseWeights, settings.weightSteps, workouts])

  const cancelActiveWorkout = useCallback(() => {
    if (activeWorkout) setWorkouts((current) => [{ ...activeWorkout, status: 'cancelled' }, ...current])
    setActiveWorkoutState(null)
  }, [activeWorkout])

  const addBodyWeight = useCallback((weightKg: number) => {
    const date = format(new Date(), 'yyyy-MM-dd')
    setBodyWeights((current) => [{ id: crypto.randomUUID(), date, weightKg }, ...current.filter((record) => record.date !== date)])
    setProfile((current) => ({ ...current, weightKg }))
    if (weightKg >= profile.primaryTargetWeightKg) {
      setAchievements((current) => current.map((achievement) => achievement.id === 'weight-goal-one' && !achievement.unlockedAt ? { ...achievement, unlockedAt: new Date().toISOString() } : achievement))
    }
  }, [profile.primaryTargetWeightKg])

  const addProtein = useCallback((grams: number) => {
    const date = format(new Date(), 'yyyy-MM-dd')
    setProtein((current) => {
      const existing = current.find((record) => record.date === date)
      return existing ? current.map((record) => record.date === date ? { ...record, grams: Math.max(0, record.grams + grams) } : record) : [{ date, grams: Math.max(0, grams) }, ...current]
    })
  }, [])

  const resetData = useCallback(() => {
    resetAllStoredData()
    setProfile(defaultProfile)
    setSettings(defaultSettings)
    setWorkouts([])
    setActiveWorkoutState(null)
    setBodyWeights([])
    setProtein([])
    setProgress(defaultProgress)
    setAchievements(achievementDefinitions)
  }, [])

  const value = useMemo(() => ({
    profile, settings, workouts, activeWorkout, bodyWeights, protein, progress, achievements,
    updateProfile, updateSettings, updateExerciseConfig, startWorkout, setActiveWorkout, finishWorkout,
    cancelActiveWorkout, addBodyWeight, addProtein, resetData,
  }), [profile, settings, workouts, activeWorkout, bodyWeights, protein, progress, achievements, updateProfile, updateSettings, updateExerciseConfig, startWorkout, setActiveWorkout, finishWorkout, cancelActiveWorkout, addBodyWeight, addProtein, resetData])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
