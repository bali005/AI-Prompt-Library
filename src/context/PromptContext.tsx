import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { promptsApi } from '../api'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { SAMPLE_PROMPTS } from '../utils/sampleData'
import type { Prompt, PromptDraft } from '../types'

interface PromptContextValue {
  prompts: Prompt[]
  addPrompt: (draft: PromptDraft) => Promise<void>
  updatePrompt: (id: string, draft: PromptDraft) => Promise<void>
  deletePrompt: (id: string) => Promise<void>
  duplicatePrompt: (id: string) => Promise<void>
  toggleFavorite: (id: string) => Promise<void>
  togglePin: (id: string) => Promise<void>
  reorderPrompts: (draggedId: string, targetId: string) => Promise<void>
  replaceAll: (prompts: Prompt[]) => void
}

const PromptContext = createContext<PromptContextValue | null>(null)

export function PromptProvider({ children }: { children: ReactNode }) {
  const [prompts, setPrompts] = useLocalStorage<Prompt[]>(
    'apl:prompts',
    SAMPLE_PROMPTS,
  )

  // =========================================================
  // GET — Load prompts from backend
  // =========================================================
  useEffect(() => {
    let cancelled = false

    async function loadPrompts() {
      try {
        console.log('GET: /api/prompts')

        const data = await promptsApi.list()

        if (!cancelled) {
          setPrompts(data)
          console.log('GET SUCCESS:', data)
        }
      } catch (error) {
        console.error('GET FAILED:', error)
      }
    }

    loadPrompts()

    return () => {
      cancelled = true
    }
  }, [setPrompts])

  // =========================================================
  // POST — Create prompt
  // =========================================================
  const addPrompt = useCallback(
    async (draft: PromptDraft) => {
      console.log('CREATE FUNCTION CALLED:', draft)
      console.log('CALLING POST /api/prompts')

      try {
        const newPrompt = await promptsApi.create({
          ...draft,
          order: prompts.length,
        })

        console.log('POST SUCCESS:', newPrompt)

        setPrompts((prev) => [newPrompt, ...prev])
      } catch (error) {
        console.error('POST FAILED:', error)
      }
    },
    [prompts.length, setPrompts],
  )

  // =========================================================
  // PUT — Update prompt
  // =========================================================
  const updatePrompt = useCallback(
    async (id: string, draft: PromptDraft) => {
      console.log('UPDATE FUNCTION CALLED:', id)
      console.log('CALLING PUT /api/prompts/' + id)

      try {
        const existing = prompts.find((p) => p.id === id)

        if (!existing) {
          console.error('Prompt not found:', id)
          return
        }

        const updatedPrompt = await promptsApi.update(id, {
          ...draft,
          order: existing.order,
          favorite: existing.favorite,
          pinned: existing.pinned,
        })

        console.log('PUT SUCCESS:', updatedPrompt)

        setPrompts((prev) =>
          prev.map((p) => (p.id === id ? updatedPrompt : p)),
        )
      } catch (error) {
        console.error('PUT FAILED:', error)
      }
    },
    [prompts, setPrompts],
  )

  // =========================================================
  // DELETE — Delete prompt
  // =========================================================
  const deletePrompt = useCallback(
    async (id: string) => {
      console.log('DELETE FUNCTION CALLED:', id)
      console.log('CALLING DELETE /api/prompts/' + id)

      try {
        await promptsApi.remove(id)

        console.log('DELETE SUCCESS')

        setPrompts((prev) => prev.filter((p) => p.id !== id))
      } catch (error) {
        console.error('DELETE FAILED:', error)
      }
    },
    [setPrompts],
  )

  // =========================================================
  // POST — Duplicate prompt
  // =========================================================
  const duplicatePrompt = useCallback(
    async (id: string) => {
      console.log('DUPLICATE FUNCTION CALLED:', id)

      try {
        const source = prompts.find((p) => p.id === id)

        if (!source) {
          console.error('Prompt not found:', id)
          return
        }

        const copy = await promptsApi.create({
          title: `${source.title} (copy)`,
          content: source.content,
          category: source.category,
          tags: source.tags,
          description: source.description,
          favorite: false,
          pinned: false,
          order: prompts.length,
        })

        console.log('DUPLICATE POST SUCCESS:', copy)

        setPrompts((prev) => [copy, ...prev])
      } catch (error) {
        console.error('DUPLICATE POST FAILED:', error)
      }
    },
    [prompts, setPrompts],
  )

  // =========================================================
  // PUT — Favorite / Unfavorite
  // =========================================================
  const toggleFavorite = useCallback(
    async (id: string) => {
      console.log('FAVORITE FUNCTION CALLED:', id)

      try {
        const existing = prompts.find((p) => p.id === id)

        if (!existing) {
          console.error('Prompt not found:', id)
          return
        }

        const updatedPrompt = await promptsApi.update(id, {
          title: existing.title,
          content: existing.content,
          category: existing.category,
          tags: existing.tags,
          description: existing.description,
          favorite: !existing.favorite,
          pinned: existing.pinned,
          order: existing.order,
        })

        console.log('FAVORITE PUT SUCCESS:', updatedPrompt)

        setPrompts((prev) =>
          prev.map((p) => (p.id === id ? updatedPrompt : p)),
        )
      } catch (error) {
        console.error('FAVORITE PUT FAILED:', error)
      }
    },
    [prompts, setPrompts],
  )

  // =========================================================
  // PUT — Pin / Unpin
  // =========================================================
  const togglePin = useCallback(
    async (id: string) => {
      console.log('PIN FUNCTION CALLED:', id)

      try {
        const existing = prompts.find((p) => p.id === id)

        if (!existing) {
          console.error('Prompt not found:', id)
          return
        }

        const updatedPrompt = await promptsApi.update(id, {
          title: existing.title,
          content: existing.content,
          category: existing.category,
          tags: existing.tags,
          description: existing.description,
          favorite: existing.favorite,
          pinned: !existing.pinned,
          order: existing.order,
        })

        console.log('PIN PUT SUCCESS:', updatedPrompt)

        setPrompts((prev) =>
          prev.map((p) => (p.id === id ? updatedPrompt : p)),
        )
      } catch (error) {
        console.error('PIN PUT FAILED:', error)
      }
    },
    [prompts, setPrompts],
  )

  // =========================================================
  // PATCH — Reorder prompts
  // =========================================================
  const reorderPrompts = useCallback(
    async (draggedId: string, targetId: string) => {
      if (draggedId === targetId) return

      const list = [...prompts]

      const fromIndex = list.findIndex((p) => p.id === draggedId)
      const toIndex = list.findIndex((p) => p.id === targetId)

      if (fromIndex === -1 || toIndex === -1) return

      const [moved] = list.splice(fromIndex, 1)

      list.splice(toIndex, 0, moved)

      const reordered = list.map((p, index) => ({
        ...p,
        order: index,
      }))

      console.log('CALLING PATCH /api/prompts/reorder')

      try {
        const updatedPrompts = await promptsApi.reorder(
          reordered.map((p) => p.id),
        )

        console.log('PATCH SUCCESS:', updatedPrompts)

        setPrompts(updatedPrompts)
      } catch (error) {
        console.error('PATCH FAILED:', error)
      }
    },
    [prompts, setPrompts],
  )

  // =========================================================
  // Replace all — JSON import
  // =========================================================
  const replaceAll = useCallback(
    (next: Prompt[]) => {
      setPrompts(next)
    },
    [setPrompts],
  )

  // =========================================================
  // Context value
  // =========================================================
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
    [
      prompts,
      addPrompt,
      updatePrompt,
      deletePrompt,
      duplicatePrompt,
      toggleFavorite,
      togglePin,
      reorderPrompts,
      replaceAll,
    ],
  )

  return (
    <PromptContext.Provider value={value}>
      {children}
    </PromptContext.Provider>
  )
}

export function usePrompts() {
  const ctx = useContext(PromptContext)

  if (!ctx) {
    throw new Error('usePrompts must be used within PromptProvider')
  }

  return ctx
}