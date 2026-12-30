import { useEffect, useRef, type ReactNode } from 'react'
import { BIO, FACTS, SKILLS, iconUrl } from '../data/about'
import { projects } from '../data/projects'
import { useLinger } from './hooks'
import { isTouch } from './quality'
import { SECTIONS, type SectionId } from './sections'
import { BEAT } from './tokens'

type FocusCardProps = {
  section: SectionId | null
  onClose: () => void
}

/** What the object up close is about. Slides up while the camera glides in. */
export default function FocusCard({ section, onClose }: FocusCardProps) {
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
        {CONTENT[shown] ?? <p>Coming soon</p>}
      </div>
      <button className="dk-back" onClick={onClose}>
        Step back
        {!isTouch && <kbd>Esc</kbd>}
      </button>
    </section>
  )
}

/** Everything here also appears on the classic site, from the same files */
const CONTENT: Partial<Record<SectionId, ReactNode>> = {
  about: (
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
  ),
  projects: (
    <>
      <ul className="dk-projects">
        {projects.map(({ name, status, description, tech, link, github }) => (
          <li key={name}>
            <h3>
              {name} <span>{status}</span>
            </h3>
            <p>{firstSentence(description)}</p>
            <p className="dk-tech">{tech.join(', ')}</p>
            {link && <ExternalLink href={link}>Visit {name}</ExternalLink>}
            {github && <ExternalLink href={github}>See the code for {name}</ExternalLink>}
          </li>
        ))}
      </ul>
      <ClassicLink>Read the full stories on the classic site</ClassicLink>
    </>
  ),
  stack: (
    <ul className="dk-skills">
      {SKILLS.map(({ name, icon }) => (
        <li key={name}>
          <img src={iconUrl(icon)} alt="" width="20" height="20" />
          {name}
        </li>
      ))}
    </ul>
  ),
}

function firstSentence(text: string) {
  return text.split(/(?<=[.!?])\s/)[0]
}

function ClassicLink({ children }: { children: ReactNode }) {
  return (
    <a className="dk-link" href="/classic">
      {children}
    </a>
  )
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="dk-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
