import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Selection } from '@react-three/postprocessing'
import type { Group } from 'three'
import CameraRig, { type CameraProps } from './CameraRig'
import Dust from './Dust'
import Effects from './Effects'
import { useLinger, useReducedMotion } from './hooks'
import Kit, { type KitProps } from './Kit'
import Label from './Label'
import Lights from './Lights'
import { OBJECT_IDS, type ObjectId } from './objects'
import { useQuality } from './quality'
import Room from './Room'
import Targets from './Targets'
import { BEAT, color } from './tokens'

type SceneProps = Omit<KitProps, 'outlined'> & {
  /** The object with a glowing edge */
  glowing: ObjectId | null
  /** The object whose label shows what it opens */
  expanded: ObjectId | null
  showLabels: boolean
  camera: CameraProps
}

export default function Scene({
  glowing,
  expanded,
  showLabels,
  camera,
  ...kit
}: SceneProps) {
  const quality = useQuality()
  const high = quality === 'high'
  const reducedMotion = useReducedMotion()
  // Stays a moment longer than needed, so it can fade out
  const outlined = useLinger(glowing, BEAT / 2)
  const totalHits = Object.values(kit.hits).reduce((sum, hits) => sum + hits, 0)
  const targets = useRef<Group>(null)

  return (
    <Canvas
      className="dk-canvas"
      // Only draw when something changes, which stops completely when paused
      frameloop="demand"
      shadows="percentage"
      dpr={[1, high ? 1.75 : 1.5]}
      style={{ cursor: kit.playable && glowing ? 'pointer' : 'auto' }}
    >
      <color attach="background" args={[color.night]} />
      {/* Far surfaces settle at night, so no corner ever goes fully black */}
      <fog attach="fog" args={[color.night, 8, 42]} />
      <Targets ref={targets} />
      <CameraRig {...camera} targets={targets} totalHits={totalHits} />
      <Lights quality={quality} totalHits={totalHits} />
      {!reducedMotion && <Dust count={high ? 40 : 20} paused={camera.paused} />}
      <Selection>
        <Room outlined={outlined} />
        <Kit {...kit} outlined={outlined} />
        <Effects quality={quality} glowing={glowing !== null} />
      </Selection>
      {OBJECT_IDS.map((id) => (
        <Label
          key={id}
          id={id}
          shown={showLabels && !(id === 'throne' && camera.seated)}
          expanded={expanded === id}
          targets={targets}
          onUse={camera.onUse}
        />
      ))}
    </Canvas>
  )
}
