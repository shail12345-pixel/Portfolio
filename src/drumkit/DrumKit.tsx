import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { playSound, preloadSounds, unlockAudio } from './audio'
import { PIECES, PIECE_IDS, type PieceId } from './pieces'
import './drumkit.css'

// three.js is large, so the top bar shows while it downloads
const Scene = lazy(() => import('./Scene'))

const LABEL_MS = 1500

const NO_HITS = Object.fromEntries(PIECE_IDS.map((id) => [id, 0])) as Record<
  PieceId,
  number
>

export default function DrumKit() {
  const [hits, setHits] = useState(NO_HITS)
  const [hovered, setHovered] = useState<PieceId | null>(null)
  // A new object per hit, so hitting the same piece again restarts the timer
  const [lastHit, setLastHit] = useState<{ id: PieceId } | null>(null)

  const hit = useCallback((id: PieceId) => {
    playSound(id)
    setHits((current) => ({ ...current, [id]: current[id] + 1 }))
    setLastHit({ id })
  }, [])

  const unhover = useCallback((id: PieceId) => {
    setHovered((current) => (current === id ? null : current))
  }, [])

  useEffect(() => {
    if (!lastHit) return
    const timer = setTimeout(() => setLastHit(null), LABEL_MS)
    return () => clearTimeout(timer)
  }, [lastHit])

  useEffect(() => {
    preloadSounds()

    const onKeyDown = (event: KeyboardEvent) => {
      // Leave held keys and shortcuts such as Ctrl+S alone
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      const id = PIECE_IDS.find((p) => PIECES[p].key === event.key.toLowerCase())
      if (!id) return
      event.preventDefault()
      hit(id)
    }
    // On touch screens browsers only allow audio once the finger lifts
    const onPointerUp = () => unlockAudio()

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [hit])

  return (
    <div className="dk">
      <header className="dk-bar">
        <h1 className="dk-name">Sahil Indoria</h1>
        <nav className="dk-links">
          <a href="mailto:sahil.indoria@gmail.com">Email</a>
          <a href="https://github.com/shail12345-pixel" target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href="#">Quick view</a>
        </nav>
      </header>

      <main className="dk-stage">
        <Suspense fallback={null}>
          <Scene
            hits={hits}
            hovered={hovered}
            labelled={lastHit?.id ?? null}
            onHit={hit}
            onHover={setHovered}
            onUnhover={unhover}
          />
        </Suspense>
      </main>

      <p className="dk-hint">Click a drum, or use your keyboard.</p>

      {/* The same label, for screen readers */}
      <p className="dk-sr-only" role="status">
        {lastHit && PIECES[lastHit.id].section}
      </p>
    </div>
  )
}
