import { differenceInHours } from 'date-fns'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { useApp } from '../context/AppContext'
import { workoutMenus } from '../data/workoutMenus'
import { calculateProteinTarget, countWeeklyWorkouts, getCurrentWeight, getTodayProtein } from '../services/statisticsService'
import { getNextMenu } from '../services/workoutService'

export function HomePage() {
  const { profile, settings, workouts, activeWorkout, bodyWeights, protein, achievements, startWorkout, cancelActiveWorkout, addBodyWeight, addProtein } = useApp()
  const navigate = useNavigate()
  const [discardOpen, setDiscardOpen] = useState(false)
  const [weight, setWeight] = useState(profile.weightKg.toString())
  const [customProtein, setCustomProtein] = useState('')
  const nextMenu = getNextMenu(workouts)
  const lastCompleted = workouts.filter((item) => item.status === 'completed' && item.completedAt).sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())[0]
  const needsRest = Boolean(lastCompleted?.completedAt && differenceInHours(new Date(), new Date(lastCompleted.completedAt)) < 24)
  const weekly = countWeeklyWorkouts(workouts)
  const currentWeight = getCurrentWeight(bodyWeights, profile.weightKg)
  const proteinTarget = calculateProteinTarget(currentWeight, settings.proteinMinFactor, settings.proteinMaxFactor)
  const todayProtein = getTodayProtein(protein)
  const completedCount = workouts.filter((item) => item.status === 'completed').length
  const level = Math.floor(completedCount / 3) + 1
  const toNextLevel = 3 - (completedCount % 3)
  const start = () => { startWorkout(); navigate('/workout') }

  return <>
    <header className="page-header"><div><p className="brand">REP<span>PILOT</span></p><p className="muted">迷わず、次へ。</p></div><div className="level-pill">Lv.{level}</div></header>
    {activeWorkout && <section className="resume-card"><strong>途中のトレーニングがあります</strong><p className="muted">{activeWorkout.menuType} MENU・種目 {activeWorkout.exerciseIndex + 1}</p><div className="split"><button className="button" onClick={() => navigate('/workout')}>続きから再開</button><button className="button ghost" onClick={() => setDiscardOpen(true)}>破棄</button></div></section>}
    {!activeWorkout && <section className="today-card">
      <p className="eyebrow">今日のトレーニング</p><div className="menu-letter">{nextMenu}</div><h1>{nextMenu} MENU</h1><p>{workoutMenus[nextMenu].length}種目 <span>・</span> 約45〜50分</p><p className="muted">前回：{lastCompleted ? `${lastCompleted.menuType}メニュー` : 'まだ記録がありません'}</p>
      {needsRest && <div className="rest-notice"><strong>昨日トレーニングしています</strong><span>疲労感がある場合は休養も選択肢です</span></div>}
      <button className="button primary-cta" onClick={start}>{needsRest ? 'それでもトレーニングする' : 'トレーニング開始'} <span>→</span></button>
    </section>}
    <section className="grid-two home-stats">
      <article className="card"><p className="eyebrow">今週のトレーニング</p><strong className="stat-number">{weekly} <small>/ {profile.weeklyTargetMax}</small></strong><div className="weekly-blocks">{Array.from({ length: profile.weeklyTargetMax }, (_, index) => <i className={index < weekly ? 'filled' : ''} key={index} />)}</div><p className="accent-text">{weekly >= profile.weeklyTargetMax ? 'PERFECT WEEK!' : weekly >= profile.weeklyTargetMin ? '今週の目標達成！' : `あと${profile.weeklyTargetMin - weekly}回で目標達成`}</p></article>
      <article className="card"><p className="eyebrow">現在体重</p><strong className="stat-number">{currentWeight}<small>kg</small></strong><p className="muted">第一目標 {profile.primaryTargetWeightKg}kg</p><p className="accent-text">あと {Math.max(0, profile.primaryTargetWeightKg - currentWeight).toFixed(1)}kg</p></article>
    </section>
    <section className="card protein-card"><div><p className="eyebrow">今日のタンパク質</p><strong className="stat-number">{todayProtein}<small>g</small></strong><p className="muted">目安 {proteinTarget[0]}〜{proteinTarget[1]}g</p></div><div className="quick-buttons">{[10, 20, 30].map((grams) => <button key={grams} onClick={() => addProtein(grams)}>+{grams}g</button>)}<label><input aria-label="タンパク質の追加量" type="number" inputMode="numeric" min="0" placeholder="数値" value={customProtein} onChange={(event) => setCustomProtein(event.target.value)} /><button aria-label="入力したタンパク質量を追加" onClick={() => { if (Number(customProtein) > 0) { addProtein(Number(customProtein)); setCustomProtein('') } }}>＋</button></label></div></section>
    <section className="card compact-form"><div><p className="eyebrow">体重を記録</p><p className="muted small">今日の記録は上書きできます</p></div><div><input aria-label="体重" type="number" inputMode="decimal" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} /><button onClick={() => Number(weight) > 0 && addBodyWeight(Number(weight))}>保存</button></div></section>
    <section className="card level-card"><div><p className="eyebrow">TRAINING LEVEL</p><strong>Lv.{level}</strong></div><div className="progress-track"><i style={{ width: `${(completedCount % 3) / 3 * 100}%` }} /></div><p className="muted">次のレベルまで あと{toNextLevel}トレーニング</p>{achievements.filter((item) => item.unlockedAt).slice(-1).map((item) => <p className="badge" key={item.id}>称号：{item.title}</p>)}</section>
    <ConfirmDialog open={discardOpen} title="途中の記録を破棄しますか？" message={'このトレーニングはA/B切替には使用されません。\nこの操作は元に戻せません。'} confirmLabel="破棄する" danger onCancel={() => setDiscardOpen(false)} onConfirm={() => { cancelActiveWorkout(); setDiscardOpen(false) }} />
  </>
}
