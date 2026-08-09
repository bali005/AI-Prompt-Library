import type { CSSProperties } from 'react'
import { LibraryBig, Star } from 'lucide-react'
import { CATEGORIES, type Category } from '../../types'
import { usePrompts } from '../../context/PromptContext'

interface SidebarProps {
  selectedCategory: Category | 'All'
  onSelectCategory: (category: Category | 'All') => void
  favoritesOnly: boolean
  onToggleFavoritesOnly: () => void
  open: boolean
}

export function Sidebar({
  selectedCategory,
  onSelectCategory,
  favoritesOnly,
  onToggleFavoritesOnly,
  open,
}: SidebarProps) {
  const { prompts } = usePrompts()

  const countFor = (category: Category | 'All') =>
    category === 'All' ? prompts.length : prompts.filter((p) => p.category === category).length

  return (
    <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
      <div className="sidebar__brand">
        <LibraryBig size={20} strokeWidth={2} />
        <span>Index</span>
      </div>

      <nav className="sidebar__section" aria-label="Categories">
        <p className="sidebar__label">Catalog</p>
        <button
          type="button"
          className={`sidebar__tab ${selectedCategory === 'All' ? 'sidebar__tab--active' : ''}`}
          onClick={() => onSelectCategory('All')}
        >
          <span>All prompts</span>
          <span className="sidebar__count">{countFor('All')}</span>
        </button>
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={`sidebar__tab ${selectedCategory === category ? 'sidebar__tab--active' : ''}`}
            style={{ '--tab-accent': `var(--cat-${slugify(category)})` } as CSSProperties}
            onClick={() => onSelectCategory(category)}
          >
            <span className="sidebar__swatch" aria-hidden="true" />
            <span>{category}</span>
            <span className="sidebar__count">{countFor(category)}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar__section">
        <button
          type="button"
          className={`sidebar__tab ${favoritesOnly ? 'sidebar__tab--active' : ''}`}
          onClick={onToggleFavoritesOnly}
        >
          <Star size={15} strokeWidth={2} fill={favoritesOnly ? 'currentColor' : 'none'} />
          <span>Favorites only</span>
        </button>
      </div>
    </aside>
  )
}

function slugify(category: string) {
  return category.toLowerCase().replace(/\s+/g, '-')
}
