import { useLayoutEffect } from 'react'
import { MathUtils, type PerspectiveCamera } from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { Environment, Html, Lightformer, OrbitControls } from '@react-three/drei'
import Kit, { type KitProps } from './Kit'
import type { Vec3 } from './parts'
import { PIECES, type PieceId } from './pieces'

type SceneProps = KitProps & {
  /** The piece whose section name is showing */
  labelled: PieceId | null
}

export default function Scene({ labelled, ...kit }: SceneProps) {
  return (
    <Canvas
      // Only draw when something changes, so an idle tab costs nothing
      frameloop="demand"
      shadows="percentage"
      dpr={[1, 2]}
      style={{ cursor: kit.hovered ? 'pointer' : 'auto' }}
    >
      <color attach="background" args={['#120d0b']} />
      <DrummersView />
      <Lights />
      <Room />
      <Kit {...kit} />
      {labelled && (
        <Html
          key={labelled}
          position={PIECES[labelled].labelAt}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="dk-label">{PIECES[labelled].section}</div>
        </Html>
      )}
    </Canvas>
  )
}

/* ---------- Camera ---------- */

const LOOK_AT: Vec3 = [0, 1.75, -0.2]
const KIT_HALF_WIDTH = 4.1

/**
 * Puts the camera at the throne. Narrow screens back it up until the whole kit
 * fits, and raise it a little so the kit fills more of a tall screen.
 */
function DrummersView() {
  const get = useThree((state) => state.get)
  const aspect = useThree((state) => state.size.width / state.size.height)

  const portrait = aspect < 1
  const fov = portrait ? 52 : 45
  const polar = MathUtils.degToRad(portrait ? 46 : 55)
  const halfWidthPerUnit = Math.tan(MathUtils.degToRad(fov / 2)) * aspect
  const distance = Math.max(6.3, KIT_HALF_WIDTH / halfWidthPerUnit)

  useLayoutEffect(() => {
    const { camera, invalidate } = get()
    const perspective = camera as PerspectiveCamera
    perspective.fov = fov
    perspective.position.set(
      LOOK_AT[0],
      LOOK_AT[1] + Math.cos(polar) * distance,
      LOOK_AT[2] + Math.sin(polar) * distance,
    )
    perspective.lookAt(...LOOK_AT)
    perspective.updateProjectionMatrix()
    invalidate()
  }, [get, fov, polar, distance])

  return (
    <OrbitControls
      target={LOOK_AT}
      enablePan={false}
      enableZoom={false}
      rotateSpeed={0.35}
      minAzimuthAngle={-0.35}
      maxAzimuthAngle={0.35}
      minPolarAngle={polar - 0.15}
      maxPolarAngle={polar + 0.12}
    />
  )
}

/* ---------- Lighting and room ---------- */

function Lights() {
  return (
    <>
      <hemisphereLight args={['#ffe6cc', '#2a1a12', 0.5]} />
      <spotLight
        position={[-2.5, 9, 4]}
        angle={0.5}
        penumbra={1}
        intensity={270}
        color="#ffe9d2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <spotLight
        position={[5, 7, -3]}
        angle={0.7}
        penumbra={1}
        intensity={60}
        color="#ffb27a"
      />
      {/* Softboxes that only exist as reflections in the chrome and brass */}
      <Environment resolution={128} frames={1}>
        <color attach="background" args={['#1d1511']} />
        <Lightformer position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[8, 4, 1]} intensity={2.2} color="#fff0dc" />
        <Lightformer position={[0, -4, 6]} target={[0, 0, 0]} scale={[9, 4, 1]} intensity={1.1} color="#fff0dc" />
        <Lightformer position={[-7, 3, 1]} rotation-y={Math.PI / 2} scale={[5, 3, 1]} intensity={1.4} color="#ffd3a1" />
        <Lightformer position={[7, 3, -1]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} intensity={1} color="#ffc9a0" />
      </Environment>
    </>
  )
}

const PLANK_COLORS = ['#54392a', '#5d402f', '#4d3426', '#593c2b', '#513728']
const PLANK_WIDTH = 0.6
const PLANK_COUNT = 40

function Room() {
  return (
    <group>
      {Array.from({ length: PLANK_COUNT }, (_, i) => (
        <mesh
          key={i}
          position={[(i - PLANK_COUNT / 2 + 0.5) * PLANK_WIDTH, 0, 0]}
          rotation-x={-Math.PI / 2}
          receiveShadow
        >
          {/* The small gap leaves a dark seam between boards */}
          <planeGeometry args={[PLANK_WIDTH - 0.015, 24]} />
          <meshStandardMaterial
            color={PLANK_COLORS[(i * 7 + (i % 3)) % PLANK_COLORS.length]}
            roughness={0.62}
            envMapIntensity={0.35}
          />
        </mesh>
      ))}
      <mesh position={[0, 5, -7]} receiveShadow>
        <planeGeometry args={[40, 10]} />
        <meshStandardMaterial color="#3a2a22" roughness={1} envMapIntensity={0.3} />
      </mesh>
    </group>
  )
}
