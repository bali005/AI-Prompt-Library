import type { Prompt } from '../types'

const now = new Date()
const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString()

export const SAMPLE_PROMPTS: Prompt[] = [
  {
    id: crypto.randomUUID(),
    title: 'Refactor for readability',
    content:
      'Review the following code and refactor it for clarity and maintainability. Keep behavior identical, explain each change briefly, and flag any bugs you notice:\n\n[PASTE CODE]',
    category: 'Coding',
    tags: ['refactor', 'review'],
    description: 'Ask for a readability-focused refactor with a short rationale per change.',
    createdAt: daysAgo(12),
    updatedAt: daysAgo(2),
    favorite: true,
    pinned: true,
    order: 0,
  },
  {
    id: crypto.randomUUID(),
    title: 'Weekly newsletter outline',
    content:
      'Draft a 5-section outline for a weekly newsletter about [TOPIC]. Audience: [AUDIENCE]. Tone: [TONE]. Include a hook line for each section.',
    category: 'Marketing',
    tags: ['newsletter', 'outline'],
    description: 'Quick-start structure for a recurring newsletter.',
    createdAt: daysAgo(9),
    updatedAt: daysAgo(9),
    favorite: false,
    pinned: false,
    order: 1,
  },
  {
    id: crypto.randomUUID(),
    title: 'SQL query explainer',
    content:
      'Explain what the following SQL query does, step by step, then suggest one indexing improvement if relevant:\n\n[PASTE QUERY]',
    category: 'SQL',
    tags: ['explain', 'performance'],
    description: 'Plain-language breakdown of a query plus one performance tip.',
    createdAt: daysAgo(5),
    updatedAt: daysAgo(1),
    favorite: true,
    pinned: false,
    order: 2,
  },
  {
    id: crypto.randomUUID(),
    title: 'Resume bullet rewrite',
    content:
      'Rewrite this resume bullet using strong action verbs and a quantified result where possible. Keep it under 25 words:\n\n[PASTE BULLET]',
    category: 'Resume',
    tags: ['bullet', 'impact'],
    description: 'Tightens a single resume line into an impact-first statement.',
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
    favorite: false,
    pinned: false,
    order: 3,
  },
]
