import type { MouseEvent } from 'react'
import Fade from './Fade'
import { isTouch } from './quality'

/** start: at the door. walk: on the way in. seated: the kit is playable. */
export type Stage = 'start' | 'walk' | 'seated'

type IntroProps = {
  stage: Stage
  walking: boolean
  /** They've been to the kit before, so offer to go straight there */
  returning: boolean
  onWalk: () => void
  onSkip: () => void
}

/**
 * Covers the whole screen until the visitor sits down, so a click anywhere
 * walks forward and can't hit a drum by accident.
 */
export default function Intro({ stage, walking, returning, onWalk, onSkip }: IntroProps) {
  const skip = (event: MouseEvent) => {
    event.stopPropagation()
    onSkip()
  }

  return (
    <div className="dk-intro" data-active={stage !== 'seated'} onClick={onWalk}>
      <Fade show={stage === 'start'} className="dk-title">
        <h1>Sahil Indoria</h1>
        <p>Student developer. Drummer.</p>
        <div className="dk-list">
          {/* The click bubbles up to the full-screen handler above */}
          <button className="dk-item" data-current>
            {isTouch ? 'Tap to walk in' : 'Press W or click to walk in'}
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

      <Fade show={stage === 'walk' && !walking} className="dk-hint">
        <p>{isTouch ? 'Tap to keep walking' : 'Hold W or click to keep walking'}</p>
      </Fade>
      <Fade show={stage === 'walk'} className="dk-skip">
        <button onClick={skip}>Skip intro</button>
      </Fade>
    </div>
  )
}
