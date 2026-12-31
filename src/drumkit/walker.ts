import { MathUtils, type Euler, type Vector3 } from 'three'
import { DOOR, ROOM, THRONE } from './layout'
import { MOVES } from './moves'
import { BOX_SOLIDS, ROUND_SOLIDS } from './objects'
import { BEAT_S } from './tokens'

const FEET_PER_METER = 3.281
const EYE_HEIGHT = 1.7 * FEET_PER_METER
const WALK_SPEED = 1.4 * FEET_PER_METER
/** Seconds to get most of the way to full speed, or back to a stop */
const EASE_WALK = 0.14
/** The same for turning the head. Just enough to take out the jitter. */
const EASE_LOOK = 0.045

const BODY_RADIUS = 0.65
const BOB_HEIGHT = 0.05
const LOOK_UP = MathUtils.degToRad(60)
const LOOK_DOWN = MathUtils.degToRad(-65)

/** How close counts as being at the throne */
const THRONE_REACH = 3

/** The visitor on their feet: where they are, and where they're looking */
export class Walker {
  private x = DOOR.x
  private z = ROOM.front - 0.5
  private velocity = { x: 0, z: 0 }
  private yaw = 0
  private pitch = 0
  private aim = { yaw: 0, pitch: 0 }
  private beats = 0
  private held = new Set<string>()

  get atThrone() {
    return Math.hypot(this.x - THRONE.x, this.z - THRONE.z) < THRONE_REACH
  }

  /** Jumps somewhere without walking there */
  place(x: number, z: number, yaw: number, pitch: number) {
    this.x = x
    this.z = z
    this.turnTo(yaw, pitch)
    this.stop()
  }

  /** Faces another way without turning there */
  turnTo(yaw: number, pitch: number) {
    this.yaw = this.aim.yaw = yaw
    this.pitch = this.aim.pitch = pitch
  }

  press(code: string) {
    this.held.add(code)
  }

  release(code: string) {
    this.held.delete(code)
  }

  /** Lets go of every key and stands still */
  stop() {
    this.held.clear()
    this.velocity = { x: 0, z: 0 }
    this.beats = 0
  }

  turn(yaw: number, pitch: number) {
    this.aim.yaw += yaw
    this.aim.pitch = MathUtils.clamp(this.aim.pitch + pitch, LOOK_DOWN, LOOK_UP)
  }

  /** Moves on by one frame. Returns false once everything has come to rest. */
  step(seconds: number, reducedMotion: boolean) {
    const look = reducedMotion ? 1 : 1 - Math.exp(-seconds / EASE_LOOK)
    this.yaw += (this.aim.yaw - this.yaw) * look
    this.pitch += (this.aim.pitch - this.pitch) * look

    let right = 0
    let forward = 0
    for (const code of this.held) {
      right += MOVES[code][0]
      forward += MOVES[code][1]
    }
    // Both up arrow and W held, or a diagonal, shouldn't be faster
    const length = Math.hypot(right, forward)
    const speed = length ? WALK_SPEED / length : 0
    const sin = Math.sin(this.yaw)
    const cos = Math.cos(this.yaw)
    const ease = 1 - Math.exp(-seconds / EASE_WALK)
    const { velocity } = this
    velocity.x += ((right * cos - forward * sin) * speed - velocity.x) * ease
    velocity.z += ((-right * sin - forward * cos) * speed - velocity.z) * ease

    const pace = Math.hypot(velocity.x, velocity.z)
    if (!length && pace < 0.02) {
      velocity.x = velocity.z = 0
      this.beats = 0
    } else {
      this.move(velocity.x * seconds, velocity.z * seconds)
      this.beats += seconds / BEAT_S
    }

    const turning =
      Math.abs(this.aim.yaw - this.yaw) + Math.abs(this.aim.pitch - this.pitch) > 0.0002
    return turning || length > 0 || pace >= 0.02
  }

  private move(dx: number, dz: number) {
    // A hair past the wall, or rounding would count walking along it
    const wasInDoorway = this.z > ROOM.front - 0.24 - BODY_RADIUS
    this.x += dx
    this.z += dz

    // Being pushed out sideways, rather than stopped, slides you around things.
    // Twice, because leaving one can mean entering its neighbor.
    for (let pass = 0; pass < 2; pass++) {
      for (const [x, z, halfX, halfZ] of BOX_SOLIDS) {
        const overlapX = halfX + BODY_RADIUS - Math.abs(this.x - x)
        const overlapZ = halfZ + BODY_RADIUS - Math.abs(this.z - z)
        if (overlapX <= 0 || overlapZ <= 0) continue
        if (overlapX < overlapZ) this.x += this.x < x ? -overlapX : overlapX
        else this.z += this.z < z ? -overlapZ : overlapZ
      }
      for (const [x, z, radius] of ROUND_SOLIDS) {
        const away = { x: this.x - x, z: this.z - z }
        const distance = Math.hypot(away.x, away.z) || 0.001
        const overlap = radius + BODY_RADIUS - distance
        if (overlap <= 0) continue
        this.x += (away.x / distance) * overlap
        this.z += (away.z / distance) * overlap
      }
    }

    const side = ROOM.width / 2 - BODY_RADIUS
    this.x = MathUtils.clamp(this.x, -side, side)
    const doorSide = DOOR.width / 2 - BODY_RADIUS
    if (wasInDoorway) {
      this.x = MathUtils.clamp(this.x, DOOR.x - doorSide, DOOR.x + doorSide)
    }
    const inDoorway = wasInDoorway || Math.abs(this.x - DOOR.x) <= doorSide
    const front = ROOM.front - (inDoorway ? 0.4 : 0.25 + BODY_RADIUS)
    this.z = MathUtils.clamp(this.z, ROOM.back + BODY_RADIUS, front)
  }

  /** Writes out the view from their eyes */
  view(position: Vector3, rotation: Euler, reducedMotion: boolean) {
    const pace = Math.hypot(this.velocity.x, this.velocity.z) / WALK_SPEED
    // One dip per beat, from however long they've been walking
    const dip = reducedMotion ? 0 : (0.5 - 0.5 * Math.cos(this.beats * Math.PI * 2)) * pace
    position.set(this.x, EYE_HEIGHT - dip * BOB_HEIGHT, this.z)
    rotation.set(this.pitch, this.yaw, 0, 'YXZ')
  }
}
