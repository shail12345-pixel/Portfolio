import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { MathUtils, QuadraticBezierCurve3, Vector3, type PerspectiveCamera } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useReducedMotion } from './hooks'
import { DOORWAY } from './layout'

export type CameraProps = {
  /** True once the visitor is on the throne */
  seated: boolean
  /** True while W is held, or after a click */
  walking: boolean
  /** Freezes everything, for the pause menu */
  paused: boolean
  onSeated: () => void
}

const WALK_SECONDS = 4.5
const SIT_SECONDS = 1
const EYE_HEIGHT = 5.58 // 1.7m, in feet
const STEPS = 8

const KIT_CENTER = new Vector3(0, 1.75, -0.2)
const KIT_HALF_WIDTH = 4

/** Works out the seat, the path to it, and the lens for this window shape. */
function planRoute(aspect: number) {
  const portrait = aspect < 1
  // Narrow screens need a wider lens and a seat further back to fit the kit
  const fov = portrait ? 74 : 45
  const polar = MathUtils.degToRad(portrait ? 62 : 58)
  const halfWidthPerUnit = Math.tan(MathUtils.degToRad(fov / 2)) * aspect
  const distance = Math.max(6.3, KIT_HALF_WIDTH / halfWidthPerUnit)

  const seat = new Vector3(
    0,
    KIT_CENTER.y + Math.cos(polar) * distance,
    KIT_CENTER.z + Math.sin(polar) * distance,
  )

  // On phones the seat is high up, so walk a bit taller to still sit *down*
  const eye = Math.max(EYE_HEIGHT, seat.y + 0.7)
  const start = new Vector3(DOORWAY.x - 0.2, eye, DOORWAY.z + 2.2)
  const standing = new Vector3(0, eye, seat.z + 2)
  const bend = new Vector3(DOORWAY.x + 0.9, eye, (start.z + standing.z) / 2)

  return {
    fov,
    polar,
    seat,
    standing,
    path: new QuadraticBezierCurve3(start, bend, standing),
    // Aim off-center at first, leaving room for the title beside the kit
    // (or below it, on a phone)
    firstLook: portrait ? new Vector3(0, -1.5, 0) : new Vector3(-3, 1.6, 0),
  }
}

export default function CameraRig({ seated, walking, paused, onSeated }: CameraProps) {
  const get = useThree((state) => state.get)
  const invalidate = useThree((state) => state.invalidate)
  const aspect = useThree((state) => state.size.width / state.size.height)
  const reducedMotion = useReducedMotion()
  const route = useMemo(() => planRoute(aspect), [aspect])

  // How far along we are, from 0 to 1, and the current walking pace
  const walked = useRef(0)
  const sat = useRef(0)
  const pace = useRef(0)

  function placeCamera() {
    const camera = get().camera as PerspectiveCamera
    // Ease out, so the walk slows down as it reaches the kit
    const along = Math.sin((walked.current * Math.PI) / 2)

    route.path.getPoint(along, camera.position)
    if (!reducedMotion) {
      const step = walked.current * STEPS * Math.PI
      const strength = pace.current * (1 - along)
      camera.position.y += Math.sin(step * 2) * 0.05 * strength
      camera.position.x += Math.sin(step) * 0.04 * strength
    }
    camera.position.lerp(route.seat, MathUtils.smootherstep(sat.current, 0, 1))
    camera.lookAt(route.firstLook.clone().lerp(KIT_CENTER, along))
  }

  // Runs on load, on resize, and when the intro is skipped
  useLayoutEffect(() => {
    if (seated) {
      walked.current = 1
      sat.current = 1
    }
    const camera = get().camera as PerspectiveCamera
    camera.fov = route.fov
    camera.updateProjectionMatrix()
    placeCamera()
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- placeCamera is rebuilt every render
  }, [route, seated, get, invalidate])

  // The canvas only draws on request, so wake it when the walk (re)starts
  useEffect(() => invalidate(), [walking, paused, invalidate])

  useFrame((_, rawDelta) => {
    if (seated || paused) return
    // The first delta after a pause includes the time spent paused
    const delta = Math.min(rawDelta, 0.05)

    if (walked.current < 1) {
      const target = walking ? 1 : 0
      pace.current = MathUtils.damp(pace.current, target, 7, delta)
      if (!walking && pace.current < 0.01) {
        pace.current = 0
        return
      }
      walked.current = Math.min(1, walked.current + (delta * pace.current) / WALK_SECONDS)
    } else {
      sat.current = Math.min(1, sat.current + delta / SIT_SECONDS)
    }

    placeCamera()
    if (sat.current === 1) onSeated()
    invalidate()
  })

  if (!seated) return null
  return (
    <OrbitControls
      target={KIT_CENTER}
      enablePan={false}
      enableZoom={false}
      rotateSpeed={0.35}
      minAzimuthAngle={-0.35}
      maxAzimuthAngle={0.35}
      minPolarAngle={route.polar - 0.18}
      maxPolarAngle={route.polar + 0.09}
    />
  )
}
