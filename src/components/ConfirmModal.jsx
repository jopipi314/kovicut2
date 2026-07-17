import Button from './Button.jsx'

export default function ConfirmModal({
  isOpen,
  variant = 'info',
  titleBar,
  title,
  message,
  confirmLabel = '확인',
  cancelLabel = '취소',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null

  const resolvedTitleBar = titleBar ?? (variant === 'danger' ? 'DANGER_ZONE.EXE' : 'SYSTEM_MESSAGE.EXE')

  return (
    <div className="confirm-modal__overlay" onClick={onCancel}>
      <div
        className={'confirm-modal' + (variant === 'danger' ? ' confirm-modal--danger' : '')}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="confirm-modal__titlebar">
          <span>{resolvedTitleBar}</span>
          <button type="button" className="confirm-modal__close" onClick={onCancel} aria-label="닫기">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="confirm-modal__body">
          {variant === 'danger' && (
            <span className="material-symbols-outlined" style={{ fontSize: 40, color: 'var(--color-error)' }}>
              warning
            </span>
          )}
          {title && <p className="confirm-modal__title">{title}</p>}
          {message && <p className="confirm-modal__message">{message}</p>}
          <div className="confirm-modal__actions">
            <Button variant="ghost" onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button variant={variant === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
