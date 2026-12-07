import { useMemo, useState } from 'react'
import { useKitchen } from '../context/KitchenContext'
import { formatAmount } from '../lib/shopping'
import { slotLabel } from '../lib/slots'
import Field from './Field'
import Sheet from './Sheet'

const FORM_ID = 'plan-slot-form'

export default function PlanSlotSheet({ date, slot, entry: initialEntry, onClose }) {
  const { dishes, plan, setPlanEntry, clearPlanEntry, setPlanStatus } = useKitchen()
  const entry = plan.find((item) => item.date === date && item.slot === slot) ?? initialEntry
  const [mode, setMode] = useState(initialEntry?.dishId ? 'dish' : initialEntry?.title ? 'custom' : 'dish')
  const [dishId, setDishId] = useState(initialEntry?.dishId ?? '')
  const [title, setTitle] = useState(initialEntry?.title ?? '')
  const [note, setNote] = useState(initialEntry?.note ?? '')

  const options = useMemo(() => {
    const preferred = dishes.filter((dish) => dish.slots.includes(slot))
    const rest = dishes.filter((dish) => !dish.slots.includes(slot))
    return [...preferred, ...rest].sort((a, b) => {
      if (a.favorite !== b.favorite) {
        return a.favorite ? -1 : 1
      }
      return a.name.localeCompare(b.name, 'pl')
    })
  }, [dishes, slot])

  const selectedDish = useMemo(
    () => (mode === 'dish' && dishId ? dishes.find((dish) => dish.id === dishId) : null),
    [mode, dishId, dishes],
  )

  function handleSave(event) {
    event.preventDefault()
    if (mode === 'dish') {
      if (!dishId) {
        return
      }
      setPlanEntry({
        date,
        slot,
        dishId,
        title: '',
        note,
        status: entry?.status || 'planned',
      })
    } else {
      if (!title.trim()) {
        return
      }
      setPlanEntry({
        date,
        slot,
        dishId: null,
        title,
        note,
        status: entry?.status || 'planned',
      })
    }
    onClose()
  }

  return (
    <Sheet
      title={slotLabel(slot)}
      onClose={onClose}
      footer={(
        <>
          <button type="submit" form={FORM_ID} className="button primary">Zapisz</button>
          {entry ? (
            <button
              type="button"
              className="button ghost"
              onClick={() => {
                clearPlanEntry(date, slot)
                onClose()
              }}
            >
              Wyczyść slot
            </button>
          ) : null}
        </>
      )}
    >
      <form id={FORM_ID} onSubmit={handleSave}>
        <div className="kind-toggle" role="group" aria-label="Typ wpisu">
          <button type="button" className={mode === 'dish' ? 'active' : ''} onClick={() => setMode('dish')}>
            Z listy dań
          </button>
          <button type="button" className={mode === 'custom' ? 'active' : ''} onClick={() => setMode('custom')}>
            Własny tekst
          </button>
        </div>
        {mode === 'dish' ? (
          <>
            <Field label="Danie">
              <select value={dishId} onChange={(event) => setDishId(event.target.value)} required>
                <option value="">Wybierz danie</option>
                {options.map((dish) => (
                  <option key={dish.id} value={dish.id}>
                    {dish.favorite ? '★ ' : ''}{dish.name}
                  </option>
                ))}
              </select>
            </Field>
            {selectedDish?.ingredients?.length ? (
              <div className="slot-ingredients">
                <span>Składniki</span>
                <ul>
                  {selectedDish.ingredients.map((item) => (
                    <li key={item.id}>
                      <span>{item.name}</span>
                      <span>{formatAmount(item.amount, item.unit) || '—'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        ) : (
          <Field label="Co jemy">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Np. zupa u mamy"
              required
            />
          </Field>
        )}
        <Field label="Notatka">
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Opcjonalnie" />
        </Field>
        {entry ? (
          <div className="field">
            <span>Status</span>
            <div className="chip-row">
              {[
                ['planned', 'Zaplanowane'],
                ['eaten', 'Zjedzone'],
                ['skipped', 'Pominięte'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={entry.status === value ? 'chip active' : 'chip'}
                  onClick={() => setPlanStatus(date, slot, value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </form>
    </Sheet>
  )
}
