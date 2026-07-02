import { motion } from "motion/react"

import { COLORS, getLetterTileLayout, SIGN } from "../constants"
import { getGlyph } from "../fonts/pixel-glyphs"
import { PixelText } from "./dot-matrix"

type LetterTileProps = {
  char: string
  index: number
  letterCount: number
  visible: boolean
  lit: boolean
}

export function LetterTile({ char, index, letterCount, visible, lit }: LetterTileProps) {
  const layout = getLetterTileLayout(letterCount)
  const x = layout.startX + index * (layout.tileWidth + layout.gap)
  const glyph = getGlyph(char)
  const pixelSize = Math.min(3, layout.tileWidth / 7)
  const textWidth = 5 * pixelSize
  const textHeight = 7 * pixelSize
  const textX = x + (layout.tileWidth - textWidth) / 2
  const textY = layout.y + (layout.tileHeight - textHeight) / 2

  return (
    <motion.g
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        scale: visible ? 1 : 0.8,
      }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      style={{ transformOrigin: `${x + layout.tileWidth / 2}px ${layout.y + layout.tileHeight / 2}px` }}
    >
      <rect
        x={x}
        y={layout.y}
        width={layout.tileWidth}
        height={layout.tileHeight}
        rx={4}
        fill={COLORS.letterTile}
        stroke={lit ? COLORS.letterLit : COLORS.dot}
        strokeOpacity={lit ? 0.5 : 0.2}
        strokeWidth={1}
      />
      {visible ? (
        <PixelText
          glyphs={[glyph]}
          x={textX}
          y={textY}
          pixelSize={pixelSize}
          gap={0}
          color={lit ? COLORS.letterLit : COLORS.letter}
        />
      ) : null}
    </motion.g>
  )
}

type LetterTilesProps = {
  word: string
  visibleCount: number
  lit: boolean
}

export function LetterTiles({ word, visibleCount, lit }: LetterTilesProps) {
  const letters = [...word]

  return (
    <g>
      {letters.map((char, index) => (
        <LetterTile
          key={`${char}-${index}`}
          char={char}
          index={index}
          letterCount={letters.length}
          visible={index < visibleCount}
          lit={lit}
        />
      ))}
    </g>
  )
}

export function SignboardFrame({
  dimPatternId,
  brightPatternId,
  glowOpacity,
}: {
  dimPatternId: string
  brightPatternId: string
  glowOpacity: number
}) {
  const headerGlyphs = "NOW SHOWING"
    .split("")
    .map((char) => getGlyph(char === " " ? " " : char))

  const headerPixelSize = 1.5
  const headerTextWidth = headerGlyphs.length * (5 * headerPixelSize + 4)
  const headerTextX = SIGN.headerX + (SIGN.headerWidth - headerTextWidth) / 2
  const headerTextY = SIGN.y + 6

  return (
    <g>
      <rect
        x={SIGN.headerX}
        y={SIGN.y}
        width={SIGN.headerWidth}
        height={SIGN.headerHeight}
        rx={SIGN.borderRadius}
        fill="#111"
        stroke={`url(#${dimPatternId})`}
        strokeWidth={1.5}
      />
      <PixelText
        glyphs={headerGlyphs}
        x={headerTextX}
        y={headerTextY}
        pixelSize={headerPixelSize}
        gap={1}
        color={COLORS.headerText}
      />

      <rect
        x={SIGN.x}
        y={SIGN.y + SIGN.headerHeight - 2}
        width={SIGN.width}
        height={SIGN.height}
        rx={SIGN.borderRadius}
        fill="#0a0a0a"
        stroke={`url(#${glowOpacity > 0.2 ? brightPatternId : dimPatternId})`}
        strokeWidth={2}
        strokeOpacity={0.5 + glowOpacity * 0.5}
      />

      {[0, 1, 2].map((line) => (
        <line
          key={`power-${line}`}
          x1={SIGN.x + SIGN.width + 4}
          y1={SIGN.y + 36 + line * 10}
          x2={SIGN.x + SIGN.width + 44}
          y2={SIGN.y + 36 + line * 10}
          stroke={`url(#${dimPatternId})`}
          strokeWidth={1.5}
          strokeDasharray="2 3"
          opacity={0.7 + glowOpacity * 0.3}
        />
      ))}
    </g>
  )
}
