import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from './hooks'
import { BEAT_S } from './tokens'

type SpringOptions = {
  /** Full back-and-forth swings in one beat */
  swingsPerBeat: number
  /** Beats until it has visibly stopped */
  settleBeats: number
}

/**
 * A spring that rests at 0. Kicking it adds speed instead of restarting it, so
 * quick repeated hits build on whatever it's already doing.
 */
export class Spring {
  position = 0
  /** The other half of the swing: at its peak when position is 0 */
  sway = 0
  private readonly frequency: number
  private readonly decay: number

  constructor({ swingsPerBeat, settleBeats }: SpringOptions) {
    this.frequency = (swingsPerBeat * Math.PI * 2) / BEAT_S
    // e^-4 leaves 2% of the movement at the settling time
    this.decay = 4 / (settleBeats * BEAT_S)
  }

  get moving() {
    return this.position !== 0 || this.sway !== 0
  }

  kick(strength = 1) {
    // Capped so a drum roll can't fling a cymbal off its stand
    this.sway = Math.min(this.sway + strength, 1.6)
  }

  /** The exact solution rather than an estimate, so slow frames are safe */
  step(seconds: number) {
    const fade = Math.exp(-this.decay * seconds)
    const cos = Math.cos(this.frequency * seconds)
    const sin = Math.sin(this.frequency * seconds)
    const { position, sway } = this
    this.position = fade * (position * cos + sway * sin)
    this.sway = fade * (sway * cos - position * sin)
    if (Math.hypot(this.position, this.sway) < 0.004) this.position = this.sway = 0
  }
}

/**
 * Kicks a spring every time `hits` goes up and calls `apply` on each frame
 * until it settles.
 */
export function useHitSpring(
  hits: number,
  options: SpringOptions,
  apply: (spring: Spring) => void,
) {
  const reducedMotion = useReducedMotion()
  const invalidate = useThree((state) => state.invalidate)
  const [spring] = useState(() => new Spring(options))
  const seen = useRef(hits)

  useEffect(() => {
    if (hits === seen.current) return
    seen.current = hits
    if (reducedMotion) return
    spring.kick()
    invalidate()
  }, [hits, reducedMotion, spring, invalidate])

  useFrame((_, delta) => {
    if (!spring.moving) return
    // The canvas can sleep between hits, so the first delta may be huge
    spring.step(Math.min(delta, 1 / 20))
    apply(spring)
    invalidate()
  })
}
