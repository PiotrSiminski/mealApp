import { useState } from 'react'
import { createId } from '../lib/ids'
import { MEAL_SLOTS } from '../lib/slots'
import Field from './Field'
import Sheet from './Sheet'

const FORM_ID = 'dish-form'

function emptyIngredient() {
  return { id: createId(), name: '', amount: '', unit: '' }
}

export default function DishForm({ initial, onClose, onSubmit, onDelete, onVariant }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [note, setNote] = useState(initial?.note ?? '')
  const [slots, setSlots] = useState(initial?.slots ?? ['lunch'])
  const [ingredients, setIngredients] = useState(
    initial?.ingredients?.length ? initial.ingredients : [emptyIngredient()],
  )
  const [prepMinutes, setPrepMinutes] = useState(initial?.prepMinutes ? String(initial.prepMinutes) : '')
  const [baseServings, setBaseServings] = useState(String(initial?.baseServings || 2))
  const [favorite, setFavorite] = useState(Boolean(initial?.favorite))
  const [icon, setIcon] = useState(initial?.icon || '🍽️')

  function toggleSlot(slotId) {
    setSlots((current) => (
      current.includes(slotId)
        ? current.filter((item) => item !== slotId)
        : [...current, slotId]
    ))
  }

  function updateIngredient(id, patch) {
    setIngredients((current) => current.map((item) => (
      item.id === id ? { ...item, ...patch } : item
    )))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) {
      return
    }
    onSubmit({
      id: initial?.id,
      name,
      note,
      slots: slots.length ? slots : ['lunch'],
      ingredients,
      prepMinutes: Number(prepMinutes) || 0,
      baseServings: Number(baseServings) || 2,
      favorite,
      icon,
      variantOf: initial?.variantOf || null,
    })
  }

  return (
    <Sheet
      title={initial ? 'Edytuj danie' : 'Nowe danie'}
      onClose={onClose}
      footer={(
        <>
          <button type="submit" form={FORM_ID} className="button primary">Zapisz</button>
          {initial && onVariant ? (
            <button type="button" className="button ghost" onClick={onVariant}>
              Utwórz wariant
            </button>
          ) : null}
          {initial ? (
            <button type="button" className="button danger" onClick={onDelete}>Usuń</button>
          ) : null}
        </>
      )}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <div className="split-fields">
          <Field label="Ikona">
            <input value={icon} onChange={(event) => setIcon(event.target.value)} maxLength={4} />
          </Field>
          <Field label="Ulubione">
            <button
              type="button"
              className={favorite ? 'chip active full' : 'chip full'}
              onClick={() => setFavorite((value) => !value)}
            >
              {favorite ? '★ Tak' : '☆ Nie'}
            </button>
          </Field>
        </div>
        <Field label="Nazwa">
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </Field>
        <Field label="Notatka">
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Opcjonalnie" />
        </Field>
        <div className="split-fields">
          <Field label="Czas (min)">
            <input
              inputMode="numeric"
              value={prepMinutes}
              onChange={(event) => setPrepMinutes(event.target.value)}
              placeholder="np. 20"
            />
          </Field>
          <Field label="Porcje bazowe">
            <input
              inputMode="numeric"
              value={baseServings}
              onChange={(event) => setBaseServings(event.target.value)}
            />
          </Field>
        </div>
        <div className="field">
          <span>Pasuje do</span>
          <div className="chip-row">
            {MEAL_SLOTS.map((slot) => (
              <button
                key={slot.id}
                type="button"
                className={slots.includes(slot.id) ? 'chip active' : 'chip'}
                onClick={() => toggleSlot(slot.id)}
              >
                {slot.label}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span>Składniki</span>
          <div className="ingredient-list">
            {ingredients.map((item) => (
              <div key={item.id} className="ingredient-row">
                <input
                  value={item.name}
                  placeholder="Produkt"
                  onChange={(event) => updateIngredient(item.id, { name: event.target.value })}
                />
                <input
                  value={item.amount}
                  placeholder="Ilość"
                  onChange={(event) => updateIngredient(item.id, { amount: event.target.value })}
                />
                <input
                  value={item.unit}
                  placeholder="Jedn."
                  onChange={(event) => updateIngredient(item.id, { unit: event.target.value })}
                />
              </div>
            ))}
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => setIngredients((current) => [...current, emptyIngredient()])}
          >
            Dodaj składnik
          </button>
        </div>
      </form>
    </Sheet>
  )
}
