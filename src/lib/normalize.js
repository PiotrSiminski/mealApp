import { createId } from './ids'
import { MEAL_SLOTS } from './slots'
import { todayKey } from './dates'
import { PANTRY_CATEGORIES } from './categories'

const SLOT_IDS = new Set(MEAL_SLOTS.map((slot) => slot.id))
const CATEGORY_SET = new Set(PANTRY_CATEGORIES)
const STATUS_SET = new Set(['planned', 'eaten', 'skipped'])

function asText(value, max = 80) {
  return String(value ?? '').trim().slice(0, max)
}

function asAmount(value) {
  if (value == null || value === '') {
    return ''
  }
  return String(value).trim().slice(0, 24)
}

function asPositiveInt(value, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number) || number < 1) {
    return fallback
  }
  return Math.min(20, Math.round(number))
}

function normalizeIngredient(value) {
  if (!value || typeof value !== 'object') {
    return null
  }
  const name = asText(value.name, 60)
  if (!name) {
    return null
  }
  return {
    id: asText(value.id, 64) || createId(),
    name,
    amount: asAmount(value.amount),
    unit: asText(value.unit, 16),
  }
}

function normalizeDish(value) {
  if (!value || typeof value !== 'object') {
    return null
  }
  const name = asText(value.name, 60)
  if (!name) {
    return null
  }
  const slots = Array.isArray(value.slots)
    ? value.slots.filter((slot) => SLOT_IDS.has(slot))
    : []
  const prepMinutes = Number(value.prepMinutes)
  return {
    id: asText(value.id, 64) || createId(),
    name,
    note: asText(value.note, 160),
    slots: slots.length ? slots : ['lunch'],
    ingredients: Array.isArray(value.ingredients)
      ? value.ingredients.map(normalizeIngredient).filter(Boolean)
      : [],
    prepMinutes: Number.isFinite(prepMinutes) && prepMinutes > 0
      ? Math.min(600, Math.round(prepMinutes))
      : 0,
    favorite: Boolean(value.favorite),
    baseServings: asPositiveInt(value.baseServings, 2),
    variantOf: asText(value.variantOf, 64) || null,
    icon: asText(value.icon, 8) || '🍽️',
  }
}

function normalizePlanEntry(value) {
  if (!value || typeof value !== 'object') {
    return null
  }
  const date = typeof value.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.date)
    ? value.date
    : null
  const slot = SLOT_IDS.has(value.slot) ? value.slot : null
  if (!date || !slot) {
    return null
  }
  const title = asText(value.title, 60)
  const dishId = asText(value.dishId, 64)
  if (!title && !dishId) {
    return null
  }
  const status = STATUS_SET.has(value.status) ? value.status : 'planned'
  return {
    id: asText(value.id, 64) || createId(),
    date,
    slot,
    dishId: dishId || null,
    title,
    note: asText(value.note, 120),
    status,
  }
}

function normalizePantryItem(value) {
  if (!value || typeof value !== 'object') {
    return null
  }
  const name = asText(value.name, 60)
  if (!name) {
    return null
  }
  const category = asText(value.category, 32)
  return {
    id: asText(value.id, 64) || createId(),
    name,
    amount: asAmount(value.amount),
    unit: asText(value.unit, 16),
    category: CATEGORY_SET.has(category) ? category : (category || 'Inne'),
    lowAt: asAmount(value.lowAt),
  }
}

function normalizeShoppingItem(value) {
  if (!value || typeof value !== 'object') {
    return null
  }
  const name = asText(value.name, 60)
  if (!name) {
    return null
  }
  const category = asText(value.category, 32)
  return {
    id: asText(value.id, 64) || createId(),
    name,
    amount: asAmount(value.amount),
    unit: asText(value.unit, 16),
    category: CATEGORY_SET.has(category) ? category : (category || 'Inne'),
    done: Boolean(value.done),
    source: value.source === 'plan' ? 'plan' : 'manual',
  }
}

function normalizeSettings(value) {
  const raw = value && typeof value === 'object' ? value : {}
  return {
    servings: asPositiveInt(raw.servings, 2),
    reminders: raw.reminders == null ? true : Boolean(raw.reminders),
  }
}

export function createSampleState() {
  const oatmealId = createId()
  const pastaId = createId()
  const omeletteId = createId()
  const yogurtId = createId()
  const today = todayKey()

  return {
    dishes: [
      {
        id: oatmealId,
        name: 'Owsianka z owocami',
        note: 'Banany i borówki',
        slots: ['breakfast'],
        ingredients: [
          { id: createId(), name: 'Płatki owsiane', amount: '60', unit: 'g' },
          { id: createId(), name: 'Mleko', amount: '200', unit: 'ml' },
          { id: createId(), name: 'Banan', amount: '1', unit: 'szt.' },
        ],
        prepMinutes: 10,
        favorite: true,
        baseServings: 1,
        variantOf: null,
        icon: '🥣',
      },
      {
        id: pastaId,
        name: 'Makaron z pesto',
        note: '',
        slots: ['lunch', 'dinner'],
        ingredients: [
          { id: createId(), name: 'Makaron', amount: '120', unit: 'g' },
          { id: createId(), name: 'Pesto', amount: '2', unit: 'łyżki' },
          { id: createId(), name: 'Parmezan', amount: '20', unit: 'g' },
        ],
        prepMinutes: 20,
        favorite: false,
        baseServings: 2,
        variantOf: null,
        icon: '🍝',
      },
      {
        id: omeletteId,
        name: 'Omlet warzywny',
        note: '',
        slots: ['breakfast', 'dinner'],
        ingredients: [
          { id: createId(), name: 'Jajka', amount: '3', unit: 'szt.' },
          { id: createId(), name: 'Papryka', amount: '0.5', unit: 'szt.' },
          { id: createId(), name: 'Szpinak', amount: '1', unit: 'garść' },
        ],
        prepMinutes: 15,
        favorite: false,
        baseServings: 1,
        variantOf: null,
        icon: '🍳',
      },
      {
        id: yogurtId,
        name: 'Jogurt z orzechami',
        note: '',
        slots: ['snack'],
        ingredients: [
          { id: createId(), name: 'Jogurt naturalny', amount: '150', unit: 'g' },
          { id: createId(), name: 'Orzechy', amount: '20', unit: 'g' },
        ],
        prepMinutes: 3,
        favorite: true,
        baseServings: 1,
        variantOf: null,
        icon: '🥛',
      },
    ],
    plan: [
      {
        id: createId(), date: today, slot: 'breakfast', dishId: oatmealId,
        title: '', note: '', status: 'planned',
      },
      {
        id: createId(), date: today, slot: 'lunch', dishId: pastaId,
        title: '', note: '', status: 'planned',
      },
      {
        id: createId(), date: today, slot: 'snack', dishId: yogurtId,
        title: '', note: '', status: 'planned',
      },
    ],
    pantry: [
      {
        id: createId(), name: 'Płatki owsiane', amount: '400', unit: 'g',
        category: 'Sypkie', lowAt: '100',
      },
      {
        id: createId(), name: 'Mleko', amount: '1', unit: 'l',
        category: 'Nabiał', lowAt: '1',
      },
      {
        id: createId(), name: 'Jajka', amount: '6', unit: 'szt.',
        category: 'Nabiał', lowAt: '2',
      },
      {
        id: createId(), name: 'Makaron', amount: '500', unit: 'g',
        category: 'Sypkie', lowAt: '100',
      },
      {
        id: createId(), name: 'Oliwa', amount: '1', unit: 'but.',
        category: 'Inne', lowAt: '',
      },
    ],
    shopping: [
      {
        id: createId(), name: 'Banan', amount: '4', unit: 'szt.',
        category: 'Owoce', done: false, source: 'manual',
      },
      {
        id: createId(), name: 'Pesto', amount: '1', unit: 'słoik',
        category: 'Inne', done: false, source: 'manual',
      },
    ],
    settings: {
      servings: 2,
      reminders: true,
    },
  }
}

export function emptyState() {
  return {
    dishes: [],
    plan: [],
    pantry: [],
    shopping: [],
    settings: {
      servings: 2,
      reminders: true,
    },
  }
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== 'object') {
    return createSampleState()
  }
  return {
    dishes: Array.isArray(raw.dishes) ? raw.dishes.map(normalizeDish).filter(Boolean) : [],
    plan: Array.isArray(raw.plan) ? raw.plan.map(normalizePlanEntry).filter(Boolean) : [],
    pantry: Array.isArray(raw.pantry) ? raw.pantry.map(normalizePantryItem).filter(Boolean) : [],
    shopping: Array.isArray(raw.shopping)
      ? raw.shopping.map(normalizeShoppingItem).filter(Boolean)
      : [],
    settings: normalizeSettings(raw.settings),
  }
}
