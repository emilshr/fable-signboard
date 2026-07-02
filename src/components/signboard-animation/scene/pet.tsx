import { motion } from "motion/react"

import { COLORS } from "../constants"
import type { PetPose } from "../types"

type PetProps = {
  pet: PetPose
  walkFrame: 0 | 1
}

export function Pet({ pet, walkFrame }: PetProps) {
  const scaleX = pet.facing === "left" ? -1 : 1
  const legOffset = pet.walking ? (walkFrame === 0 ? 0 : 2) : 0
  const climbOffset = pet.climbing ? (walkFrame === 0 ? -1 : 1) : 0

  return (
    <motion.g
      animate={{ x: pet.x, y: pet.y }}
      transition={{ type: "tween", duration: 0.12, ease: "linear" }}
      style={{ transformOrigin: "center" }}
    >
      <g transform={`translate(11, 9) scale(${scaleX}, 1) translate(-11, -9)`}>
        <rect x={4} y={0} width={4} height={3} fill={COLORS.pet} />
        <rect x={10} y={0} width={4} height={3} fill={COLORS.pet} />
        <rect x={7} y={2} width={2} height={2} fill="#1a1a1a" />
        <rect x={2} y={3} width={16} height={10} fill={COLORS.pet} rx={1} />
        <rect
          x={3}
          y={12}
          width={4}
          height={5}
          fill={COLORS.pet}
          transform={`translate(0, ${legOffset + climbOffset})`}
        />
        <rect
          x={13}
          y={12}
          width={4}
          height={5}
          fill={COLORS.pet}
          transform={`translate(0, ${-legOffset - climbOffset})`}
        />
        {pet.climbing ? (
          <>
            <rect x={1} y={8} width={3} height={3} fill={COLORS.pet} />
            <rect x={16} y={8} width={3} height={3} fill={COLORS.pet} />
          </>
        ) : null}
      </g>
    </motion.g>
  )
}
