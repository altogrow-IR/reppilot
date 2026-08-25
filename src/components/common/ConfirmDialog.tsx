import { Modal } from './Modal'

interface Props { open: boolean; title: string; message: string; confirmLabel?: string; danger?: boolean; onConfirm: () => void; onCancel: () => void }

export function ConfirmDialog({ open, title, message, confirmLabel = '実行する', danger, onConfirm, onCancel }: Props) {
  return <Modal open={open} title={title} onClose={onCancel}>
    <p className="muted preserve-lines">{message}</p>
    <div className="dialog-actions"><button className="button secondary" onClick={onCancel}>キャンセル</button><button className={`button ${danger ? 'danger' : ''}`} onClick={onConfirm}>{confirmLabel}</button></div>
  </Modal>
}
