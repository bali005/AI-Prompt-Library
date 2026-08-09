import { NotebookPen, SearchX } from 'lucide-react'

interface EmptyStateProps {
  variant: 'no-prompts' | 'no-results'
  onNewPrompt?: () => void
}

export function EmptyState({ variant, onNewPrompt }: EmptyStateProps) {
  if (variant === 'no-results') {
    return (
      <div className="empty-state">
        <SearchX size={28} strokeWidth={1.5} />
        <h3>No cards match that search</h3>
        <p>Try a different keyword, or clear the category and favorites filters.</p>
      </div>
    )
  }

  return (
    <div className="empty-state">
      <NotebookPen size={28} strokeWidth={1.5} />
      <h3>The catalog is empty</h3>
      <p>Add your first prompt to start building your library.</p>
      {onNewPrompt && (
        <button type="button" className="btn btn--primary" onClick={onNewPrompt}>
          Create a prompt
        </button>
      )}
    </div>
  )
}
