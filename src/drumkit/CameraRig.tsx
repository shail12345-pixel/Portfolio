import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { easing } from 'maath'
import { MathUtils, QuadraticBezierCurve3, Vector3, type PerspectiveCamera } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from './hooks'
import { DOORWAY } from './layout'
import { Spring } from './springs'
import { BEAT_S } from './tokens'

export type CameraProps = {
  /** True once the visitor is on the throne */
  seated: boolean
  /** True while W is held, or after a click */
  walking: boolean
  /** Freezes everything, for the pause menu */
  paused: boolean
  onSeated: () => void
}

const WALK_BEATS = 7 // one footstep per beat
const SIT_BEATS = 2
const EYE_HEIGHT = 5.58 // 1.7m, in feet

const LOOK_AT = new Vector3(0, 2.35, -0.2)
const KIT_HALF_WIDTH = 4

const degrees = MathUtils.degToRad
/** How far the seated view leans towards the mouse */
const PARALLAX = { yaw: degrees(4), pitch: degrees(1.8) }
/** How far it can be dragged */
const DRAG_LIMIT = { yaw: degrees(20), pitch: degrees(5) }
const DRAG_SPEED = 0.0022

/** Works out the seat, the path to it, and the lens for this window shape. */
function planRoute(aspect: number) {
  const portrait = aspect < 1
  // Narrow screens need a wider lens and a seat further back to fit the kit
  const fov = portrait ? 74 : 51
  const tilt = degrees(portrait ? 24 : 22.5)
  const halfWidthPerUnit = Math.tan(degrees(fov / 2)) * aspect
  const distance = Math.max(6.5, KIT_HALF_WIDTH / halfWidthPerUnit)

  const seatAt = (yaw: number, pitch: number, out = new Vector3()) =>
    out
      .setFromSphericalCoords(distance, Math.PI / 2 - tilt - pitch, yaw)
      .add(LOOK_AT)
  const seat = seatAt(0, 0)

  // On phones the seat is high up, so walk a bit taller to still sit *down*
  const eye = Math.max(EYE_HEIGHT, seat.y + 0.7)
  // That would put the top of the door in the way, so phones start inside it
  const start = new Vector3(DOORWAY.x - 0.2, eye, DOORWAY.z + (portrait ? -0.6 : 2.2))
  const standing = new Vector3(0, eye, seat.z + 2)
  const bend = new Vector3(DOORWAY.x + 0.9, eye, (start.z + standing.z) / 2)

  return {
    fov,
    seat,
    seatAt,
    path: new QuadraticBezierCurve3(start, bend, standing),
    // Aim off-center at first, leaving room for the title beside the kit
    // (or below it, on a phone)
    firstLook: portrait ? new Vector3(-0.3, -0.6, 0) : new Vector3(-3.4, 2.9, 0),
  }
}

/** A steady stride that slows to a stop over the last third of the walk */
function stride(t: number) {
  const slowFrom = 0.65
  const slowing = Math.max(0, t - slowFrom)
  const distance = Math.min(t, slowFrom) + slowing - slowing ** 2 / (2 * (1 - slowFrom))
  return distance / (slowFrom + (1 - slowFrom) / 2)
}

type RigProps = CameraProps & {
  /** Every hit on any piece gives the camera a tiny nudge */
  totalHits: number
}

export default function CameraRig({ seated, walking, paused, onSeated, totalHits }: RigProps) {
  const get = useThree((state) => state.get)
  const invalidate = useThree((state) => state.invalidate)
  const aspect = useThree((state) => state.size.width / state.size.height)
  const reducedMotion = useReducedMotion()
  const route = useMemo(() => planRoute(aspect), [aspect])

  // How far along each stage is, from 0 to 1, and the current walking pace
  const progress = useRef({ walked: 0, sat: 0, pace: 0 })
  // Where the seated view is turned to, and where it's heading
  const view = useRef({ yaw: 0, pitch: 0 })
  const aim = useViewAim(seated && !paused, reducedMotion)
  const [nudge] = useState(() => new Spring({ swingsPerBeat: 1, settleBeats: 1 }))

  function placeCamera() {
    const camera = get().camera as PerspectiveCamera
    const { walked, sat, pace } = progress.current

    if (sat === 1) {
      const { yaw, pitch } = view.current
      route.seatAt(yaw, pitch, camera.position)
      camera.position.y -= 0.09 * nudge.position
      // Turning a little less than the camera moves is what gives depth
      camera.lookAt(LOOK_AT.x + yaw * 2, LOOK_AT.y - 0.04 * nudge.position, LOOK_AT.z)
      return
    }

    const along = stride(walked)
    route.path.getPoint(along, camera.position)
    if (!reducedMotion) {
      // Dips once per beat, and leans to the other foot on every other one
      const beats = walked * WALK_BEATS
      const strength = pace * Math.min(1, (1 - along) * 4)
      camera.position.y -= (0.5 + 0.5 * Math.cos(beats * Math.PI * 2)) * 0.05 * strength
      camera.position.x += Math.sin(beats * Math.PI) * 0.03 * strength
    }
    camera.position.lerp(route.seat, MathUtils.smootherstep(sat, 0, 1))
    camera.lookAt(
      route.firstLook.clone().lerp(LOOK_AT, MathUtils.smootherstep(along, 0, 1)),
    )
  }

  // Runs on load, on resize, and when the intro is skipped
  useLayoutEffect(() => {
    if (seated) {
      progress.current.walked = 1
      progress.current.sat = 1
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

  useEffect(() => {
    if (totalHits === 0 || reducedMotion) return
    nudge.kick(0.5)
    invalidate()
  }, [totalHits, reducedMotion, nudge, invalidate])

  useFrame((_, rawDelta) => {
    if (paused) return
    // The first delta after a pause includes the time spent paused
    const delta = Math.min(rawDelta, 1 / 20)

    if (seated) {
      let moving = nudge.moving
      nudge.step(delta)
      const { yaw, pitch } = aim.current
      if (reducedMotion) {
        moving ||= view.current.yaw !== yaw || view.current.pitch !== pitch
        view.current = { yaw, pitch }
      } else {
        const turned = easing.damp(view.current, 'yaw', yaw, BEAT_S / 2, delta)
        const tilted = easing.damp(view.current, 'pitch', pitch, BEAT_S / 2, delta)
        moving ||= turned || tilted
      }
      if (moving) {
        placeCamera()
        invalidate()
      }
      return
    }

    const now = progress.current
    if (now.walked < 1) {
      const changing = easing.damp(now, 'pace', walking ? 1 : 0, BEAT_S / 4, delta)
      if (!walking && !changing) return
      now.walked = Math.min(1, now.walked + (delta * now.pace) / (WALK_BEATS * BEAT_S))
    } else {
      now.sat = Math.min(1, now.sat + delta / (SIT_BEATS * BEAT_S))
    }
    placeCamera()
    if (now.sat === 1) onSeated()
    invalidate()
  })

  return null
}

/**
 * Turns mouse position (a slight lean) and dragging (a bigger turn, and the
 * only one on touch screens) into the direction the seated view should face.
 */
function useViewAim(active: boolean, reducedMotion: boolean) {
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const aim = useRef({ yaw: 0, pitch: 0 })
  const dragged = useRef({ yaw: 0, pitch: 0 })
  const lean = useRef({ yaw: 0, pitch: 0 })

  useEffect(() => {
    if (!active) return
    let last: { id: number; x: number; y: number } | null = null

    const down = (event: PointerEvent) => {
      if (!last) last = { id: event.pointerId, x: event.clientX, y: event.clientY }
    }
    const up = (event: PointerEvent) => {
      if (last?.id === event.pointerId) last = null
    }
    const move = (event: PointerEvent) => {
      if (last) {
        if (last.id !== event.pointerId) return
        const { yaw, pitch } = dragged.current
        const x = (event.clientX - last.x) * DRAG_SPEED
        const y = (event.clientY - last.y) * DRAG_SPEED
        dragged.current = {
          yaw: MathUtils.clamp(yaw - x, -DRAG_LIMIT.yaw, DRAG_LIMIT.yaw),
          pitch: MathUtils.clamp(pitch + y, -DRAG_LIMIT.pitch, DRAG_LIMIT.pitch),
        }
        last = { id: last.id, x: event.clientX, y: event.clientY }
      } else if (event.pointerType === 'mouse' && !reducedMotion) {
        lean.current = {
          yaw: ((event.clientX / window.innerWidth) * 2 - 1) * PARALLAX.yaw,
          pitch: (1 - (event.clientY / window.innerHeight) * 2) * PARALLAX.pitch,
        }
      } else {
        return
      }
      aim.current = {
        yaw: dragged.current.yaw + lean.current.yaw,
        pitch: dragged.current.pitch + lean.current.pitch,
      }
      invalidate()
    }

    canvas.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      canvas.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [active, reducedMotion, canvas, invalidate])

  return aim
}
