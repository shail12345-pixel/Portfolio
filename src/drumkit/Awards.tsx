import { Select } from '@react-three/postprocessing'
import { CERTIFICATE, ROOM, SHELF } from './layout'
import { aluminum, darkPlastic, maroon, oak, oldBrass, rubber } from './materials'
import type { ObjectId } from './objects'
import { Rod, type Vec3 } from './parts'
import { certificate } from './signs'

/** The trophy shelf on the left wall, and the certificate by the window */
export default function Awards({ outlined }: { outlined: ObjectId | null }) {
  return (
    <>
      <Select enabled={outlined === 'shelf'}>
        <Shelf />
      </Select>
      <Select enabled={outlined === 'certificate'}>
        <Certificate />
      </Select>
    </>
  )
}

function Shelf() {
  const { x, y, z, width, depth, gap } = SHELF
  return (
    <group position={[x, y, z]} rotation-y={Math.PI / 2}>
      {[0, gap].map((level) => (
        <mesh key={level} position={[0, level, depth / 2]} material={oak}>
          <boxGeometry args={[width, 0.1, depth]} />
        </mesh>
      ))}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (width / 2 - 0.3), gap / 2, 0.06]} material={oak}>
          <boxGeometry args={[0.1, gap, 0.1]} />
        </mesh>
      ))}
      <Robot position={[-0.55, 0.05, 0.5]} />
      <Trophy position={[1.05, 0.05, 0.48]} size={1} />
      <Plaque position={[-0.95, gap + 0.05, 0.4]} />
      <Trophy position={[0.2, gap + 0.05, 0.48]} size={0.85} />
      <Trophy position={[1.05, gap + 0.05, 0.48]} size={0.68} />
    </group>
  )
}

/** Loosely after a VEX robot: metal channel, big wheels and a lifting arm */
function Robot({ position }: { position: Vec3 }) {
  return (
    <group position={position} rotation-y={0.45}>
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * 0.4}>
          <mesh position-y={0.2} material={aluminum}>
            <boxGeometry args={[0.06, 0.12, 0.84]} />
          </mesh>
          {[-0.28, 0, 0.28].map((z) => (
            <group key={z} position={[side * 0.08, 0.14, z]} rotation-z={Math.PI / 2}>
              <mesh material={rubber}>
                <cylinderGeometry args={[0.135, 0.135, 0.08, 28]} />
              </mesh>
              <mesh material={maroon}>
                <cylinderGeometry args={[0.075, 0.075, 0.09, 20]} />
              </mesh>
            </group>
          ))}
          {/* Towers, each with a gear at the arm's joint */}
          <mesh position={[side * -0.12, 0.58, -0.22]} material={aluminum}>
            <boxGeometry args={[0.05, 0.7, 0.1]} />
          </mesh>
          <mesh
            position={[side * -0.06, 0.86, -0.22]}
            rotation-z={Math.PI / 2}
            material={maroon}
          >
            <cylinderGeometry args={[0.13, 0.13, 0.04, 12]} />
          </mesh>
          <Rod
            from={[side * -0.17, 0.86, -0.22]}
            to={[side * -0.17, 0.66, 0.42]}
            radius={0.03}
            material={aluminum}
          />
        </group>
      ))}
      <mesh position={[0, 0.2, -0.3]} material={aluminum}>
        <boxGeometry args={[0.76, 0.1, 0.06]} />
      </mesh>
      <mesh position={[0, 0.2, 0.3]} material={aluminum}>
        <boxGeometry args={[0.76, 0.1, 0.06]} />
      </mesh>
      {/* The brain and battery */}
      <mesh position={[0, 0.34, 0.02]} material={darkPlastic}>
        <boxGeometry args={[0.42, 0.16, 0.32]} />
      </mesh>
      {/* Claw */}
      <mesh position={[0, 0.64, 0.44]} material={maroon}>
        <boxGeometry args={[0.52, 0.1, 0.06]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.2, 0.62, 0.56]} material={aluminum}>
          <boxGeometry args={[0.04, 0.12, 0.24]} />
        </mesh>
      ))}
    </group>
  )
}

function Trophy({ position, size }: { position: Vec3; size: number }) {
  return (
    <group position={position} scale={size}>
      <mesh position-y={0.11} material={darkPlastic}>
        <boxGeometry args={[0.4, 0.22, 0.4]} />
      </mesh>
      <mesh position-y={0.36} material={oldBrass}>
        <cylinderGeometry args={[0.04, 0.12, 0.28, 32]} />
      </mesh>
      <mesh position-y={0.72} material={oldBrass}>
        <cylinderGeometry args={[0.25, 0.09, 0.46, 40]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.24, 0.76, 0]} material={oldBrass}>
          <torusGeometry args={[0.11, 0.022, 12, 32]} />
        </mesh>
      ))}
    </group>
  )
}

/** Blank until there's something true to engrave on it */
function Plaque({ position }: { position: Vec3 }) {
  return (
    <group position={position} rotation-x={-0.16}>
      <mesh position-y={0.42} material={maroon}>
        <boxGeometry args={[0.66, 0.84, 0.07]} />
      </mesh>
      <mesh position={[0, 0.42, 0.04]} material={oldBrass}>
        <boxGeometry args={[0.5, 0.62, 0.02]} />
      </mesh>
    </group>
  )
}

function Certificate() {
  const { x, y, width, height } = CERTIFICATE
  const border = 0.1
  return (
    <group position={[x, y, ROOM.back]}>
      <mesh position-z={0.05} material={oak}>
        <boxGeometry args={[width + border * 2, height + border * 2, 0.1]} />
      </mesh>
      <mesh position-z={0.105}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={certificate} roughness={0.8} />
      </mesh>
    </group>
  )
}
