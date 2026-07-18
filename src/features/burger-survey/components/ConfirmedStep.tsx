import { Check, Clipboard, Download, Eye, RotateCcw, Smartphone, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useId, useState } from 'react'
import { PlayerCard } from '../../../components/PlayerCard/PlayerCard'
import { downloadPlayerCard } from '../../../components/PlayerCard/cardDownload'
import {
  BIZUM_AMOUNT_LABEL,
  BIZUM_BANKS,
  BIZUM_PHONE_DISPLAY,
  openBankForBizum,
  type BizumBank,
} from '../../../lib/bizum'
import { formatBurgerSummary } from '../formatters'
import type { OrderResponse, SurveyDraft } from '../types'
import styles from './ConfirmedStep.module.css'

/** Temporarily hidden — set to true to show the Bizum payment block again. */
const SHOW_BIZUM_PAYMENT = false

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
  const [bankPickerOpen, setBankPickerOpen] = useState(false)
  const [openingBankId, setOpeningBankId] = useState<string | null>(null)
  const reducedMotion = useReducedMotion()
  const confetti = useConfettiPieces(28)
  const summary = formatBurgerSummary(draft)
  const paymentConcept = result.orderCode
  const dialogTitleId = useId()

  useEffect(() => {
    if (!bankPickerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setBankPickerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [bankPickerOpen])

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

  const selectBank = async (bank: BizumBank) => {
    setOpeningBankId(bank.id)
    try {
      const { copied } = await openBankForBizum(bank, paymentConcept)
      setFeedback(
        copied
          ? `Datos copiados. ${BIZUM_PHONE_DISPLAY} · ${BIZUM_AMOUNT_LABEL} · ${paymentConcept}`
          : `Usa ${BIZUM_PHONE_DISPLAY}, ${BIZUM_AMOUNT_LABEL} y concepto ${paymentConcept}.`,
      )
      setBankPickerOpen(false)
    } finally {
      window.setTimeout(() => setOpeningBankId(null), 600)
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

      {SHOW_BIZUM_PAYMENT && (
      <aside className={styles.bizum} aria-label="Pago por Bizum">
        <span className={styles.bizumEyebrow}>Último pase</span>
        <h2 className={styles.bizumTitle}>Pagar por Bizum</h2>
        <p className={styles.bizumLead}>
          Elige tu banco: copiamos los datos del pago e intentamos abrir su app.
        </p>
        <dl className={styles.bizumDetails}>
          <div>
            <dt>Teléfono</dt>
            <dd>{BIZUM_PHONE_DISPLAY}</dd>
          </div>
          <div>
            <dt>Importe</dt>
            <dd>{BIZUM_AMOUNT_LABEL}</dd>
          </div>
          <div>
            <dt>Concepto</dt>
            <dd>{paymentConcept}</dd>
          </div>
        </dl>
        <button
          type="button"
          className={styles.bizumPay}
          onClick={() => setBankPickerOpen(true)}
        >
          <Smartphone size={18} aria-hidden="true" />
          Pagar por Bizum
        </button>
        <p className={styles.bizumHint}>
          Elige tu banco para copiar los datos y abrir su app.
        </p>
      </aside>
      )}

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

      <AnimatePresence>
        {SHOW_BIZUM_PAYMENT && bankPickerOpen && (
          <motion.div
            className={styles.bankOverlay}
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <button
              type="button"
              className={styles.bankBackdrop}
              aria-label="Cerrar selector de banco"
              onClick={() => setBankPickerOpen(false)}
            />
            <motion.div
              className={styles.bankSheet}
              role="dialog"
              aria-modal="true"
              aria-labelledby={dialogTitleId}
              initial={reducedMotion ? false : { y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reducedMotion ? undefined : { y: 28, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            >
              <div className={styles.bankSheetHeader}>
                <div>
                  <p className={styles.bizumEyebrow}>Bizum</p>
                  <h3 id={dialogTitleId}>¿Cuál es tu banco?</h3>
                </div>
                <button
                  type="button"
                  className={styles.bankClose}
                  aria-label="Cerrar"
                  onClick={() => setBankPickerOpen(false)}
                >
                  <X size={18} />
                </button>
              </div>
              <p className={styles.bankSheetLead}>
                Se copiarán teléfono, importe y concepto, y se abrirá la app del banco.
              </p>
              <ul className={styles.bankList}>
                {BIZUM_BANKS.map((bank) => (
                  <li key={bank.id}>
                    <button
                      type="button"
                      className={styles.bankOption}
                      disabled={openingBankId !== null}
                      onClick={() => selectBank(bank)}
                    >
                      <span>{bank.name}</span>
                      <span className={styles.bankOptionMeta}>
                        {openingBankId === bank.id ? 'Abriendo…' : 'Abrir app'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
