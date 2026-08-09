export const CATEGORIES = [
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
] as const

export type Category = (typeof CATEGORIES)[number]

export interface Prompt {
  id: string
  title: string
  content: string
  category: Category
  tags: string[]
  description: string
  createdAt: string
  updatedAt: string
  favorite: boolean
  pinned: boolean
  order: number
}

export type PromptDraft = Omit<Prompt, 'id' | 'createdAt' | 'updatedAt' | 'order'>

export type SortOption = 'newest' | 'oldest' | 'az' | 'za'

export type ThemeMode = 'light' | 'dark'

export interface ToastMessage {
  id: string
  text: string
  tone: 'success' | 'error' | 'info'
}
