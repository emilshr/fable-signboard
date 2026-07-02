export const SCENE_WIDTH = 320
export const SCENE_HEIGHT = 480

export const COLORS = {
  background: "#000000",
  pet: "#E68A5C",
  letter: "#E56B6F",
  letterLit: "#F08080",
  letterTile: "#2a2a2a",
  dot: "#b0b0b0",
  dotBright: "#f5f5f5",
  headerText: "#d4d4d4",
  glow: "#fff9e5",
} as const

export const SIGN = {
  x: 36,
  y: 28,
  width: 248,
  height: 118,
  headerHeight: 22,
  headerWidth: 118,
  headerX: 101,
  borderRadius: 8,
} as const

export const LADDER = {
  centerX: 160,
  baseY: 398,
  topY: 178,
  width: 56,
  rungCount: 5,
} as const

export const PET = {
  width: 22,
  height: 18,
  groundY: 408,
  walkInStartX: -36,
  ladderBaseX: 148,
  walkAwayEndX: 356,
} as const

export const TIMINGS = {
  walkIn: 1200,
  climbLadder: 1500,
  perLetter: 400,
  jumpDown: 500,
  signOn: 800,
  walkAway: 1200,
  walkCycle: 150,
} as const

export const DEFAULT_WORD = "FABLE 5"

export const SUPPORTED_CHARS = /^[A-Z0-9 ]$/

export function normalizeWord(word: string): string {
  const upper = word.toUpperCase()
  const filtered = [...upper].filter((char) => SUPPORTED_CHARS.test(char))
  if (filtered.length !== upper.length) {
    console.warn(
      "[SignboardAnimation] Unsupported characters removed. Use A-Z, 0-9, and spaces.",
    )
  }
  return filtered.join("") || "FABLE"
}

export function getLetterTileLayout(letterCount: number) {
  const maxWidth = SIGN.width - 24
  const gap = 4
  const tileWidth = Math.min(32, (maxWidth - gap * (letterCount - 1)) / letterCount)
  const totalWidth = tileWidth * letterCount + gap * (letterCount - 1)
  const startX = SIGN.x + (SIGN.width - totalWidth) / 2
  const y = SIGN.y + SIGN.headerHeight + 28
  const tileHeight = 44

  return { tileWidth, tileHeight, gap, startX, y, letterCount }
}

export function getLetterTileX(
  index: number,
  layout: ReturnType<typeof getLetterTileLayout>,
) {
  return layout.startX + index * (layout.tileWidth + layout.gap) + layout.tileWidth / 2
}

export function getClimbY(progress: number) {
  return PET.groundY - progress * (PET.groundY - LADDER.topY)
}

export function getJumpY(progress: number) {
  const startY = LADDER.topY
  const endY = PET.groundY
  const arc = Math.sin(progress * Math.PI) * 28
  return startY + (endY - startY) * progress - arc
}
