import { useEffect, useState, useSyncExternalStore } from 'react'

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')

function subscribeToMotion(onChange: () => void) {
  motionQuery.addEventListener('change', onChange)
  return () => motionQuery.removeEventListener('change', onChange)
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeToMotion, () => motionQuery.matches)
}

/** Holds on to a value for a moment after it's cleared, so it can fade out */
export function useLinger<T>(value: T | null, milliseconds: number): T | null {
  const [kept, setKept] = useState(value)
  if (value !== null && value !== kept) setKept(value)

  useEffect(() => {
    if (value !== null) return
    const timer = setTimeout(() => setKept(null), milliseconds)
    return () => clearTimeout(timer)
  }, [value, milliseconds])

  return value ?? kept
}
