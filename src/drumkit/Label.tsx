import { useRef, useState, type RefObject, type SyntheticEvent } from 'react'
import { MathUtils, Vector3, type Group, type Object3D } from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { ObjectId } from './objects'

/** Shows within this distance, in feet: 2.5m */
const CLOSE = 8.2
/** Or from anywhere, within this angle of the middle of the view */
const LOOKING_NEAR = Math.cos(MathUtils.degToRad(13))
/** Full size up to here, then smaller with distance */
const FULL_SIZE = 8
const SMALLEST = 0.85

type LabelProps = {
  id: ObjectId
  text: string
  at: [number, number, number]
  /** Whether labels are showing at all */
  shown: boolean
  /** The reticle is on the object */
  aimed: boolean
  /** Things that can cover it */
  targets: RefObject<Group | null>
  onUse: (id: ObjectId) => void
}

const stop = (event: SyntheticEvent) => event.stopPropagation()

/** What an object is about, pinned in the room beside it */
export default function Label({ id, text, at, shown, aimed, targets, onUse }: LabelProps) {
  const [covered, setCovered] = useState(false)
  const [nearby, setNearby] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const [scratch] = useState(() => ({ away: new Vector3(), facing: new Vector3() }))

  useFrame(({ camera }) => {
    const away = scratch.away.set(...at).sub(camera.position)
    const distance = away.length()
    const facing = camera.getWorldDirection(scratch.facing)
    const near = distance < CLOSE || away.dot(facing) / distance > LOOKING_NEAR
    if (near !== nearby) setNearby(near)
    const scale = MathUtils.clamp(FULL_SIZE / distance, SMALLEST, 1)
    button.current?.style.setProperty('--scale', scale.toFixed(3))
  })

  return (
    <Html
      position={at}
      center
      zIndexRange={[5, 0]}
      occlude={[targets as RefObject<Object3D>]}
      onOcclude={setCovered}
      style={{ pointerEvents: 'none' }}
    >
      <button
        ref={button}
        className="dk-label"
        data-id={id}
        data-show={shown && (aimed || (nearby && !covered))}
        data-expanded={aimed}
        // The top navigation is the keyboard's way to all of these
        tabIndex={-1}
        // The canvas sits behind this and would take the same press as a drum hit
        onPointerDown={stop}
        onPointerMove={stop}
        onClick={() => onUse(id)}
      >
        {text}
        <span className="dk-label-more">
          <span>: click to open</span>
        </span>
      </button>
    </Html>
  )
}
