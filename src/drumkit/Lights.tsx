import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Object3D, type SpotLight } from 'three'
import { Environment, useEnvironment } from '@react-three/drei'
import studioFile from '@pmndrs/assets/hdri/studio.exr.js'
import { DESK, LAMP, ROOM, WINDOW } from './layout'
import { setReflections } from './materials'
import type { Quality } from './quality'
import { useHitSpring } from './springs'
import { windowPanes } from './textures'
import { BEAT_S, color } from './tokens'

const LAMP_POWER = 120
/** Longer than the ride takes to settle */
const SHADOW_BEATS = 5

type LightsProps = {
  quality: Quality
  /** Every hit on any piece makes the lamp pulse */
  totalHits: number
  crashes: number
}

export default function Lights({ quality, totalHits, crashes }: LightsProps) {
  // A photo studio for the metal to reflect. The file ships with the site;
  // drei's own preset would fetch it from a third-party server.
  const studio = useEnvironment({ files: studioFile })
  useLayoutEffect(() => setReflections(studio), [studio])

  const lamp = useRef<SpotLight>(null)
  useHitSpring(totalHits, { swingsPerBeat: 1, settleBeats: 0.25 }, (spring) => {
    if (lamp.current) lamp.current.intensity = LAMP_POWER * (1 + 1.4 * spring.position)
  })

  // Redrawing shadows costs as much as drawing the kit again, so it's only done
  // while something is moving: a hit, or the crash arriving
  const shadowTime = useRef(0)
  useEffect(() => {
    shadowTime.current = SHADOW_BEATS * BEAT_S
  }, [totalHits, crashes, quality])
  useFrame((_, delta) => {
    if (!lamp.current || shadowTime.current <= 0) return
    shadowTime.current -= Math.min(delta, 1 / 20)
    lamp.current.shadow.needsUpdate = true
  })

  const shadowSize = quality === 'high' ? 2048 : 1024
  return (
    <>
      <spotLight
        ref={lamp}
        position={LAMP}
        angle={0.68}
        penumbra={0.85}
        intensity={LAMP_POWER}
        color={color.lampLight}
        castShadow
        shadow-autoUpdate={false}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* Lamp light that has bounced off the kit and back onto the walls */}
      <pointLight position={[-0.4, 5.6, 2.2]} intensity={48} color={color.lampLight} />
      <WindowLight />
      {/* The desk lamp. Its shade is in Desk.tsx. */}
      <pointLight
        position={[DESK.x - 0.35, DESK.height + 1.35, DESK.z + 1.95]}
        intensity={15}
        color={color.lampLight}
      />
      {/* Just enough to keep the shadows at night instead of black */}
      <hemisphereLight args={[color.windowLight, color.floor, 0.95]} />
      <Environment map={studio} environmentIntensity={0.02} />
    </>
  )
}

/** Moonlight coming in behind the kit and across the floor */
function WindowLight() {
  const [target] = useState(() => {
    const object = new Object3D()
    object.position.set(-2.2, 0, 2.6)
    return object
  })
  return (
    <>
      <primitive object={target} />
      <spotLight
        position={[WINDOW.x + 4.2, 13.5, ROOM.back - 8]}
        target={target}
        angle={0.24}
        penumbra={0.3}
        intensity={1500}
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
      {/* What the sky adds to everything near the glass */}
      <pointLight
        position={[WINDOW.x, WINDOW.y, ROOM.back + 1.2]}
        intensity={5}
        color={color.windowLight}
      />
    </>
  )
}
