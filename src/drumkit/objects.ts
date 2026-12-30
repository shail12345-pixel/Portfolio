import { DOOR, FRAME, ROOM, THRONE } from './layout'
import { PIECES, type PieceId } from './pieces'
import type { SectionId } from './sections'

/** Everything in the room that can be pointed at and used */
export type ObjectId = PieceId | 'frame' | 'door' | 'throne'

export type Vec3 = [number, number, number]

/** A simple stand-in shape. Quicker to aim at, and to test, than real parts. */
export type Volume =
  | { at: Vec3; radius: number; height: number; onSide?: boolean }
  | { at: Vec3; size: Vec3; turn?: number }

type Shot = {
  /** The point to frame */
  target: Vec3
  /** Which way to back away from it, and how far */
  from: Vec3
  distance: number
}

type RoomObject = {
  name: string
  /** What using it does, shown after the name */
  action: string
  section?: SectionId
  labelAt: Vec3
  volumes: Volume[]
  /** Where the camera goes in focus mode, for objects with a section */
  shot?: Shot
}

/** The thin column of a cymbal or snare stand, a little generous to aim at */
const stand = (x: number, z: number, height: number): Volume => ({
  at: [x, height / 2, z],
  radius: 0.22,
  height,
})

export const OBJECTS: Record<ObjectId, RoomObject> = {
  kick: {
    name: PIECES.kick.name,
    action: 'About me',
    section: 'about',
    labelAt: [0, 1.3, 0.05],
    volumes: [{ at: [0, 0.97, -0.9], radius: 1, height: 1.5, onSide: true }],
    shot: { target: [0, 1.15, -0.3], from: [0.12, 0.36, 1], distance: 4.7 },
  },
  hihat: {
    name: PIECES.hihat.name,
    action: 'Tech stack',
    section: 'stack',
    labelAt: [-2.5, 3.35, 0],
    volumes: [{ at: [-2.5, 2.8, 0], radius: 0.65, height: 0.35 }, stand(-2.5, 0, 2.7)],
    shot: { target: [-2.5, 2.75, 0], from: [-0.35, 0.45, 1], distance: 3.3 },
  },
  snare: {
    name: PIECES.snare.name,
    action: 'Projects',
    section: 'projects',
    labelAt: [-1.25, 2.6, 0.55],
    volumes: [
      { at: [-1.25, 1.92, 0.55], radius: 0.66, height: 0.6 },
      stand(-1.25, 0.55, 1.7),
    ],
    shot: { target: [-1.25, 1.95, 0.55], from: [0.1, 0.75, 1], distance: 3.2 },
  },
  tom1: {
    name: PIECES.tom1.name,
    action: 'Achievements',
    section: 'achievements',
    labelAt: [-0.58, 3.35, -0.85],
    volumes: [{ at: [-0.58, 2.55, -0.85], radius: 0.5, height: 0.75 }],
    shot: { target: [-0.58, 2.6, -0.85], from: [-0.2, 0.6, 1], distance: 3.2 },
  },
  tom2: {
    name: PIECES.tom2.name,
    action: 'Achievements',
    section: 'achievements',
    labelAt: [0.58, 3.35, -0.85],
    volumes: [{ at: [0.58, 2.55, -0.85], radius: 0.56, height: 0.8 }],
    shot: { target: [0.58, 2.6, -0.85], from: [0.2, 0.6, 1], distance: 3.2 },
  },
  floortom: {
    name: PIECES.floortom.name,
    action: 'Achievements',
    section: 'achievements',
    labelAt: [1.45, 2.6, 0.5],
    volumes: [{ at: [1.45, 1.08, 0.5], radius: 0.78, height: 2.1 }],
    shot: { target: [1.45, 1.75, 0.5], from: [0.2, 0.7, 1], distance: 3.8 },
  },
  ride: {
    name: PIECES.ride.name,
    action: 'Experience',
    section: 'experience',
    labelAt: [2.55, 3.65, -0.5],
    volumes: [{ at: [2.55, 3.05, -0.5], radius: 0.92, height: 0.5 }, stand(2.55, -0.5, 3)],
    shot: { target: [2.55, 3, -0.5], from: [0.3, 0.5, 1], distance: 3.8 },
  },
  frame: {
    name: 'Picture frame',
    action: 'Coming soon',
    section: 'frame',
    labelAt: [FRAME.x, FRAME.y - FRAME.height / 2 - 0.35, ROOM.back + 0.3],
    volumes: [
      {
        at: [FRAME.x, FRAME.y, ROOM.back + 0.1],
        size: [FRAME.width + 0.2, FRAME.height + 0.2, 0.2],
      },
    ],
    shot: { target: [FRAME.x, FRAME.y, ROOM.back], from: [0.12, 0.04, 1], distance: 4 },
  },
  door: {
    name: 'Door',
    action: 'Classic site',
    labelAt: [DOOR.x, 5.2, ROOM.front - 0.45],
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
    name: 'Throne',
    action: 'Sit down',
    labelAt: [THRONE.x, THRONE.height + 0.5, THRONE.z],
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

export const isPiece = (id: ObjectId): id is PieceId => id in PIECES

/** Upright cylinders that block walking: x, z and radius */
export const SOLIDS: [x: number, z: number, radius: number][] = [
  [-2.5, 0, 0.65],
  [-1.25, 0.55, 0.65],
  [0, -0.9, 1.15],
  [1.45, 0.5, 0.85],
  [2.55, -0.5, 0.9],
  [THRONE.x, THRONE.z, THRONE.radius],
]
