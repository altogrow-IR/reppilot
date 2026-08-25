import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { Modal } from '../components/common/Modal'
import { NumberStepper } from '../components/common/NumberStepper'
import { ExerciseGuide } from '../components/guide/ExerciseGuide'
import { FormRating } from '../components/workout/FormRating'
import { RestTimer } from '../components/workout/RestTimer'
import { useApp } from '../context/AppContext'
import { exerciseMap } from '../data/exercises'
import type { FormRating as FormRatingValue } from '../types'

export function WorkoutPage() {
  const { activeWorkout, settings, workouts, progress, setActiveWorkout, finishWorkout } = useApp()
  const navigate = useNavigate()
  const [reps, setReps] = useState(10)
  const [weightKg, setWeightKg] = useState(0)
  const [guideOpen, setGuideOpen] = useState(false)
  const [whyOpen, setWhyOpen] = useState(false)
  const [exitOpen, setExitOpen] = useState(false)
  const currentRecord = activeWorkout?.exercises[activeWorkout.exerciseIndex]
  const exercise = currentRecord ? exerciseMap[currentRecord.exerciseId] : undefined
  const recommendation = progress.find((item) => item.exerciseId === exercise?.id)
  const displayedWeightKg = currentRecord?.sets[0]?.weightKg ?? recommendation?.recommendedWeightKg ?? (exercise ? settings.exerciseWeights[exercise.id] : 0)

  const previousRecord = useMemo(() => workouts.filter((item) => item.status === 'completed').flatMap((item) => item.exercises).find((item) => item.exerciseId === exercise?.id), [workouts, exercise?.id])

  useEffect(() => {
    if (!activeWorkout || !exercise || activeWorkout.phase !== 'exercise') return
    const previousSet = previousRecord?.sets[activeWorkout.currentSetIndex]
    setReps(previousSet?.reps ?? 10)
    setWeightKg(currentRecord?.sets[0]?.weightKg ?? recommendation?.recommendedWeightKg ?? settings.exerciseWeights[exercise.id])
  }, [activeWorkout, exercise, previousRecord, recommendation?.recommendedWeightKg, settings.exerciseWeights, currentRecord?.sets])

  const finishRest = useCallback(() => {
    if (!activeWorkout || activeWorkout.phase !== 'rest') return
    setActiveWorkout({ ...activeWorkout, phase: 'exercise', restEndsAt: undefined })
  }, [activeWorkout, setActiveWorkout])

  if (!activeWorkout || !exercise || !currentRecord) return <Navigate to="/" replace />

  const completeSet = () => {
    const newSet = { setNumber: activeWorkout.currentSetIndex + 1, weightKg, reps, completedAt: new Date().toISOString() }
    const exercises = activeWorkout.exercises.map((record, index) => index === activeWorkout.exerciseIndex ? { ...record, sets: [...record.sets, newSet] } : record)
    const isLastSet = activeWorkout.currentSetIndex + 1 >= exercise.targetSets
    setActiveWorkout({
      ...activeWorkout, exercises,
      currentSetIndex: isLastSet ? activeWorkout.currentSetIndex : activeWorkout.currentSetIndex + 1,
      phase: isLastSet ? 'rating' : 'rest',
      restEndsAt: isLastSet ? undefined : new Date(Date.now() + settings.restSeconds[exercise.id] * 1000).toISOString(),
    })
  }

  const rateForm = (formRating: FormRatingValue) => {
    const exercises = activeWorkout.exercises.map((record, index) => index === activeWorkout.exerciseIndex ? { ...record, formRating } : record)
    const isLastExercise = activeWorkout.exerciseIndex + 1 >= activeWorkout.exercises.length
    const updated = { ...activeWorkout, exercises, phase: isLastExercise ? 'rating' as const : 'transition' as const }
    if (isLastExercise) {
      const completed = finishWorkout(updated)
      if (completed) navigate(`/complete/${completed.id}`, { replace: true })
    } else setActiveWorkout(updated)
  }

  if (activeWorkout.phase === 'rest' && activeWorkout.restEndsAt) {
    return <div className="workout-shell"><header className="workout-header"><span>{activeWorkout.exerciseIndex + 1} / {activeWorkout.exercises.length}</span><strong>{exercise.name}</strong></header><RestTimer endsAt={activeWorkout.restEndsAt} soundEnabled={settings.soundEnabled} onAdd={(seconds) => setActiveWorkout({ ...activeWorkout, restEndsAt: new Date(new Date(activeWorkout.restEndsAt!).getTime() + seconds * 1000).toISOString() })} onComplete={finishRest} /><div className="next-set"><p>次のセット</p><strong>{displayedWeightKg}kg</strong><span>{exercise.minReps}〜{exercise.maxReps}回</span></div></div>
  }

  if (activeWorkout.phase === 'rating') return <div className="workout-shell"><FormRating exerciseName={exercise.name} onSelect={rateForm} /></div>

  if (activeWorkout.phase === 'transition') {
    const nextExercise = exerciseMap[activeWorkout.exercises[activeWorkout.exerciseIndex + 1].exerciseId]
    return <div className="workout-shell"><section className="center-panel"><div className="success-mark">✓</div><p className="eyebrow">{exercise.name} 完了！</p><h1>次は<br /><span className="accent-text">{nextExercise.name}</span></h1><p className="muted">マシンへ移動しましょう</p><div className="sticky-actions"><button className="button primary-cta" onClick={() => setActiveWorkout({ ...activeWorkout, exerciseIndex: activeWorkout.exerciseIndex + 1, currentSetIndex: 0, phase: 'exercise' })}>次のマシンへ <span>→</span></button></div></section></div>
  }

  return <div className="workout-shell">
    <header className="workout-header"><button className="icon-button" onClick={() => setExitOpen(true)} aria-label="トレーニングを中断してホームへ戻る">×</button><div><span>{activeWorkout.exerciseIndex + 1} / {activeWorkout.exercises.length}</span><div className="mini-progress"><i style={{ width: `${((activeWorkout.exerciseIndex + activeWorkout.currentSetIndex / exercise.targetSets) / activeWorkout.exercises.length) * 100}%` }} /></div></div><span>{activeWorkout.menuType} MENU</span></header>
    <main className="exercise-step"><p className="eyebrow">NEXT EXERCISE</p><h1>{exercise.name}</h1><button className="text-button" onClick={() => setGuideOpen(true)}>使い方を見る</button>
      <div className="weight-display"><span>今日</span><button onClick={() => setWhyOpen(true)}>{weightKg}<small>kg</small></button><button className="why-button" onClick={() => setWhyOpen(true)}>なぜ？</button></div>
      <p className="target-line">目標 <strong>{exercise.minReps}〜{exercise.maxReps}回 × {exercise.targetSets}セット</strong></p>
      <div className="previous-line"><span>前回</span>{previousRecord ? <><strong>{previousRecord.sets[0]?.weightKg}kg</strong><span>{previousRecord.sets.map((set) => set.reps).join(' / ')}</span></> : <span>初回トレーニング</span>}</div>
      <section className="set-panel"><p className="eyebrow">SET {activeWorkout.currentSetIndex + 1} / {exercise.targetSets}</p><NumberStepper value={reps} min={1} max={30} unit="回" onChange={setReps} /><details className="weight-editor"><summary>重量を変更</summary><NumberStepper value={weightKg} min={0} max={500} step={settings.weightSteps[exercise.id]} unit="kg" onChange={setWeightKg} /></details></section>
    </main>
    <div className="sticky-actions"><button className="button primary-cta" onClick={completeSet}>セット完了 <span>→</span></button></div>
    <ExerciseGuide exercise={exercise} open={guideOpen} onClose={() => setGuideOpen(false)} />
    <Modal open={whyOpen} title="なぜこの重量？" onClose={() => setWhyOpen(false)}><p className="eyebrow">今日の推奨重量</p><p className="modal-weight">{recommendation?.recommendedWeightKg ?? weightKg}<small>kg</small></p>{previousRecord && <p className="muted">前回 {previousRecord.sets[0]?.weightKg}kg / {previousRecord.sets.map((set) => set.reps).join(' / ')}</p>}<p>{recommendation?.reason ?? '初回設定の重量です。フォームを確認しながら無理なく行いましょう。'}</p></Modal>
    <ConfirmDialog open={exitOpen} title="トレーニングを中断しますか？" message="記録は一時保存され、ホームから再開できます。" confirmLabel="ホームへ戻る" onCancel={() => setExitOpen(false)} onConfirm={() => navigate('/')} />
  </div>
}
