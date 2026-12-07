import { scaleAmount } from './amounts'

function keyOf(name) {
  return String(name ?? '').trim().toLowerCase()
}

export function formatAmount(amount, unit) {
  const left = String(amount ?? '').trim()
  const right = String(unit ?? '').trim()
  if (left && right) {
    return `${left} ${right}`
  }
  return left || right || ''
}

export function pantryCovers(pantry, ingredientName) {
  const needle = keyOf(ingredientName)
  return pantry.some((item) => keyOf(item.name) === needle)
}

export function pantryCategoryFor(pantry, name) {
  const needle = keyOf(name)
  return pantry.find((item) => keyOf(item.name) === needle)?.category || 'Inne'
}

export function buildShoppingFromPlan({
  plan,
  dishes,
  pantry,
  dates,
  servings = 2,
}) {
  const dateSet = new Set(dates)
  const needed = new Map()

  for (const entry of plan) {
    if (!dateSet.has(entry.date) || !entry.dishId || entry.status === 'skipped') {
      continue
    }
    const dish = dishes.find((item) => item.id === entry.dishId)
    if (!dish) {
      continue
    }
    const base = Math.max(1, Number(dish.baseServings) || 2)
    const factor = Math.max(1, Number(servings) || 2) / base
    for (const ingredient of dish.ingredients) {
      const key = keyOf(ingredient.name)
      if (!key || pantryCovers(pantry, ingredient.name)) {
        continue
      }
      const amount = scaleAmount(ingredient.amount, factor)
      if (!needed.has(key)) {
        needed.set(key, {
          name: ingredient.name,
          amount,
          unit: ingredient.unit,
          category: pantryCategoryFor(pantry, ingredient.name),
          source: 'plan',
          done: false,
        })
      }
    }
  }

  return [...needed.values()]
}

export function groupByCategory(items) {
  const map = new Map()
  for (const item of items) {
    const category = item.category || 'Inne'
    if (!map.has(category)) {
      map.set(category, [])
    }
    map.get(category).push(item)
  }
  return [...map.entries()]
    .map(([category, rows]) => ({
      category,
      items: rows.sort((a, b) => a.name.localeCompare(b.name, 'pl')),
    }))
    .sort((a, b) => a.category.localeCompare(b.category, 'pl'))
}

export function dishesCookableFromPantry(dishes, pantry) {
  return dishes.filter((dish) => {
    if (!dish.ingredients.length) {
      return false
    }
    return dish.ingredients.every((ingredient) => pantryCovers(pantry, ingredient.name))
  })
}
