import { useMemo, useRef } from 'react'
import {
  LatheGeometry,
  RingGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Group,
  type MeshStandardMaterial,
} from 'three'
import { Select } from '@react-three/postprocessing'
import { blackHead, brass, chrome, lacquer, rubber, whiteHead } from './materials'
import { useHitSpring, type Spring } from './springs'

export type Vec3 = [number, number, number]

/** What every hittable part needs to know */
export type HitState = {
  hits: number
  /** Adds the piece to the outline effect in Effects.tsx */
  highlighted: boolean
}

/* ---------- Hardware ---------- */

const UP = new Vector3(0, 1, 0)

type RodProps = {
  from: Vec3
  to: Vec3
  radius?: number
  material?: MeshStandardMaterial
}

/** A thin cylinder between two points: stands, legs, arms, sticks */
export function Rod({ from, to, radius = 0.03, material = chrome }: RodProps) {
  const start = new Vector3(...from)
  const direction = new Vector3(...to).sub(start)
  const length = direction.length()
  const middle = start.addScaledVector(direction, 0.5)

  return (
    <mesh
      position={middle}
      onUpdate={(mesh) =>
        mesh.quaternion.setFromUnitVectors(UP, direction.clone().normalize())
      }
      material={material}
      castShadow
    >
      <cylinderGeometry args={[radius, radius, length, 20]} />
    </mesh>
  )
}

/** The black rubber tip at the end of a leg */
export function Foot({ position }: { position: Vec3 }) {
  return (
    <mesh position={position} material={rubber}>
      <sphereGeometry args={[0.05, 16, 12]} />
    </mesh>
  )
}

/** An upright pole on three splayed feet, standing on the floor */
export function Stand({ height, spread = 0.6 }: { height: number; spread?: number }) {
  const collarAt = Math.min(1.5, height * 0.6)
  return (
    <group>
      <Rod from={[0, 0.15, 0]} to={[0, collarAt, 0]} radius={0.04} />
      <Rod from={[0, collarAt, 0]} to={[0, height, 0]} radius={0.026} />
      <Rod from={[0, collarAt - 0.06, 0]} to={[0, collarAt + 0.06, 0]} radius={0.06} />
      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2 + Math.PI / 6
        const foot: Vec3 = [Math.cos(angle) * spread, 0.04, Math.sin(angle) * spread]
        return (
          <group key={i}>
            <Rod from={[0, 0.75, 0]} to={foot} radius={0.024} />
            <Foot position={foot} />
          </group>
        )
      })}
    </group>
  )
}

/* ---------- Drum ---------- */

/** A ring with rounded edges, spun from a small rounded-rectangle profile */
function hoopGeometry(radius: number, width: number, height: number) {
  const bevel = Math.min(width, height) * 0.4
  const corners = [
    [radius + width - bevel, -height / 2 + bevel, -Math.PI / 2],
    [radius + width - bevel, height / 2 - bevel, 0],
    [radius + bevel, height / 2 - bevel, Math.PI / 2],
    [radius + bevel, -height / 2 + bevel, Math.PI],
  ]
  const profile = corners.flatMap(([x, y, startAngle]) =>
    [0, 1, 2, 3, 4].map((step) => {
      const angle = startAngle + (step / 4) * (Math.PI / 2)
      return new Vector2(x + Math.cos(angle) * bevel, y + Math.sin(angle) * bevel)
    }),
  )
  profile.push(profile[0].clone())
  return new LatheGeometry(profile, 96)
}

const DRUM_SPRING = { swingsPerBeat: 5, settleBeats: 1 }
const RIPPLE_DEPTH = 0.07
const RIPPLE_WAVES = Math.PI * 2 * 1.2

/** A flat disc with enough rings in it to bend */
function headGeometry(radius: number) {
  const geometry = new RingGeometry(0, radius, 72, 16)
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

/** Bends the head into rings that travel outwards and flatten at the rim */
function ripple(geometry: BufferGeometry, radius: number, spring: Spring) {
  const { position } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getZ(i)) / radius
    const wave =
      spring.position * Math.cos(r * RIPPLE_WAVES) +
      spring.sway * Math.sin(r * RIPPLE_WAVES)
    position.setY(i, -RIPPLE_DEPTH * wave * (1 - r * r))
  }
  position.needsUpdate = true
  geometry.computeVertexNormals()
}

type DrumProps = HitState & {
  radius: number
  depth: number
  head?: 'white' | 'black'
  /** The kick has wide painted hoops, the others have chrome ones */
  woodHoops?: boolean
  lugs?: number
}

/** A drum centered on its own origin, with the playable head facing +Y */
export function Drum({
  radius,
  depth,
  head = 'white',
  woodHoops = false,
  lugs = 6,
  hits,
  highlighted,
}: DrumProps) {
  const headRadius = radius * 0.985
  const headDisc = useMemo(() => headGeometry(headRadius), [headRadius])

  useHitSpring(hits, DRUM_SPRING, (spring) => ripple(headDisc, headRadius, spring))

  const hoop = useMemo(
    () => hoopGeometry(radius - 0.01, woodHoops ? 0.08 : 0.045, woodHoops ? 0.15 : 0.11),
    [radius, woodHoops],
  )

  return (
    <Select enabled={highlighted}>
      <mesh material={lacquer} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, depth, 96, 1, true]} />
      </mesh>

      <mesh
        geometry={headDisc}
        position-y={depth / 2 + 0.01}
        material={head === 'black' ? blackHead : whiteHead}
        receiveShadow
      />

      {/* Bottom head */}
      <mesh position-y={-depth / 2 + 0.01} material={whiteHead}>
        <cylinderGeometry args={[radius * 0.985, radius * 0.985, 0.02, 64]} />
      </mesh>

      {[1, -1].map((side) => (
        <mesh
          key={side}
          geometry={hoop}
          position-y={side * (depth / 2 - 0.015)}
          material={woodHoops ? lacquer : chrome}
          castShadow
        />
      ))}

      {Array.from({ length: lugs }, (_, i) => {
        const angle = ((i + 0.5) / lugs) * Math.PI * 2
        return (
          // A tension rod running hoop to hoop, held by a lug on the shell
          <group
            key={i}
            position={[Math.cos(angle) * (radius + 0.025), 0, Math.sin(angle) * (radius + 0.025)]}
          >
            <mesh material={chrome}>
              <cylinderGeometry args={[0.011, 0.011, depth * 0.94, 12]} />
            </mesh>
            <mesh material={chrome} castShadow>
              <capsuleGeometry args={[0.032, depth * 0.22, 6, 16]} />
            </mesh>
          </group>
        )
      })}
    </Select>
  )
}

/* ---------- Cymbals ---------- */

/** Spins a cymbal's side view: a raised bell easing into a shallow bow */
function cymbalGeometry(radius: number) {
  const steps = 48
  const bell = 0.2
  const surface = Array.from({ length: steps + 1 }, (_, i) => {
    const r = i / steps
    const bow = 0.06 * (1 - r * r)
    const dome = r < bell ? 0.035 * (1 + Math.cos((r / bell) * Math.PI)) : 0
    return new Vector2(r * radius, (bow + dome) * radius)
  })
  const underside = surface.map((p) => new Vector2(p.x, p.y - 0.014))
  return new LatheGeometry([...underside, ...surface.reverse()], 128)
}

const HAT_SWING = { swingsPerBeat: 2, settleBeats: 2 }

type CymbalProps = HitState & {
  radius: number
  swing?: typeof HAT_SWING
}

/** A single cymbal that swings on its stand when hit */
export function Cymbal({ radius, swing = HAT_SWING, hits, highlighted }: CymbalProps) {
  const disc = useRef<Group>(null)
  const geometry = useMemo(() => cymbalGeometry(radius), [radius])

  useHitSpring(hits, swing, ({ position, sway }) => {
    // The second axis moves at twice the rate, so it rolls rather than nods
    disc.current?.rotation.set(0.24 * position, 0, 0.1 * position * sway)
  })

  return (
    <Select enabled={highlighted}>
      <group ref={disc}>
        <mesh geometry={geometry} material={brass} castShadow receiveShadow />
        {/* Felt washer and wing nut */}
        <mesh position-y={radius * 0.13 + 0.025} material={rubber}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 24]} />
        </mesh>
      </group>
    </Select>
  )
}

/** Two facing cymbals. The top one rocks, the bottom one stays put. */
export function HiHat({ radius, hits, highlighted }: HitState & { radius: number }) {
  const geometry = useMemo(() => cymbalGeometry(radius), [radius])
  return (
    <group>
      <group position-y={0.05}>
        <Cymbal radius={radius} hits={hits} highlighted={highlighted} />
      </group>
      <Select enabled={highlighted}>
        <mesh
          geometry={geometry}
          material={brass}
          rotation-x={Math.PI}
          castShadow
          receiveShadow
        />
      </Select>
    </group>
  )
}
