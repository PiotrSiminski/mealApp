const ITEMS = [
  { id: 'week', label: 'Plan' },
  { id: 'dishes', label: 'Dania' },
  { id: 'shopping', label: 'Zakupy' },
  { id: 'pantry', label: 'Spiżarnia' },
  { id: 'more', label: 'Więcej' },
]

export default function BottomNav({ screen, onChange }) {
  return (
    <nav className="nav" aria-label="Nawigacja">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={screen === item.id ? 'active' : ''}
          onClick={() => onChange(item.id)}
        >
          <span className="nav-dot" aria-hidden="true" />
          {item.label}
        </button>
      ))}
    </nav>
  )
}
