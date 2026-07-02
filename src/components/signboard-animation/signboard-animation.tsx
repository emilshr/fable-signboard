import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react"

import { cn } from "@/lib/utils"

import { DEFAULT_WORD } from "./constants"
import { useAnimationSequence } from "./hooks/use-animation-sequence"
import { useSoundEffects } from "./hooks/use-sound-effects"
import { Scene } from "./scene/scene"
import type { SignboardAnimationProps, SignboardAnimationRef } from "./types"

function usePrefersReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener("change", update)
    return () => media.removeEventListener("change", update)
  }, [])

  return reducedMotion
}

const PHASE_LABELS: Record<string, string> = {
  idle: "Ready",
  walkIn: "Pet walking in",
  climbLadder: "Climbing ladder",
  placeLetters: "Placing letters",
  jumpDown: "Jumping down",
  signOn: "Sign lighting up",
  walkAway: "Walking away",
  complete: "Complete",
}

export const SignboardAnimation = forwardRef<
  SignboardAnimationRef,
  SignboardAnimationProps
>(function SignboardAnimation(
  {
    word = DEFAULT_WORD,
    autoPlay = true,
    loop = false,
    muted = false,
    speed = 1,
    className,
    onPhaseChange,
    onComplete,
  },
  ref,
) {
  const reducedMotion = usePrefersReducedMotion()
  const { play: playSound, unlock } = useSoundEffects(muted)
  const playRef = useRef<() => void>(() => {})

  const { state, normalizedWord, play, reset, pause } =
    useAnimationSequence({
      word,
      loop,
      speed,
      onPhaseChange,
      onComplete,
      playSound,
      reducedMotion,
    })

  playRef.current = play

  useImperativeHandle(ref, () => ({
    play: () => {
      void unlock()
      playRef.current()
    },
    reset,
    pause,
  }))

  useEffect(() => {
    if (!autoPlay) return
    const id = window.setTimeout(() => {
      void unlock()
      reset()
      playRef.current()
    }, 300)
    return () => {
      window.clearTimeout(id)
    }
  }, [autoPlay, unlock, word, speed, loop, muted, reset])

  const ariaLabel = useMemo(
    () => `Signboard animation: ${PHASE_LABELS[state.phase] ?? state.phase}`,
    [state.phase],
  )

  return (
    <div
      className={cn("relative w-full max-w-[360px]", className)}
      aria-label={ariaLabel}
      data-phase={state.phase}
    >
      <Scene
        word={normalizedWord}
        letterCount={state.letterCount}
        signLit={state.signLit}
        glowOpacity={state.glowOpacity}
        pet={state.pet}
        walkFrame={state.walkFrame}
      />
    </div>
  )
})

export type { AnimationPhase } from "./types"
export type { SignboardAnimationProps, SignboardAnimationRef } from "./types"
