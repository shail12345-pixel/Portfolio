import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  document.addEventListener('pointerlockchange', onChange)
  return () => document.removeEventListener('pointerlockchange', onChange)
}

const isLocked = () => document.pointerLockElement !== null

/** True while the mouse is turning the view instead of moving a cursor */
export function usePointerLocked() {
  return useSyncExternalStore(subscribe, isLocked)
}

/**
 * Hides the cursor and starts mouse-look. Browsers only allow it right after a
 * click or key press, and not for about a second after Esc. If it's refused,
 * dragging still turns the view.
 */
export function lockPointer() {
  const canvas = document.querySelector<HTMLCanvasElement>('.dk-canvas canvas')
  // Safari on iPhone and iPad doesn't have it. Older browsers return nothing.
  const request = canvas?.requestPointerLock?.() as Promise<void> | undefined
  request?.catch(() => {})
}

export function unlockPointer() {
  if (isLocked()) document.exitPointerLock()
}
