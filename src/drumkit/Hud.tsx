import type { MouseEvent } from 'react'
import Fade from './Fade'
import { SECTIONS, SECTION_IDS, type SectionId } from './sections'

type HudProps = {
  /** Hidden on the start screen, which already shows the name large */
  showName: boolean
  section: SectionId | null
  onOpen: (section: SectionId) => void
  onPause: () => void
}

export default function Hud({ showName, section, onOpen, onPause }: HudProps) {
  // Real links, so they can also be copied or opened in a new tab
  const open = (event: MouseEvent, id: SectionId) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (id !== section) onOpen(id)
  }

  return (
    <header className="dk-hud">
      <Fade show={showName} className="dk-name-fade">
        <h1 className="dk-name">Sahil Indoria</h1>
      </Fade>
      <nav className="dk-nav" aria-label="Sections">
        {SECTION_IDS.map((id) => {
          const { nav } = SECTIONS[id]
          return (
            nav && (
              <a
                key={id}
                href={`#${id}`}
                aria-current={id === section ? 'true' : undefined}
                onClick={(event) => open(event, id)}
              >
                {nav}
              </a>
            )
          )
        })}
      </nav>
      <nav className="dk-icons" aria-label="Contact and menu">
        <a href="mailto:sahil.indoria@gmail.com" aria-label="Email Sahil">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3.5 7 8.5 6 8.5-6" />
          </svg>
        </a>
        <a
          href="https://github.com/shail12345-pixel"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub profile"
        >
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
        </a>
        <button onClick={onPause} aria-label="Pause menu" aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        </button>
      </nav>
    </header>
  )
}
