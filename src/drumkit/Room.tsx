import {
  ExtrudeGeometry,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Path,
  Shape,
  ShapeGeometry,
} from 'three'
import { Select } from '@react-three/postprocessing'
import Awards from './Awards'
import Badges from './Badges'
import Desk from './Desk'
import { DOOR, LAMP, ROOM, THRONE, WINDOW } from './layout'
import { chrome, rubber } from './materials'
import type { ObjectId } from './objects'
import { Rod, Foot, type Vec3 } from './parts'
import { floorboards, nightSky, rugGrain, wallShade } from './textures'
import { color } from './tokens'

type RoomProps = {
  /** The object with a glowing edge, as the drums have in Kit.tsx */
  outlined: ObjectId | null
  /** The project on the monitor */
  project: number
  /** Goes up each time someone looks at the badges, which makes them sway */
  badgeLooks: number
}

export default function Room({ outlined, project, badgeLooks }: RoomProps) {
  return (
    <group>
      <Shell />
      <Window />
      <Rug />
      <Lamp />
      <Desk outlined={outlined} project={project} />
      <Awards outlined={outlined} />
      <Select enabled={outlined === 'badges'}>
        <Badges looks={badgeLooks} />
      </Select>
      <Doorway />
      <Select enabled={outlined === 'door'}>
        <Door />
      </Select>
      <Select enabled={outlined === 'throne'}>
        <Throne />
      </Select>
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

/** The lamp barely reaches this side, so it makes up a little of its own light */
const nearWall = new MeshLambertMaterial({
  color: color.wallSlate,
  emissive: color.wallSlate,
  emissiveIntensity: 0.32,
})
const doorTrim = new MeshLambertMaterial({
  color: color.hickory,
  emissive: color.hickory,
  emissiveIntensity: 0.05,
})
/** Darker than its frame, or a surface this big takes over the view */
const doorLeaf = new MeshLambertMaterial({
  color: color.floor,
  emissive: color.hickory,
  emissiveIntensity: 0.05,
})
const glass = new MeshBasicMaterial({ map: nightSky, fog: false })
const paintedWood = new MeshLambertMaterial({
  color: color.chrome,
  emissive: color.windowLight,
  emissiveIntensity: 0.05,
})

/** Behind the kit. The light through it is in Lights.tsx. */
function Window() {
  const { x, y, width, height } = WINDOW
  const bar = 0.14
  return (
    <group position={[x, y, ROOM.back]}>
      <mesh position-z={0.02} material={glass}>
        <planeGeometry args={[width, height]} />
      </mesh>
      {[-1, 0, 1].map((side) => (
        <group key={side}>
          <mesh position={[(side * width) / 2, 0, 0.07]} material={paintedWood}>
            <boxGeometry args={[side ? bar * 1.4 : bar * 0.8, height, side ? 0.2 : 0.1]} />
          </mesh>
          <mesh position={[0, (side * height) / 2, 0.07]} material={paintedWood}>
            <boxGeometry args={[width + bar * 1.4, side ? bar * 1.4 : bar * 0.8, side ? 0.2 : 0.1]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -height / 2 - 0.12, 0.2]} material={paintedWood}>
        <boxGeometry args={[width + 0.7, 0.1, 0.5]} />
      </mesh>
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

/** The near wall, with the opening they start in */
function Doorway() {
  const { x, width, height } = DOOR
  const side = width / 2
  return (
    <group position={[x, 0, ROOM.front]}>
      {[-1, 1].map((direction) => (
        <mesh key={direction} position={[direction * (side + 6), ROOM.height / 2, 0]} material={nearWall}>
          <boxGeometry args={[12, ROOM.height, 0.5]} />
        </mesh>
      ))}
      <mesh position={[0, (height + ROOM.height) / 2, 0]} material={nearWall}>
        <boxGeometry args={[width, ROOM.height - height, 0.5]} />
      </mesh>
    </group>
  )
}

/** The frame around the opening, and the door itself, standing open */
function Door() {
  const { x, width, height, leaf } = DOOR
  return (
    <group>
      <group position={[x, 0, ROOM.front]}>
        {[-1, 1].map((direction) => (
          <mesh
            key={direction}
            position={[direction * (width / 2 + 0.02), height / 2, 0]}
            material={doorTrim}
          >
            <boxGeometry args={[0.16, height, 0.64]} />
          </mesh>
        ))}
        <mesh position={[0, height, 0]} material={doorTrim}>
          <boxGeometry args={[width + 0.2, 0.16, 0.64]} />
        </mesh>
      </group>
      <group position={[leaf.x, height / 2, leaf.z]} rotation-y={leaf.turn}>
        <mesh material={doorLeaf}>
          <boxGeometry args={[width - 0.1, height - 0.15, 0.12]} />
        </mesh>
        <mesh position={[width / 2 - 0.35, -0.5, -0.15]} material={chrome}>
          <sphereGeometry args={[0.09, 24, 16]} />
        </mesh>
      </group>
    </group>
  )
}

/** A round padded seat on three legs */
function Throne() {
  const { x, z, radius, height } = THRONE
  const seat = 0.3
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={height - seat / 2} material={rubber} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * 0.94, seat, 48]} />
      </mesh>
      <Rod from={[0, 0.35, 0]} to={[0, height - seat, 0]} radius={0.05} />
      {[0.5, 2.6, 4.7].map((angle) => {
        const foot: Vec3 = [Math.cos(angle) * 0.6, 0.04, Math.sin(angle) * 0.6]
        return (
          <group key={angle}>
            <Rod from={[0, 0.85, 0]} to={foot} />
            <Foot position={foot} />
          </group>
        )
      })}
    </group>
  )
}

/* ---------- Rug ---------- */

const RUG_WIDTH = 8.2
const RUG_DEPTH = 7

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
    <group position={[0, -0.05, 0.1]} rotation-x={-Math.PI / 2}>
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
