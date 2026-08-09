import { useEffect, useState } from 'react'
import { X, Copy, Check, Pencil } from 'lucide-react'
import type { Prompt } from '../../types'
import { useToast } from '../../context/ToastContext'

interface PromptDetailsModalProps {
  prompt: Prompt
  onClose: () => void
  onEdit: (prompt: Prompt) => void
}

export function PromptDetailsModal({ prompt, onClose, onEdit }: PromptDetailsModalProps) {
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt.content)
      setCopied(true)
      showToast('Prompt copied to clipboard.')
      setTimeout(() => setCopied(false), 1500)
    } catch {
      showToast('Could not copy — check clipboard permissions.', 'error')
    }
  }

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="modal modal--details"
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="modal__header">
          <div>
            <span className="modal__eyebrow">{prompt.category}</span>
            <h2 id="details-title">{prompt.title}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={18} strokeWidth={2} />
          </button>
        </header>

        <div className="modal__body">
          {prompt.description && <p className="modal__description">{prompt.description}</p>}
          <pre className="modal__content">{prompt.content}</pre>

          {prompt.tags.length > 0 && (
            <ul className="prompt-card__tags">
              {prompt.tags.map((tag) => (
                <li key={tag}>#{tag}</li>
              ))}
            </ul>
          )}

          <dl className="modal__meta">
            <div>
              <dt>Created</dt>
              <dd>{new Date(prompt.createdAt).toLocaleString()}</dd>
            </div>
            <div>
              <dt>Last updated</dt>
              <dd>{new Date(prompt.updatedAt).toLocaleString()}</dd>
            </div>
          </dl>
        </div>

        <footer className="modal__footer">
          <button type="button" className="btn btn--ghost" onClick={() => onEdit(prompt)}>
            <Pencil size={15} strokeWidth={2} />
            Edit
          </button>
          <button type="button" className="btn btn--primary" onClick={handleCopy}>
            {copied ? <Check size={15} strokeWidth={2} /> : <Copy size={15} strokeWidth={2} />}
            {copied ? 'Copied' : 'Copy prompt'}
          </button>
        </footer>
      </div>
    </div>
  )
}
