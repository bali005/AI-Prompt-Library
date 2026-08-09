import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import type { ToastMessage } from '../types'

interface ToastContextValue {
  toasts: ToastMessage[]
  showToast: (text: string, tone?: ToastMessage['tone']) => void
  dismissToast: (id: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'success') => {
      const id = crypto.randomUUID()
      setToasts((prev) => [...prev, { id, text, tone }])
      setTimeout(() => dismissToast(id), 3200)
    },
    [dismissToast],
  )

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast }}>
      {children}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
