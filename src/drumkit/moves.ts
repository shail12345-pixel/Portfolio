// Apart from walker.ts so the start screen can use it without loading three.js

export const MOVES: Record<string, [right: number, forward: number]> = {
  KeyW: [0, 1],
  ArrowUp: [0, 1],
  KeyS: [0, -1],
  ArrowDown: [0, -1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
}

/** Goes by where the key is, so it also works on non-QWERTY keyboards */
export const isMoveKey = (code: string) => code in MOVES
