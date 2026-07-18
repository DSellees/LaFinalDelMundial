import type {
  BurgerIngredient,
  DrinkId,
  DrinkQuantities,
  MeatDoneness,
  Sauce,
  SurveyDraft,
} from './types'

export const STORAGE_KEY = 'burger-world-cup-order'
export const MAX_DRINK_QUANTITY = 12

export const ARRIVAL_TIMES = [
  '18:00',
  '18:30',
  '19:00',
  '19:30',
  '20:00',
  '20:30',
  '21:00',
] as const

export const INITIAL_DRINKS: DrinkQuantities = {
  beer: 0,
  coke: 0,
  'coke-zero': 0,
  'fanta-orange': 0,
  'fanta-lemon': 0,
}

export const INITIAL_DRAFT: SurveyDraft = {
  playerName: '',
  arrivalTime: '',
  wantsBurger: null,
  doneness: null,
  cheese: null,
  ingredients: [],
  noIngredients: false,
  sauces: [],
  noSauce: false,
  drinks: { ...INITIAL_DRINKS },
  allergies: '',
  notes: '',
}

export type SoftDrinkId = Exclude<DrinkId, 'beer'>

export const DRINKS: ReadonlyArray<{ id: DrinkId; name: string }> = [
  { id: 'beer', name: 'Cerveza' },
  { id: 'coke', name: 'Coca-Cola' },
  { id: 'coke-zero', name: 'Coca-Cola Zero' },
  { id: 'fanta-orange', name: 'Fanta naranja' },
  { id: 'fanta-lemon', name: 'Fanta limón' },
]

export const SOFT_DRINKS: ReadonlyArray<{ id: SoftDrinkId; name: string }> = [
  { id: 'coke', name: 'Coca-Cola' },
  { id: 'coke-zero', name: 'Coca-Cola Zero' },
  { id: 'fanta-orange', name: 'Fanta naranja' },
  { id: 'fanta-lemon', name: 'Fanta limón' },
]

export const INGREDIENTS: ReadonlyArray<{
  id: BurgerIngredient
  name: string
  shortName: string
  visual: string
}> = [
  { id: 'bacon', name: 'Bacon', shortName: 'Bacon', visual: 'bacon' },
  { id: 'crispy-onion', name: 'Cebolla crispy', shortName: 'Cebolla crispy', visual: 'crispy' },
  { id: 'lettuce', name: 'Lechuga', shortName: 'Lechuga', visual: 'lettuce' },
  { id: 'tomato', name: 'Tomate', shortName: 'Tomate', visual: 'tomato' },
  {
    id: 'caramelized-onion',
    name: 'Cebolla caramelizada',
    shortName: 'Cebolla caramelizada',
    visual: 'caramelized',
  },
]

export const SAUCES: ReadonlyArray<{ id: Sauce; name: string; color: string }> = [
  { id: 'burger', name: 'Salsa burger', color: '#e2a044' },
  { id: 'mayonnaise', name: 'Mayonesa', color: '#fff2c7' },
  { id: 'ketchup', name: 'Kétchup', color: '#e63026' },
  { id: 'mustard', name: 'Mostaza', color: '#f0bf24' },
  { id: 'barbecue', name: 'Barbacoa', color: '#692a1f' },
]

export const DONENESS: ReadonlyArray<{
  id: MeatDoneness
  name: string
  description: string
  temperature: string
}> = [
  {
    id: 'rare',
    name: 'Poco hecha',
    description: 'Centro jugoso y marcado de brasa.',
    temperature: 'Jugosa',
  },
  {
    id: 'medium',
    name: 'Al punto',
    description: 'Equilibrio entre jugosidad y brasa.',
    temperature: 'Equilibrada',
  },
  {
    id: 'well-done',
    name: 'Hecha',
    description: 'Bien cocinada, con sabor intenso a brasa.',
    temperature: 'Bien marcada',
  },
]

export const PROGRESS_STEPS = [
  { id: 'identity', label: 'Jugador' },
  { id: 'availability', label: 'Disponibilidad' },
  { id: 'doneness', label: 'Punto' },
  { id: 'ingredients', label: 'Alineación' },
  { id: 'drinks', label: 'Bebidas' },
  { id: 'instructions', label: 'Instrucciones' },
  { id: 'review', label: 'Confirmación' },
] as const

export const DONENESS_LABELS: Record<MeatDoneness, string> = {
  rare: 'Poco hecha',
  medium: 'Al punto',
  'well-done': 'Hecha',
}

export const INGREDIENT_LABELS = Object.fromEntries(
  INGREDIENTS.map((item) => [item.id, item.name]),
) as Record<BurgerIngredient, string>

export const SAUCE_LABELS = Object.fromEntries(
  SAUCES.map((item) => [item.id, item.name]),
) as Record<Sauce, string>

export const DRINK_LABELS = Object.fromEntries(
  DRINKS.map((item) => [item.id, item.name]),
) as Record<DrinkId, string>

