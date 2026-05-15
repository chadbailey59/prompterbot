# Prompterbot

A keyboard-driven teleprompter that scrolls your script smoothly while you read. Built with React 19, TypeScript, Redux Toolkit, Vite, and Bulma CSS.

Originally a fork of [Voice-Activated Teleprompter](https://github.com/jlecomte/voice-activated-teleprompter), but the voice/speech-recognition pipeline has been removed in favor of a much simpler manual scroll model.

## Features

- Buttery-smooth GPU-accelerated scrolling (CSS `translate3d`, subpixel precision)
- Space-bar start/stop, arrow-key speed and position control
- Half-screen glides on Up/Down with ease-out animation
- Horizontal/vertical flip for teleprompter mirrors
- Adjustable font size, margin, brightness, and scroll speed (persisted in localStorage)
- "🤓 face" anchor overlay with position/size/opacity controls — for placing a focal point above the camera

## Getting Started

```bash
npm install
npm run dev
```

## Usage

1. Click **Edit** and paste your script
2. Click **Edit** again to confirm
3. Press **Space** (or click **Play**) to start scrolling
4. Press **Space** again to pause; press it again to resume
5. Adjust speed and position with the arrow keys as you go

## Keyboard Shortcuts

| Key           | Action                                       |
| ------------- | -------------------------------------------- |
| `Space`       | Start, pause, or resume scrolling            |
| `Escape`      | Stop and return to play-start state          |
| `Arrow Left`  | Slow down (−5)                               |
| `Arrow Right` | Speed up (+5)                                |
| `Arrow Up`    | Glide back half a screen                     |
| `Arrow Down`  | Glide forward half a screen                  |

## Commands

```bash
npm run dev          # Start dev server
npm run build        # TypeScript compile + Vite build
npm run preview      # Preview production build
npm run lint         # ESLint
npm run lint:fix     # ESLint with auto-fix
npm run format       # Prettier
npm run type-check   # tsc --noEmit
```

## Acknowledgments

Prompterbot is a fork of [Voice-Activated Teleprompter](https://github.com/jlecomte/voice-activated-teleprompter) by [Julien Lecomte](https://github.com/jlecomte). Thanks to Julien for building and open-sourcing the original project — it provided the foundation this version grew out of.
