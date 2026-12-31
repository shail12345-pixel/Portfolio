/** The room, in feet: about 4m by 4.5m, with the kit in front of the window */
export const ROOM = { width: 13.1, height: 8.6, back: -4.6, front: 10.2 }

const RIGHT_WALL = ROOM.width / 2
const LEFT_WALL = -ROOM.width / 2

/** The way in, behind and to the left of the kit */
export const DOOR = {
  x: -3.6,
  width: 2.9,
  height: 6.9,
  /** The door itself, swung open against the wall */
  leaf: { x: -0.73, z: ROOM.front - 0.56, turn: 0.2 },
}

/** The lamp over the kit */
export const LAMP: [number, number, number] = [0.4, 8.1, 1.2]

export const THRONE = { x: 0, z: 3.6, radius: 0.55, height: 1.75 }

/** Behind the kit */
export const WINDOW = { x: 0.6, y: 5.1, width: 4.8, height: 3.9 }

/**
 * Against the right wall. Things on it are placed as you face it: x to the
 * right, z towards you. On the room's own axes that's z and minus x.
 */
export const DESK = {
  x: RIGHT_WALL - 1.25,
  z: 5.5,
  width: 5.4,
  depth: 2.4,
  height: 2.45,
}
export const MONITOR = { x: 0.6, y: 3.72, z: -0.45, width: 2.3, height: 1.3 }
export const LAPTOP = { x: -1.55, z: 0.45 }
export const CHAIR = { x: 3, z: 6.9, radius: 0.75 }

/** The rail of badges, further along the same wall */
export const BADGES = { x: RIGHT_WALL, y: 5.6, z: 0.3, width: 2.9 }

/** On the left wall */
export const SHELF = { x: LEFT_WALL, y: 3.5, z: 1.5, width: 3.6, depth: 0.95, gap: 1.55 }

/** On the back wall, beside the window */
export const CERTIFICATE = { x: -4.15, y: 5.1, width: 1.75, height: 1.3 }
