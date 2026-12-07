import { useRef, useState } from 'react'
import Field from '../components/Field'
import Sheet from '../components/Sheet'
import { useKitchen } from '../context/KitchenContext'

export default function More() {
  const {
    settings,
    updateSettings,
    exportState,
    importState,
    resetSample,
    clearAll,
  } = useKitchen()
  const fileRef = useRef(null)
  const [servings, setServings] = useState(String(settings.servings))
  const [confirm, setConfirm] = useState(null)
  const [note, setNote] = useState('')

  function saveSettings(event) {
    event.preventDefault()
    updateSettings({
      servings: Number(servings) || 2,
      reminders: settings.reminders,
    })
    setNote('Zapisano ustawienia.')
  }

  function downloadBackup() {
    const blob = new Blob([exportState()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `posilki-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function readImport(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    try {
      const text = await file.text()
      importState(text)
      setNote('Zaimportowano kopię.')
    } catch {
      setNote('Nie udało się wczytać pliku.')
    }
  }

  return (
    <section className="screen">
      <header className="screen-header">
        <div>
          <p className="eyebrow">Opcje</p>
          <h1>Więcej</h1>
        </div>
      </header>

      <form className="panel-card" onSubmit={saveSettings}>
        <h2>Porcje i przypomnienia</h2>
        <Field label="Domyślne porcje (zakupy z planu)">
          <input
            inputMode="numeric"
            value={servings}
            onChange={(event) => setServings(event.target.value)}
          />
        </Field>
        <button
          type="button"
          className={settings.reminders ? 'chip active' : 'chip'}
          onClick={() => updateSettings({ reminders: !settings.reminders })}
        >
          {settings.reminders ? 'Przypomnienia włączone' : 'Przypomnienia wyłączone'}
        </button>
        <p className="quiet-text" style={{ marginTop: 8 }}>
          Na planie pokażę jutrzejsze posiłki i liczbę rzeczy na liście zakupów.
        </p>
        <div className="form-actions">
          <button type="submit" className="button primary">Zapisz</button>
        </div>
      </form>

      <article className="panel-card">
        <h2>Kopia zapasowa</h2>
        <p className="quiet-text">Eksport i import JSON — tak jak w budżecie.</p>
        <div className="action-row">
          <button type="button" className="button ghost" onClick={downloadBackup}>
            Eksportuj
          </button>
          <button type="button" className="button ghost" onClick={() => fileRef.current?.click()}>
            Importuj
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={readImport}
          />
        </div>
      </article>

      <article className="panel-card">
        <h2>Dane</h2>
        <div className="action-row">
          <button type="button" className="button ghost" onClick={() => resetSample()}>
            Wczytaj przykłady
          </button>
          <button
            type="button"
            className="button danger"
            onClick={() => setConfirm('clear')}
          >
            Wyczyść wszystko
          </button>
        </div>
      </article>

      {note ? <p className="saved-note">{note}</p> : null}

      {confirm === 'clear' ? (
        <Sheet
          title="Wyczyścić dane?"
          onClose={() => setConfirm(null)}
          footer={(
            <>
              <button
                type="button"
                className="button danger"
                onClick={() => {
                  clearAll()
                  setConfirm(null)
                  setNote('Wyczyszczono.')
                }}
              >
                Wyczyść
              </button>
              <button type="button" className="button ghost" onClick={() => setConfirm(null)}>
                Anuluj
              </button>
            </>
          )}
        >
          <p className="quiet-text">Plan, dania, zakupy i spiżarnia zostaną usunięte.</p>
        </Sheet>
      ) : null}
    </section>
  )
}
