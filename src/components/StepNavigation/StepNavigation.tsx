import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import styles from './StepNavigation.module.css'

interface StepNavigationProps {
  onBack?: () => void
  onNext?: () => void
  nextLabel?: string
  nextDisabled?: boolean
  confirm?: boolean
}

export function StepNavigation({
  onBack,
  onNext,
  nextLabel = 'Continuar',
  nextDisabled = false,
  confirm = false,
}: StepNavigationProps) {
  const reducedMotion = useReducedMotion()

  return (
    <div className={styles.navigation}>
      {onBack ? (
        <button type="button" className={styles.back} onClick={onBack}>
          <ArrowLeft size={18} />
          Volver
        </button>
      ) : (
        <span />
      )}
      {onNext && (
        <motion.button
          type="button"
          className={styles.next}
          onClick={onNext}
          disabled={nextDisabled}
          whileTap={nextDisabled || reducedMotion ? undefined : { scale: 0.97 }}
        >
          {nextLabel}
          {confirm ? <ShieldCheck size={19} /> : <ArrowRight size={19} />}
        </motion.button>
      )}
    </div>
  )
}
