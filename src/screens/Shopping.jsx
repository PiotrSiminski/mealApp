import { useMemo, useState } from 'react'
import ItemForm from '../components/ItemForm'
import { useKitchen } from '../context/KitchenContext'
import { todayKey, weekKeys } from '../lib/dates'
import { formatAmount, groupByCategory } from '../lib/shopping'

export default function Shopping() {
  const {
    shopping,
    settings,
    upsertShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearDoneShopping,
    generateShopping,
    moveBoughtToPantry,
  } = useKitchen()
  const [editor, setEditor] = useState(null)

  const open = useMemo(
    () => shopping.filter((item) => !item.done),
    [shopping],
  )
  const done = useMemo(
    () => shopping.filter((item) => item.done),
    [shopping],
  )
  const openGroups = useMemo(() => groupByCategory(open), [open])
  const doneGroups = useMemo(() => groupByCategory(done), [done])

  return (
    <section className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">Na zakupy</p>
          <h1>Lista</h1>
        </div>
        <button type="button" className="button compact" onClick={() => setEditor({ item: null })}>
          Dodaj
        </button>
      </header>
      <p className="lead">
        Z planu na {settings.servings} porcje, bez tego co już jest w spiżarni.
        Odhaczenie od razu dokłada produkt do spiżarni.
      </p>
      <div className="action-row">
        <button
          type="button"
          className="button ghost"
          onClick={() => generateShopping(weekKeys(todayKey()))}
        >
          Z planu tygodnia
        </button>
        {done.length ? (
          <button type="button" className="button ghost" onClick={moveBoughtToPantry}>
            Wyczyść kupione
          </button>
        ) : null}
      </div>

      {openGroups.length ? (
        openGroups.map((group) => (
          <section key={group.category} className="pantry-group">
            <h2>{group.category}</h2>
            <div className="stack-list">
              {group.items.map((item) => (
                <div key={item.id} className="check-row">
                  <button
                    type="button"
                    className="check"
                    aria-label={`Oznacz ${item.name}`}
                    onClick={() => toggleShoppingItem(item.id)}
                  />
                  <button type="button" className="check-copy" onClick={() => setEditor({ item })}>
                    <strong>{item.name}</strong>
                    <span>
                      {[formatAmount(item.amount, item.unit), item.source === 'plan' ? 'z planu' : '']
                        .filter(Boolean)
                        .join(' · ') || 'Bez ilości'}
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))
      ) : (
        <article className="empty-card">
          <h2>Lista pusta</h2>
          <p className="quiet-text">Dodaj produkty albo wygeneruj je z zaplanowanych dań.</p>
        </article>
      )}

      {doneGroups.length ? (
        <section className="done-block">
          <div className="section-head">
            <h2>Kupione</h2>
            <button type="button" className="text-button" onClick={clearDoneShopping}>
              Wyczyść
            </button>
          </div>
          {doneGroups.map((group) => (
            <div key={group.category} className="stack-list" style={{ marginBottom: 10 }}>
              {group.items.map((item) => (
                <div key={item.id} className="check-row is-done">
                  <button
                    type="button"
                    className="check is-on"
                    aria-label={`Cofnij ${item.name}`}
                    onClick={() => toggleShoppingItem(item.id)}
                  />
                  <button type="button" className="check-copy" onClick={() => setEditor({ item })}>
                    <strong>{item.name}</strong>
                    <span>{formatAmount(item.amount, item.unit) || 'Bez ilości'}</span>
                  </button>
                </div>
              ))}
            </div>
          ))}
        </section>
      ) : null}

      {editor ? (
        <ItemForm
          title={editor.item ? 'Edytuj produkt' : 'Nowy produkt'}
          initial={editor.item}
          showCategory
          onClose={() => setEditor(null)}
          onSubmit={(values) => {
            upsertShoppingItem(values)
            setEditor(null)
          }}
          onDelete={() => {
            deleteShoppingItem(editor.item.id)
            setEditor(null)
          }}
        />
      ) : null}
    </section>
  )
}
