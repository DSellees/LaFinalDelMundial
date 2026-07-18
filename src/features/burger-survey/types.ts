export type MeatDoneness = 'rare' | 'medium' | 'well-done'
export type CheeseChoice = 'cheddar' | 'none'

export type BurgerIngredient =
  | 'bacon'
  | 'crispy-onion'
  | 'lettuce'
  | 'tomato'
  | 'caramelized-onion'

export type Sauce =
  | 'burger'
  | 'mayonnaise'
  | 'ketchup'
  | 'mustard'
  | 'barbecue'

export type DrinkId =
  | 'beer'
  | 'coke'
  | 'coke-zero'
  | 'fanta-orange'
  | 'fanta-lemon'

export type DrinkQuantities = Record<DrinkId, number>

export interface SurveyDraft {
  playerName: string
  arrivalTime: string
  wantsBurger: boolean | null
  doneness: MeatDoneness | null
  cheese: CheeseChoice | null
  ingredients: BurgerIngredient[]
  noIngredients: boolean
  sauces: Sauce[]
  noSauce: boolean
  drinks: DrinkQuantities
  allergies: string
  notes: string
  previousOrderCode?: string
}

export interface PlayerOrder {
  clientRequestId: string
  playerName: string
  arrivalTime: string
  wantsBurger: boolean
  burgerCount: 0 | 1
  meatType: 'beef'
  meatWeightGrams: 0 | 190
  doneness: MeatDoneness | null
  cheese: CheeseChoice | null
  ingredients: BurgerIngredient[]
  sauces: Sauce[]
  drinks: DrinkQuantities
  allergies: string
  notes: string
  previousOrderCode?: string
  userAgent: string
}

export interface OrderResponse {
  success: true
  orderCode: string
  shirtNumber: number
  message: string
}

export interface StoredCallUp {
  code: string
  shirtNumber: number
  date: string
  name: string
  summary: string
  data: SurveyDraft
}

export type SurveyStep =
  | 'welcome'
  | 'identity'
  | 'availability'
  | 'desconvocado'
  | 'starter'
  | 'doneness'
  | 'cheese'
  | 'ingredients'
  | 'sauces'
  | 'drinks'
  | 'instructions'
  | 'review'
  | 'submitting'
  | 'confirmed'
