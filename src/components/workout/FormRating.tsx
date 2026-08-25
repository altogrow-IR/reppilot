import type { FormRating as FormRatingValue } from '../../types'

const choices: { value: FormRatingValue; icon: string; label: string }[] = [
  { value: 'easy', icon: '👍', label: '余裕あり' }, { value: 'normal', icon: '🙂', label: '普通' }, { value: 'bad', icon: '😣', label: '崩れた' },
]

export function FormRating({ exerciseName, onSelect }: { exerciseName: string; onSelect: (rating: FormRatingValue) => void }) {
  return <section className="center-panel"><div className="success-mark">✓</div><p className="eyebrow">{exerciseName} 完了！</p><h1>フォームは<br />どうでしたか？</h1><div className="rating-grid">{choices.map((choice) => <button key={choice.value} onClick={() => onSelect(choice.value)}><span>{choice.icon}</span>{choice.label}</button>)}</div><p className="muted small">次回の重量提案に使用します</p></section>
}
