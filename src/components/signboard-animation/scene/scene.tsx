import { COLORS, SCENE_HEIGHT, SCENE_WIDTH } from "../constants"
import type { PetPose } from "../types"
import {
  DotMatrixPattern,
  HalftoneGlow,
} from "./dot-matrix"
import { Ladder } from "./ladder"
import { LetterTiles, SignboardFrame } from "./letter-tile"
import { Pet } from "./pet"

type SceneProps = {
  word: string
  letterCount: number
  signLit: boolean
  glowOpacity: number
  pet: PetPose
  walkFrame: 0 | 1
}

export function Scene({
  word,
  letterCount,
  signLit,
  glowOpacity,
  pet,
  walkFrame,
}: SceneProps) {
  const dimPatternId = "dot-dim"
  const brightPatternId = "dot-bright"
  const strokePatternId = "dot-stroke"

  return (
    <svg
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      className="mx-auto block max-h-[520px] max-w-[360px]"
      role="img"
    >
      <defs>
        <DotMatrixPattern id={dimPatternId} opacity={0.45} color={COLORS.dot} />
        <DotMatrixPattern
          id={brightPatternId}
          opacity={0.85}
          color={COLORS.dotBright}
          dotRadius={0.9}
        />
        <DotMatrixPattern
          id={strokePatternId}
          spacing={3}
          dotRadius={0.65}
          opacity={0.7}
          color={COLORS.dot}
        />
      </defs>

      <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill={COLORS.background} />

      <HalftoneGlow
        x={20}
        y={16}
        width={280}
        height={150}
        opacity={glowOpacity}
      />

      <SignboardFrame
        dimPatternId={dimPatternId}
        brightPatternId={brightPatternId}
        glowOpacity={glowOpacity}
      />

      <LetterTiles word={word} visibleCount={letterCount} lit={signLit} />

      <Ladder patternId={dimPatternId} strokePatternId={strokePatternId} />

      <Pet pet={pet} walkFrame={walkFrame} />
    </svg>
  )
}
