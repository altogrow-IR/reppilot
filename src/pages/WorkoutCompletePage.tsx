import { useParams, useNavigate, Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { exerciseMap } from '../data/exercises'
import { formatDuration } from '../services/statisticsService'

export function WorkoutCompletePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { workouts, progress } = useApp()
  const workout = workouts.find((item) => item.id === id && item.status === 'completed')
  if (!workout) return <Navigate to="/" replace />
  const nextMenu = workout.menuType === 'A' ? 'B' : 'A'

  return <div className="complete-page">
    <div className="complete-burst" aria-hidden="true"><i /><i /><i /></div><div className="success-mark large">✓</div>
    <p className="eyebrow">TRAINING COMPLETE!</p><h1>{workout.menuType} MENU</h1><p className="muted">今日も一歩、前へ進みました。</p>
    <section className="completion-stats"><div><span>トレーニング時間</span><strong>{formatDuration(workout.durationSeconds)}</strong></div><div><span>完了種目</span><strong>{workout.exercises.length} / {workout.exercises.length}</strong></div><div><span>総トレーニング量</span><strong>{(workout.totalVolume ?? 0).toLocaleString()}kg</strong></div><div><span>自己ベスト</span><strong>{workout.personalRecords?.length ?? 0}種目</strong></div></section>
    {(workout.personalRecords?.length ?? 0) > 0 && <div className="record-banner"><strong>NEW RECORD!</strong><span>{workout.personalRecords?.map((exerciseId) => exerciseMap[exerciseId]?.name).join('・')}</span></div>}
    <section className="card next-preview"><p className="eyebrow">次回の重量</p>{workout.exercises.map((record) => { const item = progress.find((value) => value.exerciseId === record.exerciseId); const exercise = exerciseMap[record.exerciseId]; return <div key={record.exerciseId}><span>{exercise.name}</span><strong>{item?.currentWeightKg}{item?.status === 'increase' ? ` → ${item.recommendedWeightKg}` : item?.status === 'decrease' ? ` → ${item.recommendedWeightKg}` : 'kg 継続'}{item?.status !== 'maintain' && 'kg'}</strong></div> })}</section>
    <p className="next-menu-label">次回は <strong>{nextMenu} MENU</strong></p><button className="button primary-cta" onClick={() => navigate('/', { replace: true })}>ホームへ戻る</button>
  </div>
}
