import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { easing } from 'maath'
import {
  Euler,
  MathUtils,
  PerspectiveCamera,
  Raycaster,
  Vector2,
  Vector3,
  type Group,
} from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion } from './hooks'
import { THRONE } from './layout'
import { isMoveKey } from './moves'
import { OBJECTS, type ObjectId, type Target } from './objects'
import { unlockPointer } from './pointerLock'
import { Spring } from './springs'
import { BEAT_S } from './tokens'
import { Walker } from './walker'

export type CameraProps = {
  /** False on the start screen, where nothing should react yet */
  started: boolean
  seated: boolean
  /** The object being shown close up. Wins over seated and standing. */
  focus: ObjectId | null
  /** Freezes everything, for the pause menu */
  paused: boolean
  /** The reticle moved on to something else, or off everything */
  onAim: (target: Target | null) => void
  onUse: (target: Target) => void
  onNearThrone: (near: boolean) => void
  /** A click on the scene that should start mouse-look */
  onLookClick: () => void
}

const GLIDE_BEATS = 2

const LOOK_AT = new Vector3(0, 2.35, -0.2)
const KIT_HALF_WIDTH = 4

const degrees = MathUtils.degToRad
/** How far the seated view leans towards the mouse */
const PARALLAX = { yaw: degrees(4), pitch: degrees(1.8) }
/** How far it can be dragged */
const DRAG_LIMIT = { yaw: degrees(20), pitch: degrees(5) }
const DRAG_SPEED = 0.0022

/** Radians per pixel when looking around on foot */
const LOOK_SPEED = 0.0021
const TOUCH_LOOK_SPEED = 0.0045
/** Moving further than this makes a press a drag instead of a click */
const CLICK_SLOP = 6

/** From the doorway, between the kit and the desk */
const KIT_LOOK = { yaw: -0.5, pitch: -0.17 }

/** Any further from the kit and the camera would be behind the wall */
const FARTHEST_SHOT = 9.4

const CENTER = new Vector2(0, 0)

/** Works out the seat and the lenses for this window shape. */
function planViews(width: number, height: number) {
  const aspect = width / height
  const portrait = aspect < 1
  // Narrow screens need a wider lens and a seat further back to fit the kit
  const seatFov = portrait ? 86 : 51
  const tilt = degrees(portrait ? 24 : 22.5)
  const halfWidthPerUnit = Math.tan(degrees(seatFov / 2)) * aspect
  // But no further than the wall behind it
  const seatDistance = MathUtils.clamp(KIT_HALF_WIDTH / halfWidthPerUnit, 6.5, 10)

  // Where the middle of the free space is, once the info card is open. The card
  // is in the left corner, or along the bottom of narrow windows: see .dk-card.
  const cardBelow = width < 768
  const focusFov = portrait ? 62 : 45
  const upwards = Math.tan(degrees(focusFov / 2))
  const free = cardBelow ? { x: 0, y: 0.4 } : { x: Math.min(0.5, 424 / width), y: 0 }

  return {
    seatFov,
    standFov: portrait ? 74 : 62,
    focusFov,
    focusScale: Math.max(1, 0.66 / aspect),
    focusTurn: {
      yaw: Math.atan(free.x * upwards * aspect),
      pitch: -Math.atan(free.y * upwards),
    },
    seatAt: (yaw: number, pitch: number, out: Vector3) =>
      out
        .setFromSphericalCoords(seatDistance, Math.PI / 2 - tilt - pitch, yaw)
        .add(LOOK_AT),
    // The start screen's title is beside the kit, or below it on phones
    startLook: portrait ? { yaw: -0.4, pitch: -0.62 } : { yaw: -0.3, pitch: -0.12 },
  }
}

type Views = ReturnType<typeof planViews>

type RigProps = CameraProps & {
  /** The stand-in shapes to aim at, from Targets.tsx */
  targets: RefObject<Group | null>
  /** Every hit on any piece gives the seated camera a tiny nudge */
  totalHits: number
}

/**
 * The one camera, which is always in one of three places: on foot, on the
 * throne, or up close to an object. Changing place glides there in two beats.
 */
export default function CameraRig(props: RigProps) {
  const { started, seated, focus, paused, targets, totalHits } = props
  const { onAim, onUse, onNearThrone, onLookClick } = props

  const get = useThree((state) => state.get)
  const invalidate = useThree((state) => state.invalidate)
  const canvas = useThree((state) => state.gl.domElement)
  const { width, height } = useThree((state) => state.size)
  const views = useMemo(() => planViews(width, height), [width, height])
  const reducedMotion = useReducedMotion()

  const standing = !focus && !seated
  const place = focus ?? (seated ? 'seat' : started ? 'stand' : 'title')

  const [walker] = useState(() => new Walker())
  const [nudge] = useState(() => new Spring({ swingsPerBeat: 1, settleBeats: 1 }))
  const [raycaster] = useState(() => new Raycaster())
  // Where the seated view is turned to, and where it's heading
  const seatView = useRef({ yaw: 0, pitch: 0 })
  const seatAim = useSeatAim(seated && !focus && !paused, reducedMotion)

  const glide = useRef({ from: new PerspectiveCamera(), progress: 1, place: '' })
  const aimedAt = useRef<Target | null>(null)
  const wasNear = useRef(false)

  function pickObject(point: Vector2): Target | null {
    if (!targets.current) return null
    raycaster.setFromCamera(point, get().camera)
    const [nearest] = raycaster.intersectObject(targets.current)
    if (!nearest) return null
    const { name, userData } = nearest.object
    return { id: name as ObjectId, piece: userData.piece }
  }

  /** Points the camera from wherever it currently belongs */
  function placeCamera() {
    const camera = get().camera as PerspectiveCamera
    if (focus) viewObject(camera, focus, views)
    else if (seated) viewFromSeat(camera, views, seatView.current, nudge.position)
    else {
      walker.view(camera.position, scratchEuler, reducedMotion)
      camera.quaternion.setFromEuler(scratchEuler)
      camera.fov = views.standFov
    }

    const { from, progress } = glide.current
    if (progress < 1) {
      const eased = MathUtils.smootherstep(progress, 0, 1)
      // Rises a little on the way, so long trips clear the cymbals
      const rise = Math.min(0.9, from.position.distanceTo(camera.position) * 0.06)
      camera.position.lerpVectors(from.position, camera.position, eased)
      camera.position.y += Math.sin(eased * Math.PI) * rise
      scratchQuaternion.copy(camera.quaternion)
      camera.quaternion.slerpQuaternions(from.quaternion, scratchQuaternion, eased)
      camera.fov = MathUtils.lerp(from.fov, camera.fov, eased)
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  /** Works out what the reticle is on, and tells the page if that changed */
  function checkSurroundings() {
    const aimed = pickObject(CENTER)
    const last = aimedAt.current
    if (aimed?.id !== last?.id || aimed?.piece !== last?.piece) {
      aimedAt.current = aimed
      onAim(aimed)
    }
    if (walker.atThrone !== wasNear.current) {
      wasNear.current = walker.atThrone
      onNearThrone(wasNear.current)
    }
  }

  // Stands them up behind the throne, facing the kit
  const wasSeated = useRef(false)
  useLayoutEffect(() => {
    if (seated) wasSeated.current = true
    else if (wasSeated.current) {
      wasSeated.current = false
      walker.place(THRONE.x, THRONE.z + 1.9, 0, -0.32)
    }
  }, [seated, walker])

  // Leaves room for the title until they step inside
  useLayoutEffect(() => {
    if (!started) walker.turnTo(views.startLook.yaw, views.startLook.pitch)
  }, [started, views, walker])

  // Then turns from beside the title to the kit, so W leads straight there
  useLayoutEffect(() => {
    if (started) walker.turnTo(KIT_LOOK.yaw, KIT_LOOK.pitch)
  }, [started, walker])

  // Runs on load, on resize, and whenever the camera belongs somewhere new
  useLayoutEffect(() => {
    const now = glide.current
    const camera = get().camera as PerspectiveCamera
    if (now.place !== place) {
      const firstView = now.place === ''
      now.place = place
      now.progress = firstView || reducedMotion ? 1 : 0
      now.from.position.copy(camera.position)
      now.from.quaternion.copy(camera.quaternion)
      now.from.fov = camera.fov
    }
    placeCamera()
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- placeCamera is rebuilt every render
  }, [place, views, started, get, invalidate])

  useEffect(() => {
    if (totalHits === 0 || reducedMotion) return
    nudge.kick(0.5)
    invalidate()
  }, [totalHits, reducedMotion, nudge, invalidate])

  // The canvas only draws on request, so wake it after a pause
  useEffect(() => invalidate(), [paused, invalidate])

  /* ---------- Walking and looking ---------- */

  useEffect(() => {
    if (!standing || paused) return
    const down = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (!isMoveKey(event.code)) return
      event.preventDefault()
      walker.press(event.code)
      invalidate()
    }
    const up = (event: KeyboardEvent) => walker.release(event.code)
    // Switching windows swallows the key release
    const stop = () => walker.stop()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', stop)
    return () => {
      stop()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', stop)
    }
  }, [standing, paused, walker, invalidate])

  // The listeners below stay put and read the latest handlers from here
  const handlers = useRef({ onUse, onLookClick, pickObject })
  useEffect(() => {
    handlers.current = { onUse, onLookClick, pickObject }
  })

  useEffect(() => {
    if (!standing || paused || !started) return
    let press: { id: number; x: number; y: number; dragged: boolean } | null = null
    const isLocked = () => document.pointerLockElement === canvas

    const down = (event: PointerEvent) => {
      if (event.button !== 0) return
      // Keeps this same press from also reaching the drum it brings up close
      event.stopPropagation()
      if (isLocked()) {
        if (glide.current.progress === 1 && aimedAt.current) {
          handlers.current.onUse(aimedAt.current)
        }
        return
      }
      if (press) return
      press = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
    }

    const move = (event: PointerEvent) => {
      // Turning now would only make the view jump once the glide ends
      if (glide.current.progress < 1) return
      if (isLocked()) {
        // Some browsers occasionally report one enormous jump
        const x = MathUtils.clamp(event.movementX, -200, 200)
        const y = MathUtils.clamp(event.movementY, -200, 200)
        walker.turn(-x * LOOK_SPEED, -y * LOOK_SPEED)
        invalidate()
        return
      }
      if (press?.id !== event.pointerId) return
      const x = event.clientX - press.x
      const y = event.clientY - press.y
      if (!press.dragged && Math.hypot(x, y) < CLICK_SLOP) return
      // Dragging pulls the room along, so it turns the opposite way
      const speed = event.pointerType === 'touch' ? TOUCH_LOOK_SPEED : LOOK_SPEED * 1.6
      walker.turn(x * speed, y * speed)
      press = { id: press.id, x: event.clientX, y: event.clientY, dragged: true }
      invalidate()
    }

    const up = (event: PointerEvent) => {
      if (press?.id !== event.pointerId) return
      const { dragged } = press
      press = null
      if (dragged || event.type === 'pointercancel') return
      if (event.pointerType !== 'touch') {
        handlers.current.onLookClick()
        return
      }
      const { left, top, width, height } = canvas.getBoundingClientRect()
      const tapped = handlers.current.pickObject(
        new Vector2(
          ((event.clientX - left) / width) * 2 - 1,
          1 - ((event.clientY - top) / height) * 2,
        ),
      )
      if (tapped) handlers.current.onUse(tapped)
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
  }, [standing, paused, started, canvas, walker, invalidate])

  // Everywhere but on foot needs a cursor
  useEffect(() => {
    if (!standing || paused) unlockPointer()
  }, [standing, paused])

  /* ---------- Every frame ---------- */

  useFrame((_, rawDelta) => {
    if (paused) return
    // The first delta after a pause includes the time spent paused
    const delta = Math.min(rawDelta, 1 / 20)
    let moving = nudge.moving
    nudge.step(delta)

    const now = glide.current
    if (now.progress < 1) {
      now.progress = Math.min(1, now.progress + delta / (GLIDE_BEATS * BEAT_S))
      moving = true
    } else if (standing) {
      moving = walker.step(delta, reducedMotion) || moving
    }

    if (seated) {
      const { yaw, pitch } = seatAim.current
      if (reducedMotion) {
        moving ||= seatView.current.yaw !== yaw || seatView.current.pitch !== pitch
        seatView.current = { yaw, pitch }
      } else {
        const turned = easing.damp(seatView.current, 'yaw', yaw, BEAT_S / 2, delta)
        const tilted = easing.damp(seatView.current, 'pitch', pitch, BEAT_S / 2, delta)
        moving ||= turned || tilted
      }
    }

    if (moving) {
      placeCamera()
      invalidate()
    }
    if (standing && started && now.progress === 1) checkSurroundings()
  })

  return null
}

const scratchEuler = new Euler()
const scratchQuaternion = new PerspectiveCamera().quaternion

function viewFromSeat(
  camera: PerspectiveCamera,
  views: Views,
  { yaw, pitch }: { yaw: number; pitch: number },
  nudge: number,
) {
  views.seatAt(yaw, pitch, camera.position)
  camera.position.y -= 0.09 * nudge
  // Turning a little less than the camera moves is what gives depth
  camera.lookAt(LOOK_AT.x + yaw * 2, LOOK_AT.y - 0.04 * nudge, LOOK_AT.z)
  camera.fov = views.seatFov
}

function viewObject(camera: PerspectiveCamera, id: ObjectId, views: Views) {
  const { shot } = OBJECTS[id]
  if (!shot) return
  camera.position
    .set(...shot.from)
    .setLength(Math.min(shot.distance * views.focusScale, FARTHEST_SHOT))
    .add(scratchVector.set(...shot.target))
  camera.lookAt(scratchVector)
  // Then looks slightly past it, to leave room for the info card
  camera.rotateX(views.focusTurn.pitch)
  camera.rotateY(views.focusTurn.yaw)
  camera.fov = views.focusFov
}

const scratchVector = new Vector3()

/**
 * Turns mouse position (a slight lean) and dragging (a bigger turn, and the
 * only one on touch screens) into the direction the seated view should face.
 */
function useSeatAim(active: boolean, reducedMotion: boolean) {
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
