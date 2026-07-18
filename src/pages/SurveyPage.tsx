import { AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'
import { BurgerBuilder3D } from '../components/BurgerBuilder3D/BurgerBuilder3D'
import { ProgressTunnel } from '../components/ProgressTunnel/ProgressTunnel'
import { ConfirmedStep } from '../features/burger-survey/components/ConfirmedStep'
import { SurveyPanel } from '../features/burger-survey/components/SurveyPanel'
import { WelcomeStep } from '../features/burger-survey/components/WelcomeStep'
import { useBurgerSurvey } from '../features/burger-survey/useBurgerSurvey'
import styles from './SurveyPage.module.css'

const EXPLODED_STEPS = new Set(['ingredients', 'sauces', 'review'])
const STEPS_WITHOUT_BURGER = new Set(['identity', 'availability', 'starter', 'desconvocado'])
const STEPS_WITHOUT_PROGRESS = new Set(['confirmed', 'desconvocado'])

export function SurveyPage() {
  const survey = useBurgerSurvey()
  const { step, draft, result } = survey

  useEffect(() => {
    const timer = window.setTimeout(() => {
      document.querySelector<HTMLElement>('[data-step-heading]')?.focus({ preventScroll: true })
    }, 40)
    return () => window.clearTimeout(timer)
  }, [step])

  if (step === 'welcome') {
    return (
      <WelcomeStep
        storedCallUp={survey.storedCallUp}
        onEnter={survey.startNew}
        onViewStored={survey.viewStored}
        onModifyStored={survey.modifyStored}
        onStartNew={survey.startNew}
      />
    )
  }

  const showBurger = !STEPS_WITHOUT_BURGER.has(step)

  return (
    <main className={styles.page}>
      {!STEPS_WITHOUT_PROGRESS.has(step) && (
        <div className={styles.topbar}>
          <ProgressTunnel currentStep={step} />
        </div>
      )}

      {showBurger && (
        <aside
          id="burger-preview"
          className={`${styles.visualPanel} ${EXPLODED_STEPS.has(step) ? styles.visualPanelExploded : ''}`}
          aria-label="Vista de la burger"
        >
          <BurgerBuilder3D
            draft={draft}
            exploded={EXPLODED_STEPS.has(step)}
            compact={step === 'confirmed'}
          />
        </aside>
      )}

      <div className={styles.formPanel}>
        <AnimatePresence mode="wait">
          {step === 'confirmed' && result ? (
            <ConfirmedStep
              key="confirmed"
              draft={draft}
              result={result}
              onStartNew={survey.startNew}
            />
          ) : (
            <SurveyPanel key={step} survey={survey} />
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
