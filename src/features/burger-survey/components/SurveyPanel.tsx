import { Ban, Check, Clock, Flame, Info, Minus, Plane, Plus, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { SelectionCard } from '../../../components/SelectionCard/SelectionCard'
import { StepNavigation } from '../../../components/StepNavigation/StepNavigation'
import { publicUrl } from '../../../lib/publicUrl'
import {
  ARRIVAL_TIMES,
  DONENESS,
  DONENESS_LABELS,
  DRINK_LABELS,
  INGREDIENTS,
  INGREDIENT_LABELS,
  MAX_DRINK_QUANTITY,
  SAUCES,
  SAUCE_LABELS,
  SOFT_DRINKS,
} from '../constants'
import { formatDrinksSummary } from '../formatters'
import { surveyDraftSchema } from '../schema'
import type { useBurgerSurvey } from '../useBurgerSurvey'
import { IngredientVisual } from './IngredientVisual'
import styles from './SurveyPanel.module.css'

type SurveyController = ReturnType<typeof useBurgerSurvey>

export function SurveyPanel({ survey }: { survey: SurveyController }) {
  const { draft, step, error, setError, setStep, updateDraft } = survey

  const frame = (content: React.ReactNode) => (
    <motion.section
      key={step}
      className={styles.panel}
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      {content}
      {error && <p id="step-error" className={styles.error} role="alert">{error}</p>}
    </motion.section>
  )

  if (step === 'identity') {
    const cleanName = draft.playerName.trim()
    const validName = cleanName.length > 0 && cleanName.length <= 50
    const validArrival = draft.arrivalTime !== ''
    const canContinue = validName && validArrival
    return frame(
      <>
        <StepHeading eyebrow="Entrada al vestuario" title="Preséntate en el vestuario" />
        <p className={styles.support}>Necesitamos tu nombre y tu hora de llegada a la convocatoria.</p>
        <div className={styles.field}>
          <label htmlFor="player-name">Nombre del jugador</label>
          <div className={styles.inputWrap}>
            <UserRound size={20} aria-hidden="true" />
            <input
              id="player-name"
              name="playerName"
              autoComplete="name"
              autoFocus
              value={draft.playerName}
              maxLength={50}
              aria-describedby="name-help"
              onChange={(event) => updateDraft('playerName', event.target.value.replace(/^\s+/, ''))}
              placeholder="Tu nombre"
            />
          </div>
          <span id="name-help" className={styles.counter}>{draft.playerName.length}/50</span>
        </div>
        <div className={styles.field}>
          <label htmlFor="arrival-time">Hora de llegada</label>
          <div className={styles.inputWrap}>
            <Clock size={20} aria-hidden="true" />
            <select
              id="arrival-time"
              className={styles.select}
              value={draft.arrivalTime}
              onChange={(event) => updateDraft('arrivalTime', event.target.value)}
            >
              <option value="" disabled>Selecciona la hora</option>
              {ARRIVAL_TIMES.map((time) => (
                <option key={time} value={time}>{time} h</option>
              ))}
            </select>
          </div>
        </div>
        <StepNavigation
          onBack={() => setStep('welcome')}
          onNext={() => {
            if (!canContinue) return setError('Escribe tu nombre y elige tu hora de llegada.')
            updateDraft('playerName', cleanName.replace(/\s+/g, ' '))
            setStep('availability')
          }}
          nextDisabled={!canContinue}
        />
      </>,
    )
  }

  if (step === 'availability') {
    return frame(
      <>
        <StepHeading eyebrow="Disponibilidad" title="¿Confirmas tu burger para la final?" />
        <div className={styles.cardGrid}>
          <SelectionCard
            title="Sí, estoy convocado"
            description="Preparo mi burger para la concentración."
            selected={draft.wantsBurger === true}
            onClick={() => updateDraft('wantsBurger', true)}
            visual={<ShieldCheck size={30} />}
          />
          <SelectionCard
            title="No quiero hamburguesa"
            description="Causarás baja en la convocatoria."
            selected={draft.wantsBurger === false}
            onClick={() => updateDraft('wantsBurger', false)}
            visual={<Ban size={30} />}
          />
        </div>
        <StepNavigation
          onBack={() => setStep('identity')}
          onNext={() => {
            if (draft.wantsBurger === null) return setError('Elige una opción para continuar.')
            setStep(draft.wantsBurger ? 'starter' : 'desconvocado')
          }}
          nextDisabled={draft.wantsBurger === null}
        />
      </>,
    )
  }

  if (step === 'desconvocado') {
    return frame(
      <DesconvocadoStep
        onReconsider={() => {
          setError(null)
          updateDraft('wantsBurger', null)
          setStep('availability')
        }}
      />,
    )
  }

  if (step === 'starter') {
    return frame(
      <>
        <StepHeading eyebrow="Plan de partido" title="La pieza titular" />
        <div className={styles.starterCard}>
          <span className={styles.starterTag}>La titular</span>
          <strong>Una burger.<br />Una sola carne.</strong>
          <ul>
            <li><Check size={16} /> Ternera</li>
            <li><Check size={16} /> 190g</li>
            <li><Flame size={16} /> A la brasa</li>
          </ul>
        </div>
        <StepNavigation onBack={() => setStep('availability')} onNext={() => setStep('doneness')} nextLabel="Preparar la titular" />
      </>,
    )
  }

  if (step === 'doneness') {
    return frame(
      <>
        <StepHeading eyebrow="Punto de la carne" title="¿Cómo quieres que salga al campo?" />
        <div className={styles.cardGrid}>
          {DONENESS.map((option) => (
            <SelectionCard
              key={option.id}
              title={option.name}
              description={option.description}
              meta={option.temperature}
              selected={draft.doneness === option.id}
              onClick={() => updateDraft('doneness', option.id)}
              visual={<span className={`${styles.meatSwatch} ${styles[option.id]}`}><i /></span>}
            />
          ))}
        </div>
        <StepNavigation
          onBack={() => setStep('starter')}
          onNext={() => draft.doneness ? setStep('cheese') : setError('Elige el punto de la carne.')}
          nextDisabled={!draft.doneness}
        />
      </>,
    )
  }

  if (step === 'cheese') {
    return frame(
      <>
        <StepHeading eyebrow="Ajuste de alineación" title="¿Con cheddar?" />
        <div className={styles.twoCards}>
          <SelectionCard
            title="Con cheddar"
            description="Una capa fundida sobre la titular."
            selected={draft.cheese === 'cheddar'}
            onClick={() => updateDraft('cheese', 'cheddar')}
            visual={<span className={styles.cheeseVisual} />}
          />
          <SelectionCard
            title="Sin queso"
            description="La carne sale sin cheddar."
            selected={draft.cheese === 'none'}
            onClick={() => updateDraft('cheese', 'none')}
            visual={<Ban size={29} />}
          />
        </div>
        <StepNavigation
          onBack={() => setStep('doneness')}
          onNext={() => draft.cheese ? setStep('ingredients') : setError('Indica si la quieres con cheddar.')}
          nextDisabled={!draft.cheese}
        />
      </>,
    )
  }

  if (step === 'ingredients') {
    const hasChoice = draft.ingredients.length > 0 || draft.noIngredients
    return frame(
      <>
        <StepHeading eyebrow="Alineación de ingredientes" title="Elige la alineación" />
        <p className={styles.support}>Selecciona tantos complementos como quieras. La titular sigue siendo una.</p>
        <div className={styles.ingredientGrid}>
          {INGREDIENTS.map((ingredient) => (
            <SelectionCard
              key={ingredient.id}
              title={ingredient.name}
              selected={draft.ingredients.includes(ingredient.id)}
              onClick={() => survey.toggleIngredient(ingredient.id)}
              visual={<IngredientVisual type={ingredient.visual} />}
            />
          ))}
          <SelectionCard
            title="Sin ingredientes adicionales"
            selected={draft.noIngredients}
            onClick={survey.chooseNoIngredients}
            visual={<IngredientVisual type="none" />}
          />
        </div>
        <StepNavigation
          onBack={() => setStep('cheese')}
          onNext={() => hasChoice ? setStep('sauces') : setError('Elige ingredientes o marca “sin ingredientes adicionales”.')}
          nextDisabled={!hasChoice}
        />
      </>,
    )
  }

  if (step === 'sauces') {
    const hasChoice = draft.sauces.length > 0 || draft.noSauce
    return frame(
      <>
        <StepHeading eyebrow="Último ajuste" title="El toque final" />
        <p className={styles.support}>Puedes combinar varias salsas. Se añadirán de forma sutil.</p>
        <div className={styles.ingredientGrid}>
          {SAUCES.map((sauce) => (
            <SelectionCard
              key={sauce.id}
              title={sauce.name}
              selected={draft.sauces.includes(sauce.id)}
              onClick={() => survey.toggleSauce(sauce.id)}
              visual={<span className={styles.sauceVisual} style={{ '--sauce': sauce.color } as React.CSSProperties}><i /></span>}
            />
          ))}
          <SelectionCard
            title="Sin salsa"
            selected={draft.noSauce}
            onClick={survey.chooseNoSauce}
            visual={<Ban size={29} />}
          />
        </div>
        <StepNavigation
          onBack={() => setStep('ingredients')}
          onNext={() => hasChoice ? setStep('drinks') : setError('Elige una salsa o marca “sin salsa”.')}
          nextDisabled={!hasChoice}
        />
      </>,
    )
  }

  if (step === 'drinks') {
    const beer = draft.drinks.beer
    return frame(
      <>
        <StepHeading eyebrow="Barra del vestuario" title="¿Qué vas a beber?" />
        <p className={styles.support}>
          Indica cuántas cervezas quieres y marca el resto de bebidas si las quieres.
        </p>
        <div className={styles.drinkRow}>
          <span className={styles.drinkName}>{DRINK_LABELS.beer}</span>
          <div className={styles.drinkControls}>
            <button
              type="button"
              className={styles.drinkButton}
              aria-label="Quitar una cerveza"
              disabled={beer <= 0}
              onClick={() => survey.setDrinkQuantity('beer', beer - 1)}
            >
              <Minus size={18} strokeWidth={2.5} />
            </button>
            <span className={styles.drinkQuantity} aria-live="polite">{beer}</span>
            <button
              type="button"
              className={styles.drinkButton}
              aria-label="Añadir una cerveza"
              disabled={beer >= MAX_DRINK_QUANTITY}
              onClick={() => survey.setDrinkQuantity('beer', beer + 1)}
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
        <div className={styles.ingredientGrid}>
          {SOFT_DRINKS.map((drink) => (
            <SelectionCard
              key={drink.id}
              title={drink.name}
              selected={draft.drinks[drink.id] > 0}
              onClick={() => survey.toggleSoftDrink(drink.id)}
            />
          ))}
        </div>
        <StepNavigation
          onBack={() => setStep('sauces')}
          onNext={() => setStep('instructions')}
          nextLabel="Continuar"
        />
      </>,
    )
  }

  if (step === 'instructions') {
    return frame(
      <>
        <StepHeading eyebrow="Últimas instrucciones" title="Las indicaciones del míster" />
        <div className={styles.textFields}>
          <label htmlFor="allergies">
            <span>Alergias o intolerancias <small>Opcional</small></span>
            <textarea
              id="allergies"
              value={draft.allergies}
              maxLength={280}
              rows={3}
              onChange={(event) => updateDraft('allergies', event.target.value)}
              placeholder="Indica cualquier alergia o intolerancia que cocina deba conocer."
            />
            <small>{draft.allergies.length}/280</small>
          </label>
          <label htmlFor="notes">
            <span>Indicaciones especiales <small>Opcional</small></span>
            <textarea
              id="notes"
              value={draft.notes}
              maxLength={280}
              rows={3}
              aria-invalid={Boolean(error)}
              onChange={(event) => updateDraft('notes', event.target.value)}
              placeholder="Salsa aparte, sin tomate o cualquier detalle importante."
            />
            <small>{draft.notes.length}/280</small>
          </label>
        </div>
        <div className={styles.notice}><Info size={17} /><span>La base no cambia: una ternera de 190 g, siempre a la brasa.</span></div>
        <StepNavigation
          onBack={() => setStep('drinks')}
          onNext={() => {
            const validation = surveyDraftSchema.safeParse(draft)
            if (!validation.success) {
              return setError(validation.error.issues[0]?.message ?? 'Revisa las instrucciones.')
            }
            setStep('review')
          }}
          nextLabel="Revisar alineación"
        />
      </>,
    )
  }

  if (step === 'review') {
    return frame(
      <>
        <StepHeading
          eyebrow="Confirmación"
          title={draft.wantsBurger ? 'Tu alineación para la final' : 'Tu respuesta para la final'}
        />
        {!draft.wantsBurger && (
          <div className={styles.noBurgerMessage}>
            <ShieldCheck size={27} />
            <div><strong>Sigues formando parte de la convocatoria.</strong><p>Registraremos que no quieres hamburguesa.</p></div>
          </div>
        )}
        <dl className={styles.review}>
          <ReviewRow label="Jugador" value={draft.playerName} />
          <ReviewRow label="Burger" value={draft.wantsBurger ? '1 · Ternera · 190 g · Brasa' : 'No quiere burger'} />
          {draft.wantsBurger && (
            <>
              <ReviewRow label="Punto" value={draft.doneness ? DONENESS_LABELS[draft.doneness] : '—'} />
              <ReviewRow label="Queso" value={draft.cheese === 'cheddar' ? 'Con cheddar' : 'Sin queso'} />
              <ReviewRow label="Ingredientes" value={draft.ingredients.length ? draft.ingredients.map((item) => INGREDIENT_LABELS[item]).join(', ') : 'Sin adicionales'} />
              <ReviewRow label="Salsas" value={draft.sauces.length ? draft.sauces.map((item) => SAUCE_LABELS[item]).join(', ') : 'Sin salsa'} />
            </>
          )}
          <ReviewRow label="Bebidas" value={formatDrinksSummary(draft)} />
          <ReviewRow label="Alergias" value={draft.allergies || 'No indicadas'} />
          <ReviewRow label="Indicaciones" value={draft.notes || 'Sin indicaciones'} />
        </dl>
        {draft.previousOrderCode && (
          <p className={styles.modification}><Sparkles size={16} /> Esta versión actualizará la convocatoria {draft.previousOrderCode}.</p>
        )}
        <StepNavigation
          onBack={() => setStep(draft.wantsBurger ? 'instructions' : 'availability')}
          onNext={survey.confirm}
          nextLabel="Confirmar convocatoria"
          nextDisabled={survey.isSubmitting}
          confirm
        />
      </>,
    )
  }

  if (step === 'submitting') {
    return frame(
      <div className={styles.submitting} role="status" aria-live="polite">
        <div className={styles.tunnel} aria-hidden="true"><i /><i /><span /></div>
        <span className={styles.eyebrow}>Cruzando el túnel</span>
        <h1 data-step-heading tabIndex={-1}>Registrando tu convocatoria...</h1>
        <p>No cierres esta pantalla. Estamos confirmando tu dorsal con el vestuario.</p>
      </div>,
    )
  }

  return null
}

function DesconvocadoStep({ onReconsider }: { onReconsider: () => void }) {
  const [showFlight, setShowFlight] = useState(false)

  if (showFlight) {
    return (
      <div className={styles.flight}>
        <img src={publicUrl('desconvocado.jpg')} alt="Un gorila te espera en Argentina" />
        <p>Tu vuelo a Argentina está listo.</p>
        <StepNavigation onBack={() => setShowFlight(false)} />
      </div>
    )
  }

  return (
    <>
      <StepHeading eyebrow="Baja de la convocatoria" title="Quedas desconvocado" />
      <p className={styles.support}>
        Sin burger no hay sitio en la plantilla de España. Pero tenemos un plan B preparado para ti.
      </p>
      <button type="button" className={styles.flightLink} onClick={() => setShowFlight(true)}>
        <Plane size={18} aria-hidden="true" /> Pincha aquí para recibir tu vuelo a Argentina
      </button>
      <StepNavigation onBack={onReconsider} />
    </>
  )
}

function StepHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className={styles.heading}>
      <span className={styles.eyebrow}>{eyebrow}</span>
      <h1 data-step-heading tabIndex={-1}>{title}</h1>
    </header>
  )
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>
}
