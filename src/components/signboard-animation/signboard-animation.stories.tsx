import { useRef, useState } from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"

import {
  SignboardAnimation,
  type SignboardAnimationRef,
} from "./signboard-animation"
import type { AnimationPhase } from "./types"

const meta = {
  title: "Components/SignboardAnimation",
  component: SignboardAnimation,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    word: { control: "text" },
    autoPlay: { control: "boolean" },
    loop: { control: "boolean" },
    muted: { control: "boolean" },
    speed: { control: { type: "range", min: 0.5, max: 2, step: 0.1 } },
  },
  args: {
    word: "FABLE 5",
    autoPlay: true,
    loop: false,
    muted: false,
    speed: 1,
  },
} satisfies Meta<typeof SignboardAnimation>

export default meta
type Story = StoryObj<typeof meta>

function PhaseBadge({ phase }: { phase: AnimationPhase }) {
  return (
    <span className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs text-muted-foreground">
      Phase: {phase}
    </span>
  )
}

function PlaygroundDemo(args: Story["args"]) {
  const ref = useRef<SignboardAnimationRef>(null)
  const [phase, setPhase] = useState<AnimationPhase>("idle")
  const [word, setWord] = useState(args?.word ?? "FABLE 5")
  const [autoPlay, setAutoPlay] = useState(args?.autoPlay ?? false)
  const [loop, setLoop] = useState(args?.loop ?? false)
  const [muted, setMuted] = useState(args?.muted ?? false)
  const [speed, setSpeed] = useState(args?.speed ?? 1)

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <SignboardAnimation
        ref={ref}
        word={word}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        speed={speed}
        onPhaseChange={setPhase}
      />

      <div className="flex items-center justify-between gap-2">
        <PhaseBadge phase={phase} />
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              void ref.current?.play()
            }}
          >
            Start
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => ref.current?.play()}
          >
            Play
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => ref.current?.reset()}
          >
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-card p-4">
        <div className="grid gap-2">
          <Label htmlFor="word">Word</Label>
          <Input
            id="word"
            value={word}
            onChange={(event) => setWord(event.target.value)}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="autoplay">Auto play</Label>
          <Switch
            id="autoplay"
            checked={autoPlay}
            onCheckedChange={setAutoPlay}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="loop">Loop</Label>
          <Switch id="loop" checked={loop} onCheckedChange={setLoop} />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="muted">Muted</Label>
          <Switch id="muted" checked={muted} onCheckedChange={setMuted} />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="speed">Speed</Label>
            <span className="font-mono text-xs text-muted-foreground">
              {speed.toFixed(1)}x
            </span>
          </div>
          <Slider
            id="speed"
            min={0.5}
            max={2}
            step={0.1}
            value={[speed]}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value
              setSpeed(typeof next === "number" ? next : 1)
            }}
          />
        </div>
      </div>
    </div>
  )
}

export const Default: Story = {
  args: {
    word: "FABLE 5",
    autoPlay: true,
    loop: false,
    muted: false,
    speed: 1,
  },
}

export const Playground: Story = {
  args: {
    autoPlay: false,
  },
  render: (args) => <PlaygroundDemo {...args} />,
}

export const ShortWord: Story = {
  args: {
    word: "HI",
    autoPlay: true,
  },
}

export const LongWord: Story = {
  args: {
    word: "CURSOR",
    autoPlay: true,
  },
}
