import { useEffect } from 'react'

interface ShortcutOptions {
  key: string
  ctrlOrCmd?: boolean
  onTrigger: () => void
  disabled?: boolean
}

/** Fires onTrigger when the given key (optionally with Ctrl/Cmd) is pressed. */
export function useKeyboardShortcut({ key, ctrlOrCmd, onTrigger, disabled }: ShortcutOptions) {
  useEffect(() => {
    if (disabled) return

    function handleKeyDown(event: KeyboardEvent) {
      const modifierOk = ctrlOrCmd ? event.metaKey || event.ctrlKey : true
      const target = event.target as HTMLElement | null
      const isTyping = target && ['INPUT', 'TEXTAREA'].includes(target.tagName)

      if (event.key.toLowerCase() === key.toLowerCase() && modifierOk) {
        if (isTyping && !ctrlOrCmd && key !== 'Escape') return
        event.preventDefault()
        onTrigger()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, ctrlOrCmd, onTrigger, disabled])
}
