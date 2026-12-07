import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { mergeAmounts } from '../lib/amounts'
import { createId } from '../lib/ids'
import { createSampleState, emptyState, normalizeState } from '../lib/normalize'
import { consumePlanEntry, restorePlanEntry } from '../lib/pantryFlow'
import { loadState, saveState } from '../lib/storage'
import { buildShoppingFromPlan } from '../lib/shopping'

const KitchenContext = createContext(null)

function upsertPantryList(pantry, item) {
  const key = item.name.trim().toLowerCase()
  const index = pantry.findIndex((row) => row.name.trim().toLowerCase() === key)
  if (index >= 0) {
    const next = [...pantry]
    next[index] = {
      ...next[index],
      amount: mergeAmounts(next[index].amount, item.amount),
      unit: item.unit || next[index].unit,
      category: item.category || next[index].category,
    }
    return next
  }
  return [{
    id: createId(),
    name: item.name,
    amount: item.amount,
    unit: item.unit || '',
    category: item.category || 'Inne',
    lowAt: '',
  }, ...pantry]
}

export function KitchenProvider({ children }) {
  const [state, setState] = useState(() => loadState())

  useEffect(() => {
    saveState(state)
  }, [state])

  const api = useMemo(() => ({
    ...state,
    upsertDish(input) {
      setState((current) => {
        const dish = {
          id: input.id || createId(),
          name: input.name.trim(),
          note: (input.note ?? '').trim(),
          slots: input.slots?.length ? input.slots : ['lunch'],
          ingredients: (input.ingredients ?? [])
            .filter((item) => item.name?.trim())
            .map((item) => ({
              id: item.id || createId(),
              name: item.name.trim(),
              amount: String(item.amount ?? '').trim(),
              unit: String(item.unit ?? '').trim(),
            })),
          prepMinutes: Math.max(0, Number(input.prepMinutes) || 0),
          favorite: Boolean(input.favorite),
          baseServings: Math.max(1, Number(input.baseServings) || 2),
          variantOf: input.variantOf || null,
          icon: (input.icon || '🍽️').trim().slice(0, 8) || '🍽️',
        }
        const exists = current.dishes.some((item) => item.id === dish.id)
        return {
          ...current,
          dishes: exists
            ? current.dishes.map((item) => (item.id === dish.id ? dish : item))
            : [dish, ...current.dishes],
        }
      })
    },
    deleteDish(id) {
      setState((current) => ({
        ...current,
        dishes: current.dishes.filter((item) => item.id !== id && item.variantOf !== id),
        plan: current.plan.map((entry) => (
          entry.dishId === id
            ? { ...entry, dishId: null, title: entry.title || 'Usunięte danie' }
            : entry
        )),
      }))
    },
    toggleFavorite(id) {
      setState((current) => ({
        ...current,
        dishes: current.dishes.map((dish) => (
          dish.id === id ? { ...dish, favorite: !dish.favorite } : dish
        )),
      }))
    },
    duplicateDishVariant(id) {
      setState((current) => {
        const source = current.dishes.find((dish) => dish.id === id)
        if (!source) {
          return current
        }
        const copy = {
          ...source,
          id: createId(),
          name: `${source.name} (wariant)`,
          favorite: false,
          variantOf: source.variantOf || source.id,
          ingredients: source.ingredients.map((item) => ({ ...item, id: createId() })),
        }
        return { ...current, dishes: [copy, ...current.dishes] }
      })
    },
    setPlanEntry({ date, slot, dishId = null, title = '', note = '', status = 'planned' }) {
      setState((current) => {
        const rest = current.plan.filter((entry) => !(entry.date === date && entry.slot === slot))
        const cleanTitle = title.trim()
        if (!dishId && !cleanTitle) {
          return { ...current, plan: rest }
        }
        return {
          ...current,
          plan: [
            ...rest,
            {
              id: createId(),
              date,
              slot,
              dishId,
              title: cleanTitle,
              note: note.trim(),
              status: status === 'eaten' || status === 'skipped' ? status : 'planned',
            },
          ],
        }
      })
    },
    setPlanStatus(date, slot, status) {
      setState((current) => {
        const entry = current.plan.find((item) => item.date === date && item.slot === slot)
        if (!entry || entry.status === status) {
          return current
        }
        let pantry = current.pantry
        if (entry.status !== 'eaten' && status === 'eaten') {
          pantry = consumePlanEntry(pantry, entry, current.dishes, current.settings.servings)
        }
        if (entry.status === 'eaten' && status !== 'eaten') {
          pantry = restorePlanEntry(pantry, entry, current.dishes, current.settings.servings)
        }
        return {
          ...current,
          pantry,
          plan: current.plan.map((item) => (
            item.date === date && item.slot === slot
              ? { ...item, status }
              : item
          )),
        }
      })
    },
    clearPlanEntry(date, slot) {
      setState((current) => ({
        ...current,
        plan: current.plan.filter((entry) => !(entry.date === date && entry.slot === slot)),
      }))
    },
    copyDay(fromDate, toDate) {
      setState((current) => {
        const source = current.plan.filter((entry) => entry.date === fromDate)
        const rest = current.plan.filter((entry) => entry.date !== toDate)
        const copied = source.map((entry) => ({
          ...entry,
          id: createId(),
          date: toDate,
          status: 'planned',
        }))
        return { ...current, plan: [...rest, ...copied] }
      })
    },
    copyWeek(fromDates, toDates) {
      setState((current) => {
        const targets = new Set(toDates)
        const rest = current.plan.filter((entry) => !targets.has(entry.date))
        const copied = []
        fromDates.forEach((fromDate, index) => {
          const toDate = toDates[index]
          if (!toDate) {
            return
          }
          for (const entry of current.plan.filter((item) => item.date === fromDate)) {
            copied.push({
              ...entry,
              id: createId(),
              date: toDate,
              status: 'planned',
            })
          }
        })
        return { ...current, plan: [...rest, ...copied] }
      })
    },
    upsertPantryItem(input) {
      setState((current) => {
        const item = {
          id: input.id || createId(),
          name: input.name.trim(),
          amount: String(input.amount ?? '').trim(),
          unit: String(input.unit ?? '').trim(),
          category: (input.category || 'Inne').trim() || 'Inne',
          lowAt: String(input.lowAt ?? '').trim(),
        }
        const exists = current.pantry.some((row) => row.id === item.id)
        return {
          ...current,
          pantry: exists
            ? current.pantry.map((row) => (row.id === item.id ? item : row))
            : [item, ...current.pantry],
        }
      })
    },
    deletePantryItem(id) {
      setState((current) => ({
        ...current,
        pantry: current.pantry.filter((item) => item.id !== id),
      }))
    },
    upsertShoppingItem(input) {
      setState((current) => {
        const item = {
          id: input.id || createId(),
          name: input.name.trim(),
          amount: String(input.amount ?? '').trim(),
          unit: String(input.unit ?? '').trim(),
          category: (input.category || 'Inne').trim() || 'Inne',
          done: Boolean(input.done),
          source: input.source === 'plan' ? 'plan' : 'manual',
        }
        const exists = current.shopping.some((row) => row.id === item.id)
        return {
          ...current,
          shopping: exists
            ? current.shopping.map((row) => (row.id === item.id ? item : row))
            : [item, ...current.shopping],
        }
      })
    },
    toggleShoppingItem(id) {
      setState((current) => {
        const target = current.shopping.find((item) => item.id === id)
        if (!target) {
          return current
        }
        const becomingDone = !target.done
        const shopping = current.shopping.map((item) => (
          item.id === id ? { ...item, done: becomingDone } : item
        ))
        if (!becomingDone) {
          return { ...current, shopping }
        }
        return {
          ...current,
          shopping,
          pantry: upsertPantryList(current.pantry, target),
        }
      })
    },
    deleteShoppingItem(id) {
      setState((current) => ({
        ...current,
        shopping: current.shopping.filter((item) => item.id !== id),
      }))
    },
    clearDoneShopping() {
      setState((current) => ({
        ...current,
        shopping: current.shopping.filter((item) => !item.done),
      }))
    },
    generateShopping(dates) {
      setState((current) => {
        const generated = buildShoppingFromPlan({
          plan: current.plan,
          dishes: current.dishes,
          pantry: current.pantry,
          dates,
          servings: current.settings.servings,
        })
        const existingKeys = new Set(
          current.shopping
            .filter((item) => !item.done)
            .map((item) => item.name.trim().toLowerCase()),
        )
        const additions = generated
          .filter((item) => !existingKeys.has(item.name.trim().toLowerCase()))
          .map((item) => ({ ...item, id: createId() }))
        return {
          ...current,
          shopping: [...additions, ...current.shopping],
        }
      })
    },
    moveBoughtToPantry() {
      setState((current) => {
        const bought = current.shopping.filter((item) => item.done)
        if (!bought.length) {
          return current
        }
        let pantry = [...current.pantry]
        for (const item of bought) {
          pantry = upsertPantryList(pantry, item)
        }
        return {
          ...current,
          pantry,
          shopping: current.shopping.filter((item) => !item.done),
        }
      })
    },
    updateSettings(patch) {
      setState((current) => ({
        ...current,
        settings: {
          ...current.settings,
          ...patch,
          servings: Math.max(1, Number(patch.servings ?? current.settings.servings) || 2),
        },
      }))
    },
    exportState() {
      return JSON.stringify(state, null, 2)
    },
    importState(raw) {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw
      setState(normalizeState(parsed))
    },
    resetSample() {
      setState(createSampleState())
    },
    clearAll() {
      setState(emptyState())
    },
  }), [state])

  return (
    <KitchenContext.Provider value={api}>
      {children}
    </KitchenContext.Provider>
  )
}

export function useKitchen() {
  const value = useContext(KitchenContext)
  if (!value) {
    throw new Error('useKitchen must be used inside KitchenProvider')
  }
  return value
}
