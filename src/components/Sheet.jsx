import { useEffect } from 'react'

export default function Sheet({ title, onClose, footer = null, children }) {
  useEffect(() => {
    const { body, documentElement } = document
    const previous = {
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      htmlOverflow: documentElement.style.overflow,
    }
    const scrollY = window.scrollY

    body.style.overflow = 'hidden'
    documentElement.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.width = '100%'

    function onKey(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      body.style.overflow = previous.bodyOverflow
      body.style.position = previous.bodyPosition
      body.style.top = previous.bodyTop
      body.style.width = previous.bodyWidth
      documentElement.style.overflow = previous.htmlOverflow
      window.removeEventListener('keydown', onKey)
      window.scrollTo(0, scrollY)
    }
  }, [onClose])

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className={footer ? 'sheet has-footer' : 'sheet'}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-handle" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="text-button" onClick={onClose}>
            Zamknij
          </button>
        </div>
        <div className="sheet-body">
          {children}
        </div>
        {footer ? <div className="sheet-footer">{footer}</div> : null}
      </div>
    </div>
  )
}
