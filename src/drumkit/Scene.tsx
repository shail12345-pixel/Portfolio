import { useLayoutEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Html, useEnvironment } from '@react-three/drei'
import { Selection } from '@react-three/postprocessing'
import studioFile from '@pmndrs/assets/hdri/studio.exr.js'
import CameraRig, { type CameraProps } from './CameraRig'
import Effects from './Effects'
import Kit, { type KitProps } from './Kit'
import { DARKNESS } from './layout'
import { setReflections } from './materials'
import { PIECES, type PieceId } from './pieces'
import { useQuality, type Quality } from './quality'
import Room from './Room'

type SceneProps = KitProps & {
  /** The piece whose section name is showing */
  labelled: PieceId | null
  camera: CameraProps
}

export default function Scene({ labelled, camera, ...kit }: SceneProps) {
  const quality = useQuality()

  return (
    <Canvas
      // Only draw when something changes, so an idle tab costs nothing
      frameloop="demand"
      shadows="percentage"
      dpr={[1, quality === 'high' ? 1.75 : 1.5]}
      style={{ cursor: kit.hovered ? 'pointer' : 'auto' }}
    >
      <color attach="background" args={[DARKNESS]} />
      <CameraRig {...camera} />
      <Lights quality={quality} />
      <Room />
      <Selection>
        <Kit {...kit} />
        <Effects quality={quality} />
      </Selection>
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

/* ---------- Lighting ---------- */

function Lights({ quality }: { quality: Quality }) {
  // A photo studio for the metal to reflect. The file ships with the site;
  // drei's own preset would fetch it from a third-party server.
  const studio = useEnvironment({ files: studioFile })
  useLayoutEffect(() => setReflections(studio), [studio])

  const shadowSize = quality === 'high' ? 2048 : 1024
  return (
    <>
      {/* The one main light, hung above the kit */}
      <spotLight
        position={[0.8, 13, 2]}
        angle={0.4}
        penumbra={0.9}
        intensity={480}
        color="#ffe6c8"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-radius={5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      {/* From behind, so edges catch a thin line of light */}
      <directionalLight position={[-6, 5, -8]} intensity={0.9} color="#ffd9b8" />
      <directionalLight position={[7, 4, -7]} intensity={0.5} color="#fff1e2" />
      <Environment map={studio} environmentIntensity={0.025} />
    </>
  )
}
