import { useEffect, useRef, useState } from 'react'
import { easing } from 'maath'
import type { Group } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from './hooks'
import { Cymbal, Stand } from './parts'
import { BEAT_S } from './tokens'

const SWING = { swingsPerBeat: 1.5, settleBeats: 3 }

/** The cymbal that isn't there, until someone plays the fill that calls it */
export default function Crash({ hits, onHit }: { hits: number; onHit: () => void }) {
  const group = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const reducedMotion = useReducedMotion()
  const [grown] = useState(() => ({ size: 0.001 }))
  // Counts from 0 after appearing, so the hit that summons it swings it too
  const [swings, setSwings] = useState(0)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setSwings(hits))
    invalidate()
    return () => cancelAnimationFrame(frame)
  }, [hits, invalidate])

  useFrame((_, delta) => {
    if (!group.current || group.current.scale.x === 1) return
    const step = reducedMotion ? 10 : Math.min(delta, 1 / 20)
    const growing = easing.damp(grown, 'size', 1, BEAT_S / 10, step)
    group.current.scale.setScalar(growing ? grown.size : 1)
    invalidate()
  })

  return (
    <group
      ref={group}
      position={[-1.65, 0, -1.7]}
      scale={0.001}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.stopPropagation()
        onHit()
      }}
    >
      <Stand height={3.95} spread={0.7} />
      <group position-y={3.85} rotation={[0.38, 0, -0.12]}>
        <Cymbal radius={0.8} swing={SWING} hits={swings} highlighted={false} />
      </group>
    </group>
  )
}
