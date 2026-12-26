import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Close } from './Icons'
import { useWords } from './words'

/** A full-height sheet. The browser's own dialog keeps focus inside and closes it with Escape. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useWords()
  // A layout effect, so the dialog closes while it is still on the page and hands focus back to whatever opened it.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (el.showModal) { if (!el.open) el.showModal() } else el.setAttribute('open', '')
    return () => el.close?.()
  }, [])
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      <div className="sheet-in">
        <header className="sheet-head">
          <h2 id="sheet-title" tabIndex={-1} autoFocus>{title}</h2>
          <button type="button" className="icon-btn" aria-label={t.close} onClick={onClose}><Close /></button>
        </header>
        <div className="sheet-body">{children}</div>
      </div>
    </dialog>
  )
}
