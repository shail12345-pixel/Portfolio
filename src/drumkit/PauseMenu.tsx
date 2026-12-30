import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { PIECES, PIECE_IDS } from './pieces'

type PauseMenuProps = {
  open: boolean
  soundOn: boolean
  onToggleSound: () => void
  onClose: () => void
}

const CONTROLS = [
  { action: 'Look', keys: 'Click, then mouse' },
  { action: 'Walk', keys: 'WASD or arrows' },
  { action: 'Open', keys: 'Click or E' },
  { action: 'Sit or stand', keys: 'E at the throne' },
  ...PIECE_IDS.map((id) => {
    const { name, key } = PIECES[id]
    return { action: name, keys: key === ' ' ? 'Space' : key.toUpperCase() }
  }),
  { action: 'Pause', keys: 'Esc, or twice while looking' },
]

/**
 * A native modal dialog, so the browser keeps focus inside it and returns
 * focus afterwards. It stays on the page while closed so it can fade out.
 * Esc is handled in DrumKit.tsx, where it also opens this.
 */
export default function PauseMenu({ open, soundOn, onToggleSound, onClose }: PauseMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [showControls, setShowControls] = useState(false)

  useEffect(() => {
    const element = dialog.current
    if (open && !element?.open) element?.showModal()
    if (!open && element?.open) element.close()
  }, [open])

  // Arrow keys move between items, like a game menu. Tab works too.
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step || !dialog.current) return
    event.preventDefault()
    const items = [...dialog.current.querySelectorAll<HTMLElement>('.dk-item')]
    const current = items.indexOf(document.activeElement as HTMLElement)
    items[(current + step + items.length) % items.length].focus()
  }

  // The mouse moves the same selection the keyboard does, so there's only one
  const select = (event: PointerEvent<HTMLElement>) =>
    event.currentTarget.focus({ preventScroll: true })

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
      // The dialog fills the screen, so this is a click beside the list
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="dk-menu-body">
        <h2 id="dk-menu-title">Paused</h2>
        <div className="dk-list">
          <button className="dk-item" onPointerEnter={select} onClick={onClose}>
            Resume
          </button>
          <a className="dk-item" onPointerEnter={select} href="/classic">
            Classic portfolio
          </a>
          <button className="dk-item" onPointerEnter={select} onClick={onToggleSound}>
            Sound {soundOn ? 'on' : 'off'}
          </button>
          <button
            className="dk-item"
            aria-expanded={showControls}
            onPointerEnter={select}
            onClick={() => setShowControls((shown) => !shown)}
          >
            Controls
          </button>
        </div>
        {showControls && (
          <dl className="dk-keys">
            {CONTROLS.map(({ action, keys }) => (
              <div key={action}>
                <dt>{action}</dt>
                <dd>{keys}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </dialog>
  )
}
