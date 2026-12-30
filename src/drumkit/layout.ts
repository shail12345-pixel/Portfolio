/** The room, in feet, with the kit near the middle of the floor */
export const ROOM = { width: 18, height: 10, back: -8, front: 15.5 }

/** The way in, behind and to the left of the throne */
export const DOOR = {
  x: -4,
  width: 3.4,
  height: 7.6,
  /** The door itself, swung open against the wall */
  leaf: { x: -0.68, z: ROOM.front - 0.62, turn: 0.2 },
}

/** The lamp over the kit */
export const LAMP: [number, number, number] = [0.4, 9.5, 1.4]

/** Just out of sight below the seated view */
export const THRONE = { x: 0, z: 3.6, radius: 0.55, height: 1.75 }

/** The picture frame's middle and size, on the back wall */
export const FRAME = { x: -2.7, y: 4.35, width: 2.3, height: 1.7 }
