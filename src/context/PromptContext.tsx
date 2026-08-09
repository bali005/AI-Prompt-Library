import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { SAMPLE_PROMPTS } from '../utils/sampleData'
import type { Prompt, PromptDraft } from '../types'

interface PromptContextValue {
  prompts: Prompt[]
  addPrompt: (draft: PromptDraft) => void
  updatePrompt: (id: string, draft: PromptDraft) => void
  deletePrompt: (id: string) => void
  duplicatePrompt: (id: string) => void
  toggleFavorite: (id: string) => void
  togglePin: (id: string) => void
  reorderPrompts: (draggedId: string, targetId: string) => void
  replaceAll: (prompts: Prompt[]) => void
}

const PromptContext = createContext<PromptContextValue | null>(null)

export function PromptProvider({ children }: { children: ReactNode }) {
  const [prompts, setPrompts] = useLocalStorage<Prompt[]>('apl:prompts', SAMPLE_PROMPTS)

  const addPrompt = useCallback(
    (draft: PromptDraft) => {
      const now = new Date().toISOString()
      setPrompts((prev) => [
        {
          ...draft,
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
          order: prev.length,
        },
        ...prev,
      ])
    },
    [setPrompts],
  )

  const updatePrompt = useCallback(
    (id: string, draft: PromptDraft) => {
      setPrompts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...draft, updatedAt: new Date().toISOString() } : p)),
      )
    },
    [setPrompts],
  )

  const deletePrompt = useCallback(
    (id: string) => {
      setPrompts((prev) => prev.filter((p) => p.id !== id))
    },
    [setPrompts],
  )

  const duplicatePrompt = useCallback(
    (id: string) => {
      setPrompts((prev) => {
        const source = prev.find((p) => p.id === id)
        if (!source) return prev
        const now = new Date().toISOString()
        const copy: Prompt = {
          ...source,
          id: crypto.randomUUID(),
          title: `${source.title} (copy)`,
          createdAt: now,
          updatedAt: now,
          pinned: false,
          order: prev.length,
        }
        return [copy, ...prev]
      })
    },
    [setPrompts],
  )

  const toggleFavorite = useCallback(
    (id: string) => {
      setPrompts((prev) => prev.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)))
    },
    [setPrompts],
  )

  const togglePin = useCallback(
    (id: string) => {
      setPrompts((prev) => prev.map((p) => (p.id === id ? { ...p, pinned: !p.pinned } : p)))
    },
    [setPrompts],
  )

  const reorderPrompts = useCallback(
    (draggedId: string, targetId: string) => {
      if (draggedId === targetId) return
      setPrompts((prev) => {
        const list = [...prev]
        const fromIndex = list.findIndex((p) => p.id === draggedId)
        const toIndex = list.findIndex((p) => p.id === targetId)
        if (fromIndex === -1 || toIndex === -1) return prev
        const [moved] = list.splice(fromIndex, 1)
        list.splice(toIndex, 0, moved)
        return list.map((p, index) => ({ ...p, order: index }))
      })
    },
    [setPrompts],
  )

  const replaceAll = useCallback(
    (next: Prompt[]) => {
      setPrompts(next)
    },
    [setPrompts],
  )

  const value = useMemo(
    () => ({
      prompts,
      addPrompt,
      updatePrompt,
      deletePrompt,
      duplicatePrompt,
      toggleFavorite,
      togglePin,
      reorderPrompts,
      replaceAll,
    }),
    [prompts, addPrompt, updatePrompt, deletePrompt, duplicatePrompt, toggleFavorite, togglePin, reorderPrompts, replaceAll],
  )

  return <PromptContext.Provider value={value}>{children}</PromptContext.Provider>
}

export function usePrompts() {
  const ctx = useContext(PromptContext)
  if (!ctx) throw new Error('usePrompts must be used within PromptProvider')
  return ctx
}
