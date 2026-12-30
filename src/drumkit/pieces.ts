export type PieceId =
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'ride'
  | 'tom1'
  | 'tom2'
  | 'floortom'

type Piece = {
  name: string
  /** KeyboardEvent.key, lowercased. Plays the piece from the throne. */
  key: string
}

/** What's needed to play the kit. See objects.ts for what each piece opens. */
export const PIECES: Record<PieceId, Piece> = {
  kick: { name: 'Kick', key: ' ' },
  hihat: { name: 'Hi-hat', key: 'a' },
  snare: { name: 'Snare', key: 's' },
  tom1: { name: 'Tom 1', key: 'd' },
  tom2: { name: 'Tom 2', key: 'f' },
  floortom: { name: 'Floor tom', key: 'j' },
  ride: { name: 'Ride', key: 'k' },
}

export const PIECE_IDS = Object.keys(PIECES) as PieceId[]
