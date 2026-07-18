import {
  DONENESS_LABELS,
  DRINK_LABELS,
  DRINKS,
  INGREDIENT_LABELS,
  SAUCE_LABELS,
} from './constants'
import type { SurveyDraft } from './types'

export function formatDrinksSummary(data: SurveyDraft): string {
  const parts: string[] = []
  const beer = data.drinks?.beer ?? 0
  if (beer > 0) parts.push(`${beer}× ${DRINK_LABELS.beer}`)

  DRINKS.filter((drink) => drink.id !== 'beer').forEach((drink) => {
    if ((data.drinks?.[drink.id] ?? 0) > 0) parts.push(DRINK_LABELS[drink.id])
  })

  return parts.length ? parts.join(', ') : 'Sin bebidas'
}

export function formatBurgerSummary(data: SurveyDraft, compact = false): string {
  if (data.wantsBurger === null) return 'Una burger · Ternera 190 g · A la brasa'
  if (data.wantsBurger === false) return 'Sin burger · respuesta registrada'

  const parts = [
    `Ternera 190 g${data.doneness ? ` · ${DONENESS_LABELS[data.doneness]}` : ''}`,
    data.cheese === 'cheddar' ? 'con cheddar' : 'sin queso',
  ]

  if (!compact) {
    parts.push(
      data.ingredients.length
        ? data.ingredients.map((item) => INGREDIENT_LABELS[item]).join(', ')
        : 'sin ingredientes adicionales',
    )
    parts.push(
      data.sauces.length
        ? data.sauces.map((item) => SAUCE_LABELS[item]).join(', ')
        : 'sin salsa',
    )
    parts.push(formatDrinksSummary(data))
  }

  return parts.join(' · ')
}
