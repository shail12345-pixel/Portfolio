import { isTouch } from './quality'

type IntroProps = {
  /** False on the start screen, true once the first step is taken */
  started: boolean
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
export default function Intro({ started, walking, returning, onWalk, onSkip }: IntroProps) {
  const skip = (event: React.MouseEvent) => {
    event.stopPropagation()
    onSkip()
  }

  if (started) {
    return (
      <div className="dk-intro" onClick={onWalk}>
        {!walking && (
          <p className="dk-hint">
            {isTouch ? 'Tap to keep walking' : 'Hold W or click to keep walking'}
          </p>
        )}
        <button className="dk-button dk-skip" onClick={skip}>
          Skip intro
        </button>
      </div>
    )
  }

  return (
    <div className="dk-intro" onClick={onWalk}>
      <div className="dk-title">
        <h1>Sahil Indoria</h1>
        <p>Student developer. Drummer.</p>
        <div className="dk-actions">
          {/* The click bubbles up to the full-screen handler above */}
          <button className="dk-button dk-button-main">
            {isTouch ? 'Tap to walk in' : 'Press W or click to walk in'}
          </button>
          {returning && (
            <button className="dk-button" onClick={skip}>
              Skip to the kit
            </button>
          )}
        </div>
        <a className="dk-classic-link" href="/classic" onClick={(e) => e.stopPropagation()}>
          Skip to classic site
        </a>
      </div>
    </div>
  )
}
