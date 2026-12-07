import { useMemo, useState } from 'react'
import DishForm from '../components/DishForm'
import { useKitchen } from '../context/KitchenContext'
import { formatAmount, dishesCookableFromPantry } from '../lib/shopping'
import { slotLabel } from '../lib/slots'

export default function Dishes() {
  const { dishes, pantry, upsertDish, deleteDish, duplicateDishVariant, toggleFavorite } = useKitchen()
  const [editor, setEditor] = useState(null)
  const [query, setQuery] = useState('')
  const [onlyPantry, setOnlyPantry] = useState(false)
  const [onlyFavorites, setOnlyFavorites] = useState(false)

  const cookableIds = useMemo(
    () => new Set(dishesCookableFromPantry(dishes, pantry).map((dish) => dish.id)),
    [dishes, pantry],
  )

  const sorted = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return [...dishes]
      .filter((dish) => {
        if (onlyFavorites && !dish.favorite) {
          return false
        }
        if (onlyPantry && !cookableIds.has(dish.id)) {
          return false
        }
        if (!needle) {
          return true
        }
        if (dish.name.toLowerCase().includes(needle)) {
          return true
        }
        return dish.ingredients.some((item) => item.name.toLowerCase().includes(needle))
      })
      .sort((left, right) => {
        if (left.favorite !== right.favorite) {
          return left.favorite ? -1 : 1
        }
        return left.name.localeCompare(right.name, 'pl')
      })
  }, [dishes, query, onlyFavorites, onlyPantry, cookableIds])

  return (
    <section className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">Biblioteka</p>
          <h1>Dania</h1>
        </div>
        <button type="button" className="button compact" onClick={() => setEditor({ dish: null })}>
          Dodaj
        </button>
      </header>
      <p className="lead">Przepisy, warianty i to, co da się ugotować ze spiżarni.</p>

      <input
        className="search-input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Szukaj dania albo składnika"
      />
      <div className="chip-row filter-row">
        <button
          type="button"
          className={onlyFavorites ? 'chip active' : 'chip'}
          onClick={() => setOnlyFavorites((value) => !value)}
        >
          Ulubione
        </button>
        <button
          type="button"
          className={onlyPantry ? 'chip active' : 'chip'}
          onClick={() => setOnlyPantry((value) => !value)}
        >
          Ze spiżarni
        </button>
      </div>

      {sorted.length ? (
        <div className="stack-list">
          {sorted.map((dish) => (
            <div key={dish.id} className="list-card dish-card">
              <button type="button" className="list-card-button" onClick={() => setEditor({ dish })}>
                <div className="list-card-top">
                  <strong>{dish.icon} {dish.name}</strong>
                  <span>{dish.ingredients.length} składn.</span>
                </div>
                <p className="quiet-text">
                  {dish.slots.map(slotLabel).join(' · ')}
                  {dish.prepMinutes ? ` · ${dish.prepMinutes} min` : ''}
                  {dish.variantOf ? ' · wariant' : ''}
                  {cookableIds.has(dish.id) ? ' · masz składniki' : ''}
                </p>
                {dish.ingredients.length ? (
                  <p className="ingredient-preview">
                    {dish.ingredients
                      .slice(0, 3)
                      .map((item) => [item.name, formatAmount(item.amount, item.unit)].filter(Boolean).join(' '))
                      .join(' · ')}
                    {dish.ingredients.length > 3 ? '…' : ''}
                  </p>
                ) : null}
              </button>
              <button
                type="button"
                className={dish.favorite ? 'fav-button is-on' : 'fav-button'}
                aria-label={dish.favorite ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'}
                onClick={() => toggleFavorite(dish.id)}
              >
                {dish.favorite ? '★' : '☆'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <article className="empty-card">
          <h2>Brak dań</h2>
          <p className="quiet-text">Dodaj przepis albo zmień filtry wyszukiwania.</p>
        </article>
      )}

      {editor ? (
        <DishForm
          initial={editor.dish}
          onClose={() => setEditor(null)}
          onSubmit={(values) => {
            upsertDish(values)
            setEditor(null)
          }}
          onVariant={() => {
            duplicateDishVariant(editor.dish.id)
            setEditor(null)
          }}
          onDelete={() => {
            deleteDish(editor.dish.id)
            setEditor(null)
          }}
        />
      ) : null}
    </section>
  )
}
