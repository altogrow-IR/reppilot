import { format } from 'date-fns'
import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useApp } from '../context/AppContext'
import { exercises } from '../data/exercises'
import { estimateOneRepMax, getCurrentWeight, getMonthGrowth } from '../services/statisticsService'

export function ProgressPage() {
  const { workouts, progress, bodyWeights, profile } = useApp()
  const [exerciseId, setExerciseId] = useState(exercises[1].id)
  const exercise = exercises.find((item) => item.id === exerciseId)!
  const records = useMemo(() => workouts.filter((item) => item.status === 'completed' && item.completedAt).sort((a, b) => new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime()).flatMap((workout) => {
    const record = workout.exercises.find((item) => item.exerciseId === exerciseId)
    if (!record?.sets.length) return []
    return [{ date: format(new Date(workout.completedAt!), 'M/d'), weight: Math.max(...record.sets.map((set) => set.weightKg)), oneRm: Math.max(...record.sets.map((set) => estimateOneRepMax(set.weightKg, set.reps))), volume: record.sets.reduce((sum, set) => sum + set.weightKg * set.reps, 0), sets: record.sets.length }]
  }), [workouts, exerciseId])
  const allSets = workouts.filter((item) => item.status === 'completed').flatMap((item) => item.exercises).filter((item) => item.exerciseId === exerciseId).flatMap((item) => item.sets)
  const currentProgress = progress.find((item) => item.exerciseId === exerciseId)
  const growthItems = exercises.map((item) => ({ exercise: item, growth: getMonthGrowth(workouts, item.id) })).filter((item) => item.growth).slice(0, 3)
  const weightData = [...bodyWeights].sort((a, b) => a.date.localeCompare(b.date)).map((item) => ({ date: item.date.slice(5).replace('-', '/'), weight: item.weightKg }))

  return <>
    <header className="section-header"><p className="eyebrow">PROGRESS</p><h1>成長</h1></header>
    <section className="card growth-summary"><p className="eyebrow">今月の成長</p>{growthItems.length ? growthItems.map(({ exercise: item, growth }) => <div key={item.id}><span>{item.name}</span><strong>{growth!.from}kg → {growth!.to}kg <em>{growth!.percent >= 0 ? '+' : ''}{growth!.percent}%</em></strong></div>) : <p className="muted">同じ種目を月内に2回記録すると表示されます。</p>}</section>
    <label className="select-label">種目を選択<select value={exerciseId} onChange={(event) => setExerciseId(event.target.value)}>{exercises.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <section className="grid-two metric-grid"><article className="card"><span>現在推奨</span><strong>{currentProgress?.recommendedWeightKg ?? exercise.defaultWeightKg}<small>kg</small></strong></article><article className="card"><span>最大使用</span><strong>{allSets.length ? Math.max(...allSets.map((set) => set.weightKg)) : '—'}<small>{allSets.length ? 'kg' : ''}</small></strong></article><article className="card"><span>推定1RM</span><strong>{allSets.length ? Math.max(...allSets.map((set) => estimateOneRepMax(set.weightKg, set.reps))) : '—'}<small>{allSets.length ? 'kg' : ''}</small></strong></article><article className="card"><span>累計セット</span><strong>{allSets.length}<small>sets</small></strong></article></section>
    <section className="card chart-card"><div><p className="eyebrow">最近の重量推移</p><span className="muted small">同じ種目内の参考値</span></div>{records.length ? <ResponsiveContainer width="100%" height={220}><LineChart data={records}><CartesianGrid stroke="#2f2f34" vertical={false} /><XAxis dataKey="date" stroke="#8b8b93" /><YAxis stroke="#8b8b93" domain={['dataMin - 5', 'dataMax + 5']} /><Tooltip contentStyle={{ background: '#18181b', border: '1px solid #34343a', borderRadius: 12 }} /><Line type="monotone" dataKey="weight" stroke="#7cff4f" strokeWidth={3} dot={{ fill: '#7cff4f', r: 4 }} /></LineChart></ResponsiveContainer> : <div className="chart-empty">記録が増えるとグラフが表示されます</div>}</section>
    <section className="card chart-card"><div><p className="eyebrow">体重推移</p><strong>現在 {getCurrentWeight(bodyWeights, profile.weightKg)}kg</strong></div>{weightData.length ? <ResponsiveContainer width="100%" height={200}><LineChart data={weightData}><CartesianGrid stroke="#2f2f34" vertical={false} /><XAxis dataKey="date" stroke="#8b8b93" /><YAxis stroke="#8b8b93" domain={['dataMin - 1', 'dataMax + 1']} /><Tooltip contentStyle={{ background: '#18181b', border: '1px solid #34343a', borderRadius: 12 }} /><Line type="monotone" dataKey="weight" stroke="#7cff4f" strokeWidth={3} /></LineChart></ResponsiveContainer> : <div className="chart-empty">ホームから体重を記録してください</div>}<p className="muted small">推定1RMやマシン重量は、同じ種目内での推移を見る参考値です。</p></section>
  </>
}
