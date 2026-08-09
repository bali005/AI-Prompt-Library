import { useRef } from 'react'
import type { Prompt } from '../../types'
import { usePrompts } from '../../context/PromptContext'
import { PromptCard } from './PromptCard'
import { EmptyState } from './EmptyState'

interface PromptGridProps {
  prompts: Prompt[]
  hasAnyPrompts: boolean
  onEdit: (prompt: Prompt) => void
  onView: (prompt: Prompt) => void
  onRequestDelete: (prompt: Prompt) => void
  onNewPrompt: () => void
}

export function PromptGrid({
  prompts,
  hasAnyPrompts,
  onEdit,
  onView,
  onRequestDelete,
  onNewPrompt,
}: PromptGridProps) {
  const { reorderPrompts } = usePrompts()
  const draggedId = useRef<string | null>(null)

  if (prompts.length === 0) {
    return <EmptyState variant={hasAnyPrompts ? 'no-results' : 'no-prompts'} onNewPrompt={onNewPrompt} />
  }

  return (
    <div className="prompt-grid">
      {prompts.map((prompt, index) => (
        <PromptCard
          key={prompt.id}
          prompt={prompt}
          index={index}
          onEdit={onEdit}
          onView={onView}
          onRequestDelete={onRequestDelete}
          onDragStart={(id) => (draggedId.current = id)}
          onDropOn={(targetId) => {
            if (draggedId.current) reorderPrompts(draggedId.current, targetId)
            draggedId.current = null
          }}
        />
      ))}
    </div>
  )
}
