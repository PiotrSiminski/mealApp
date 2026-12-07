import { mergeAmounts, scaleAmount, subtractAmount } from './amounts'

function keyOf(name) {
  return String(name ?? '').trim().toLowerCase()
}

function scaledIngredients(entry, dishes, servings) {
  if (!entry?.dishId) {
    return []
  }
  const dish = dishes.find((item) => item.id === entry.dishId)
  if (!dish) {
    return []
  }
  const base = Math.max(1, Number(dish.baseServings) || 2)
  const factor = Math.max(1, Number(servings) || 2) / base
  return dish.ingredients.map((ingredient) => ({
    name: ingredient.name,
    amount: scaleAmount(ingredient.amount, factor),
    unit: ingredient.unit,
  }))
}

function applyToPantry(pantry, ingredients, mode) {
  let next = [...pantry]
  for (const ingredient of ingredients) {
    const key = keyOf(ingredient.name)
    if (!key) {
      continue
    }
    const index = next.findIndex((row) => keyOf(row.name) === key)
    if (index < 0) {
      continue
    }
    const current = next[index]
    next[index] = {
      ...current,
      amount: mode === 'consume'
        ? subtractAmount(current.amount, ingredient.amount)
        : mergeAmounts(current.amount, ingredient.amount),
      unit: current.unit || ingredient.unit || '',
    }
  }
  return next
}

export function consumePlanEntry(pantry, entry, dishes, servings) {
  return applyToPantry(pantry, scaledIngredients(entry, dishes, servings), 'consume')
}

export function restorePlanEntry(pantry, entry, dishes, servings) {
  return applyToPantry(pantry, scaledIngredients(entry, dishes, servings), 'restore')
}
