# Prompterbot

A voice-activated teleprompter that auto-scrolls text as you read it aloud. Built with React 19, TypeScript, Redux Toolkit, Vite, and Bulma CSS.

Prompterbot uses speech recognition to listen as you read, matching your spoken words against the script using a Levenshtein distance-based algorithm. It handles off-script reading, mispronunciations, and recognition errors gracefully — so the teleprompter keeps up with you, not the other way around.

## Features

- Real-time speech-to-scroll matching
- Robust against off-script reading and speech recognition errors
- Inline hints via `[bracket syntax]` — displayed but ignored by speech matching
- Stricter matching near bracketed sections to prevent accidental advancement during off-script moments
- Horizontal flip mode for use with teleprompter mirrors
- Adjustable font size, margin, opacity, and scroll offset
- 7 supported languages (Dutch, English, French, German, Italian, Brazilian Portuguese, Spanish) with automatic browser language detection
- Keyboard shortcuts for hands-free control

## Getting Started

```bash
npm install
npm run dev
```

## Usage

1. Click **Edit** and paste your script
2. Click **Edit** again to confirm
3. Click **Play** and start reading — the text scrolls automatically
4. Click **Stop** to pause; click **Play** to resume
5. Click any word to reposition manually

**Hints:** Wrap text in square brackets (e.g. `[pause here]`, `[look at camera]`) to add inline cues that won't interfere with speech matching.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Start/stop the teleprompter |
| `Escape` | Stop the teleprompter |
| `Arrow Up` | Jump back 15 words |
| `Arrow Down` | Jump forward 15 words |
| `Arrow Left` | Jump back 5 words |
| `Arrow Right` | Jump forward 5 words |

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

Prompterbot is a fork of [Voice-Activated Teleprompter](https://github.com/jlecomte/voice-activated-teleprompter) by [Julien Lecomte](https://github.com/jlecomte). Thanks to Julien for building and open-sourcing the original project — it provided a solid foundation for this work.
