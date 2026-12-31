import { useEffect, useRef, type ReactNode } from 'react'
import { BIO, FACTS } from '../data/about'
import { AWARDS, EXPERIENCE } from '../data/experience'
import { TOOLS } from '../data/stack'
import { useLinger } from './hooks'
import { ClassicLink } from './links'
import ProjectsCard from './ProjectsCard'
import { isTouch } from './quality'
import { SECTIONS, type SectionId } from './sections'
import { BEAT } from './tokens'

type FocusCardProps = {
  section: SectionId | null
  /** The project on the monitor */
  project: number
  onProject: (index: number) => void
  onClose: () => void
}

/** What the object up close is about. Slides up while the camera glides in. */
export default function FocusCard({ section, project, onProject, onClose }: FocusCardProps) {
  // Keeps its content while it slides away
  const shown = useLinger(section, BEAT / 2)
  const heading = useRef<HTMLHeadingElement>(null)

  // Moves keyboards and screen readers to the card, then back where they were
  useEffect(() => {
    if (!section) return
    const opener = document.activeElement as HTMLElement | null
    const byKeyboard = opener?.matches('.dk-nav a:focus-visible')
    heading.current?.focus({ preventScroll: true })
    return () => {
      if (byKeyboard) opener?.focus({ preventScroll: true })
      // Otherwise Space, which plays the kick, would press the old button
      else (document.activeElement as HTMLElement | null)?.blur()
    }
  }, [section])

  if (!shown) return null
  return (
    <section
      key={shown}
      className="dk-card"
      data-leaving={!section}
      inert={!section}
      aria-labelledby="dk-card-title"
    >
      <div className="dk-card-scroll">
        <h2 id="dk-card-title" ref={heading} tabIndex={-1}>
          {SECTIONS[shown].title}
        </h2>
        {shown === 'projects' ? (
          <ProjectsCard current={project} onChange={onProject} />
        ) : (
          (CONTENT[shown] ?? <p>Coming soon</p>)
        )}
      </div>
      <button className="dk-back" onClick={onClose}>
        Step back
        {!isTouch && <kbd>Esc</kbd>}
      </button>
    </section>
  )
}

const ABOUT = (
  <>
    <p>{BIO[0]}</p>
    <dl className="dk-facts">
      {FACTS.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
    <ClassicLink>Read the rest on the classic site</ClassicLink>
  </>
)

const STACK = (
  <ul className="dk-skills">
    {TOOLS.map(({ name, color }) => (
      <li key={name}>
        <span style={{ background: color }} />
        {name}
      </li>
    ))}
  </ul>
)

function Entries({ of }: { of: typeof EXPERIENCE }) {
  return (
    <ul className="dk-entries">
      {of.map(({ name, text }) => (
        <li key={name}>
          <h3>{name}</h3>
          <p>{text || 'Coming soon'}</p>
        </li>
      ))}
    </ul>
  )
}

/** Everything here comes from src/data, like the classic site's content */
const CONTENT: Partial<Record<SectionId, ReactNode>> = {
  about: ABOUT,
  stack: STACK,
  experience: <Entries of={EXPERIENCE} />,
  awards: <Entries of={AWARDS} />,
}
