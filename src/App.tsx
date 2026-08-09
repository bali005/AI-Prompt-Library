import { useMemo, useRef, useState } from 'react'
import { Sidebar } from './components/layout/Sidebar'
import { Navbar } from './components/layout/Navbar'
import { DashboardStats } from './components/dashboard/DashboardStats'
import { SearchBar } from './components/search/SearchBar'
import { SortDropdown } from './components/search/SortDropdown'
import { PromptGrid } from './components/prompts/PromptGrid'
import { PromptModal } from './components/prompts/PromptModal'
import { PromptDetailsModal } from './components/prompts/PromptDetailsModal'
import { ConfirmDialog } from './components/common/ConfirmDialog'
import { ToastStack } from './components/common/ToastStack'
import { usePrompts } from './context/PromptContext'
import { useToast } from './context/ToastContext'
import { useDebounce } from './hooks/useDebounce'
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut'
import type { Category, Prompt, PromptDraft } from './types'

export default function App() {
  const {
    prompts,
    addPrompt,
    updatePrompt,
    deletePrompt,
  } = usePrompts()

  const { showToast } = useToast()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [category, setCategory] = useState<Category | 'All'>('All')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('custom')

  const [modalPrompt, setModalPrompt] =
    useState<Prompt | null | undefined>(undefined)

  const [viewingPrompt, setViewingPrompt] =
    useState<Prompt | null>(null)

  const [deleteTarget, setDeleteTarget] =
    useState<Prompt | null>(null)

  const searchRef = useRef<HTMLInputElement | null>(null)

  const debouncedQuery = useDebounce(query, 200)

  // Keyboard shortcuts
  useKeyboardShortcut({
    key: 'n',
    onTrigger: () => setModalPrompt(null),
  })

  useKeyboardShortcut({
    key: '/',
    onTrigger: () => searchRef.current?.focus(),
  })

  const visiblePrompts = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase()

    let list = prompts.filter((p) => {
      const matchesCategory =
        category === 'All' || p.category === category

      const matchesFavorite =
        !favoritesOnly || p.favorite

      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q)

      return (
        matchesCategory &&
        matchesFavorite &&
        matchesQuery
      )
    })

    // Sort prompts
    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          )

        case 'az':
          return a.title.localeCompare(b.title)

        case 'za':
          return b.title.localeCompare(a.title)

        case 'newest':
          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          )

        case 'custom':
        default:
          return a.order - b.order
      }
    })

    // Pinned prompts always appear at the top.
    return [
      ...list.filter((p) => p.pinned),
      ...list.filter((p) => !p.pinned),
    ]
  }, [
    prompts,
    category,
    favoritesOnly,
    debouncedQuery,
    sort,
  ])

  function handleSave(draft: PromptDraft) {
    if (modalPrompt) {
      updatePrompt(modalPrompt.id, draft)
      showToast('Prompt updated.')
    } else {
      addPrompt(draft)
      showToast('Prompt added.')
    }

    setModalPrompt(undefined)
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return

    deletePrompt(deleteTarget.id)

    showToast('Prompt deleted.', 'info')

    setDeleteTarget(null)
  }

  return (
    <div className="app-shell">
      <Sidebar
        selectedCategory={category}
        onSelectCategory={(c) => {
          setCategory(c)
          setSidebarOpen(false)
        }}
        favoritesOnly={favoritesOnly}
        onToggleFavoritesOnly={() =>
          setFavoritesOnly((v) => !v)
        }
        open={sidebarOpen}
      />

      {sidebarOpen && (
        <div
          className="sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="app-main">
        <Navbar
          onToggleSidebar={() =>
            setSidebarOpen((v) => !v)
          }
          onNewPrompt={() => setModalPrompt(null)}
        />

        <main className="app-content">
          <DashboardStats />

          <div className="toolbar">
            <SearchBar
              ref={searchRef}
              value={query}
              onChange={setQuery}
            />

            <SortDropdown
              value={sort}
              onChange={setSort}
            />
          </div>

          <PromptGrid
            prompts={visiblePrompts}
            hasAnyPrompts={prompts.length > 0}
            onEdit={setModalPrompt}
            onView={setViewingPrompt}
            onRequestDelete={setDeleteTarget}
            onNewPrompt={() => setModalPrompt(null)}
          />
        </main>
      </div>

      {modalPrompt !== undefined && (
        <PromptModal
          initial={modalPrompt}
          onClose={() => setModalPrompt(undefined)}
          onSave={handleSave}
        />
      )}

      {viewingPrompt && (
        <PromptDetailsModal
          prompt={viewingPrompt}
          onClose={() => setViewingPrompt(null)}
          onEdit={(p) => {
            setViewingPrompt(null)
            setModalPrompt(p)
          }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete this prompt?"
          description={`"${deleteTarget.title}" will be permanently removed from your library.`}
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <ToastStack />
    </div>
  )
}