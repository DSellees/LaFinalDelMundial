import { Check, Clipboard, Download, Eye, RotateCcw } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { PlayerCard } from '../../../components/PlayerCard/PlayerCard'
import { downloadPlayerCard } from '../../../components/PlayerCard/cardDownload'
import { formatBurgerSummary } from '../formatters'
import type { OrderResponse, SurveyDraft } from '../types'
import styles from './ConfirmedStep.module.css'

interface ConfirmedStepProps {
  draft: SurveyDraft
  result: OrderResponse
  onStartNew: () => void
}

const CONFETTI_COLORS = ['var(--red)', 'var(--gold)', 'var(--navy)', '#ffffff']

function useConfettiPieces(count: number) {
  const [pieces] = useState(() =>
    Array.from({ length: count }, (_, index) => ({
      id: index,
      left: Math.random() * 100,
      delay: Math.random() * 0.35,
      duration: 1 + Math.random() * 0.6,
      rotate: Math.round(Math.random() * 360),
      color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
    })),
  )
  return pieces
}

export function ConfirmedStep({ draft, result, onStartNew }: ConfirmedStepProps) {
  const [feedback, setFeedback] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const confetti = useConfettiPieces(28)
  const summary = formatBurgerSummary(draft)

  const copyCallUp = async () => {
    const text = [
      'FINAL DEL MUNDIAL · ESPAÑA VS ARGENTINA',
      `${draft.playerName} · Dorsal ${result.shirtNumber}`,
      `Convocatoria ${result.orderCode}`,
      summary,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setFeedback('Convocatoria copiada.')
    } catch {
      setFeedback('No se ha podido copiar. Puedes guardar la tarjeta.')
    }
  }

  const download = async () => {
    try {
      await downloadPlayerCard({
        draft,
        code: result.orderCode,
        shirtNumber: result.shirtNumber,
        summary,
      })
      setFeedback('Tarjeta descargada.')
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se ha podido descargar la tarjeta.')
    }
  }

  return (
    <section className={styles.wrapper}>
      {!reducedMotion && (
        <div className={styles.confetti} aria-hidden="true">
          {confetti.map((piece) => (
            <span
              key={piece.id}
              className={styles.piece}
              style={{
                left: `${piece.left}%`,
                animationDelay: `${piece.delay}s`,
                animationDuration: `${piece.duration}s`,
                background: piece.color,
                rotate: `${piece.rotate}deg`,
              }}
            />
          ))}
        </div>
      )}

      <motion.header
        className={styles.heading}
        initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <span className={styles.check}><Check size={23} strokeWidth={3} /></span>
        <div>
          <span className={styles.eyebrow}>Preparados para la final</span>
          <h1 data-step-heading tabIndex={-1}>Convocatoria confirmada</h1>
          <p>Ya formas parte de la plantilla. Nos vemos en la final.</p>
        </div>
      </motion.header>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.12, ease: 'easeOut' }}
      >
        <PlayerCard
          draft={draft}
          code={result.orderCode}
          shirtNumber={result.shirtNumber}
          summary={summary}
        />
      </motion.div>

      <div className={styles.actions}>
        <button type="button" onClick={copyCallUp}><Clipboard size={18} /> Copiar convocatoria</button>
        <button type="button" onClick={download}><Download size={18} /> Descargar tarjeta</button>
        {draft.wantsBurger && (
          <button type="button" onClick={() => document.getElementById('burger-preview')?.scrollIntoView({ behavior: 'smooth' })}>
            <Eye size={18} /> Ver mi burger
          </button>
        )}
      </div>
      {feedback && <p className={styles.feedback} role="status" aria-live="polite">{feedback}</p>}
      <button type="button" className={styles.newCallUp} onClick={onStartNew}><RotateCcw size={16} /> Iniciar otra convocatoria</button>
    </section>
  )
}
