import { ExtrudeGeometry, MeshLambertMaterial, Path, Shape, ShapeGeometry } from 'three'
import { DOORWAY } from './layout'
import { radialFade, rugGrain } from './textures'

export default function Room() {
  return (
    <group>
      <Floor />
      <Rug />
      <BackWall />
      <Doorway />
    </group>
  )
}

/** A dark disc that dissolves before it can form a horizon line */
function Floor() {
  return (
    <mesh position={[0, -0.06, 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[15, 64]} />
      {/* Lambert has no shine, which would show up as grey at this low angle */}
      <meshLambertMaterial
        color="#2b231d"
        alphaMap={radialFade}
        transparent
      />
    </mesh>
  )
}

/** A faint pool of light on the wall behind the kit, gone before the floor */
function BackWall() {
  return (
    <mesh position={[0, 6.5, -9]}>
      <planeGeometry args={[26, 13]} />
      <meshBasicMaterial color="#1c1410" alphaMap={radialFade} transparent />
    </mesh>
  )
}

const wall = new MeshLambertMaterial({ color: '#14100e' })
const trim = new MeshLambertMaterial({ color: '#3a2a20' })

const DOOR_WIDTH = 3.4
const DOOR_HEIGHT = 7.6

/** The near wall, with an opening to look through on the start screen */
function Doorway() {
  const side = DOOR_WIDTH / 2
  return (
    <group position={[DOORWAY.x, 0, DOORWAY.z]}>
      {[-1, 1].map((direction) => (
        <group key={direction}>
          <mesh position={[direction * (side + 5), 5, 0]} material={wall}>
            <boxGeometry args={[10, 10, 0.5]} />
          </mesh>
          <mesh position={[direction * (side + 0.02), DOOR_HEIGHT / 2, 0]} material={trim}>
            <boxGeometry args={[0.16, DOOR_HEIGHT, 0.64]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, DOOR_HEIGHT + 1.2, 0]} material={wall}>
        <boxGeometry args={[DOOR_WIDTH, 2.4, 0.5]} />
      </mesh>
      <mesh position={[0, DOOR_HEIGHT, 0]} material={trim}>
        <boxGeometry args={[DOOR_WIDTH + 0.2, 0.16, 0.64]} />
      </mesh>
      {/* Spill from the kit's spotlight, just enough to outline the frame */}
      <pointLight position={[1, 5, -3]} intensity={9} distance={9} color="#ffcf9e" />
    </group>
  )
}

/* ---------- Rug ---------- */

const RUG_WIDTH = 9
const RUG_DEPTH = 6.8

/** Traces a rounded rectangle, pulled in from the rug's edge by `inset` */
function traceRug<T extends Path>(path: T, inset: number): T {
  const x = RUG_WIDTH / 2 - inset
  const y = RUG_DEPTH / 2 - inset
  const r = 0.35 - inset / 2
  path.moveTo(-x + r, -y)
  path.lineTo(x - r, -y)
  path.quadraticCurveTo(x, -y, x, -y + r)
  path.lineTo(x, y - r)
  path.quadraticCurveTo(x, y, x - r, y)
  path.lineTo(-x + r, y)
  path.quadraticCurveTo(-x, y, -x, y - r)
  path.lineTo(-x, -y + r)
  path.quadraticCurveTo(-x, -y, -x + r, -y)
  return path
}

const rugGeometry = new ExtrudeGeometry(traceRug(new Shape(), 0), {
  depth: 0.03,
  bevelSize: 0.015,
  bevelThickness: 0.015,
  bevelSegments: 2,
})

const trimShape = traceRug(new Shape(), 0.2)
trimShape.holes.push(traceRug(new Path(), 0.26))
const trimGeometry = new ShapeGeometry(trimShape)

function Rug() {
  return (
    <group position={[0, -0.05, -0.35]} rotation-x={-Math.PI / 2}>
      <mesh geometry={rugGeometry} receiveShadow>
        <meshLambertMaterial
          color="#3a383c"
          bumpMap={rugGrain}
          bumpScale={2}
        />
      </mesh>
      <mesh geometry={trimGeometry} position-z={0.05} receiveShadow>
        <meshLambertMaterial color="#2d68c4" />
      </mesh>
    </group>
  )
}
