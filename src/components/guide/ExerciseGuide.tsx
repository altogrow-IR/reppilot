import { useState } from 'react'
import type { Exercise } from '../../types'
import { Modal } from '../common/Modal'

export function ExerciseGuide({ exercise, open, onClose }: { exercise: Exercise; open: boolean; onClose: () => void }) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageUrl = exercise.guide.imagePath ? `${import.meta.env.BASE_URL}${exercise.guide.imagePath}` : ''
  return <Modal open={open} title={`${exercise.name}の使い方`} onClose={onClose}>
    <div className="guide-image">
      {!imageFailed && imageUrl ? <img src={imageUrl} alt={`${exercise.name}の図解`} onError={() => setImageFailed(true)} /> : <div><span>GYM MACHINE</span><strong>{exercise.name}</strong><small>画像は後から差し替えできます</small></div>}
    </div>
    <p className="eyebrow">鍛える筋肉</p><p>{exercise.targetMuscles.join('・')}</p>
    <ol className="guide-steps">
      <li><strong>シート・位置</strong>{exercise.guide.setup.map((text) => <span key={text}>{text}</span>)}</li>
      <li><strong>姿勢と動作</strong>{exercise.guide.movement.map((text) => <span key={text}>{text}</span>)}</li>
      <li><strong>呼吸</strong><span>{exercise.guide.breathing}</span></li>
    </ol>
    <details><summary>よくあるミス・注意点</summary><ul>{[...exercise.guide.mistakes, ...exercise.guide.cautions].map((text) => <li key={text}>{text}</li>)}</ul></details>
  </Modal>
}
