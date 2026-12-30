import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, type Points } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { LAMP } from './layout'
import { softDot } from './textures'
import { BEAT_S, color } from './tokens'

const IDLE_FPS = 30
const VALUES = 8

/**
 * A few specks drifting through the lamp's beam: the only thing in the room
 * that moves by itself. Each one loops slowly, so none ever pops in or out.
 */
export default function Dust({ count, paused }: { count: number; paused: boolean }) {
  const points = useRef<Points>(null)
  const time = useRef(0)
  const invalidate = useThree((state) => state.invalidate)

  // Per speck: home x, y, z, then drift distance, two loop speeds, two offsets
  const specks = useMemo(() => scatter(count), [count])
  const positions = useMemo(() => new Float32Array(count * 3), [count])

  // Specks this slow look the same at half rate, for half the battery
  useEffect(() => {
    if (paused) return
    const timer = setInterval(invalidate, 1000 / IDLE_FPS)
    return () => clearInterval(timer)
  }, [paused, invalidate])

  useFrame((_, delta) => {
    if (!points.current) return
    time.current += Math.min(delta, 0.1)
    const attribute = points.current.geometry.attributes.position
    for (let i = 0; i < count; i++) {
      const [x, y, z, drift, slow, slower, a, b] = specks.subarray(i * VALUES)
      attribute.setXYZ(
        i,
        x + Math.sin(time.current * slow + a) * drift,
        y + Math.sin(time.current * slower + b) * drift * 1.6,
        z + Math.cos(time.current * slower + a) * drift,
      )
    }
    attribute.needsUpdate = true
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={softDot}
        color={color.paper}
        size={0.03}
        transparent
        opacity={0.35}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  )
}

function scatter(count: number) {
  const specks = new Float32Array(count * VALUES)
  for (let i = 0; i < count; i++) {
    const y = 2.6 + Math.random() * 6
    // The beam widens as it falls
    const radius = (LAMP[1] - y) * 0.5 * Math.sqrt(Math.random())
    const angle = Math.random() * Math.PI * 2
    const loop = (beats: number) => (Math.PI * 2) / (beats * BEAT_S)
    specks.set(
      [
        LAMP[0] + Math.cos(angle) * radius,
        y,
        LAMP[2] - 1 + Math.sin(angle) * radius,
        0.2 + Math.random() * 0.4,
        loop(24 + Math.random() * 16),
        loop(32 + Math.random() * 32),
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ],
      i * VALUES,
    )
  }
  return specks
}
