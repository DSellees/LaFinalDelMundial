import { ArrowRight, Clock, Eye, PencilLine, Plus } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { BurgerBuilder3D } from '../../../components/BurgerBuilder3D/BurgerBuilder3D'
import { publicUrl } from '../../../lib/publicUrl'
import { INITIAL_DRAFT } from '../constants'
import type { StoredCallUp } from '../types'
import styles from './WelcomeStep.module.css'

interface WelcomeStepProps {
  storedCallUp: StoredCallUp | null
  onEnter: () => void
  onViewStored: () => void
  onModifyStored: () => void
  onStartNew: () => void
}

export function WelcomeStep({
  storedCallUp,
  onEnter,
  onViewStored,
  onModifyStored,
  onStartNew,
}: WelcomeStepProps) {
  const reducedMotion = useReducedMotion()

  return (
    <main className={styles.page}>
      <div className={styles.clash} aria-label="Final del Mundial, España contra Argentina">
        <div className={styles.team}>
          <motion.img
            src={publicUrl('teams/spain-crest.png')}
            alt="Escudo oficial de la Selección Española"
            initial={reducedMotion ? false : { opacity: 0, x: -40, rotate: -6 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.05 }}
          />
          <span>España</span>
        </div>
        <motion.span
          className={styles.vsBadge}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.35 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 15, delay: 0.3 }}
        >
          {!reducedMotion && <span className={styles.impact} />}
          <span className={styles.vsLabel}>VS</span>
        </motion.span>
        <div className={styles.team}>
          <motion.img
            src={publicUrl('teams/argentina-crest.png')}
            alt="Escudo oficial de la Selección Argentina"
            initial={reducedMotion ? false : { opacity: 0, x: 40, rotate: 6 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.12 }}
          />
          <span>Argentina</span>
        </div>
      </div>

      <motion.div
        className={styles.copy}
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.42 }}
      >
        <p className={styles.worldCup}>Final del Mundial</p>
        <h1 data-step-heading tabIndex={-1}>Has sido<br /><span>convocado</span></h1>
        <p className={styles.kickoff}><Clock size={15} aria-hidden="true" /> Convocatoria a las 18:00 h</p>
        <p className={styles.lead}>
          Forma parte de la plantilla de España y prepara tu burger para la gran final.
        </p>
        <div className={styles.specs}>
          <span>Ternera</span><i /><span>190 g</span><i /><span>A la brasa</span>
        </div>
        <motion.button
          type="button"
          className={styles.cta}
          onClick={onEnter}
          whileTap={reducedMotion ? undefined : { scale: 0.97 }}
        >
          Entrar en la convocatoria <ArrowRight size={20} aria-hidden="true" />
        </motion.button>
      </motion.div>

      <motion.div
        className={styles.visual}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.5 }}
        aria-hidden="true"
      >
        <BurgerBuilder3D draft={INITIAL_DRAFT} hero />
      </motion.div>

      {storedCallUp && (
        <aside className={styles.returning} aria-label="Convocatoria guardada en este dispositivo">
          <div>
            <span className={styles.returningLabel}>Ya hay una convocatoria en este dispositivo</span>
            <strong>{storedCallUp.name} · Dorsal {storedCallUp.shirtNumber}</strong>
            <small>{storedCallUp.code}</small>
          </div>
          <div className={styles.returningActions}>
            <button type="button" onClick={onViewStored}><Eye size={17} /> Ver</button>
            <button type="button" onClick={onModifyStored}><PencilLine size={17} /> Modificar</button>
            <button type="button" onClick={onStartNew}><Plus size={17} /> Nueva</button>
          </div>
        </aside>
      )}
    </main>
  )
}
