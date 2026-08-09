import { Router } from 'express'
import crypto from 'node:crypto'
import { db, withTransaction } from '../db.js'

export const promptsRouter = Router()

const CATEGORIES = [
  'Coding',
  'Marketing',
  'Content Writing',
  'Email',
  'Resume',
  'SQL',
  'Design',
  'Social Media',
  'Productivity',
  'Others',
]

function rowToPrompt(row) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    tags: JSON.parse(row.tags),
    description: row.description,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    favorite: Boolean(row.favorite),
    pinned: Boolean(row.pinned),
    order: row.order,
  }
}

function validateDraft(body) {
  const errors = []

  if (typeof body.title !== 'string' || !body.title.trim()) {
    errors.push('title is required')
  }

  if (typeof body.content !== 'string' || !body.content.trim()) {
    errors.push('content is required')
  }

  if (
    typeof body.category !== 'string' ||
    !CATEGORIES.includes(body.category)
  ) {
    errors.push(`category must be one of: ${CATEGORIES.join(', ')}`)
  }

  if (body.tags !== undefined && !Array.isArray(body.tags)) {
    errors.push('tags must be an array of strings')
  }

  return errors
}

// GET /api/prompts — fetch all prompts, pinned + order aware
promptsRouter.get('/', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM prompts ORDER BY "order" ASC')
    .all()

  res.json(rows.map(rowToPrompt))
})

// GET /api/prompts/:id — fetch a single prompt
promptsRouter.get('/:id', (req, res) => {
  const row = db
    .prepare('SELECT * FROM prompts WHERE id = ?')
    .get(req.params.id)

  if (!row) {
    return res.status(404).json({ error: 'Prompt not found' })
  }

  res.json(rowToPrompt(row))
})

// POST /api/prompts — create a new prompt
promptsRouter.post('/', (req, res) => {
  const errors = validateDraft(req.body)

  if (errors.length > 0) {
    return res.status(400).json({ errors })
  }

  const { count } = db
    .prepare('SELECT COUNT(*) as count FROM prompts')
    .get()

  const now = new Date().toISOString()

  const prompt = {
    id: crypto.randomUUID(),
    title: req.body.title.trim(),
    content: req.body.content.trim(),
    category: req.body.category,
    tags: JSON.stringify(req.body.tags ?? []),
    description: req.body.description ?? '',
    createdAt: now,
    updatedAt: now,
    favorite: req.body.favorite ? 1 : 0,
    pinned: req.body.pinned ? 1 : 0,
    order: typeof req.body.order === 'number' ? req.body.order : count,
  }

  db.prepare(`
    INSERT INTO prompts (
      id,
      title,
      content,
      category,
      tags,
      description,
      createdAt,
      updatedAt,
      favorite,
      pinned,
      "order"
    )
    VALUES (
      @id,
      @title,
      @content,
      @category,
      @tags,
      @description,
      @createdAt,
      @updatedAt,
      @favorite,
      @pinned,
      @order
    )
  `).run(prompt)

  res.status(201).json(rowToPrompt(prompt))
})

// PUT /api/prompts/:id — update an existing prompt
promptsRouter.put('/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM prompts WHERE id = ?')
    .get(req.params.id)

  if (!existing) {
    return res.status(404).json({ error: 'Prompt not found' })
  }

  const errors = validateDraft(req.body)

  if (errors.length > 0) {
    return res.status(400).json({ errors })
  }

  // IMPORTANT:
  // createdAt is NOT included here because the UPDATE query
  // does not update createdAt.
  const updated = {
    id: req.params.id,
    title: req.body.title.trim(),
    content: req.body.content.trim(),
    category: req.body.category,
    tags: JSON.stringify(req.body.tags ?? []),
    description: req.body.description ?? '',
    updatedAt: new Date().toISOString(),
    favorite: req.body.favorite ? 1 : 0,
    pinned: req.body.pinned ? 1 : 0,
    order:
      typeof req.body.order === 'number'
        ? req.body.order
        : existing.order,
  }

  db.prepare(`
    UPDATE prompts SET
      title = @title,
      content = @content,
      category = @category,
      tags = @tags,
      description = @description,
      updatedAt = @updatedAt,
      favorite = @favorite,
      pinned = @pinned,
      "order" = @order
    WHERE id = @id
  `).run(updated)

  // Get the updated row from the database.
  // This keeps createdAt and all database fields intact.
  const row = db
    .prepare('SELECT * FROM prompts WHERE id = ?')
    .get(req.params.id)

  res.json(rowToPrompt(row))
})

// PATCH /api/prompts/reorder — bulk-update order after a drag-and-drop reorder
promptsRouter.patch('/reorder', (req, res) => {
  const { orderedIds } = req.body

  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({
      errors: ['orderedIds must be an array of prompt ids'],
    })
  }

  const update = db.prepare(
    'UPDATE prompts SET "order" = ? WHERE id = ?',
  )

  withTransaction(() => {
    orderedIds.forEach((id, index) => {
      update.run(index, id)
    })
  })

  const rows = db
    .prepare('SELECT * FROM prompts ORDER BY "order" ASC')
    .all()

  res.json(rows.map(rowToPrompt))
})

// DELETE /api/prompts/:id — delete a prompt
promptsRouter.delete('/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM prompts WHERE id = ?')
    .run(req.params.id)

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Prompt not found' })
  }

  res.status(204).send()
})