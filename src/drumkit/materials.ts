import {
  DoubleSide,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Texture,
} from 'three'
import { grooves, headGrain } from './textures'

// Made once and shared by every part of the kit

export const chrome = new MeshStandardMaterial({
  color: '#dcdad7',
  metalness: 1,
  roughness: 0.2,
  envMapIntensity: 0.12,
})

export const lacquer = new MeshPhysicalMaterial({
  color: '#6b1f2a',
  roughness: 0.4,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  side: DoubleSide,
  envMapIntensity: 0.12,
})

export const brass = new MeshStandardMaterial({
  color: '#c9a24a',
  metalness: 1,
  roughness: 0.32,
  bumpMap: grooves,
  bumpScale: 0.12,
  envMapIntensity: 0.1,
})

export const whiteHead = new MeshStandardMaterial({
  color: '#dad8d2',
  roughness: 0.9,
  bumpMap: headGrain,
  bumpScale: 0.25,
})

export const blackHead = new MeshStandardMaterial({
  color: '#060607',
  roughness: 0.7,
  bumpMap: headGrain,
  bumpScale: 0.6,
})

export const rubber = new MeshStandardMaterial({ color: '#0c0b0b', roughness: 0.9 })

export const hickory = new MeshStandardMaterial({ color: '#c99a5e', roughness: 0.6 })

/**
 * Gives only the shiny materials strong reflections. Lighting the whole room
 * with the studio image would turn the floor and rug grey.
 */
export function setReflections(studio: Texture) {
  for (const material of [chrome, lacquer, brass]) {
    material.envMap = studio
    material.needsUpdate = true
  }
}
