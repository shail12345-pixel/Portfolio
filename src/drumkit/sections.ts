import type { ObjectId } from './objects'

/** The ids double as the address: /#projects opens the projects card */
export type SectionId =
  | 'about'
  | 'projects'
  | 'stack'
  | 'experience'
  | 'achievements'
  | 'frame'

type Section = {
  /** Heading on the card */
  title: string
  /** Text in the top navigation, for the sections that are listed there */
  nav?: string
  /** What the camera flies to when it's opened from a link */
  object: ObjectId
}

export const SECTIONS: Record<SectionId, Section> = {
  about: { title: 'About me', nav: 'About', object: 'kick' },
  projects: { title: 'Setlist: Projects', nav: 'Projects', object: 'snare' },
  stack: { title: 'Tech stack', nav: 'Stack', object: 'hihat' },
  experience: { title: 'Experience', nav: 'Experience', object: 'ride' },
  achievements: { title: 'Achievements', nav: 'Achievements', object: 'tom1' },
  frame: { title: 'Picture frame', object: 'frame' },
}

export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[]

export function sectionFromHash(hash: string): SectionId | null {
  return SECTION_IDS.find((id) => `#${id}` === hash.toLowerCase()) ?? null
}
