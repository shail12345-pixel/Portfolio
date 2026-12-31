import { useRef } from 'react'
import type { Group } from 'three'
import { EXPERIENCE } from '../data/experience'
import { BADGES } from './layout'
import { chrome, maroon, oak, darkPlastic, fabric } from './materials'
import { Rod } from './parts'
import { badge } from './signs'
import { useHitSpring } from './springs'

const FACES = EXPERIENCE.map(({ name }, i) => badge(name, i))
const RIBBONS = [fabric, maroon, darkPlastic, maroon]
/** Hung at different lengths, so they look put up one at a time */
const LENGTHS = [0.62, 0.85, 0.55, 0.78]

/** A wooden rail with a hook for each badge. Built facing +Z. */
export default function Badges({ looks }: { looks: number }) {
  const { x, y, z, width } = BADGES
  const gap = width / EXPERIENCE.length
  return (
    <group position={[x, y, z]} rotation-y={-Math.PI / 2}>
      <mesh position-z={0.06} material={oak}>
        <boxGeometry args={[width, 0.26, 0.12]} />
      </mesh>
      {EXPERIENCE.map(({ name }, i) => (
        <Badge key={name} index={i} x={(i - (EXPERIENCE.length - 1) / 2) * gap} looks={looks} />
      ))}
    </group>
  )
}

function Badge({ index, x, looks }: { index: number; x: number; looks: number }) {
  const hanging = useRef<Group>(null)
  const length = LENGTHS[index % LENGTHS.length]
  // Alternate ways, and slightly different speeds, so they don't move as one
  const swing = { swingsPerBeat: 0.5 + index * 0.04, settleBeats: 5 }
  useHitSpring(looks, swing, ({ position }) => {
    if (hanging.current) hanging.current.rotation.z = position * (index % 2 ? 0.07 : -0.07)
  })

  const ribbon = RIBBONS[index % RIBBONS.length]
  return (
    <group position={[x, -0.02, 0]}>
      <Rod from={[0, 0, 0.1]} to={[0, 0.05, 0.27]} radius={0.028} />
      <group ref={hanging} position-z={0.2}>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.032, 0.03 - length / 2, side * 0.006]}
            rotation-z={side * (-0.064 / length)}
            material={ribbon}
          >
            <boxGeometry args={[0.05, length, 0.008]} />
          </mesh>
        ))}
        <mesh position-y={-length} material={chrome}>
          <boxGeometry args={[0.1, 0.09, 0.03]} />
        </mesh>
        <mesh position={[0, -length - 0.42, 0]}>
          <boxGeometry args={[0.57, 0.76, 0.02]} />
          <meshStandardMaterial map={FACES[index]} roughness={0.7} />
        </mesh>
      </group>
    </group>
  )
}
