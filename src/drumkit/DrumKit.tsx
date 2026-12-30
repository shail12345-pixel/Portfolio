import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { playSound, preloadSounds, setMuted, unlockAudio } from './audio'
import Fade from './Fade'
import Hud from './Hud'
import Intro, { type Stage } from './Intro'
import PauseMenu from './PauseMenu'
import { PIECES, PIECE_IDS, type PieceId } from './pieces'
import { isTouch } from './quality'
import { BEAT, cssTokens } from './tokens'
import { hasVisited, rememberVisit } from './visited'
import './drumkit.css'

// three.js is large, so the start screen's text shows while it downloads
const Scene = lazy(() => import('./Scene'))

/** Labels take half a beat to appear, then stay for two */
const LABEL_MS = BEAT * 2.5

const NO_HITS = Object.fromEntries(PIECE_IDS.map((id) => [id, 0])) as Record<
  PieceId,
  number
>

const isWalkKey = (key: string) => key === 'w' || key === 'arrowup'

export default function DrumKit() {
  const [stage, setStage] = useState<Stage>('start')
  const [walking, setWalking] = useState(false)
  const [returning] = useState(hasVisited)
  const [paused, setPaused] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  const [hits, setHits] = useState(NO_HITS)
  const [hovered, setHovered] = useState<PieceId | null>(null)
  // A new object per hit, so hitting the same piece again restarts the timer
  const [lastHit, setLastHit] = useState<{ id: PieceId } | null>(null)

  const walk = useCallback(() => {
    unlockAudio()
    setStage((current) => (current === 'start' ? 'walk' : current))
    setWalking(true)
  }, [])

  const sitDown = useCallback(() => {
    rememberVisit()
    setStage('seated')
    setWalking(false)
  }, [])

  const hit = useCallback((id: PieceId) => {
    playSound(id)
    setHits((current) => ({ ...current, [id]: current[id] + 1 }))
    setLastHit({ id })
  }, [])

  const toggleSound = () => {
    setMuted(soundOn)
    setSoundOn(!soundOn)
  }

  const unhover = useCallback((id: PieceId) => {
    setHovered((current) => (current === id ? null : current))
  }, [])

  useEffect(() => {
    if (!lastHit) return
    const timer = setTimeout(() => setLastHit(null), LABEL_MS)
    return () => clearTimeout(timer)
  }, [lastHit])

  // On touch screens browsers only allow audio once the finger lifts
  useEffect(() => {
    preloadSounds()
    const onPointerUp = () => unlockAudio()
    window.addEventListener('pointerup', onPointerUp)
    return () => window.removeEventListener('pointerup', onPointerUp)
  }, [])

  // The window listeners below stay put and read the latest handler from here
  const onKeyDown = (event: KeyboardEvent) => {
    // Leave held keys and shortcuts such as Ctrl+S alone
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key.toLowerCase()

    if (key === 'escape') {
      // Stops the browser from also closing the menu this just opened
      event.preventDefault()
      setPaused(!paused)
      return
    }
    if (paused) return

    if (stage !== 'seated') {
      if (isWalkKey(key)) walk()
      return
    }
    const id = PIECE_IDS.find((p) => PIECES[p].key === key)
    if (!id) return
    event.preventDefault()
    hit(id)
  }
  const latestKeyDown = useRef(onKeyDown)
  useEffect(() => {
    latestKeyDown.current = onKeyDown
  })

  useEffect(() => {
    const down = (event: KeyboardEvent) => latestKeyDown.current(event)
    const up = (event: KeyboardEvent) => {
      if (isWalkKey(event.key.toLowerCase())) setWalking(false)
    }
    // Switching windows swallows the key release
    const stop = () => setWalking(false)
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', stop)
    }
  }, [])

  const seated = stage === 'seated'

  return (
    <div className="dk" style={cssTokens}>
      <main className="dk-stage">
        <Suspense fallback={null}>
          <Scene
            camera={{ seated, walking, paused, onSeated: sitDown }}
            hits={hits}
            hovered={hovered}
            labelled={lastHit?.id ?? null}
            onHit={hit}
            onHover={setHovered}
            onUnhover={unhover}
          />
        </Suspense>
      </main>

      <Intro
        stage={stage}
        walking={walking}
        returning={returning}
        onWalk={walk}
        onSkip={sitDown}
      />
      <Fade show={seated} className="dk-hint">
        <p>{isTouch ? 'Tap a drum to play' : 'Play a drum, or use your keyboard'}</p>
      </Fade>

      <Hud showName={stage !== 'start'} onPause={() => setPaused(true)} />

      <PauseMenu
        open={paused}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onClose={() => setPaused(false)}
      />

      {/* The same label, for screen readers */}
      <p className="dk-sr-only" role="status">
        {lastHit && `Open ${PIECES[lastHit.id].section}`}
      </p>
    </div>
  )
}
