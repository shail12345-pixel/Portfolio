import { useSyncExternalStore } from 'react'

export type Quality = 'high' | 'low'

/** No mouse, so instructions should say "tap" and leave out the keyboard */
export const isTouch = window.matchMedia('(pointer: coarse)').matches

// Phones and tablets, plus any very narrow window
const handheld = window.matchMedia('(pointer: coarse), (max-width: 767px)')

function subscribe(onChange: () => void) {
  handheld.addEventListener('change', onChange)
  return () => handheld.removeEventListener('change', onChange)
}

export function useQuality(): Quality {
  return useSyncExternalStore(subscribe, () => (handheld.matches ? 'low' : 'high'))
}
