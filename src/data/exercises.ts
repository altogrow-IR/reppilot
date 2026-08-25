import type { Exercise } from '../types'

const shared = { minReps: 8, maxReps: 12, targetSets: 3, restSeconds: 90 }

export const exercises: Exercise[] = [
  {
    id: 'leg-press', name: 'レッグプレス', targetMuscles: ['大腿四頭筋', '大臀筋'], defaultWeightKg: 45, weightStepKg: 5, ...shared,
    guide: { setup: ['膝が約90度になる位置にシートを調整', '足を肩幅でプレート中央へ'], movement: ['背中をつけたまま押す', '膝をロックせずゆっくり戻す'], breathing: '押すときに吐き、戻すときに吸う', mistakes: ['膝が内側に入る', '腰が浮く', '膝を伸ばし切る'], cautions: ['痛みが出ない可動域で行う'], imagePath: 'images/exercises/leg-press.webp' },
  },
  {
    id: 'chest-press', name: 'チェストプレス', targetMuscles: ['大胸筋', '上腕三頭筋'], defaultWeightKg: 20, weightStepKg: 2.5, ...shared,
    guide: { setup: ['グリップが胸の高さになるようシートを調整', '背中と頭をシートにつける'], movement: ['前へ押し、反動を使わず戻す'], breathing: '押すときに吐き、戻すときに吸う', mistakes: ['肩をすくめる', '肘を伸ばし切る', '反動を使う'], cautions: ['肩に痛みがある場合は中止する'], imagePath: 'images/exercises/chest-press.webp' },
  },
  {
    id: 'lat-pulldown', name: 'ラットプルダウン', targetMuscles: ['広背筋', '上腕二頭筋'], defaultWeightKg: 25, weightStepKg: 2.5, ...shared,
    guide: { setup: ['太ももパッドを隙間なく調整', 'バーを肩幅より少し広く握る'], movement: ['胸を軽く張り鎖骨方向へ引く', '肩甲骨を上げながらゆっくり戻す'], breathing: '引くときに吐き、戻すときに吸う', mistakes: ['体を大きく反らす', '首の後ろへ引く', '勢いを使う'], cautions: ['肩を無理に下げない'], imagePath: 'images/exercises/lat-pulldown.webp' },
  },
  {
    id: 'seated-row', name: 'シーテッドロー', targetMuscles: ['広背筋', '僧帽筋'], defaultWeightKg: 25, weightStepKg: 2.5, ...shared,
    guide: { setup: ['胸パッドに胸が当たる位置へ調整', '肩をすくめずグリップを握る'], movement: ['肘を後ろへ引き肩甲骨を寄せる', '胸をつけたまま戻す'], breathing: '引くときに吐き、戻すときに吸う', mistakes: ['腰を反る', '肩だけで引く', '反動を使う'], cautions: ['手首をまっすぐ保つ'], imagePath: 'images/exercises/seated-row.webp' },
  },
  {
    id: 'shoulder-press', name: 'ショルダープレス', targetMuscles: ['三角筋', '上腕三頭筋'], defaultWeightKg: 10, weightStepKg: 2.5, ...shared,
    guide: { setup: ['グリップが耳の横になる高さへ調整', '背中をシートにつける'], movement: ['肘を伸ばし切る直前まで押す', 'ゆっくり耳の高さへ戻す'], breathing: '押すときに吐き、戻すときに吸う', mistakes: ['腰を反る', '肩をすくめる', '深く下げすぎる'], cautions: ['肩に違和感があれば可動域を狭める'], imagePath: 'images/exercises/shoulder-press.webp' },
  },
  {
    id: 'arm-curl', name: 'アームカール', targetMuscles: ['上腕二頭筋'], defaultWeightKg: 7.5, weightStepKg: 2.5, ...shared,
    guide: { setup: ['肘をパッドの回転軸に合わせる', '手首をまっすぐにする'], movement: ['肘を固定して曲げる', '力を抜かずゆっくり戻す'], breathing: '曲げるときに吐き、戻すときに吸う', mistakes: ['肘が浮く', '手首を曲げる', '勢いを使う'], cautions: ['肘を伸ばし切って落とさない'], imagePath: 'images/exercises/arm-curl.webp' },
  },
  {
    id: 'abdominal', name: 'アブドミナル', targetMuscles: ['腹直筋'], defaultWeightKg: 20, weightStepKg: 2.5, ...shared,
    guide: { setup: ['回転軸をみぞおち付近に合わせる', '足を固定しグリップを軽く握る'], movement: ['おへそを見るよう背中を丸める', '反動を使わず戻す'], breathing: '丸めるときに吐き、戻すときに吸う', mistakes: ['腕だけで引く', '勢いを使う', '腰を反る'], cautions: ['首に力を入れすぎない'], imagePath: 'images/exercises/abdominal.webp' },
  },
]

export const exerciseMap = Object.fromEntries(exercises.map((exercise) => [exercise.id, exercise]))
