import { COLORS, LADDER } from "../constants"
import { DotMatrixRect } from "./dot-matrix"

type LadderProps = {
  patternId: string
  strokePatternId: string
}

export function Ladder({ patternId, strokePatternId }: LadderProps) {
  const { centerX, baseY, topY, width, rungCount } = LADDER
  const half = width / 2
  const leftX = centerX - half
  const rightX = centerX + half
  const height = baseY - topY

  const rungs = Array.from({ length: rungCount }, (_, index) => {
    const t = (index + 1) / (rungCount + 1)
    const y = topY + height * t
    return (
      <line
        key={`rung-${index}`}
        x1={leftX + 6}
        y1={y}
        x2={rightX - 6}
        y2={y}
        stroke={`url(#${strokePatternId})`}
        strokeWidth={2}
        strokeLinecap="round"
      />
    )
  })

  return (
    <g aria-hidden="true">
      <line
        x1={leftX}
        y1={baseY}
        x2={centerX}
        y2={topY}
        stroke={`url(#${strokePatternId})`}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <line
        x1={rightX}
        y1={baseY}
        x2={centerX}
        y2={topY}
        stroke={`url(#${strokePatternId})`}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      {rungs}
      <DotMatrixRect
        x={leftX - 4}
        y={topY - 2}
        width={width + 8}
        height={height + 6}
        patternId={patternId}
        rx={2}
        fillOpacity={0.08}
        strokePatternId={strokePatternId}
      />
      <rect
        x={leftX - 2}
        y={topY - 4}
        width={width + 4}
        height={6}
        fill={COLORS.dot}
        opacity={0.15}
        rx={1}
      />
    </g>
  )
}
