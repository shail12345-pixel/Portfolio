import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { playSound, preloadSounds, setMuted, unlockAudio } from './audio'
import Fade from './Fade'
import FocusCard from './FocusCard'
import Hud from './Hud'
import Intro from './Intro'
import { isMoveKey } from './moves'
import { isPiece, OBJECTS, type ObjectId } from './objects'
import PauseMenu from './PauseMenu'
import { PIECES, PIECE_IDS, type PieceId } from './pieces'
import { lockPointer, usePointerLocked } from './pointerLock'
import { isTouch } from './quality'
import type { SectionId } from './sections'
import { BEAT, cssTokens } from './tokens'
import { useSection } from './useSection'
import { hasVisited, rememberVisit } from './visited'
import './drumkit.css'

// three.js is large, so the start screen's text shows while it downloads
const Scene = lazy(() => import('./Scene'))

/** Labels take half a beat to open up, then stay for two */
const LABEL_MS = BEAT * 2.5

const NO_HITS = Object.fromEntries(PIECE_IDS.map((id) => [id, 0])) as Record<
  PieceId,
  number
>

export default function DrumKit() {
  const { open, openSection, closeSection } = useSection()
  // A link to a section skips the start screen
  const [started, setStarted] = useState(open !== null)
  const [seated, setSeated] = useState(false)
  const [paused, setPaused] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [returning] = useState(hasVisited)
  const locked = usePointerLocked()

  const [aimed, setAimed] = useState<ObjectId | null>(null)
  const [nearThrone, setNearThrone] = useState(false)

  const [hits, setHits] = useState(NO_HITS)
  const [hovered, setHovered] = useState<PieceId | null>(null)
  // A new object per hit, so hitting the same piece again restarts the timer
  const [lastHit, setLastHit] = useState<{ id: PieceId } | null>(null)

  const standing = started && !seated && !open
  // Touch screens have no reticle: you tap the thing itself
  const aiming = standing && !isTouch
  const target = aiming ? aimed : null

  // Whether they were in mouse-look, to give it back when they return
  const wasLooking = useRef(false)
  const leaveMouseLook = () => {
    if (standing) wasLooking.current = locked
  }
  const returnToMouseLook = () => {
    if (wasLooking.current) lockPointer()
  }

  const enter = () => {
    unlockAudio()
    rememberVisit()
    setStarted(true)
  }

  const hit = useCallback((id: PieceId) => {
    playSound(id)
    setHits((current) => ({ ...current, [id]: current[id] + 1 }))
    setLastHit({ id })
  }, [])

  const show = (section: SectionId, object?: ObjectId) => {
    leaveMouseLook()
    enter()
    setHovered(null)
    openSection(section, object)
  }

  const stepBack = () => {
    closeSection()
    setHovered(null)
    if (!seated) returnToMouseLook()
  }

  const sit = () => {
    leaveMouseLook()
    enter()
    setSeated(true)
  }

  const stand = () => {
    setSeated(false)
    setHovered(null)
    returnToMouseLook()
  }

  const interact = (id: ObjectId) => {
    if (id === 'throne') return sit()
    if (id === 'door') return window.location.assign('/classic')
    if (isPiece(id)) hit(id)
    const { section } = OBJECTS[id]
    if (section) show(section, id)
  }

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

  // The window listener below stays put and reads the latest handler from here
  const onKeyDown = (event: KeyboardEvent) => {
    // Leave held keys and shortcuts such as Ctrl+S alone
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key.toLowerCase()

    if (key === 'escape') {
      // In mouse-look, Esc belongs to the browser: it brings the cursor back
      if (locked) return
      // Stops the browser from also closing the menu this just opened
      event.preventDefault()
      if (open && !paused) stepBack()
      else setPaused(!paused)
      return
    }
    if (paused || open) return

    if (!started) {
      // CameraRig.tsx sees the same key and starts walking
      if (isMoveKey(event.code)) enter()
      return
    }

    if (key === 'e') {
      if (seated) stand()
      // Matches the prompt, which is on screen whenever this applies
      else if (nearThrone) sit()
      else if (target) interact(target)
      return
    }

    if (!seated) return
    // Space should still press a button or link that has keyboard focus
    const onControl = (event.target as Element).closest?.('a, button')
    const id = PIECE_IDS.find((p) => PIECES[p].key === key)
    if (!id || (key === ' ' && onControl)) return
    event.preventDefault()
    hit(id)
  }
  const latestKeyDown = useRef(onKeyDown)
  useEffect(() => {
    latestKeyDown.current = onKeyDown
  })

  useEffect(() => {
    const down = (event: KeyboardEvent) => latestKeyDown.current(event)
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [])

  const atKit = seated && !open
  const expanded = target ?? (atKit ? (hovered ?? lastHit?.id ?? null) : null)

  return (
    <div className="dk" style={cssTokens}>
      <main className="dk-stage">
        <Suspense fallback={null}>
          <Scene
            camera={{
              started,
              seated,
              focus: open?.object ?? null,
              paused,
              onAim: setAimed,
              onUse: interact,
              onNearThrone: setNearThrone,
              onLookClick: lockPointer,
            }}
            hits={hits}
            playable={seated || open !== null}
            glowing={target ?? hovered}
            expanded={expanded}
            showLabels={started && !open}
            onHit={hit}
            onHover={setHovered}
            onUnhover={unhover}
          />
        </Suspense>
      </main>

      <Hud
        showName={started}
        section={open?.section ?? null}
        onOpen={show}
        onPause={() => setPaused(true)}
      />

      <Intro
        show={!started}
        returning={returning}
        onEnter={() => {
          enter()
          if (!isTouch) lockPointer()
        }}
        onSkip={sit}
      />

      <div
        className="dk-reticle"
        data-show={aiming}
        data-aimed={target !== null}
        aria-hidden="true"
      />
      <Fade show={standing && locked} className="dk-banner">
        <p>Press Esc to show your cursor</p>
      </Fade>

      <Fade show={standing && !locked} className="dk-hint">
        <p>
          {isTouch
            ? 'Drag to look, tap something to go to it'
            : 'Click to look around, WASD to walk'}
        </p>
      </Fade>
      <Fade show={atKit} className="dk-hint">
        <p>{isTouch ? 'Tap a drum to play' : 'Play a drum, or use your keyboard'}</p>
      </Fade>

      {/* Touch screens can't walk to the throne, so they can always sit */}
      <Fade show={standing && (nearThrone || isTouch)} className="dk-prompt">
        <button onClick={sit}>{isTouch ? 'Sit at the kit' : 'Press E to sit'}</button>
      </Fade>
      <Fade show={atKit} className="dk-prompt">
        <button onClick={stand}>{isTouch ? 'Stand up' : 'Press E to stand'}</button>
      </Fade>

      <FocusCard section={open?.section ?? null} onClose={stepBack} />

      <PauseMenu
        open={paused}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onClose={() => setPaused(false)}
      />

      {/* The same label, for screen readers */}
      <p className="dk-sr-only" role="status">
        {expanded && `${OBJECTS[expanded].name}: ${OBJECTS[expanded].action}`}
      </p>
    </div>
  )
}
