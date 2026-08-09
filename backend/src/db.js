import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, '..', 'data')
const dbPath = path.join(dataDir, 'prompts.db')

// The data/ folder isn't tracked by Git (Git doesn't track empty folders), so it
// won't exist on a fresh deploy — create it before SQLite tries to open a file in it.
fs.mkdirSync(dataDir, { recursive: true })

export const db = new DatabaseSync(dbPath)
db.exec('PRAGMA journal_mode = WAL;')

db.exec(`
  CREATE TABLE IF NOT EXISTS prompts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '[]',
    description TEXT NOT NULL DEFAULT '',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL,
    favorite INTEGER NOT NULL DEFAULT 0,
    pinned INTEGER NOT NULL DEFAULT 0,
    "order" INTEGER NOT NULL DEFAULT 0
  );
`)

const { count } = db.prepare('SELECT COUNT(*) as count FROM prompts').get()

if (count === 0) {
  const now = new Date()
  const daysAgo = (n) => new Date(now.getTime() - n * 86400000).toISOString()

  const seed = [
    {
      title: 'Refactor for readability',
      content:
        'Review the following code and refactor it for clarity and maintainability. Keep behavior identical, explain each change briefly, and flag any bugs you notice:\n\n[PASTE CODE]',
      category: 'Coding',
      tags: ['refactor', 'review'],
      description: 'Ask for a readability-focused refactor with a short rationale per change.',
      createdAt: daysAgo(12),
      updatedAt: daysAgo(2),
      favorite: 1,
      pinned: 1,
      order: 0,
    },
    {
      title: 'Weekly newsletter outline',
      content:
        'Draft a 5-section outline for a weekly newsletter about [TOPIC]. Audience: [AUDIENCE]. Tone: [TONE]. Include a hook line for each section.',
      category: 'Marketing',
      tags: ['newsletter', 'outline'],
      description: 'Quick-start structure for a recurring newsletter.',
      createdAt: daysAgo(9),
      updatedAt: daysAgo(9),
      favorite: 0,
      pinned: 0,
      order: 1,
    },
    {
      title: 'SQL query explainer',
      content:
        'Explain what the following SQL query does, step by step, then suggest one indexing improvement if relevant:\n\n[PASTE QUERY]',
      category: 'SQL',
      tags: ['explain', 'performance'],
      description: 'Plain-language breakdown of a query plus one performance tip.',
      createdAt: daysAgo(5),
      updatedAt: daysAgo(1),
      favorite: 1,
      pinned: 0,
      order: 2,
    },
    {
      title: 'Resume bullet rewrite',
      content:
        'Rewrite this resume bullet using strong action verbs and a quantified result where possible. Keep it under 25 words:\n\n[PASTE BULLET]',
      category: 'Resume',
      tags: ['bullet', 'impact'],
      description: 'Tightens a single resume line into an impact-first statement.',
      createdAt: daysAgo(3),
      updatedAt: daysAgo(3),
      favorite: 0,
      pinned: 0,
      order: 3,
    },
  ]

  const insert = db.prepare(`
    INSERT INTO prompts (id, title, content, category, tags, description, createdAt, updatedAt, favorite, pinned, "order")
    VALUES (@id, @title, @content, @category, @tags, @description, @createdAt, @updatedAt, @favorite, @pinned, @order)
  `)

  for (const p of seed) {
    insert.run({ ...p, id: crypto.randomUUID(), tags: JSON.stringify(p.tags) })
  }
}

/** Runs fn inside a manual transaction (node:sqlite has no built-in db.transaction() helper). */
export function withTransaction(fn) {
  db.exec('BEGIN')
  try {
    const result = fn()
    db.exec('COMMIT')
    return result
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}