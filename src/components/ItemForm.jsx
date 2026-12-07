import { useState } from 'react'
import { PANTRY_CATEGORIES } from '../lib/categories'
import Field from './Field'
import Sheet from './Sheet'

const FORM_ID = 'item-form'

export default function ItemForm({
  title,
  initial,
  showCategory = false,
  showLowAt = false,
  onClose,
  onSubmit,
  onDelete,
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [amount, setAmount] = useState(initial?.amount ?? '')
  const [unit, setUnit] = useState(initial?.unit ?? '')
  const [category, setCategory] = useState(initial?.category ?? 'Inne')
  const [lowAt, setLowAt] = useState(initial?.lowAt ?? '')

  function handleSubmit(event) {
    event.preventDefault()
    if (!name.trim()) {
      return
    }
    onSubmit({
      id: initial?.id,
      name,
      amount,
      unit,
      category,
      lowAt,
      done: initial?.done ?? false,
      source: initial?.source ?? 'manual',
    })
  }

  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={(
        <>
          <button type="submit" form={FORM_ID} className="button primary">Zapisz</button>
          {initial ? (
            <button type="button" className="button danger" onClick={onDelete}>Usuń</button>
          ) : null}
        </>
      )}
    >
      <form id={FORM_ID} onSubmit={handleSubmit}>
        <Field label="Nazwa">
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </Field>
        <div className="split-fields">
          <Field label="Ilość">
            <input value={amount} onChange={(event) => setAmount(event.target.value)} />
          </Field>
          <Field label="Jednostka">
            <input
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="g, ml, szt."
            />
          </Field>
        </div>
        {showCategory ? (
          <Field label="Kategoria">
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {PANTRY_CATEGORIES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </Field>
        ) : null}
        {showLowAt ? (
          <Field label="Alert przy ilości">
            <input
              value={lowAt}
              onChange={(event) => setLowAt(event.target.value)}
              placeholder="np. 2 — wtedy pokażę ostrzeżenie"
            />
          </Field>
        ) : null}
      </form>
    </Sheet>
  )
}
