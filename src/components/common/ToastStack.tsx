import { CheckCircle2, XCircle, Info, X } from 'lucide-react'
import { useToast } from '../../context/ToastContext'

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}

export function ToastStack() {
  const { toasts, dismissToast } = useToast()

  if (toasts.length === 0) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.tone]
        return (
          <div key={toast.id} className={`toast toast--${toast.tone}`}>
            <Icon size={16} strokeWidth={2} />
            <span>{toast.text}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
