import { useLayoutEffect, useRef, useState } from 'react'
import { Object3D, type SpotLight } from 'three'
import { Environment, useEnvironment } from '@react-three/drei'
import studioFile from '@pmndrs/assets/hdri/studio.exr.js'
import { LAMP } from './layout'
import { setReflections } from './materials'
import type { Quality } from './quality'
import { useHitSpring } from './springs'
import { windowPanes } from './textures'
import { color } from './tokens'

const LAMP_POWER = 230

type LightsProps = {
  quality: Quality
  /** Every hit on any piece makes the lamp pulse */
  totalHits: number
}

export default function Lights({ quality, totalHits }: LightsProps) {
  // A photo studio for the metal to reflect. The file ships with the site;
  // drei's own preset would fetch it from a third-party server.
  const studio = useEnvironment({ files: studioFile })
  useLayoutEffect(() => setReflections(studio), [studio])

  const lamp = useRef<SpotLight>(null)
  useHitSpring(totalHits, { swingsPerBeat: 1, settleBeats: 0.25 }, (spring) => {
    if (lamp.current) lamp.current.intensity = LAMP_POWER * (1 + 1.4 * spring.position)
  })

  const shadowSize = quality === 'high' ? 2048 : 1024
  return (
    <>
      <spotLight
        ref={lamp}
        position={LAMP}
        angle={0.6}
        penumbra={0.85}
        intensity={LAMP_POWER}
        color={color.lampLight}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* Lamp light that has bounced off the kit and back onto the walls */}
      <pointLight position={[0, 6, -2]} intensity={45} color={color.lampLight} />
      <WindowLight />
      {/* Just enough to keep the shadows at night instead of black */}
      <hemisphereLight args={[color.windowLight, color.charcoal, 0.6]} />
      <Environment map={studio} environmentIntensity={0.02} />
    </>
  )
}

/** Night sky through a window behind the left wall, landing on the back wall */
function WindowLight() {
  const [target] = useState(() => {
    const object = new Object3D()
    object.position.set(4.6, 4.6, -8)
    return object
  })
  return (
    <>
      <primitive object={target} />
      <spotLight
        position={[-17, 12, 9]}
        target={target}
        angle={0.2}
        penumbra={0.3}
        intensity={4200}
        color={color.windowLight}
        map={windowPanes}
        // The panes only work on a light with shadows. Nothing in its path
        // moves much, so the shadows are drawn once and kept.
        castShadow
        shadow-autoUpdate={false}
        shadow-needsUpdate
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.05}
      />
    </>
  )
}
