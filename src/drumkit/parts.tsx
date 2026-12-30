import { useRef } from 'react'
import { DoubleSide, MeshStandardMaterial, Vector3, type Group } from 'three'
import { useHitAnimation } from './hooks'

export type Vec3 = [number, number, number]

/** What every hittable part needs to know */
export type HitState = {
  hits: number
  highlighted: boolean
}

const BURGUNDY = '#6b1f2a'
const BRASS = '#c9a24a'

const chrome = new MeshStandardMaterial({
  color: '#d9d6d2',
  metalness: 1,
  roughness: 0.22,
})

const DRUM_SPRING = { decay: 11, speed: 34 }
const CYMBAL_SPRING = { decay: 2.4, speed: 11 }

function glow(highlighted: boolean) {
  return {
    emissive: '#ff9a4d',
    emissiveIntensity: highlighted ? 0.16 : 0,
  }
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
      <cylinderGeometry args={[radius, radius, length, 10]} />
    </mesh>
  )
}

/** An upright pole on three splayed feet, standing on the floor */
export function Stand({ height, spread = 0.6 }: { height: number; spread?: number }) {
  return (
    <group>
      <Rod from={[0, 0.15, 0]} to={[0, height, 0]} />
      {[0, 1, 2].map((i) => {
        const angle = (i / 3) * Math.PI * 2 + Math.PI / 6
        return (
          <Rod
            key={i}
            from={[0, 0.75, 0]}
            to={[Math.cos(angle) * spread, 0.03, Math.sin(angle) * spread]}
            radius={0.024}
          />
        )
      })}
    </group>
  )
}

/* ---------- Drum ---------- */

type DrumProps = HitState & {
  radius: number
  depth: number
  headColor?: string
  /** The kick has wide painted hoops, the others have chrome ones */
  woodHoops?: boolean
  lugs?: number
}

/** A drum centered on its own origin, with the playable head facing +Y */
export function Drum({
  radius,
  depth,
  headColor = '#efeae0',
  woodHoops = false,
  lugs = 6,
  hits,
  highlighted,
}: DrumProps) {
  const head = useRef<Group>(null)

  useHitAnimation(hits, DRUM_SPRING, (amount) => {
    if (head.current) head.current.position.y = -0.09 * amount
  })

  const hoopWidth = woodHoops ? 0.05 : 0.03

  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, depth, 40, 1, true]} />
        <meshStandardMaterial
          color={BURGUNDY}
          roughness={0.28}
          metalness={0.15}
          side={DoubleSide}
          {...glow(highlighted)}
        />
      </mesh>

      <group ref={head}>
        <mesh position-y={depth / 2} castShadow receiveShadow>
          <cylinderGeometry args={[radius * 0.985, radius * 0.985, 0.02, 40]} />
          <meshStandardMaterial
            color={headColor}
            roughness={0.75}
            {...glow(highlighted)}
          />
        </mesh>
      </group>

      {/* Bottom head */}
      <mesh position-y={-depth / 2 + 0.01}>
        <cylinderGeometry args={[radius * 0.985, radius * 0.985, 0.02, 40]} />
        <meshStandardMaterial color="#d8d2c6" roughness={0.7} />
      </mesh>

      {[1, -1].map((side) => (
        <mesh
          key={side}
          position-y={(side * depth) / 2}
          rotation-x={Math.PI / 2}
          material={woodHoops ? undefined : chrome}
          castShadow
        >
          <torusGeometry args={[radius + 0.01, hoopWidth, 8, 48]} />
          {woodHoops && <meshStandardMaterial color="#4a141c" roughness={0.35} />}
        </mesh>
      ))}

      {Array.from({ length: lugs }, (_, i) => {
        const angle = ((i + 0.5) / lugs) * Math.PI * 2
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * (radius + 0.025), 0, Math.sin(angle) * (radius + 0.025)]}
            material={chrome}
          >
            <cylinderGeometry args={[0.018, 0.018, depth * 0.9, 6]} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ---------- Cymbals ---------- */

type DiscProps = {
  radius: number
  highlighted: boolean
}

/** One brass disc: a very shallow cone with a small bell on top */
function Disc({ radius, highlighted }: DiscProps) {
  const material = (
    <meshStandardMaterial
      color={BRASS}
      metalness={0.85}
      roughness={0.34}
      {...glow(highlighted)}
    />
  )
  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius * 0.2, radius, radius * 0.09, 48]} />
        {material}
      </mesh>
      <mesh position-y={radius * 0.04} scale-y={0.5} castShadow>
        <sphereGeometry args={[radius * 0.2, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {material}
      </mesh>
    </group>
  )
}

/** A single cymbal that rocks on its stand when hit */
export function Cymbal({ radius, hits, highlighted }: HitState & { radius: number }) {
  const disc = useRef<Group>(null)

  useHitAnimation(hits, CYMBAL_SPRING, (amount) => {
    disc.current?.rotation.set(0.26 * amount, 0, 0.09 * amount)
  })

  return (
    <group ref={disc}>
      <Disc radius={radius} highlighted={highlighted} />
    </group>
  )
}

/** Two facing cymbals. The top one rocks, the bottom one stays put. */
export function HiHat({ radius, hits, highlighted }: HitState & { radius: number }) {
  return (
    <group>
      <group position-y={0.09}>
        <Cymbal radius={radius} hits={hits} highlighted={highlighted} />
      </group>
      <group position-y={-0.04} rotation-x={Math.PI}>
        <Disc radius={radius} highlighted={highlighted} />
      </group>
    </group>
  )
}
