import { useEffect, type ReactNode } from 'react'

interface Props { open: boolean; title: string; children: ReactNode; onClose: () => void }

export function Modal({ open, title, children, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal__header"><h2>{title}</h2><button className="icon-button" onClick={onClose} aria-label="閉じる">×</button></div>
      {children}
    </section>
  </div>
}
