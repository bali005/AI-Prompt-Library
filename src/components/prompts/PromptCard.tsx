import { useState, type CSSProperties, type DragEvent } from 'react'
import { Copy, Pin, Star, Pencil, Trash2, GripVertical, Check } from 'lucide-react'
import type { Prompt } from '../../types'
import { usePrompts } from '../../context/PromptContext'
import { useToast } from '../../context/ToastContext'

interface PromptCardProps {
  prompt: Prompt
  index: number
  onEdit: (prompt: Prompt) => void
  onView: (prompt: Prompt) => void
  onRequestDelete: (prompt: Prompt) => void
  onDragStart: (id: string) => void
  onDropOn: (id: string) => void
}

export function PromptCard({
  prompt,
  index,
  onEdit,
  onView,
  onRequestDelete,
  onDragStart,
  onDropOn,
}: PromptCardProps) {
  const { toggleFavorite, togglePin, duplicatePrompt } = usePrompts()
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)
  const [dragOver, setDragOver] = useState(false)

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

  function handleDragStart(e: DragEvent) {
    e.dataTransfer.effectAllowed = 'move'
    onDragStart(prompt.id)
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault()
    setDragOver(true)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragOver(false)
    onDropOn(prompt.id)
  }

  return (
    <article
      className={`prompt-card ${dragOver ? 'prompt-card--drag-over' : ''} ${prompt.pinned ? 'prompt-card--pinned' : ''}`}
      style={{ '--cat-color': `var(--cat-${slugify(prompt.category)})` } as CSSProperties}
      draggable
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onDragEnd={() => setDragOver(false)}
    >
      <div className="prompt-card__tab">{prompt.category}</div>

      <header className="prompt-card__header">
        <button type="button" className="prompt-card__drag-handle" aria-label="Drag to reorder">
          <GripVertical size={15} strokeWidth={2} />
        </button>
        <span className="prompt-card__no">{String(index + 1).padStart(3, '0')}</span>
        {prompt.pinned && (
          <span className="prompt-card__pinned-flag">
            <Pin size={11} strokeWidth={2.5} fill="currentColor" /> Pinned
          </span>
        )}
      </header>

      <button type="button" className="prompt-card__title" onClick={() => onView(prompt)}>
        {prompt.title}
      </button>

      {prompt.description && <p className="prompt-card__description">{prompt.description}</p>}

      <p className="prompt-card__content">{prompt.content}</p>

      {prompt.tags.length > 0 && (
        <ul className="prompt-card__tags">
          {prompt.tags.map((tag) => (
            <li key={tag}>#{tag}</li>
          ))}
        </ul>
      )}

      <div className="prompt-card__footer">
        <span className="prompt-card__date">
          Updated {new Date(prompt.updatedAt).toLocaleDateString()}
        </span>

        <div className="prompt-card__actions">
          <button
            type="button"
            className={`icon-btn ${prompt.favorite ? 'icon-btn--active' : ''}`}
            onClick={() => toggleFavorite(prompt.id)}
            aria-label={prompt.favorite ? 'Unfavorite' : 'Favorite'}
            title={prompt.favorite ? 'Unfavorite' : 'Favorite'}
          >
            <Star size={15} strokeWidth={2} fill={prompt.favorite ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`icon-btn ${prompt.pinned ? 'icon-btn--active' : ''}`}
            onClick={() => togglePin(prompt.id)}
            aria-label={prompt.pinned ? 'Unpin' : 'Pin to top'}
            title={prompt.pinned ? 'Unpin' : 'Pin to top'}
          >
            <Pin size={15} strokeWidth={2} fill={prompt.pinned ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={handleCopy}
            aria-label="Copy prompt"
            title="Copy prompt"
          >
            {copied ? <Check size={15} strokeWidth={2} /> : <Copy size={15} strokeWidth={2} />}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => duplicatePrompt(prompt.id)}
            aria-label="Duplicate prompt"
            title="Duplicate"
          >
            <span className="icon-btn__dup">⧉</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(prompt)}
            aria-label="Edit prompt"
            title="Edit"
          >
            <Pencil size={15} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--danger"
            onClick={() => onRequestDelete(prompt)}
            aria-label="Delete prompt"
            title="Delete"
          >
            <Trash2 size={15} strokeWidth={2} />
          </button>
        </div>
      </div>
    </article>
  )
}

function slugify(category: string) {
  return category.toLowerCase().replace(/\s+/g, '-')
}
