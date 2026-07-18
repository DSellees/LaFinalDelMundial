import { motion, useReducedMotion } from 'framer-motion'
import { publicUrl } from '../../lib/publicUrl'
import styles from './MatchHeader.module.css'

interface MatchHeaderProps {
  compact?: boolean
}

export function MatchHeader({ compact = false }: MatchHeaderProps) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.header
      className={`${styles.header} ${compact ? styles.compact : ''}`}
      initial={reducedMotion ? false : { opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className={styles.team}>
        <img src={publicUrl('teams/spain-crest.png')} alt="Escudo oficial de la Selección Española" />
        <span>España</span>
      </div>
      <div className={styles.matchMeta} aria-label="Final del Mundial, España contra Argentina">
        <span className={styles.final}>Final</span>
        <span className={styles.vs}>VS</span>
        <span className={styles.kickoff}>Próximamente</span>
      </div>
      <div className={`${styles.team} ${styles.away}`}>
        <img src={publicUrl('teams/argentina-crest.png')} alt="Escudo oficial de la Selección Argentina" />
        <span>Argentina</span>
      </div>
    </motion.header>
  )
}
