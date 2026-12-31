import { FACTS } from './about'
import { projects } from './projects'

/** The sentences about something from a project's own description */
function fromProject(name: string, ...about: string[]) {
  const text = projects.find((project) => project.name === name)?.description ?? ''
  return text
    .split(/(?<=[.!?])\s/)
    .filter((sentence) => about.some((words) => sentence.includes(words)))
    .join(' ')
}

const currently = FACTS.find(([label]) => label === 'Currently')?.[1].split(' + ')[0]

type Entry = {
  name: string
  /** Leave it out to show "Coming soon" */
  text?: string
}

/**
 * One badge on the rail each. The text is quoted from what's already written
 * elsewhere on the site. Replace it with your own words when you have them.
 */
export const EXPERIENCE: Entry[] = [
  { name: 'CyberPatriot', text: currently && `Currently: ${currently}` },
  {
    name: 'VEX robotics',
    text: fromProject('VEX Autonomous', 'I write the autonomous', 'Three seasons'),
  },
  { name: 'NYAS Junior Academy' },
  { name: 'LaunchX', text: fromProject('Agora', 'Agora put', 'LaunchX') },
]

export const AWARDS: Entry[] = [
  { name: 'VEX robotics', text: fromProject('VEX Autonomous', 'Awards') },
]
