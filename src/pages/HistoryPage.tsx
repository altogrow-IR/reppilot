import { useState } from 'react'
import { Modal } from '../components/common/Modal'
import { useApp } from '../context/AppContext'
import { exerciseMap } from '../data/exercises'
import { formatDuration, formatWorkoutDate } from '../services/statisticsService'
import type { WorkoutSession } from '../types'

export function HistoryPage() {
  const { workouts } = useApp()
  const [selected, setSelected] = useState<WorkoutSession | null>(null)
  const completed = workouts.filter((item) => item.status === 'completed')
  return <>
    <header className="section-header"><p className="eyebrow">HISTORY</p><h1>トレーニング履歴</h1></header>
    {!completed.length ? <div className="empty-state"><span>▤</span><h2>まだ履歴がありません</h2><p className="muted">最初のトレーニングを完了すると、ここに記録が残ります。</p></div> : <div className="history-list">{completed.map((workout) => <button className="history-card" key={workout.id} onClick={() => setSelected(workout)}><div><p>{formatWorkoutDate(workout.completedAt!)}</p><strong>{workout.menuType} MENU</strong><span>{formatDuration(workout.durationSeconds)}</span></div><div><span>総負荷量</span><strong>{(workout.totalVolume ?? 0).toLocaleString()}kg</strong><i>›</i></div></button>)}</div>}
    <Modal open={Boolean(selected)} title={selected ? `${selected.menuType} MENU｜${formatWorkoutDate(selected.completedAt!)}` : '履歴詳細'} onClose={() => setSelected(null)}>
      {selected?.exercises.map((record) => <div className="history-detail" key={record.exerciseId}><div><strong>{exerciseMap[record.exerciseId].name}</strong><span>{record.formRating === 'easy' ? '👍 余裕あり' : record.formRating === 'bad' ? '😣 崩れた' : '🙂 普通'}</span></div><p>{record.sets[0]?.weightKg}kg</p><p className="muted">{record.sets.map((set) => set.reps).join(' / ')} 回</p></div>)}
    </Modal>
  </>
}
