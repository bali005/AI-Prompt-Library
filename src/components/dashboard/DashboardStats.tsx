import { useMemo } from 'react'
import { FileStack, Star, Tags, Clock } from 'lucide-react'
import { usePrompts } from '../../context/PromptContext'

export function DashboardStats() {
  const { prompts } = usePrompts()

  const stats = useMemo(() => {
    const categories = new Set(prompts.map((p) => p.category))
    const weekAgo = Date.now() - 7 * 86400000
    const recent = prompts.filter((p) => new Date(p.createdAt).getTime() >= weekAgo)
    return {
      total: prompts.length,
      favorites: prompts.filter((p) => p.favorite).length,
      categories: categories.size,
      recent: recent.length,
    }
  }, [prompts])

  const items = [
    { icon: FileStack, label: 'Total prompts', value: stats.total, no: '01' },
    { icon: Star, label: 'Favorites', value: stats.favorites, no: '02' },
    { icon: Tags, label: 'Categories in use', value: stats.categories, no: '03' },
    { icon: Clock, label: 'Added this week', value: stats.recent, no: '04' },
  ]

  return (
    <section className="dashboard-stats" aria-label="Library overview">
      {items.map(({ icon: Icon, label, value, no }) => (
        <div className="stat-card" key={label}>
          <span className="stat-card__no">{no}</span>
          <Icon size={18} strokeWidth={2} className="stat-card__icon" />
          <span className="stat-card__value">{value}</span>
          <span className="stat-card__label">{label}</span>
        </div>
      ))}
    </section>
  )
}
