import { ArrowUpDown } from 'lucide-react'
import type { SortOption } from '../../types'

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'az', label: 'Title A → Z' },
  { value: 'za', label: 'Title Z → A' },
]

interface SortDropdownProps {
  value: SortOption
  onChange: (value: SortOption) => void
}

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  return (
    <label className="sort-dropdown">
      <ArrowUpDown size={15} strokeWidth={2} />
      <select value={value} onChange={(e) => onChange(e.target.value as SortOption)} aria-label="Sort prompts">
        {OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}
