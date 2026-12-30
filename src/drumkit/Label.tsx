import { useRef, useState, type RefObject, type SyntheticEvent } from 'react'
import { MathUtils, Vector3, type Group, type Object3D } from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { OBJECTS, type ObjectId } from './objects'

/** Full size up to here, in feet, then smaller with distance */
const NEAR = 9
const SMALLEST = 0.8

type LabelProps = {
  id: ObjectId
  /** Whether labels are showing at all */
  shown: boolean
  /** Adds what the object opens */
  expanded: boolean
  /** Things that can cover it */
  targets: RefObject<Group | null>
  onUse: (id: ObjectId) => void
}

const stop = (event: SyntheticEvent) => event.stopPropagation()

/** An object's name, pinned in the room just above it */
export default function Label({ id, shown, expanded, targets, onUse }: LabelProps) {
  const { name, action, labelAt } = OBJECTS[id]
  const [covered, setCovered] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const [at] = useState(() => new Vector3(...labelAt))

  useFrame(({ camera }) => {
    const scale = MathUtils.clamp(NEAR / camera.position.distanceTo(at), SMALLEST, 1)
    button.current?.style.setProperty('--scale', scale.toFixed(3))
  })

  return (
    <Html
      position={labelAt}
      center
      zIndexRange={[5, 0]}
      occlude={[targets as RefObject<Object3D>]}
      onOcclude={setCovered}
      style={{ pointerEvents: 'none' }}
    >
      <button
        ref={button}
        className="dk-label"
        data-show={shown && !covered}
        data-expanded={expanded}
        // The top navigation is the keyboard's way to all of these
        tabIndex={-1}
        // The canvas sits behind this and would take the same press as a drum hit
        onPointerDown={stop}
        onPointerMove={stop}
        onClick={() => onUse(id)}
      >
        {name}
        <span className="dk-label-more">
          <span>: {action}</span>
        </span>
      </button>
    </Html>
  )
}
