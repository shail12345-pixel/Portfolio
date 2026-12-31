import {
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Material,
  type Texture,
} from 'three'
import { grooves, headGrain } from './textures'
import { color } from './tokens'

// Made once and shared by every part of the kit

/** Bloom starts at 1, so anything capped below that can never glow */
const NO_BLOOM = 0.9

/**
 * Eases a material's highlights towards a limit, the way film does, instead of
 * cutting them off. It also tames stray bright pixels along curved edges.
 */
function softenHighlights<T extends Material>(material: T, brightest = NO_BLOOM): T {
  const cap = brightest.toFixed(3)
  // Materials share compiled shaders unless told that theirs differ
  material.customProgramCacheKey = () => `soften-${cap}`
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `outgoingLight = ${cap} * (1.0 - exp(-max(outgoingLight, 0.0) / ${cap}));
       #include <opaque_fragment>`,
    )
  }
  return material
}

export const chrome = softenHighlights(
  new MeshStandardMaterial({
    color: color.chrome,
    metalness: 1,
    roughness: 0.34,
    envMapIntensity: 0.1,
  }),
  // Lower than the rest, or thin rims turn into white outlines
  0.6,
)

/** The pedal's cast footboard */
export const castMetal = softenHighlights(
  new MeshStandardMaterial({
    color: color.charcoal,
    metalness: 0.2,
    roughness: 0.8,
  }),
)

export const lacquer = softenHighlights(
  new MeshPhysicalMaterial({
    color: color.shell,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    side: DoubleSide,
    envMapIntensity: 0.12,
  }),
)

// The cymbals are the only thing allowed to bloom
export const brass = softenHighlights(
  new MeshStandardMaterial({
    color: color.brass,
    metalness: 1,
    roughness: 0.34,
    bumpMap: grooves,
    bumpScale: 0.12,
    envMapIntensity: 0.12,
  }),
  1.8,
)

export const whiteHead = softenHighlights(
  new MeshStandardMaterial({
    color: color.drumHead,
    roughness: 0.9,
    bumpMap: headGrain,
    bumpScale: 0.25,
  }),
)

export const blackHead = softenHighlights(
  new MeshStandardMaterial({
    color: color.blackHead,
    roughness: 0.75,
    bumpMap: headGrain,
    bumpScale: 0.4,
  }),
  // Right under the lamp, so it needs holding down to stay black
  0.025,
)

export const rubber = new MeshStandardMaterial({ color: color.night, roughness: 0.9 })

export const hickory = softenHighlights(
  new MeshStandardMaterial({ color: color.hickory, roughness: 0.6 }),
)

/* ---------- Furniture ---------- */

const matte = (hex: string, roughness = 0.75, metalness = 0) =>
  softenHighlights(new MeshStandardMaterial({ color: hex, roughness, metalness }))

export const oak = matte(color.oak)
export const darkPlastic = matte(color.charcoal, 0.6)
export const fabric = matte(color.wallSlate, 0.95)
export const maroon = matte(color.shell, 0.55)
/** The laptop, and the robot's frame */
export const aluminum = matte(color.chrome, 0.5, 0.35)
/** Trophies. Duller than the cymbals, so it doesn't glow like them. */
export const oldBrass = matte(color.brass, 0.4, 0.55)

/**
 * Gives only the shiny materials strong reflections. Lighting the whole room
 * with the studio image would flatten it.
 */
export function setReflections(studio: Texture) {
  for (const material of [chrome, lacquer, brass]) {
    material.envMap = studio
    material.needsUpdate = true
  }
}
