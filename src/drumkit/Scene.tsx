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
import { OBJECTS, OBJECT_IDS, type ObjectId } from './objects'
import type { PieceId } from './pieces'
import { useQuality } from './quality'
import Room from './Room'
import Targets from './Targets'
import { BEAT, color } from './tokens'

type SceneProps = Omit<KitProps, 'outlined'> & {
  /** The object with a glowing edge, or one drum when playing */
  glowing: ObjectId | PieceId | null
  aimed: ObjectId | null
  /** See Room.tsx */
  project: number
  badgeLooks: number
  showLabels: boolean
  camera: CameraProps
}

export default function Scene({
  glowing,
  aimed,
  project,
  badgeLooks,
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
      <fog attach="fog" args={[color.night, 8, 40]} />
      <Targets ref={targets} />
      <CameraRig {...camera} targets={targets} totalHits={totalHits} />
      <Lights quality={quality} totalHits={totalHits} crashes={kit.crashes} />
      {!reducedMotion && <Dust count={high ? 40 : 20} paused={camera.paused} />}
      <Selection>
        <Room outlined={outlined as ObjectId | null} project={project} badgeLooks={badgeLooks} />
        <Kit {...kit} outlined={outlined} />
        <Effects quality={quality} glowing={glowing !== null} />
      </Selection>
      {OBJECT_IDS.map((id) => {
        const { label } = OBJECTS[id]
        return (
          label && (
            <Label
              key={id}
              id={id}
              {...label}
              shown={showLabels}
              aimed={aimed === id}
              targets={targets}
              onUse={(used) => camera.onUse({ id: used })}
            />
          )
        )
      })}
    </Canvas>
  )
}
