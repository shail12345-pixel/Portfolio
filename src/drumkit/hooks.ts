import { useEffect, useRef, useSyncExternalStore } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

function subscribeToMotion(onChange: () => void) {
  motionQuery.addEventListener('change', onChange)
  return () => motionQuery.removeEventListener('change', onChange)
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeToMotion, () => motionQuery.matches)
}

type Spring = {
  /** Higher settles sooner */
  decay: number
  /** Higher shakes faster */
  speed: number
}

/**
 * Runs a decaying shake each time `hits` goes up. `apply` gets a value that
 * swings between about 1 and -1 and ends at exactly 0.
 */
export function useHitAnimation(
  hits: number,
  { decay, speed }: Spring,
  apply: (amount: number) => void,
) {
  const reducedMotion = useReducedMotion()
  const invalidate = useThree((state) => state.invalidate)
  const elapsed = useRef<number | null>(null)

  useEffect(() => {
    if (hits === 0 || reducedMotion) return
    elapsed.current = 0
    invalidate()
  }, [hits, reducedMotion, invalidate])

  useFrame((_, delta) => {
    if (elapsed.current === null) return
    // The canvas sleeps between hits, so the first delta can be huge
    elapsed.current += Math.min(delta, 1 / 30)
    const t = elapsed.current
    const strength = Math.exp(-decay * t)
    if (strength < 0.01) {
      elapsed.current = null
      apply(0)
    } else {
      apply(strength * Math.sin(speed * t))
      invalidate()
    }
  })
}
