import { useMemo, useState } from 'react'
import PlanSlotSheet from '../components/PlanSlotSheet'
import { useKitchen } from '../context/KitchenContext'
import {
  dayNumber,
  shiftDay,
  todayKey,
  weekdayShort,
  weekKeys,
  weekRangeLabel,
} from '../lib/dates'
import { MEAL_SLOTS, slotLabel } from '../lib/slots'

export default function Week() {
  const { plan, dishes, shopping, settings, copyDay, copyWeek } = useKitchen()
  const [anchor, setAnchor] = useState(todayKey())
  const [editor, setEditor] = useState(null)
  const today = todayKey()
  const tomorrow = shiftDay(today, 1)
  const days = useMemo(() => weekKeys(anchor), [anchor])
  const [activeDay, setActiveDay] = useState(() => today)
  const visibleDay = days.includes(activeDay) ? activeDay : days[0]

  const dishMap = useMemo(
    () => new Map(dishes.map((dish) => [dish.id, dish])),
    [dishes],
  )

  const tomorrowEntries = useMemo(
    () => plan.filter((entry) => entry.date === tomorrow && entry.status !== 'skipped'),
    [plan, tomorrow],
  )
  const openShopping = shopping.filter((item) => !item.done).length

  function entryFor(date, slot) {
    return plan.find((item) => item.date === date && item.slot === slot) ?? null
  }

  function entryTitle(entry) {
    if (!entry) {
      return 'Dodaj'
    }
    if (entry.dishId) {
      return dishMap.get(entry.dishId)?.name || entry.title || 'Danie'
    }
    return entry.title || 'Dodaj'
  }

  function statusClass(entry) {
    if (!entry) {
      return ''
    }
    if (entry.status === 'eaten') {
      return 'is-eaten'
    }
    if (entry.status === 'skipped') {
      return 'is-skipped'
    }
    return 'is-filled'
  }

  return (
    <section className="screen">
      <header className="hero">
        <p className="eyebrow">Twój tydzień</p>
        <h1>Posiłki</h1>
        <p className="hero-copy">Ułóż śniadania, obiady, kolacje i przekąski dzień po dniu.</p>
        <div className="week-controls">
          <button type="button" className="icon-button" onClick={() => setAnchor(shiftDay(anchor, -7))} aria-label="Poprzedni tydzień">
            ‹
          </button>
          <strong>{weekRangeLabel(days)}</strong>
          <button type="button" className="icon-button" onClick={() => setAnchor(shiftDay(anchor, 7))} aria-label="Następny tydzień">
            ›
          </button>
        </div>
      </header>

      {settings.reminders ? (
        <div className="notice-stack">
          {tomorrowEntries.length ? (
            <article className="notice-card">
              <strong>Jutro</strong>
              <p>
                {tomorrowEntries
                  .map((entry) => `${slotLabel(entry.slot)}: ${entryTitle(entry)}`)
                  .join(' · ')}
              </p>
            </article>
          ) : null}
          {openShopping ? (
            <article className="notice-card">
              <strong>Zakupy</strong>
              <p>{openShopping} pozycji czekają na liście.</p>
            </article>
          ) : null}
        </div>
      ) : null}

      <div className="day-rail" role="tablist" aria-label="Dni tygodnia">
        {days.map((date) => (
          <button
            key={date}
            type="button"
            role="tab"
            aria-selected={date === visibleDay}
            className={[
              'day-pill',
              date === visibleDay ? 'active' : '',
              date === today ? 'is-today' : '',
            ].filter(Boolean).join(' ')}
            onClick={() => setActiveDay(date)}
          >
            <span>{weekdayShort(date)}</span>
            <strong>{dayNumber(date)}</strong>
          </button>
        ))}
      </div>

      <div className="action-row compact-row">
        <button
          type="button"
          className="button ghost"
          onClick={() => copyDay(visibleDay, shiftDay(visibleDay, 1))}
        >
          Kopiuj dzień →
        </button>
        <button
          type="button"
          className="button ghost"
          onClick={() => copyWeek(days, days.map((date) => shiftDay(date, 7)))}
        >
          Kopiuj tydzień →
        </button>
      </div>

      <div className="slot-stack">
        {MEAL_SLOTS.map((slot) => {
          const entry = entryFor(visibleDay, slot.id)
          return (
            <button
              key={slot.id}
              type="button"
              className={['slot-card', statusClass(entry)].filter(Boolean).join(' ')}
              onClick={() => setEditor({ date: visibleDay, slot: slot.id, entry })}
            >
              <span className="slot-label">{slot.label}</span>
              <strong className="slot-title">{entryTitle(entry)}</strong>
              {entry?.status === 'eaten' ? <span className="slot-note">Zjedzone</span> : null}
              {entry?.status === 'skipped' ? <span className="slot-note">Pominięte</span> : null}
              {entry?.note && entry.status === 'planned' ? <span className="slot-note">{entry.note}</span> : null}
            </button>
          )
        })}
      </div>

      {editor ? (
        <PlanSlotSheet
          date={editor.date}
          slot={editor.slot}
          entry={editor.entry}
          onClose={() => setEditor(null)}
        />
      ) : null}
    </section>
  )
}
