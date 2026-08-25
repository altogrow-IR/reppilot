interface Props { value: number; min?: number; max?: number; step?: number; unit?: string; onChange: (value: number) => void }

export function NumberStepper({ value, min = 0, max = 99, step = 1, unit, onChange }: Props) {
  const clamp = (next: number) => Math.min(max, Math.max(min, Math.round(next * 10) / 10))
  return <div className="stepper">
    <button onClick={() => onChange(clamp(value - step))} aria-label={`${unit ?? ''}を減らす`}>−</button>
    <label><input type="number" inputMode="decimal" value={value} min={min} max={max} step={step} onChange={(event) => onChange(clamp(Number(event.target.value)))} aria-label={unit ? `${unit}の数値` : '数値'} />{unit && <span>{unit}</span>}</label>
    <button onClick={() => onChange(clamp(value + step))} aria-label={`${unit ?? ''}を増やす`}>＋</button>
  </div>
}
