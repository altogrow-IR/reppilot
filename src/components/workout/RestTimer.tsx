import { useCallback, useEffect, useState } from 'react'

interface Props { endsAt: string; soundEnabled: boolean; onAdd: (seconds: number) => void; onComplete: () => void }

export function RestTimer({ endsAt, soundEnabled, onAdd, onComplete }: Props) {
  const getRemaining = useCallback(() => Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000)), [endsAt])
  const [remaining, setRemaining] = useState(getRemaining)

  useEffect(() => {
    setRemaining(getRemaining())
    const timer = window.setInterval(() => setRemaining(getRemaining()), 250)
    return () => window.clearInterval(timer)
  }, [getRemaining])

  useEffect(() => {
    if (remaining !== 0) return
    try { navigator.vibrate?.([180, 80, 180]) } catch { /* ブラウザ非対応時は無視 */ }
    if (soundEnabled) {
      try {
        const audio = new AudioContext()
        const oscillator = audio.createOscillator()
        oscillator.frequency.value = 660
        oscillator.connect(audio.destination)
        oscillator.start()
        oscillator.stop(audio.currentTime + 0.18)
      } catch { /* 自動再生制限時は無視 */ }
    }
    onComplete()
  }, [remaining, soundEnabled, onComplete])

  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0')
  const seconds = (remaining % 60).toString().padStart(2, '0')
  return <div className={`rest-screen ${remaining <= 30 ? 'ending' : ''}`}>
    <p className="eyebrow">REST</p><div className="timer" aria-live="polite">{minutes}:{seconds}</div>
    {remaining <= 30 && <p className="accent-text">あと少し。次のセットを準備しましょう</p>}
    <div className="sticky-actions split"><button className="button secondary" onClick={() => onAdd(30)}>＋30秒</button><button className="button" onClick={onComplete}>スキップ</button></div>
  </div>
}
