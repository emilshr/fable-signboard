import { useCallback, useRef } from "react"

import type { SoundEffect } from "../types"

export function useSoundEffects(muted: boolean) {
  const contextRef = useRef<AudioContext | null>(null)
  const unlockedRef = useRef(false)

  const getContext = useCallback(() => {
    if (typeof window === "undefined") return null
    if (!contextRef.current) {
      contextRef.current = new AudioContext()
    }
    return contextRef.current
  }, [])

  const unlock = useCallback(async () => {
    const context = getContext()
    if (!context) return
    if (context.state === "suspended") {
      await context.resume()
    }
    unlockedRef.current = true
  }, [getContext])

  const playTone = useCallback(
  (
    frequency: number,
    duration: number,
    type: OscillatorType = "square",
    gain = 0.08,
    frequencyEnd?: number,
  ) => {
    if (muted || !unlockedRef.current) return
    const context = getContext()
    if (!context) return

    const oscillator = context.createOscillator()
    const gainNode = context.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, context.currentTime)
    if (frequencyEnd) {
      oscillator.frequency.exponentialRampToValueAtTime(
        frequencyEnd,
        context.currentTime + duration,
      )
    }
    gainNode.gain.setValueAtTime(gain, context.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration)
    oscillator.connect(gainNode)
    gainNode.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + duration)
  },
  [getContext, muted],
  )

  const play = useCallback(
    (effect: SoundEffect) => {
      switch (effect) {
        case "letterPlace":
          playTone(880, 0.06, "square", 0.06)
          playTone(1320, 0.04, "square", 0.03)
          break
        case "jump":
          playTone(220, 0.08, "triangle", 0.1)
          playTone(110, 0.15, "sine", 0.08, 80)
          break
        case "signOn":
          playTone(330, 0.12, "sawtooth", 0.05)
          playTone(660, 0.2, "square", 0.04, 990)
          playTone(1320, 0.35, "sine", 0.03, 1760)
          break
      }
    },
    [playTone],
  )

  return { play, unlock }
}
