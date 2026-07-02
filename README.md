# fable-signboard

Pixel-art cinema signboard animation component built with React, shadcn/ui, and Storybook.

## Commands

```bash
pnpm install
pnpm dev          # Vite demo app
pnpm storybook    # Component playground
pnpm build
pnpm build-storybook
```

## Usage

```tsx
import { SignboardAnimation } from "@/components/signboard-animation/signboard-animation"

<SignboardAnimation
  word="FABLE 5"
  autoPlay
  onComplete={() => console.log("done")}
/>
```

Imperative API via ref: `play()`, `reset()`, `pause()`. Use **Start** in Storybook to unlock Web Audio before sound effects play.
