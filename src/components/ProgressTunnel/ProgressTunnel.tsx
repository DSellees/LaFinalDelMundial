import { Check } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { PROGRESS_STEPS } from '../../features/burger-survey/constants'
import type { SurveyStep } from '../../features/burger-survey/types'
import styles from './ProgressTunnel.module.css'

const STEP_POSITION: Partial<Record<SurveyStep, number>> = {
  identity: 0,
  availability: 1,
  starter: 1,
  doneness: 2,
  cheese: 2,
  ingredients: 3,
  sauces: 3,
  drinks: 4,
  instructions: 5,
  review: 6,
  submitting: 6,
  confirmed: 7,
}

export function ProgressTunnel({ currentStep }: { currentStep: SurveyStep }) {
  const reducedMotion = useReducedMotion()
  const current = STEP_POSITION[currentStep] ?? 0
  const progress = Math.min(100, (current / (PROGRESS_STEPS.length - 1)) * 100)

  return (
    <nav className={styles.wrapper} aria-label="Progreso de la convocatoria">
      <div className={styles.track} aria-hidden="true">
        <motion.span
          className={styles.fill}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        />
      </div>
      <ol className={styles.steps}>
        {PROGRESS_STEPS.map((item, index) => {
          const complete = current > index
          const active = current === index
          return (
            <li
              key={item.id}
              className={`${styles.step} ${active ? styles.active : ''} ${complete ? styles.complete : ''}`}
              aria-current={active ? 'step' : undefined}
            >
              <motion.span
                className={styles.dot}
                animate={active && !reducedMotion ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                transition={{ duration: 0.32, ease: 'easeOut' }}
              >
                {complete ? <Check size={12} strokeWidth={3} /> : index + 1}
              </motion.span>
              <span className={styles.label}>{item.label}</span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

