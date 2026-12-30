export type PieceId =
  | 'kick'
  | 'snare'
  | 'hihat'
  | 'ride'
  | 'tom1'
  | 'tom2'
  | 'floortom'

type Piece = {
  /** Section name shown when the piece is hit */
  section: string
  /** KeyboardEvent.key, lowercased */
  key: string
  /** Where the label floats, in scene units (see Kit.tsx) */
  labelAt: [number, number, number]
}

export const PIECES: Record<PieceId, Piece> = {
  kick: { section: 'About me', key: ' ', labelAt: [0, 1.3, -0.1] },
  hihat: { section: 'Tech stack', key: 'a', labelAt: [-2.5, 3.35, 0] },
  snare: { section: 'Setlist: Projects', key: 's', labelAt: [-1.25, 2.6, 0.55] },
  tom1: { section: 'Achievements', key: 'd', labelAt: [-0.58, 3.35, -0.85] },
  tom2: { section: 'Achievements', key: 'f', labelAt: [0.58, 3.35, -0.85] },
  floortom: { section: 'Achievements', key: 'j', labelAt: [1.45, 2.6, 0.5] },
  ride: { section: 'Experience', key: 'k', labelAt: [2.55, 3.65, -0.5] },
}

export const PIECE_IDS = Object.keys(PIECES) as PieceId[]
