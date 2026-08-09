import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'
import { CATEGORIES, type Category, type Prompt, type PromptDraft } from '../../types'

interface PromptModalProps {
  initial?: Prompt | null
  onClose: () => void
  onSave: (draft: PromptDraft) => void
}

interface FormErrors {
  title?: string
  content?: string
}

export function PromptModal({ initial, onClose, onSave }: PromptModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [content, setContent] = useState(initial?.content ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? 'Coding')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [tagsInput, setTagsInput] = useState(initial?.tags.join(', ') ?? '')
  const [favorite, setFavorite] = useState(initial?.favorite ?? false)
  const [pinned, setPinned] = useState(initial?.pinned ?? false)
  const [errors, setErrors] = useState<FormErrors>({})
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function validate(): boolean {
    const next: FormErrors = {}
    if (!title.trim()) next.title = 'Give this prompt a title.'
    if (!content.trim()) next.content = 'The prompt content can\u2019t be empty.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    onSave({
      title: title.trim(),
      content: content.trim(),
      category,
      description: description.trim(),
      tags,
      favorite,
      pinned,
    })
  }

  return (
    <div className="overlay" role="presentation" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="prompt-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="modal__header">
          <h2 id="prompt-modal-title">{initial ? 'Edit prompt' : 'New prompt'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close dialog">
            <X size={18} strokeWidth={2} />
          </button>
        </header>

        <form className="modal__form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="pm-title">Title</label>
            <input
              id="pm-title"
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'pm-title-error' : undefined}
              placeholder="e.g. Weekly newsletter outline"
            />
            {errors.title && (
              <span className="field__error" id="pm-title-error">
                {errors.title}
              </span>
            )}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="pm-category">Category</label>
              <select id="pm-category" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="pm-tags">Tags</label>
              <input
                id="pm-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="comma, separated, tags"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="pm-description">Description</label>
            <input
              id="pm-description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="One line on when to use this prompt"
            />
          </div>

          <div className="field">
            <label htmlFor="pm-content">Prompt</label>
            <textarea
              id="pm-content"
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              aria-invalid={Boolean(errors.content)}
              aria-describedby={errors.content ? 'pm-content-error' : undefined}
              placeholder="Write the full prompt content here…"
            />
            {errors.content && (
              <span className="field__error" id="pm-content-error">
                {errors.content}
              </span>
            )}
          </div>

          <div className="field-row field-row--checks">
            <label className="checkbox">
              <input type="checkbox" checked={favorite} onChange={(e) => setFavorite(e.target.checked)} />
              Mark as favorite
            </label>
            <label className="checkbox">
              <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
              Pin to top
            </label>
          </div>

          <footer className="modal__footer">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary">
              {initial ? 'Save changes' : 'Add prompt'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  )
}
