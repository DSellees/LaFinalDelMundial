import { useCallback, useMemo, useRef, useState } from 'react'
import { submitOrder } from '../../api/orders'
import { formatBurgerSummary } from './formatters'
import { INITIAL_DRAFT, INITIAL_DRINKS, MAX_DRINK_QUANTITY, STORAGE_KEY } from './constants'
import { surveyDraftSchema } from './schema'
import type {
  BurgerIngredient,
  DrinkId,
  DrinkQuantities,
  OrderResponse,
  PlayerOrder,
  Sauce,
  StoredCallUp,
  SurveyDraft,
  SurveyStep,
} from './types'

function normalizeDrinks(drinks?: Partial<DrinkQuantities> | null): DrinkQuantities {
  const soft = (value: unknown) => (Number(value) > 0 ? 1 : 0)
  return {
    beer: Math.min(MAX_DRINK_QUANTITY, Math.max(0, Math.round(Number(drinks?.beer) || 0))),
    coke: soft(drinks?.coke),
    'coke-zero': soft(drinks?.['coke-zero']),
    'fanta-orange': soft(drinks?.['fanta-orange']),
    'fanta-lemon': soft(drinks?.['fanta-lemon']),
  }
}

function normalizeDraft(data: SurveyDraft): SurveyDraft {
  return {
    ...INITIAL_DRAFT,
    ...data,
    drinks: normalizeDrinks(data.drinks),
    ingredients: data.ingredients ?? [],
    sauces: data.sauces ?? [],
  }
}

function readStoredCallUp(): StoredCallUp | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (!value) return null
    const stored = JSON.parse(value) as StoredCallUp
    return {
      ...stored,
      data: normalizeDraft(stored.data),
    }
  } catch {
    return null
  }
}

function createRequestId() {
  return typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `request-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function useBurgerSurvey() {
  const requestId = useRef('')
  const [draft, setDraft] = useState<SurveyDraft>(INITIAL_DRAFT)
  const [step, setStep] = useState<SurveyStep>('welcome')
  const [storedCallUp, setStoredCallUp] = useState<StoredCallUp | null>(readStoredCallUp)
  const [result, setResult] = useState<OrderResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const updateDraft = useCallback(<K extends keyof SurveyDraft>(key: K, value: SurveyDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }))
    setError(null)
  }, [])

  const toggleIngredient = useCallback((ingredient: BurgerIngredient) => {
    setDraft((current) => {
      const exists = current.ingredients.includes(ingredient)
      return {
        ...current,
        ingredients: exists
          ? current.ingredients.filter((item) => item !== ingredient)
          : [...current.ingredients, ingredient],
        noIngredients: false,
      }
    })
  }, [])

  const toggleSauce = useCallback((sauce: Sauce) => {
    setDraft((current) => {
      const exists = current.sauces.includes(sauce)
      return {
        ...current,
        sauces: exists
          ? current.sauces.filter((item) => item !== sauce)
          : [...current.sauces, sauce],
        noSauce: false,
      }
    })
  }, [])

  const setDrinkQuantity = useCallback((drink: DrinkId, quantity: number) => {
    if (drink !== 'beer') return
    const next = Math.min(MAX_DRINK_QUANTITY, Math.max(0, Math.round(quantity)))
    setDraft((current) => ({
      ...current,
      drinks: { ...current.drinks, beer: next },
    }))
    setError(null)
  }, [])

  const toggleSoftDrink = useCallback((drink: Exclude<DrinkId, 'beer'>) => {
    setDraft((current) => ({
      ...current,
      drinks: {
        ...current.drinks,
        [drink]: current.drinks[drink] > 0 ? 0 : 1,
      },
    }))
    setError(null)
  }, [])

  const chooseNoIngredients = useCallback(() => {
    setDraft((current) => ({ ...current, ingredients: [], noIngredients: true }))
  }, [])

  const chooseNoSauce = useCallback(() => {
    setDraft((current) => ({ ...current, sauces: [], noSauce: true }))
  }, [])

  const createOrder = useCallback((): PlayerOrder => {
    if (!requestId.current) requestId.current = createRequestId()
    const validated = surveyDraftSchema.parse(draft)
    const wantsBurger = validated.wantsBurger

    return {
      clientRequestId: requestId.current,
      playerName: validated.playerName,
      arrivalTime: validated.arrivalTime,
      wantsBurger,
      burgerCount: wantsBurger ? 1 : 0,
      meatType: 'beef',
      meatWeightGrams: wantsBurger ? 190 : 0,
      doneness: wantsBurger ? validated.doneness : null,
      cheese: wantsBurger ? validated.cheese : null,
      ingredients: wantsBurger ? validated.ingredients : [],
      sauces: wantsBurger ? validated.sauces : [],
      drinks: validated.drinks,
      allergies: validated.allergies,
      notes: validated.notes,
      previousOrderCode: validated.previousOrderCode,
      userAgent: navigator.userAgent.slice(0, 300),
    }
  }, [draft])

  const confirm = useCallback(async () => {
    if (isSubmitting) return
    setError(null)
    setIsSubmitting(true)
    setStep('submitting')

    try {
      const response = await submitOrder(createOrder())
      const cleanedDraft = {
        ...draft,
        playerName: draft.playerName.trim().replace(/\s+/g, ' '),
        drinks: normalizeDrinks(draft.drinks),
      }
      const stored: StoredCallUp = {
        code: response.orderCode,
        shirtNumber: response.shirtNumber,
        date: new Date().toISOString(),
        name: cleanedDraft.playerName,
        summary: formatBurgerSummary(cleanedDraft, true),
        data: cleanedDraft,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
      requestId.current = createRequestId()
      setDraft(cleanedDraft)
      setStoredCallUp(stored)
      setResult(response)
      setStep('confirmed')
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : 'No se ha podido registrar la convocatoria. Inténtalo de nuevo.',
      )
      setStep('review')
    } finally {
      setIsSubmitting(false)
    }
  }, [createOrder, draft, isSubmitting])

  const viewStored = useCallback(() => {
    if (!storedCallUp) return
    setDraft(normalizeDraft(storedCallUp.data))
    setResult({
      success: true,
      orderCode: storedCallUp.code,
      shirtNumber: storedCallUp.shirtNumber,
      message: 'Convocatoria confirmada',
    })
    setStep('confirmed')
  }, [storedCallUp])

  const modifyStored = useCallback(() => {
    if (!storedCallUp) return
    setDraft({
      ...normalizeDraft(storedCallUp.data),
      previousOrderCode: storedCallUp.code,
    })
    setResult(null)
    setError(null)
    setStep('identity')
  }, [storedCallUp])

  const startNew = useCallback(() => {
    requestId.current = createRequestId()
    setDraft({ ...INITIAL_DRAFT, drinks: { ...INITIAL_DRINKS } })
    setResult(null)
    setError(null)
    setStep('identity')
  }, [])

  const summary = useMemo(() => formatBurgerSummary(draft), [draft])

  return {
    draft,
    step,
    result,
    error,
    isSubmitting,
    storedCallUp,
    summary,
    setStep,
    setError,
    updateDraft,
    toggleIngredient,
    toggleSauce,
    setDrinkQuantity,
    toggleSoftDrink,
    chooseNoIngredients,
    chooseNoSauce,
    confirm,
    viewStored,
    modifyStored,
    startNew,
  }
}
