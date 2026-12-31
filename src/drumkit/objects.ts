import {
  BADGES,
  CERTIFICATE,
  CHAIR,
  DESK,
  DOOR,
  LAPTOP,
  MONITOR,
  ROOM,
  SHELF,
  THRONE,
} from './layout'
import type { PieceId } from './pieces'
import type { SectionId } from './sections'

/** Everything in the room that can be pointed at and used */
export type ObjectId =
  | 'kit'
  | 'monitor'
  | 'laptop'
  | 'badges'
  | 'shelf'
  | 'certificate'
  | 'door'
  | 'throne'

export type Vec3 = [number, number, number]

/** A simple stand-in shape. Quicker to aim at, and to test, than real parts. */
export type Volume = { piece?: PieceId } & (
  | { at: Vec3; radius: number; height: number; onSide?: boolean }
  | { at: Vec3; size: Vec3; turn?: number }
)

type Shot = {
  /** The point to frame */
  target: Vec3
  /** Which way to back away from it, and how far */
  from: Vec3
  distance: number
}

type RoomObject = {
  section?: SectionId
  /** The throne has none: a prompt says how to sit when you're close */
  label?: { text: string; at: Vec3 }
  volumes: Volume[]
  /** Where the camera goes in focus mode, for objects with a section */
  shot?: Shot
}

/** The thin column of a cymbal or snare stand, a little generous to aim at */
const stand = (piece: PieceId, x: number, z: number, height: number): Volume => ({
  piece,
  at: [x, height / 2, z],
  radius: 0.22,
  height,
})

/** From a spot on the desk to a spot in the room. See DESK in layout.ts. */
const onDesk = (x: number, y: number, z: number): Vec3 => [DESK.x - z, y, DESK.z + x]

export const OBJECTS: Record<ObjectId, RoomObject> = {
  kit: {
    section: 'about',
    label: { text: 'About me', at: [0, 3.75, -0.9] },
    volumes: [
      { piece: 'kick', at: [0, 0.97, -0.9], radius: 1, height: 1.5, onSide: true },
      { piece: 'hihat', at: [-2.5, 2.8, 0], radius: 0.65, height: 0.35 },
      stand('hihat', -2.5, 0, 2.7),
      { piece: 'snare', at: [-1.25, 1.92, 0.55], radius: 0.66, height: 0.6 },
      stand('snare', -1.25, 0.55, 1.7),
      { piece: 'tom1', at: [-0.58, 2.55, -0.85], radius: 0.5, height: 0.75 },
      { piece: 'tom2', at: [0.58, 2.55, -0.85], radius: 0.56, height: 0.8 },
      { piece: 'floortom', at: [1.45, 1.08, 0.5], radius: 0.78, height: 2.1 },
      { piece: 'ride', at: [2.55, 3.05, -0.5], radius: 0.92, height: 0.5 },
      stand('ride', 2.55, -0.5, 3),
    ],
    shot: { target: [0, 1.9, -0.3], from: [-0.42, 0.4, 1], distance: 7.6 },
  },
  monitor: {
    section: 'projects',
    label: { text: 'Projects', at: onDesk(MONITOR.x, MONITOR.y + 1, MONITOR.z) },
    volumes: [
      {
        at: onDesk(MONITOR.x, MONITOR.y - 0.2, MONITOR.z),
        size: [0.4, MONITOR.height + 0.6, MONITOR.width + 0.2],
      },
      {
        at: [DESK.x, DESK.height / 2, DESK.z],
        size: [DESK.depth, DESK.height, DESK.width],
      },
    ],
    shot: {
      target: onDesk(MONITOR.x, MONITOR.y - 0.1, MONITOR.z),
      from: [-1, 0.06, 0],
      distance: 3.9,
    },
  },
  laptop: {
    section: 'stack',
    label: { text: 'My stack', at: onDesk(LAPTOP.x, DESK.height + 1.25, LAPTOP.z) },
    volumes: [
      {
        at: onDesk(LAPTOP.x, DESK.height + 0.5, LAPTOP.z - 0.15),
        size: [1.1, 1, 1.6],
      },
    ],
    shot: {
      target: onDesk(LAPTOP.x, DESK.height + 0.42, LAPTOP.z),
      from: [-1, 0.42, -0.12],
      distance: 2.5,
    },
  },
  badges: {
    section: 'experience',
    label: { text: 'Experience', at: [BADGES.x - 0.25, BADGES.y + 0.45, BADGES.z] },
    volumes: [
      {
        at: [BADGES.x - 0.1, BADGES.y - 0.8, BADGES.z],
        size: [0.2, 1.9, BADGES.width + 0.2],
      },
    ],
    shot: {
      target: [BADGES.x, BADGES.y - 0.85, BADGES.z],
      from: [-1, 0.03, 0.12],
      distance: 3.9,
    },
  },
  shelf: {
    section: 'awards',
    label: { text: 'Awards', at: [SHELF.x + 0.6, SHELF.y + SHELF.gap + 1.35, SHELF.z] },
    volumes: [
      {
        at: [SHELF.x + SHELF.depth / 2, SHELF.y + 1.15, SHELF.z],
        size: [SHELF.depth, 2.6, SHELF.width],
      },
    ],
    shot: {
      target: [SHELF.x + 0.4, SHELF.y + 1.05, SHELF.z],
      from: [1, 0.12, 0.2],
      distance: 5,
    },
  },
  certificate: {
    section: 'excelsior',
    label: {
      text: 'Excelsior Award',
      at: [CERTIFICATE.x, CERTIFICATE.y - CERTIFICATE.height / 2 - 0.3, ROOM.back + 0.25],
    },
    volumes: [
      {
        at: [CERTIFICATE.x, CERTIFICATE.y, ROOM.back + 0.1],
        size: [CERTIFICATE.width + 0.2, CERTIFICATE.height + 0.2, 0.2],
      },
    ],
    shot: {
      target: [CERTIFICATE.x, CERTIFICATE.y, ROOM.back],
      from: [0.1, 0.02, 1],
      distance: 3.2,
    },
  },
  door: {
    label: { text: 'Classic site', at: [DOOR.x, 5, ROOM.front - 0.45] },
    volumes: [
      { at: [DOOR.x, DOOR.height / 2, ROOM.front], size: [DOOR.width, DOOR.height, 0.3] },
      {
        at: [DOOR.leaf.x, DOOR.height / 2, DOOR.leaf.z],
        size: [DOOR.width, DOOR.height, 0.2],
        turn: DOOR.leaf.turn,
      },
    ],
  },
  throne: {
    volumes: [
      {
        at: [THRONE.x, THRONE.height / 2, THRONE.z],
        radius: THRONE.radius + 0.05,
        height: THRONE.height,
      },
    ],
  },
}

export const OBJECT_IDS = Object.keys(OBJECTS) as ObjectId[]

/** What the reticle is on: an object and, on the kit, which drum */
export type Target = { id: ObjectId; piece?: PieceId }

/** Upright cylinders that block walking: x, z and radius */
export const ROUND_SOLIDS: [x: number, z: number, radius: number][] = [
  [-2.5, 0, 0.65],
  [-1.25, 0.55, 0.65],
  [0, -0.9, 1.15],
  [1.45, 0.5, 0.85],
  [2.55, -0.5, 0.9],
  [THRONE.x, THRONE.z, THRONE.radius],
  [CHAIR.x, CHAIR.z, CHAIR.radius],
]

/** Boxes that do: the middle, then half the size each way */
export const BOX_SOLIDS: [x: number, z: number, halfX: number, halfZ: number][] = [
  [DESK.x, DESK.z, DESK.depth / 2, DESK.width / 2],
  [SHELF.x + SHELF.depth / 2, SHELF.z, SHELF.depth / 2, SHELF.width / 2],
]
