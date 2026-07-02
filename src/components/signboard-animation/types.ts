export type AnimationPhase =
  | "idle"
  | "walkIn"
  | "climbLadder"
  | "placeLetters"
  | "jumpDown"
  | "signOn"
  | "walkAway"
  | "complete"

export type SignboardAnimationProps = {
  word?: string
  autoPlay?: boolean
  loop?: boolean
  muted?: boolean
  speed?: number
  className?: string
  onPhaseChange?: (phase: AnimationPhase) => void
  onComplete?: () => void
}

export type SignboardAnimationRef = {
  play: () => void
  reset: () => void
  pause: () => void
}

export type PetPose = {
  x: number
  y: number
  facing: "left" | "right"
  walking: boolean
  climbing?: boolean
}

export type AnimationState = {
  phase: AnimationPhase
  letterCount: number
  signLit: boolean
  glowOpacity: number
  pet: PetPose
  walkFrame: 0 | 1
  jumpProgress: number
  climbProgress: number
  paused: boolean
}

export type SoundEffect = "letterPlace" | "jump" | "signOn"
