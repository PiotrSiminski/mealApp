import { useMemo, useState } from 'react'
import ItemForm from '../components/ItemForm'
import { useKitchen } from '../context/KitchenContext'
import { isLowStock } from '../lib/amounts'
import { formatAmount } from '../lib/shopping'

export default function Pantry() {
  const { pantry, upsertPantryItem, deletePantryItem } = useKitchen()
  const [editor, setEditor] = useState(null)

  const lowItems = useMemo(
    () => pantry.filter((item) => isLowStock(item.amount, item.lowAt)),
    [pantry],
  )

  const groups = useMemo(() => {
    const map = new Map()
    for (const item of pantry) {
      const key = item.category || 'Inne'
      if (!map.has(key)) {
        map.set(key, [])
      }
      map.get(key).push(item)
    }
    return [...map.entries()]
      .map(([category, items]) => ({
        category,
        items: items.sort((a, b) => a.name.localeCompare(b.name, 'pl')),
      }))
      .sort((a, b) => a.category.localeCompare(b.category, 'pl'))
  }, [pantry])

  return (
    <section className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">W domu</p>
          <h1>Spiżarnia</h1>
        </div>
        <button type="button" className="button compact" onClick={() => setEditor({ item: null })}>
          Dodaj
        </button>
      </header>
      <p className="lead">Zapasy w domu. Ustaw alert, gdy coś się kończy.</p>

      {lowItems.length ? (
        <article className="notice-card warn">
          <strong>Kończy się</strong>
          <p>{lowItems.map((item) => item.name).join(' · ')}</p>
        </article>
      ) : null}

      {groups.length ? (
        groups.map((group) => (
          <section key={group.category} className="pantry-group">
            <h2>{group.category}</h2>
            <div className="stack-list">
              {group.items.map((item) => {
                const low = isLowStock(item.amount, item.lowAt)
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={low ? 'list-card compact is-low' : 'list-card compact'}
                    onClick={() => setEditor({ item })}
                  >
                    <div className="list-card-top">
                      <strong>{item.name}</strong>
                      <span>{formatAmount(item.amount, item.unit) || '—'}</span>
                    </div>
                    {low ? <p className="quiet-text">Niski stan</p> : null}
                  </button>
                )
              })}
            </div>
          </section>
        ))
      ) : (
        <article className="empty-card">
          <h2>Spiżarnia pusta</h2>
          <p className="quiet-text">Dodaj produkty albo odhacz zakupy — trafią tutaj automatycznie.</p>
        </article>
      )}

      {editor ? (
        <ItemForm
          title={editor.item ? 'Edytuj zapas' : 'Nowy zapas'}
          initial={editor.item}
          showCategory
          showLowAt
          onClose={() => setEditor(null)}
          onSubmit={(values) => {
            upsertPantryItem(values)
            setEditor(null)
          }}
          onDelete={() => {
            deletePantryItem(editor.item.id)
            setEditor(null)
          }}
        />
      ) : null}
    </section>
  )
}
