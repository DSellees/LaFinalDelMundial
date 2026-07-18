import { z } from 'zod'

const donenessSchema = z.enum(['rare', 'medium', 'well-done'])
const cheeseSchema = z.enum(['cheddar', 'none'])
const ingredientSchema = z.enum([
  'bacon',
  'crispy-onion',
  'lettuce',
  'tomato',
  'caramelized-onion',
])
const sauceSchema = z.enum([
  'burger',
  'mayonnaise',
  'ketchup',
  'mustard',
  'barbecue',
])
const drinkQuantitySchema = z.number().int().min(0).max(12)
const softDrinkSchema = z.union([z.literal(0), z.literal(1)])
const drinksSchema = z.object({
  beer: drinkQuantitySchema,
  coke: softDrinkSchema,
  'coke-zero': softDrinkSchema,
  'fanta-orange': softDrinkSchema,
  'fanta-lemon': softDrinkSchema,
})

const contradictoryInstruction =
  /\b(doble\s+carne|dos\s+carnes|2\s+carnes|segunda\s+carne|sin\s+carne|pollo|cerdo|vegetariana|vegana|cambiar\s+(?:el\s+)?peso|\d{3,4}\s*g(?:ramos)?)\b/i

export const surveyDraftSchema = z
  .object({
    playerName: z
      .string()
      .trim()
      .min(1, 'Escribe el nombre que aparecerá en la convocatoria.')
      .max(50, 'El nombre no puede superar los 50 caracteres.')
      .transform((value) => value.replace(/\s+/g, ' ')),
    arrivalTime: z
      .string()
      .trim()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Elige tu hora de llegada.'),
    wantsBurger: z.boolean({ error: 'Confirma tu disponibilidad para continuar.' }),
    doneness: donenessSchema.nullable(),
    cheese: cheeseSchema.nullable(),
    ingredients: z.array(ingredientSchema).max(5),
    noIngredients: z.boolean(),
    sauces: z.array(sauceSchema).max(5),
    noSauce: z.boolean(),
    drinks: drinksSchema,
    allergies: z.string().trim().max(280, 'Máximo 280 caracteres.'),
    notes: z
      .string()
      .trim()
      .max(280, 'Máximo 280 caracteres.')
      .refine(
        (value) => !contradictoryInstruction.test(value),
        'La titular es siempre una ternera de 190 g. Puedes indicar otros detalles de preparación.',
      ),
    previousOrderCode: z.string().trim().max(20).optional(),
  })
  .superRefine((data, context) => {
    if (!data.wantsBurger) return
    if (!data.doneness) {
      context.addIssue({
        code: 'custom',
        path: ['doneness'],
        message: 'Elige el punto de la carne.',
      })
    }
    if (!data.cheese) {
      context.addIssue({
        code: 'custom',
        path: ['cheese'],
        message: 'Indica si la quieres con cheddar.',
      })
    }
  })

export const playerOrderSchema = z.object({
  clientRequestId: z.string().min(12).max(80),
  playerName: z.string(),
  arrivalTime: z.string().max(10),
  wantsBurger: z.boolean(),
  burgerCount: z.union([z.literal(0), z.literal(1)]),
  meatType: z.literal('beef'),
  meatWeightGrams: z.union([z.literal(0), z.literal(190)]),
  doneness: donenessSchema.nullable(),
  cheese: cheeseSchema.nullable(),
  ingredients: z.array(ingredientSchema),
  sauces: z.array(sauceSchema),
  drinks: drinksSchema,
  allergies: z.string(),
  notes: z.string(),
  previousOrderCode: z.string().optional(),
  userAgent: z.string(),
})

export type SurveyDraftInput = z.input<typeof surveyDraftSchema>
