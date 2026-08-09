import { Menu, Plus } from 'lucide-react'
import { ThemeToggle } from '../common/ThemeToggle'
import { ImportExportControls } from '../common/ImportExportControls'

interface NavbarProps {
  onToggleSidebar: () => void
  onNewPrompt: () => void
}

export function Navbar({ onToggleSidebar, onNewPrompt }: NavbarProps) {
  return (
    <header className="navbar">
      <button
        type="button"
        className="navbar__menu-btn"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
      >
        <Menu size={20} strokeWidth={2} />
      </button>

      <div className="navbar__title">
        <span className="navbar__eyebrow">Ledger</span>
        <h1>AI Prompt Library</h1>
      </div>

      <div className="navbar__actions">
        <ImportExportControls />
        <ThemeToggle />
        <button type="button" className="btn btn--primary" onClick={onNewPrompt}>
          <Plus size={16} strokeWidth={2.25} />
          <span>New prompt</span>
          <kbd>N</kbd>
        </button>
      </div>
    </header>
  )
}
