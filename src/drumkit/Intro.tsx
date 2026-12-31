import type { MouseEvent } from 'react'
import Fade from './Fade'
import { isTouch } from './quality'

type IntroProps = {
  show: boolean
  /** They've been in before, so offer to go straight to the kit */
  returning: boolean
  onEnter: () => void
  onSkip: () => void
}

/**
 * The start screen, seen from the doorway. It covers everything, so a click
 * anywhere steps inside and can't open something by accident.
 */
export default function Intro({ show, returning, onEnter, onSkip }: IntroProps) {
  const skip = (event: MouseEvent) => {
    event.stopPropagation()
    onSkip()
  }

  return (
    <div className="dk-intro" data-active={show} onClick={onEnter}>
      <Fade show={show} className="dk-title">
        <h1>Sahil Indoria</h1>
        <p>Student developer. Drummer.</p>
        <div className="dk-list">
          {/* The click bubbles up to the full-screen handler above */}
          <button className="dk-item" data-current>
            {isTouch ? 'Tap to step inside' : 'Click to step inside'}
          </button>
          {returning && (
            <button className="dk-item" onClick={skip}>
              Skip to the kit
            </button>
          )}
          <a className="dk-item" href="/classic" onClick={(e) => e.stopPropagation()}>
            Skip to classic site
          </a>
        </div>
      </Fade>
    </div>
  )
}
