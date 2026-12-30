import {
  Bloom,
  DepthOfField,
  EffectComposer,
  Outline,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import type { Quality } from './quality'

/**
 * Camera-style finishing touches. Low quality drops the focus blur, which is
 * the most expensive one, and smooths edges with fewer samples.
 */
export default function Effects({ quality }: { quality: Quality }) {
  const high = quality === 'high'
  return (
    // Outline draws its own mask, so it needs autoClear off
    <EffectComposer autoClear={false} multisampling={high ? 4 : 2}>
      {high ? (
        <DepthOfField target={[0, 1.75, -0.2]} focusRange={7} bokehScale={1.5} />
      ) : null}
      {/* Only highlights brighter than white glow, so the heads stay crisp */}
      <Bloom luminanceThreshold={1.1} luminanceSmoothing={0.2} intensity={0.25} mipmapBlur />
      {/* The hover glow around whichever piece is selected in parts.tsx */}
      <Outline
        visibleEdgeColor="#ffb668"
        hiddenEdgeColor="#000000"
        edgeStrength={3}
        blur
        xRay={false}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.55} />
    </EffectComposer>
  )
}
