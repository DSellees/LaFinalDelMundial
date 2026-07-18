import { CheckCircle2 } from 'lucide-react'
import type { SurveyDraft } from '../../features/burger-survey/types'
import { publicUrl } from '../../lib/publicUrl'
import styles from './PlayerCard.module.css'

interface PlayerCardProps {
  draft: SurveyDraft
  code: string
  shirtNumber: number
  summary: string
}

export function PlayerCard({ draft, code, shirtNumber, summary }: PlayerCardProps) {
  return (
    <section className={styles.card} aria-label="Tarjeta de jugador confirmado">
      <div className={styles.flag} aria-hidden="true" />
      <div className={styles.topline}>
        <span>Convocatoria oficial</span>
        <span className={styles.status}><CheckCircle2 size={15} /> Confirmado</span>
      </div>
      <div className={styles.body}>
        <img src={publicUrl('teams/spain-crest.png')} alt="Escudo oficial de la Selección Española" />
        <div className={styles.identity}>
          <span className={styles.caption}>Jugador</span>
          <strong>{draft.playerName}</strong>
          <span className={styles.code}>{code}</span>
        </div>
        <div className={styles.number} aria-label={`Dorsal ${shirtNumber}`}>
          <span>Dorsal</span>
          <strong>{String(shirtNumber).padStart(2, '0')}</strong>
        </div>
      </div>
      <div className={styles.summary}>{summary}</div>
      <div className={styles.match}>España <span>VS</span> Argentina</div>
    </section>
  )
}
