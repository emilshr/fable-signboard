import type { Preview } from "@storybook/react-vite"

import "../src/index.css"

const preview: Preview = {
  parameters: {
    layout: "centered",
    backgrounds: {
      default: "signboard",
      values: [
        { name: "signboard", value: "#000000" },
        { name: "dark", value: "#121212" },
      ],
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
  },
  decorators: [
    (Story) => (
      <div className="dark min-h-[520px] w-full bg-black p-4">
        <Story />
      </div>
    ),
  ],
}

export default preview
