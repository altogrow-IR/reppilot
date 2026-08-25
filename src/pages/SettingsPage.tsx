import { useState } from 'react'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { useApp } from '../context/AppContext'
import { exercises } from '../data/exercises'

export function SettingsPage() {
  const { profile, settings, updateProfile, updateSettings, updateExerciseConfig, resetData } = useApp()
  const [resetOpen, setResetOpen] = useState(false)
  return <>
    <header className="section-header"><p className="eyebrow">SETTINGS</p><h1>設定</h1></header>
    <section className="settings-section"><h2>プロフィール・目標</h2><label>名前（任意）<input value={profile.name} onChange={(event) => updateProfile({ name: event.target.value })} placeholder="名前" /></label><div className="grid-two"><label>現在体重（kg）<input type="number" step="0.1" value={profile.weightKg} onChange={(event) => updateProfile({ weightKg: Number(event.target.value) })} /></label><label>身長（cm）<input type="number" value={profile.heightCm} onChange={(event) => updateProfile({ heightCm: Number(event.target.value) })} /></label><label>第一目標（kg）<input type="number" step="0.1" value={profile.primaryTargetWeightKg} onChange={(event) => updateProfile({ primaryTargetWeightKg: Number(event.target.value) })} /></label><label>第二目標（kg）<input type="number" step="0.1" value={profile.secondaryTargetWeightKg} onChange={(event) => updateProfile({ secondaryTargetWeightKg: Number(event.target.value) })} /></label></div></section>
    <section className="settings-section"><h2>マシン設定</h2><p className="muted small">ジムのマシンに合わせて重量・刻み・休憩時間を調整できます。</p>{exercises.map((exercise) => <ExerciseSetting key={exercise.id} exerciseId={exercise.id} name={exercise.name} weight={settings.exerciseWeights[exercise.id]} step={settings.weightSteps[exercise.id]} rest={settings.restSeconds[exercise.id]} onSave={updateExerciseConfig} />)}</section>
    <section className="settings-section"><h2>タンパク質・通知</h2><div className="grid-two"><label>最小係数<input type="number" step="0.1" min="1" max="3" value={settings.proteinMinFactor} onChange={(event) => updateSettings({ proteinMinFactor: Number(event.target.value) })} /></label><label>最大係数<input type="number" step="0.1" min="1" max="3" value={settings.proteinMaxFactor} onChange={(event) => updateSettings({ proteinMaxFactor: Number(event.target.value) })} /></label></div><label className="toggle"><span><strong>休憩終了音</strong><small>ブラウザの制約により鳴らない場合があります</small></span><input type="checkbox" checked={settings.soundEnabled} onChange={(event) => updateSettings({ soundEnabled: event.target.checked })} /></label></section>
    <aside className="safety-note">このアプリの重量提案はトレーニング記録をもとにした目安です。痛みや強い違和感がある場合はトレーニングを中止してください。</aside>
    <section className="danger-zone"><h2>データ管理</h2><button className="button danger outline" onClick={() => setResetOpen(true)}>すべてのデータをリセット</button></section>
    <ConfirmDialog open={resetOpen} title="すべてのデータをリセットしますか？" message={'すべてのトレーニング記録と設定を削除します。\nこの操作は元に戻せません。'} confirmLabel="削除する" danger onCancel={() => setResetOpen(false)} onConfirm={() => { resetData(); setResetOpen(false) }} />
  </>
}

function ExerciseSetting({ exerciseId, name, weight, step, rest, onSave }: { exerciseId: string; name: string; weight: number; step: number; rest: number; onSave: (id: string, weight: number, step: number, rest: number) => void }) {
  const [values, setValues] = useState({ weight, step, rest })
  return <details className="exercise-setting"><summary>{name}<span>{values.weight}kg / {values.step}kg刻み</span></summary><div className="grid-three"><label>現在重量<input type="number" step="0.5" value={values.weight} onChange={(event) => setValues({ ...values, weight: Number(event.target.value) })} /></label><label>重量刻み<input type="number" step="0.5" min="0.5" value={values.step} onChange={(event) => setValues({ ...values, step: Number(event.target.value) })} /></label><label>休憩（秒）<input type="number" step="15" min="15" value={values.rest} onChange={(event) => setValues({ ...values, rest: Number(event.target.value) })} /></label></div><button className="button small-button" onClick={() => onSave(exerciseId, values.weight, values.step, values.rest)}>この種目を保存</button></details>
}
