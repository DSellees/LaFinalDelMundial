import { Check } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import styles from './SelectionCard.module.css'

interface SelectionCardProps {
  title: string
  description?: string
  meta?: string
  selected: boolean
  onClick: () => void
  visual?: ReactNode
  className?: string
  disabled?: boolean
}

export function SelectionCard({
  title,
  description,
  meta,
  selected,
  onClick,
  visual,
  className = '',
  disabled = false,
}: SelectionCardProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.button
      type="button"
      className={`${styles.card} ${selected ? styles.selected : ''} ${className}`}
      aria-pressed={selected}
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled || reducedMotion ? undefined : { y: -2 }}
      whileTap={disabled || reducedMotion ? undefined : { scale: 0.98, y: 0 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
    >
      {visual && <span className={styles.visual}>{visual}</span>}
      <span className={styles.copy}>
        <span className={styles.title}>{title}</span>
        {description && <span className={styles.description}>{description}</span>}
        {meta && <span className={styles.meta}>{meta}</span>}
      </span>
      <span className={styles.check} aria-hidden="true">
        {selected && <Check size={15} strokeWidth={3} />}
      </span>
    </motion.button>
  )
}
