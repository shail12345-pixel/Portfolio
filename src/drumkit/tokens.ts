import type { CSSProperties } from 'react'

/** Every design decision that's shared: change it here and it changes everywhere */

export const color = {
  /** The walls of the real room */
  wallSlate: '#3A4249',
  /** The deepest shadow. Nothing goes darker. */
  night: '#15181B',
  shell: '#5E1A24',
  /** Cymbals, and the only accent in the interface */
  brass: '#B8913F',
  chrome: '#C9CDD2',
  rugTrim: '#2F5D8A',
  /** Interface text */
  paper: '#ECE6DA',

  // Supporting materials, only used in the scene
  charcoal: '#222427',
  floor: '#7A5236',
  oak: '#8F6540',
  sky: '#22364F',
  drumHead: '#D9D6CE',
  blackHead: '#0B0C0D',
  hickory: '#B98F5C',
  lampLight: '#FFDFB5',
  windowLight: '#9DBCE2',
} as const

/* ---------- Tempo ---------- */

export const BPM = 96
/** One beat in milliseconds: 625 */
export const BEAT = 60_000 / BPM
/** One beat in seconds, for the 3D scene */
export const BEAT_S = 60 / BPM

/* ---------- Type ---------- */

const type = { small: 14, body: 16, medium: 20, large: 28, title: 56 }

/** The same tokens as CSS variables, set once on the root element */
export const cssTokens = {
  '--night': color.night,
  '--paper': color.paper,
  '--brass': color.brass,
  '--beat': `${BEAT}ms`,
  '--text-small': `${type.small}px`,
  '--text-body': `${type.body}px`,
  '--text-medium': `${type.medium}px`,
  '--text-large': `${type.large}px`,
  '--text-title': `${type.title}px`,
} as CSSProperties
