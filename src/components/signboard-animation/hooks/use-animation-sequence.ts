import { useCallback, useEffect, useReducer, useRef } from "react"

import {
  getClimbY,
  getJumpY,
  getLetterTileLayout,
  getLetterTileX,
  LADDER,
  normalizeWord,
  PET,
  TIMINGS,
} from "../constants"
import type {
  AnimationPhase,
  AnimationState,
  PetPose,
  SignboardAnimationProps,
  SoundEffect,
} from "../types"

type SequenceAction =
  | { type: "reset" }
  | { type: "setPhase"; phase: AnimationPhase }
  | { type: "setLetterCount"; count: number }
  | { type: "setSignLit"; lit: boolean }
  | { type: "setGlowOpacity"; opacity: number }
  | { type: "setPet"; pet: PetPose }
  | { type: "toggleWalkFrame" }
  | { type: "setJumpProgress"; progress: number }
  | { type: "setClimbProgress"; progress: number }
  | { type: "setPaused"; paused: boolean }
  | { type: "setComplete" }

const initialPet: PetPose = {
  x: PET.walkInStartX,
  y: PET.groundY,
  facing: "right",
  walking: false,
}

function createInitialState(): AnimationState {
  return {
    phase: "idle",
    letterCount: 0,
    signLit: false,
    glowOpacity: 0,
    pet: initialPet,
    walkFrame: 0,
    jumpProgress: 0,
    climbProgress: 0,
    paused: false,
  }
}

function reducer(state: AnimationState, action: SequenceAction): AnimationState {
  switch (action.type) {
    case "reset":
      return createInitialState()
    case "setPhase":
      return { ...state, phase: action.phase }
    case "setLetterCount":
      return { ...state, letterCount: action.count }
    case "setSignLit":
      return { ...state, signLit: action.lit }
    case "setGlowOpacity":
      return { ...state, glowOpacity: action.opacity }
    case "setPet":
      return { ...state, pet: action.pet }
    case "toggleWalkFrame":
      return { ...state, walkFrame: state.walkFrame === 0 ? 1 : 0 }
    case "setJumpProgress":
      return { ...state, jumpProgress: action.progress }
    case "setClimbProgress":
      return { ...state, climbProgress: action.progress }
    case "setPaused":
      return { ...state, paused: action.paused }
    case "setComplete":
      return {
        ...state,
        phase: "complete",
        signLit: true,
        glowOpacity: 1,
        paused: false,
      }
    default:
      return state
  }
}

type UseAnimationSequenceOptions = Pick<
  SignboardAnimationProps,
  "word" | "loop" | "speed" | "onPhaseChange" | "onComplete"
> & {
  playSound: (effect: SoundEffect) => void
  reducedMotion: boolean
}

export function useAnimationSequence({
  word = "FABLE 5",
  loop = false,
  speed = 1,
  onPhaseChange,
  onComplete,
  playSound,
  reducedMotion,
}: UseAnimationSequenceOptions) {
  const normalizedWord = normalizeWord(word)
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState)
  const timersRef = useRef<number[]>([])
  const intervalsRef = useRef<number[]>([])
  const rafRef = useRef<number[]>([])
  const runningRef = useRef(false)
  const playRef = useRef<() => void>(() => {})

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    intervalsRef.current.forEach((id) => window.clearInterval(id))
    rafRef.current.forEach((id) => window.cancelAnimationFrame(id))
    timersRef.current = []
    intervalsRef.current = []
    rafRef.current = []
  }, [])

  const schedule = useCallback(
    (fn: () => void, delay: number) => {
      const id = window.setTimeout(fn, delay / speed)
      timersRef.current.push(id)
    },
    [speed],
  )

  const animateValue = useCallback(
    (
      duration: number,
      onFrame: (progress: number) => void,
      onDone: () => void,
    ) => {
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / (duration / speed))
        onFrame(progress)
        if (progress < 1) {
          const id = window.requestAnimationFrame(tick)
          rafRef.current.push(id)
        } else {
          onDone()
        }
      }
      const id = window.requestAnimationFrame(tick)
      rafRef.current.push(id)
    },
    [speed],
  )

  const setPhase = useCallback(
    (phase: AnimationPhase) => {
      dispatch({ type: "setPhase", phase })
      onPhaseChange?.(phase)
    },
    [onPhaseChange],
  )

  const runWalkIn = useCallback(() => {
    setPhase("walkIn")
    dispatch({
      type: "setPet",
      pet: {
        x: PET.walkInStartX,
        y: PET.groundY,
        facing: "right",
        walking: true,
      },
    })

    const walkInterval = window.setInterval(() => {
      dispatch({ type: "toggleWalkFrame" })
    }, TIMINGS.walkCycle / speed)
    intervalsRef.current.push(walkInterval)

    animateValue(
      TIMINGS.walkIn,
      (progress) => {
        const x = PET.walkInStartX + (PET.ladderBaseX - PET.walkInStartX) * progress
        dispatch({
          type: "setPet",
          pet: { x, y: PET.groundY, facing: "right", walking: true },
        })
      },
      () => {
        window.clearInterval(walkInterval)
        runClimb()
      },
    )
  }, [animateValue, setPhase, speed])

  const runClimb = useCallback(() => {
    setPhase("climbLadder")
    const walkInterval = window.setInterval(() => {
      dispatch({ type: "toggleWalkFrame" })
    }, TIMINGS.walkCycle / speed)
    intervalsRef.current.push(walkInterval)

    animateValue(
      TIMINGS.climbLadder,
      (progress) => {
        dispatch({ type: "setClimbProgress", progress })
        dispatch({
          type: "setPet",
          pet: {
            x: LADDER.centerX - 11,
            y: getClimbY(progress),
            facing: "right",
            walking: true,
            climbing: true,
          },
        })
      },
      () => {
        window.clearInterval(walkInterval)
        runPlaceLetters(0)
      },
    )
  }, [animateValue, setPhase, speed])

  const runPlaceLetters = useCallback(
    (index: number) => {
      setPhase("placeLetters")
      const layout = getLetterTileLayout(normalizedWord.length)
      const targetX = getLetterTileX(index, layout) - 11

      animateValue(
        180,
        (progress) => {
          const startX = LADDER.centerX - 11
          const x = startX + (targetX - startX) * progress
          dispatch({
            type: "setPet",
            pet: {
              x,
              y: LADDER.topY,
              facing: "right",
              walking: progress < 1,
              climbing: true,
            },
          })
        },
        () => {
          dispatch({ type: "setLetterCount", count: index + 1 })
          playSound("letterPlace")

          if (index + 1 < normalizedWord.length) {
            schedule(() => runPlaceLetters(index + 1), TIMINGS.perLetter * 0.35)
          } else {
            schedule(runJumpDown, TIMINGS.perLetter * 0.35)
          }
        },
      )
    },
    [animateValue, normalizedWord.length, playSound, schedule, setPhase],
  )

  const runJumpDown = useCallback(() => {
    setPhase("jumpDown")
    playSound("jump")

    animateValue(
      TIMINGS.jumpDown,
      (progress) => {
        dispatch({ type: "setJumpProgress", progress })
        dispatch({
          type: "setPet",
          pet: {
            x: PET.ladderBaseX,
            y: getJumpY(progress),
            facing: "right",
            walking: false,
            climbing: false,
          },
        })
      },
      () => {
        dispatch({
          type: "setPet",
          pet: {
            x: PET.ladderBaseX,
            y: PET.groundY,
            facing: "right",
            walking: false,
          },
        })
        runSignOn()
      },
    )
  }, [animateValue, playSound, setPhase])

  const runSignOn = useCallback(() => {
    setPhase("signOn")
    playSound("signOn")

    animateValue(
      TIMINGS.signOn,
      (progress) => {
        dispatch({ type: "setGlowOpacity", opacity: progress })
        if (progress > 0.5) {
          dispatch({ type: "setSignLit", lit: true })
        }
      },
      () => {
        dispatch({ type: "setGlowOpacity", opacity: 1 })
        dispatch({ type: "setSignLit", lit: true })
        runWalkAway()
      },
    )
  }, [animateValue, playSound, setPhase])

  const runWalkAway = useCallback(() => {
    setPhase("walkAway")
    const walkInterval = window.setInterval(() => {
      dispatch({ type: "toggleWalkFrame" })
    }, TIMINGS.walkCycle / speed)
    intervalsRef.current.push(walkInterval)

    animateValue(
      TIMINGS.walkAway,
      (progress) => {
        const x = PET.ladderBaseX + (PET.walkAwayEndX - PET.ladderBaseX) * progress
        dispatch({
          type: "setPet",
          pet: { x, y: PET.groundY, facing: "right", walking: true },
        })
      },
      () => {
        window.clearInterval(walkInterval)
        setPhase("complete")
        dispatch({ type: "setComplete" })
        onComplete?.()
        runningRef.current = false
        if (loop) {
          schedule(() => {
            dispatch({ type: "reset" })
            playRef.current()
          }, 600)
        }
      },
    )
  }, [animateValue, loop, onComplete, schedule, setPhase, speed])

  const play = useCallback(() => {
    if (runningRef.current) return
    runningRef.current = true
    clearTimers()
    dispatch({ type: "reset" })

    if (reducedMotion) {
      dispatch({ type: "setPhase", phase: "complete" })
      dispatch({ type: "setLetterCount", count: normalizedWord.length })
      dispatch({ type: "setSignLit", lit: true })
      dispatch({ type: "setGlowOpacity", opacity: 1 })
      dispatch({
        type: "setPet",
        pet: {
          x: PET.walkAwayEndX,
          y: PET.groundY,
          facing: "right",
          walking: false,
        },
      })
      onPhaseChange?.("complete")
      onComplete?.()
      runningRef.current = false
      return
    }

    runWalkIn()
  }, [
    clearTimers,
    normalizedWord.length,
    onComplete,
    onPhaseChange,
    reducedMotion,
    runWalkIn,
  ])

  playRef.current = play

  const reset = useCallback(() => {
    clearTimers()
    runningRef.current = false
    dispatch({ type: "reset" })
    onPhaseChange?.("idle")
  }, [clearTimers, onPhaseChange])

  const pause = useCallback(() => {
    clearTimers()
    runningRef.current = false
    dispatch({ type: "setPaused", paused: true })
  }, [clearTimers])

  useEffect(() => () => clearTimers(), [clearTimers])

  return {
    state,
    normalizedWord,
    play,
    reset,
    pause,
  }
}
