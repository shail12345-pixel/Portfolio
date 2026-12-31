import { Select } from '@react-three/postprocessing'
import { MeshBasicMaterial } from 'three'
import { CHAIR, DESK, LAPTOP } from './layout'
import { aluminum, darkPlastic, fabric, maroon, oak } from './materials'
import Monitor from './Monitor'
import type { ObjectId } from './objects'
import { Rod, type Vec3 } from './parts'
import { stickers } from './signs'
import { color } from './tokens'

type DeskProps = { outlined: ObjectId | null; project: number }

/** The desk against the right wall, and what's on it. Built facing +Z. */
export default function Desk({ outlined, project }: DeskProps) {
  const { x, z, width, depth, height } = DESK
  return (
    <>
      <group position={[x, 0, z]} rotation-y={-Math.PI / 2}>
        <mesh position-y={height - 0.06} material={oak} castShadow receiveShadow>
          <boxGeometry args={[width, 0.12, depth]} />
        </mesh>
        {/* A set of drawers one side, a pair of legs the other */}
        <mesh position={[width / 2 - 0.7, height / 2 + 0.05, -0.05]} material={oak} castShadow>
          <boxGeometry args={[1.2, height - 0.32, depth - 0.3]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} position={[width / 2 - 0.7, 0.58 + i * 0.68, depth / 2 - 0.19]}>
            <mesh material={oak}>
              <boxGeometry args={[1.08, 0.6, 0.04]} />
            </mesh>
            <mesh position-z={0.05} material={darkPlastic}>
              <boxGeometry args={[0.36, 0.05, 0.06]} />
            </mesh>
          </group>
        ))}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[-width / 2 + 0.14, height / 2 - 0.06, side * (depth / 2 - 0.14)]}
            material={oak}
            castShadow
          >
            <boxGeometry args={[0.14, height - 0.12, 0.14]} />
          </mesh>
        ))}

        <Select enabled={outlined === 'monitor'}>
          <Monitor project={project} />
        </Select>
        <Select enabled={outlined === 'laptop'}>
          <Laptop />
        </Select>
        <DeskLamp position={[1.95, height, 0.1]} />
      </group>
      <Chair />
    </>
  )
}

const LID = { width: 1.35, height: 0.92 }
/** Leaning back towards the room, as open laptops do */
const LID_TILT = 0.1

/** Open, and facing the wall, so the room sees the stickers on its lid */
function Laptop() {
  return (
    <group position={[LAPTOP.x, DESK.height + 0.03, LAPTOP.z]} rotation-y={0.12}>
      <mesh position-z={-0.46} material={aluminum} castShadow>
        <boxGeometry args={[LID.width, 0.05, LID.height]} />
      </mesh>
      <group rotation-x={LID_TILT}>
        <mesh position-y={LID.height / 2} material={darkPlastic} castShadow>
          <boxGeometry args={[LID.width, LID.height, 0.035]} />
        </mesh>
        <mesh position={[0, LID.height / 2, 0.02]}>
          <planeGeometry args={[LID.width * 0.98, LID.height * 0.97]} />
          <meshStandardMaterial map={stickers} transparent roughness={0.55} />
        </mesh>
      </group>
    </group>
  )
}

const bulb = new MeshBasicMaterial({ color: color.lampLight })

function DeskLamp({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position-y={0.04} material={darkPlastic} castShadow>
        <cylinderGeometry args={[0.3, 0.33, 0.08, 40]} />
      </mesh>
      <Rod from={[0, 0.05, -0.1]} to={[0, 1.55, -0.25]} radius={0.03} material={darkPlastic} />
      <Rod from={[0, 1.55, -0.25]} to={[0, 1.72, 0.2]} radius={0.03} material={darkPlastic} />
      <group position={[0, 1.62, 0.25]} rotation-x={-0.2}>
        <mesh material={maroon}>
          <cylinderGeometry args={[0.12, 0.36, 0.42, 40, 1, true]} />
        </mesh>
        <mesh position-y={-0.1} material={bulb}>
          <sphereGeometry args={[0.13, 24, 16]} />
        </mesh>
      </group>
    </group>
  )
}

/** Pushed back and turned a little, as if someone just got up */
function Chair() {
  const seat = 1.55
  return (
    <group position={[CHAIR.x, 0, CHAIR.z]} rotation-y={Math.PI / 2 + 0.5}>
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i / 5) * Math.PI * 2 + 0.3
        const foot: Vec3 = [Math.cos(angle) * 0.72, 0.13, Math.sin(angle) * 0.72]
        return (
          <group key={i}>
            <Rod from={[0, 0.26, 0]} to={foot} radius={0.045} material={darkPlastic} />
            <mesh position={[foot[0], 0.07, foot[2]]} material={darkPlastic}>
              <sphereGeometry args={[0.08, 20, 14]} />
            </mesh>
          </group>
        )
      })}
      <Rod from={[0, 0.25, 0]} to={[0, seat, 0]} radius={0.06} material={darkPlastic} />
      <Cushion position={[0, seat, 0]} size={[1.45, 0.24, 1.4]} />
      <Rod from={[0, seat, -0.6]} to={[0, seat + 0.7, -0.78]} radius={0.05} material={darkPlastic} />
      <Cushion position={[0, seat + 0.95, -0.78]} size={[1.3, 1, 0.2]} />
    </group>
  )
}


function Cushion({ position, size }: { position: Vec3; size: Vec3 }) {
  return (
    <mesh position={position} material={fabric} castShadow receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  )
}
