import { useRef, type ChangeEvent } from 'react'
import { Download, Upload } from 'lucide-react'
import { usePrompts } from '../../context/PromptContext'
import { useToast } from '../../context/ToastContext'
import { exportPrompts, parseImportedPrompts } from '../../utils/importExport'

export function ImportExportControls() {
  const { prompts, replaceAll } = usePrompts()
  const { showToast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleExport() {
    if (prompts.length === 0) {
      showToast('Nothing to export yet.', 'info')
      return
    }
    exportPrompts(prompts)
    showToast(`Exported ${prompts.length} prompt${prompts.length === 1 ? '' : 's'}.`)
  }

  function handleImportClick() {
    fileInputRef.current?.click()
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      const { valid, errors } = parseImportedPrompts(parsed)

      if (valid.length === 0) {
        showToast(errors[0] ?? 'No valid prompts found in that file.', 'error')
        return
      }

      const existingIds = new Set(prompts.map((p) => p.id))
      const merged = [
        ...prompts,
        ...valid.map((p, i) =>
          existingIds.has(p.id) ? { ...p, id: crypto.randomUUID(), order: prompts.length + i } : p,
        ),
      ]
      replaceAll(merged)

      if (errors.length > 0) {
        showToast(`Imported ${valid.length}, skipped ${errors.length} invalid item(s).`, 'info')
      } else {
        showToast(`Imported ${valid.length} prompt${valid.length === 1 ? '' : 's'}.`)
      }
    } catch {
      showToast('That file is not valid JSON.', 'error')
    }
  }

  return (
    <div className="import-export">
      <button type="button" className="btn btn--ghost" onClick={handleImportClick}>
        <Upload size={15} strokeWidth={2} />
        Import
      </button>
      <button type="button" className="btn btn--ghost" onClick={handleExport}>
        <Download size={15} strokeWidth={2} />
        Export
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="visually-hidden"
        onChange={handleFileChange}
      />
    </div>
  )
}
