import type { ReactNode } from "react"

import type { PixelGlyph } from "../fonts/pixel-glyphs"

type DotMatrixPatternProps = {
  id: string
  spacing?: number
  dotRadius?: number
  opacity?: number
  color?: string
}

export function DotMatrixPattern({
  id,
  spacing = 4,
  dotRadius = 0.75,
  opacity = 0.45,
  color = "#b0b0b0",
}: DotMatrixPatternProps) {
  return (
    <pattern
      id={id}
      width={spacing}
      height={spacing}
      patternUnits="userSpaceOnUse"
    >
      <circle cx={spacing / 2} cy={spacing / 2} r={dotRadius} fill={color} opacity={opacity} />
    </pattern>
  )
}

type DotMatrixRectProps = {
  x: number
  y: number
  width: number
  height: number
  patternId: string
  rx?: number
  strokePatternId?: string
  strokeWidth?: number
  fillOpacity?: number
}

export function DotMatrixRect({
  x,
  y,
  width,
  height,
  patternId,
  rx = 0,
  strokePatternId,
  strokeWidth = 1.5,
  fillOpacity = 1,
}: DotMatrixRectProps) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={rx}
      fill={`url(#${patternId})`}
      fillOpacity={fillOpacity}
      stroke={strokePatternId ? `url(#${strokePatternId})` : undefined}
      strokeWidth={strokeWidth}
    />
  )
}

type PixelTextProps = {
  glyphs: readonly PixelGlyph[]
  x: number
  y: number
  pixelSize?: number
  gap?: number
  color?: string
}

export function PixelText({
  glyphs,
  x,
  y,
  pixelSize = 2,
  gap = 1,
  color = "#d4d4d4",
}: PixelTextProps) {
  const glyphWidth = 5
  const glyphStep = glyphWidth * pixelSize + gap * 3

  const pixels: ReactNode[] = []

  glyphs.forEach((glyph, glyphIndex) => {
    const offsetX = x + glyphIndex * glyphStep
    glyph.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (!cell) return
        pixels.push(
          <rect
            key={`${glyphIndex}-${rowIndex}-${colIndex}`}
            x={offsetX + colIndex * pixelSize}
            y={y + rowIndex * pixelSize}
            width={pixelSize}
            height={pixelSize}
            fill={color}
          />,
        )
      })
    })
  })

  return <g>{pixels}</g>
}

type HalftoneGlowProps = {
  x: number
  y: number
  width: number
  height: number
  opacity: number
}

export function HalftoneGlow({ x, y, width, height, opacity }: HalftoneGlowProps) {
  const dots: ReactNode[] = []
  const spacing = 5

  for (let row = -4; row < height / spacing + 4; row += 1) {
    for (let col = -6; col < width / spacing + 6; col += 1) {
      const dotX = x + col * spacing
      const dotY = y + row * spacing
      const edgeX = Math.min(dotX - x, x + width - dotX) / (width / 2)
      const edgeY = Math.min(dotY - y, y + height - dotY) / (height / 2)
      const edge = Math.min(edgeX, edgeY)
      if (edge < 0) continue
      const density = Math.max(0, 1 - edge * 0.85)
      if (density < 0.15) continue
      dots.push(
        <circle
          key={`glow-${row}-${col}`}
          cx={dotX}
          cy={dotY}
          r={0.6 + density * 0.5}
          fill="#fff9e5"
          opacity={opacity * density * 0.55}
        />,
      )
    }
  }

  return <g>{dots}</g>
}
