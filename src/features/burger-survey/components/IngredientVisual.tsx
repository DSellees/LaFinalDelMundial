import { Ban } from 'lucide-react'
import styles from './IngredientVisual.module.css'

export function IngredientVisual({ type }: { type: string }) {
  if (type === 'none') return <Ban size={28} />
  return <span className={`${styles.visual} ${styles[type] ?? ''}`} aria-hidden="true"><i /><i /></span>
}

