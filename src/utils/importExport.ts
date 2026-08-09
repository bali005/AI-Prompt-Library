import { CATEGORIES, type Prompt } from '../types'

export function exportPrompts(prompts: Prompt[]) {
  const blob = new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 10)
  anchor.href = url
  anchor.download = `prompt-library-${stamp}.json`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export interface ImportResult {
  valid: Prompt[]
  errors: string[]
}

/** Validates and normalizes an unknown JSON payload into importable prompts. */
export function parseImportedPrompts(raw: unknown): ImportResult {
  const errors: string[] = []
  const valid: Prompt[] = []

  if (!Array.isArray(raw)) {
    return { valid, errors: ['File must contain a JSON array of prompts.'] }
  }

  raw.forEach((item, index) => {
    const label = `Item ${index + 1}`
    if (typeof item !== 'object' || item === null) {
      errors.push(`${label}: not a valid object.`)
      return
    }
    const p = item as Record<string, unknown>

    if (typeof p.title !== 'string' || !p.title.trim()) {
      errors.push(`${label}: missing "title".`)
      return
    }
    if (typeof p.content !== 'string' || !p.content.trim()) {
      errors.push(`${label}: missing "content".`)
      return
    }
    if (typeof p.category !== 'string' || !(CATEGORIES as readonly string[]).includes(p.category)) {
      errors.push(`${label}: invalid or missing "category".`)
      return
    }

    const now = new Date().toISOString()
    valid.push({
      id: typeof p.id === 'string' ? p.id : crypto.randomUUID(),
      title: p.title,
      content: p.content,
      category: p.category as Prompt['category'],
      tags: Array.isArray(p.tags) ? p.tags.filter((t) => typeof t === 'string') : [],
      description: typeof p.description === 'string' ? p.description : '',
      createdAt: typeof p.createdAt === 'string' ? p.createdAt : now,
      updatedAt: typeof p.updatedAt === 'string' ? p.updatedAt : now,
      favorite: Boolean(p.favorite),
      pinned: Boolean(p.pinned),
      order: typeof p.order === 'number' ? p.order : index,
    })
  })

  return { valid, errors }
}
