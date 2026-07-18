import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { CSSProperties, ReactNode } from 'react'
import type { SurveyDraft } from '../../features/burger-survey/types'
import styles from './BurgerBuilder3D.module.css'

interface BurgerBuilder3DProps {
  draft: SurveyDraft
  hero?: boolean
  exploded?: boolean
  /** Lift the top bun so the patty (and its doneness) stays visible. */
  meatFocus?: boolean
  compact?: boolean
}

interface StackLayer {
  id: string
  className: string
  label: string
  /** Vertical rise from the previous layer (px). */
  step: number
  /** Visual height used to size the stack (px). */
  size: number
  children?: ReactNode
  style?: CSSProperties
}

interface LayerProps extends StackLayer {
  bottom: number
  reducedMotion: boolean | null
}

const BASE_BOTTOM = 20
const EXPLODE_GAP = 14
const MEAT_FOCUS_TOP_GAP = 48
const MEAT_FOCUS_TOP_GAP_WITH_CHEDDAR = 22
const TOP_PADDING = 16
const SHADOW_BOTTOM = 12

function Layer({
  id,
  className,
  label,
  bottom,
  children,
  style,
  reducedMotion,
}: LayerProps) {
  return (
    <motion.div
      key={id}
      className={`${styles.layer} ${className}`}
      style={style}
      initial={
        reducedMotion
          ? { x: '-50%', bottom }
          : { opacity: 0, x: '-50%', y: 14, scale: 0.9, bottom: Math.max(BASE_BOTTOM, bottom - 12) }
      }
      animate={{ opacity: 1, x: '-50%', y: 0, scale: 1, bottom }}
      exit={
        reducedMotion
          ? { opacity: 0, x: '-50%' }
          : { opacity: 0, x: '-50%', y: 10, scale: 0.92 }
      }
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      role="img"
      aria-label={label}
    >
      {children}
    </motion.div>
  )
}

function buildStack({
  ingredients,
  cheddar,
  sauces,
  sauceBackground,
  donenessClass,
}: {
  ingredients: string[]
  cheddar: boolean
  sauces: string[]
  sauceBackground?: string
  donenessClass: string
}): StackLayer[] {
  const stack: StackLayer[] = [
    {
      id: 'bottom-bun',
      className: styles.bottomBun!,
      label: 'Pan inferior',
      step: 0,
      size: 45,
    },
  ]

  if (ingredients.includes('lettuce')) {
    stack.push({
      id: 'lettuce',
      className: styles.lettuce!,
      label: 'Lechuga',
      step: 38,
      size: 25,
      children: (
        <>
          <i />
          <i />
          <i />
        </>
      ),
    })
  }

  if (ingredients.includes('tomato')) {
    stack.push({
      id: 'tomato',
      className: styles.tomato!,
      label: 'Tomate',
      step: 16,
      size: 24,
      children: (
        <>
          <i />
          <i />
        </>
      ),
    })
  }

  stack.push({
    id: 'meat',
    className: `${styles.meat} ${donenessClass}`,
    label: 'Carne de ternera de 190 gramos',
    step: ingredients.includes('tomato') || ingredients.includes('lettuce') ? 18 : 42,
    size: 48,
    children: <span className={styles.grillMarks} />,
  })

  if (cheddar) {
    stack.push({
      id: 'cheddar',
      className: styles.cheddar!,
      label: 'Cheddar',
      step: 34,
      size: 20,
    })
  }

  if (ingredients.includes('bacon')) {
    stack.push({
      id: 'bacon',
      className: styles.bacon!,
      label: 'Bacon',
      step: 16,
      size: 24,
      children: (
        <>
          <i />
          <i />
          <i />
        </>
      ),
    })
  }

  if (ingredients.includes('crispy-onion')) {
    stack.push({
      id: 'crispy',
      className: styles.crispy!,
      label: 'Cebolla crispy',
      step: 15,
      size: 21,
      children: (
        <>
          <i />
          <i />
          <i />
          <i />
          <i />
        </>
      ),
    })
  }

  if (ingredients.includes('caramelized-onion')) {
    stack.push({
      id: 'caramelized',
      className: styles.caramelized!,
      label: 'Caramel',
      step: 12,
      size: 21,
      children: (
        <>
          <i />
          <i />
          <i />
        </>
      ),
    })
  }

  if (sauces.length > 0) {
    stack.push({
      id: 'sauce',
      className: styles.sauce!,
      label: `Salsa: ${sauces.join(', ')}`,
      step: 10,
      size: 11,
      style: { background: sauceBackground },
    })
  }

  stack.push({
    id: 'top-bun',
    className: styles.topBun!,
    label: 'Pan superior',
    step: 8,
    size: 82,
    children: <span className={styles.sesame} />,
  })

  return stack
}

export function BurgerBuilder3D({
  draft,
  hero = false,
  exploded = false,
  meatFocus = false,
  compact = false,
}: BurgerBuilder3DProps) {
  const reducedMotion = useReducedMotion()
  const ingredients = hero
    ? ['lettuce', 'tomato', 'bacon', 'crispy-onion']
    : draft.ingredients
  const cheddar = hero || draft.cheese === 'cheddar'
  const sauces = hero ? ['burger'] : draft.sauces
  const sauceColors: Record<string, string> = {
    burger: '#e2a044',
    mayonnaise: '#fff2c7',
    ketchup: '#e63026',
    mustard: '#f0bf24',
    barbecue: '#692a1f',
  }
  const sauceBackground = sauces.length
    ? `linear-gradient(90deg, ${sauces.map((sauce) => sauceColors[sauce]).join(', ')})`
    : undefined
  const donenessClass =
    draft.doneness === 'rare'
      ? styles.rare!
      : draft.doneness === 'well-done'
        ? styles.wellDone!
        : styles.medium!

  const stack = buildStack({
    ingredients,
    cheddar,
    sauces,
    sauceBackground,
    donenessClass,
  })

  const positioned = stack.reduce<Array<StackLayer & { bottom: number }>>((layers, layer, index) => {
    const previous = layers[index - 1]
    const meatGap =
      meatFocus && layer.id === 'top-bun'
        ? cheddar
          ? MEAT_FOCUS_TOP_GAP_WITH_CHEDDAR
          : MEAT_FOCUS_TOP_GAP
        : 0
    const bottom = previous
      ? previous.bottom + layer.step + (exploded ? EXPLODE_GAP : 0) + meatGap
      : BASE_BOTTOM
    layers.push({ ...layer, bottom })
    return layers
  }, [])

  const topLayer = positioned[positioned.length - 1]!
  const stackTop = topLayer.bottom + topLayer.size
  const burgerHeight = Math.max(200, stackTop + TOP_PADDING)
  const sceneHeight = burgerHeight + 28

  const sceneClass = [
    styles.scene,
    compact ? styles.compact : '',
    hero ? styles.hero : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <motion.div
      className={sceneClass}
      aria-label="Vista en tres dimensiones de tu hamburguesa"
      animate={{ height: compact ? undefined : sceneHeight }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
    >
      <motion.div
        className={styles.burger}
        animate={{
          height: burgerHeight,
          ...(reducedMotion ? {} : { rotateY: [-4, 4, -4] }),
        }}
        transition={{
          height: { type: 'spring', stiffness: 260, damping: 28 },
          rotateY: { duration: 7, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        <AnimatePresence initial={false}>
          {positioned.map((layer) => (
            <Layer
              key={layer.id}
              {...layer}
              reducedMotion={reducedMotion}
            />
          ))}
        </AnimatePresence>
      </motion.div>
      <div
        className={styles.shadow}
        aria-hidden="true"
        style={{ bottom: SHADOW_BOTTOM }}
      />
    </motion.div>
  )
}
