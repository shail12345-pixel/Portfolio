import { ExtrudeGeometry, MeshLambertMaterial, Path, Shape, ShapeGeometry } from 'three'
import { DOORWAY, LAMP, ROOM } from './layout'
import { rubber } from './materials'
import type { Vec3 } from './parts'
import { floorboards, rugGrain, wallShade } from './textures'
import { color } from './tokens'

export default function Room() {
  return (
    <group>
      <Shell />
      <Rug />
      <PictureFrame />
      <Doorway />
      <Lamp />
    </group>
  )
}

/* ---------- Walls, floor and ceiling ---------- */

// Lambert has no shine. On surfaces this large, shine reads as plastic.
// The walls give off a little of their own color, standing in for all the
// light that would bounce around a real room.
const wall = new MeshLambertMaterial({
  color: color.wallSlate,
  map: wallShade,
  emissive: color.wallSlate,
  emissiveMap: wallShade,
  emissiveIntensity: 0.42,
})
const plainWall = new MeshLambertMaterial({
  color: color.wallSlate,
  emissive: color.wallSlate,
  emissiveIntensity: 0.12,
})
const ceiling = new MeshLambertMaterial({ color: color.charcoal, map: wallShade })
const boards = new MeshLambertMaterial({ color: color.floor, map: floorboards })

const FLOOR_Y = -0.05
const DEPTH = ROOM.front - ROOM.back
const MIDDLE_Z = (ROOM.front + ROOM.back) / 2

function Shell() {
  const { width, height, back } = ROOM
  const wallY = height / 2 + FLOOR_Y
  return (
    <group>
      <mesh position={[0, FLOOR_Y, MIDDLE_Z]} rotation-x={-Math.PI / 2} material={boards} receiveShadow>
        <planeGeometry args={[width, DEPTH]} />
      </mesh>
      <mesh position={[0, height + FLOOR_Y, MIDDLE_Z]} rotation-x={Math.PI / 2} material={ceiling}>
        <planeGeometry args={[width, DEPTH]} />
      </mesh>
      <mesh position={[0, wallY, back]} material={wall} receiveShadow>
        <planeGeometry args={[width, height]} />
      </mesh>
      <Skirting position={[0, FLOOR_Y + 0.2, back + 0.05]} size={[width, 0.4, 0.1]} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            position={[(side * width) / 2, wallY, MIDDLE_Z]}
            rotation-y={(-side * Math.PI) / 2}
            material={wall}
            receiveShadow
          >
            <planeGeometry args={[DEPTH, height]} />
          </mesh>
          <Skirting
            position={[side * (width / 2 - 0.05), FLOOR_Y + 0.2, MIDDLE_Z]}
            size={[0.1, 0.4, DEPTH]}
          />
        </group>
      ))}
    </group>
  )
}

function Skirting({ position, size }: { position: Vec3; size: Vec3 }) {
  return (
    <mesh position={position} material={plainWall}>
      <boxGeometry args={size} />
    </mesh>
  )
}

/* ---------- Things in the room ---------- */

const darkWood = new MeshLambertMaterial({ color: color.charcoal })
const frameWood = new MeshLambertMaterial({ color: color.hickory })
const FRAME = { width: 2.3, height: 1.7, border: 0.12 }

/** Empty for now. It hangs in view of the throne, ready to become clickable. */
function PictureFrame() {
  const { width, height, border } = FRAME
  return (
    <group name="picture-frame" position={[-2.7, 4.35, ROOM.back + 0.06]}>
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshLambertMaterial color={color.charcoal} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[(side * width) / 2, 0, 0.04]} material={frameWood}>
            <boxGeometry args={[border, height + border, 0.14]} />
          </mesh>
          <mesh position={[0, (side * height) / 2, 0.04]} material={frameWood}>
            <boxGeometry args={[width + border, border, 0.14]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** The can the spotlight comes from */
function Lamp() {
  const [x, y, z] = LAMP
  return (
    <group position={[x, y + 0.25, z]}>
      <mesh material={rubber}>
        <cylinderGeometry args={[0.24, 0.3, 0.55, 32, 1, true]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={-0.2}>
        <circleGeometry args={[0.27, 32]} />
        <meshBasicMaterial color={color.lampLight} />
      </mesh>
    </group>
  )
}

const DOOR_WIDTH = 3.4
const DOOR_HEIGHT = 7.6

/** The near wall, with an opening to look through on the start screen */
function Doorway() {
  const side = DOOR_WIDTH / 2
  return (
    <group position={[DOORWAY.x, 0, DOORWAY.z]}>
      {[-1, 1].map((direction) => (
        <group key={direction}>
          <mesh position={[direction * (side + 7), 5, 0]} material={plainWall}>
            <boxGeometry args={[14, 10, 0.5]} />
          </mesh>
          <mesh position={[direction * (side + 0.02), DOOR_HEIGHT / 2, 0]} material={darkWood}>
            <boxGeometry args={[0.16, DOOR_HEIGHT, 0.64]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, DOOR_HEIGHT + 1.2, 0]} material={plainWall}>
        <boxGeometry args={[DOOR_WIDTH, 2.4, 0.5]} />
      </mesh>
      <mesh position={[0, DOOR_HEIGHT, 0]} material={darkWood}>
        <boxGeometry args={[DOOR_WIDTH + 0.2, 0.16, 0.64]} />
      </mesh>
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

const trimShape = traceRug(new Shape(), 0.22)
trimShape.holes.push(traceRug(new Path(), 0.255))
const trimGeometry = new ShapeGeometry(trimShape)

function Rug() {
  return (
    <group position={[0, -0.05, -0.35]} rotation-x={-Math.PI / 2}>
      <mesh geometry={rugGeometry} receiveShadow>
        <meshLambertMaterial
          color={color.charcoal}
          bumpMap={rugGrain}
          bumpScale={2}
        />
      </mesh>
      <mesh geometry={trimGeometry} position-z={0.05} receiveShadow>
        <meshLambertMaterial color={color.rugTrim} />
      </mesh>
    </group>
  )
}
