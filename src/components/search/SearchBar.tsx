import { Search, X } from 'lucide-react'
import { forwardRef } from 'react'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  { value, onChange },
  ref,
) {
  return (
    <div className="search-bar">
      <Search size={16} strokeWidth={2} className="search-bar__icon" />
      <input
        ref={ref}
        type="text"
        placeholder="Search title or prompt content…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search prompts"
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={14} strokeWidth={2} />
        </button>
      )}
      <kbd className="search-bar__kbd">/</kbd>
    </div>
  )
})
