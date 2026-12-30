import { useEffect, useRef } from 'react'
import { easing } from 'maath'
import { useFrame, useThree } from '@react-three/fiber'
import {
  Bloom,
  EffectComposer,
  Outline,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing'
import { ToneMappingMode, type OutlineEffect } from 'postprocessing'
import type { Quality } from './quality'
import { BEAT_S, color } from './tokens'

const OUTLINE_STRENGTH = 2.2

type EffectsProps = {
  quality: Quality
  hovering: boolean
}

/**
 * Camera-style finishing touches. Low quality smooths edges with fewer samples.
 */
export default function Effects({ quality, hovering }: EffectsProps) {
  const outline = useRef<OutlineEffect>(null)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => invalidate(), [hovering, invalidate])

  // Fades the outline of the selected piece (see parts.tsx) in and out
  useFrame((_, delta) => {
    if (!outline.current) return
    const target = hovering ? OUTLINE_STRENGTH : 0
    const step = Math.min(delta, 1 / 20)
    if (easing.damp(outline.current, 'edgeStrength', target, BEAT_S / 8, step)) invalidate()
  })

  return (
    // Outline draws its own mask, so it needs autoClear off
    <EffectComposer autoClear={false} multisampling={quality === 'high' ? 4 : 2}>
      {/* Only the cymbals can pass 1. See softenHighlights in materials.ts. */}
      <Bloom luminanceThreshold={1} luminanceSmoothing={0.1} intensity={0.3} mipmapBlur />
      <Outline
        ref={outline}
        visibleEdgeColor={color.brass}
        hiddenEdgeColor="#000000"
        edgeStrength={0}
        blur
        xRay={false}
      />
      {/* Linear shows the palette as chosen; filmic curves crush its shadows */}
      <ToneMapping mode={ToneMappingMode.LINEAR} />
      <Vignette offset={0.35} darkness={0.4} />
    </EffectComposer>
  )
}
