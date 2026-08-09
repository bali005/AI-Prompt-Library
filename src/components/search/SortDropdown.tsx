interface SortDropdownProps {
  value: string
  onChange: (value: string) => void
}

export function SortDropdown({
  value,
  onChange,
}: SortDropdownProps) {
  return (
    <select
      className="sort-dropdown"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Sort prompts"
    >
      <option value="custom">Custom order</option>
      <option value="newest">Newest</option>
      <option value="oldest">Oldest</option>
      <option value="az">A–Z</option>
      <option value="za">Z–A</option>
    </select>
  )
}