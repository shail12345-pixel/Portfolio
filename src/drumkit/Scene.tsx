import { Canvas } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Selection } from '@react-three/postprocessing'
import CameraRig, { type CameraProps } from './CameraRig'
import Dust from './Dust'
import Effects from './Effects'
import { useLinger, useReducedMotion } from './hooks'
import Kit, { type KitProps } from './Kit'
import Lights from './Lights'
import { PIECES, type PieceId } from './pieces'
import { useQuality } from './quality'
import Room from './Room'
import { BEAT, color } from './tokens'

type SceneProps = Omit<KitProps, 'outlined'> & {
  hovered: PieceId | null
  /** The piece whose section name is showing */
  labelled: PieceId | null
  camera: CameraProps
}

export default function Scene({ hovered, labelled, camera, ...kit }: SceneProps) {
  const quality = useQuality()
  const high = quality === 'high'
  const reducedMotion = useReducedMotion()
  // Both stay a moment longer than needed, so they can fade out
  const outlined = useLinger(hovered, BEAT / 2)
  const label = useLinger(labelled, BEAT / 2)
  const totalHits = Object.values(kit.hits).reduce((sum, hits) => sum + hits, 0)

  return (
    <Canvas
      className="dk-canvas"
      // Only draw when something changes, which stops completely when paused
      frameloop="demand"
      shadows="percentage"
      dpr={[1, high ? 1.75 : 1.5]}
      style={{ cursor: hovered ? 'pointer' : 'auto' }}
    >
      <color attach="background" args={[color.night]} />
      {/* Far surfaces settle at night, so no corner ever goes fully black */}
      <fog attach="fog" args={[color.night, 8, 42]} />
      <CameraRig {...camera} totalHits={totalHits} />
      <Lights quality={quality} totalHits={totalHits} />
      <Room />
      {!reducedMotion && <Dust count={high ? 40 : 20} paused={camera.paused} />}
      <Selection>
        <Kit {...kit} outlined={outlined} />
        <Effects quality={quality} hovering={hovered !== null} />
      </Selection>
      {label && (
        <Html
          key={label}
          position={PIECES[label].labelAt}
          center
          zIndexRange={[5, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="dk-label" data-leaving={labelled === null}>
            Open {PIECES[label].section}
          </div>
        </Html>
      )}
    </Canvas>
  )
}
