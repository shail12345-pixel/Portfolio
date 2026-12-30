import { useEffect, useRef, useState } from 'react'
import { PIECES, PIECE_IDS } from './pieces'

type PauseMenuProps = {
  soundOn: boolean
  onToggleSound: () => void
  onClose: () => void
}

const CONTROLS = [
  ...PIECE_IDS.map((id) => {
    const { name, key } = PIECES[id]
    return { action: name, keys: key === ' ' ? 'Space' : key.toUpperCase() }
  }),
  { action: 'Walk', keys: 'W or ↑' },
  { action: 'Pause', keys: 'Esc' },
]

/**
 * A native modal dialog, so the browser keeps focus inside it and returns
 * focus afterwards. Esc is handled in DrumKit.tsx, where it also opens this.
 */
export default function PauseMenu({ soundOn, onToggleSound, onClose }: PauseMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [showControls, setShowControls] = useState(false)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  // Arrow keys move between items, like a game menu. Tab works too.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step || !dialog.current) return
    event.preventDefault()
    const items = [...dialog.current.querySelectorAll<HTMLElement>('.dk-item')]
    const current = items.indexOf(document.activeElement as HTMLElement)
    items[(current + step + items.length) % items.length].focus()
  }

  return (
    <dialog
      ref={dialog}
      className="dk-menu"
      aria-labelledby="dk-menu-title"
      onKeyDown={onKeyDown}
      // Covers other ways to dismiss it, such as Android's back gesture
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // The panel fills the dialog, so a direct hit means the backdrop
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="dk-panel">
        <h2 id="dk-menu-title">Paused</h2>
        <button className="dk-item" onClick={onClose}>
          Resume
        </button>
        <a className="dk-item" href="/classic">
          Classic portfolio
        </a>
        <button className="dk-item" onClick={onToggleSound}>
          Sound <span>{soundOn ? 'On' : 'Off'}</span>
        </button>
        <button
          className="dk-item"
          aria-expanded={showControls}
          onClick={() => setShowControls((shown) => !shown)}
        >
          Controls <span aria-hidden="true">{showControls ? '−' : '+'}</span>
        </button>
        {showControls && (
          <dl className="dk-keys">
            {CONTROLS.map(({ action, keys }) => (
              <div key={action}>
                <dt>{action}</dt>
                <dd>
                  <kbd>{keys}</kbd>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </dialog>
  )
}
