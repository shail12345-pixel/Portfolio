import type { ObjectId } from './objects'

/** The ids double as the address: /#projects opens the projects card */
export type SectionId =
  | 'about'
  | 'projects'
  | 'stack'
  | 'experience'
  | 'awards'
  | 'excelsior'

type Section = {
  /** Heading on the card */
  title: string
  /** Text in the top navigation, for the sections that are listed there */
  nav?: string
  /** What the camera flies to */
  object: ObjectId
}

export const SECTIONS: Record<SectionId, Section> = {
  about: { title: 'About me', nav: 'About', object: 'kit' },
  projects: { title: 'Projects', nav: 'Projects', object: 'monitor' },
  stack: { title: 'My stack', nav: 'Stack', object: 'laptop' },
  experience: { title: 'Experience', nav: 'Experience', object: 'badges' },
  awards: { title: 'Awards', nav: 'Awards', object: 'shelf' },
  excelsior: { title: 'Excelsior Award', object: 'certificate' },
}

export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[]

export function sectionFromHash(hash: string): SectionId | null {
  return SECTION_IDS.find((id) => `#${id}` === hash.toLowerCase()) ?? null
}
