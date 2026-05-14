# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Prompterbot is a voice-activated teleprompter SPA that auto-scrolls text using speech recognition. Built with React 19, TypeScript, Redux Toolkit, Vite, and Bulma CSS. Uses Chrome's `webkitSpeechRecognition` API for speech input and a Levenshtein distance-based algorithm for robust word matching (handles off-script reading and recognition errors). Forked from [jlecomte/voice-activated-teleprompter](https://github.com/jlecomte/voice-activated-teleprompter).

## Commands

```bash
npm run dev          # Start dev server (opens browser)
npm run build        # TypeScript compile + Vite build to dist/
npm run preview      # Preview production build locally
npm run lint         # ESLint
npm run lint:fix     # ESLint with auto-fix
npm run format       # Prettier
npm run type-check   # tsc --noEmit
npm test             # Currently disabled (exit 0)
```

## Architecture

**State management:** Redux Toolkit with two slices:
- `navbarSlice` — UI controls: status ("editing"/"started"/"stopped"), display settings (fontSize, margin, opacity, scrollOffset), view transforms (flip), language
- `contentSlice` — Text content and speech tracking: rawText, tokenized textElements, finalTranscriptIndex, interimTranscriptIndex

**Async actions** in `src/app/thunks.ts`: `startTeleprompter`, `stopTeleprompter`, `changeLanguage` — coordinate between the SpeechRecognizer and Redux state.

**Core speech matching pipeline** (`src/lib/`):
1. `word-tokenizer.ts` — Tokenizes text into words/delimiters; text in `[brackets]` becomes non-matching hints
2. `speech-recognizer.ts` — Wraps Web Speech API with continuous listening and auto-restart
3. `speech-matcher.ts` — Matches spoken words to reference text using Levenshtein distance (`levenshtein.ts`)
4. Matched positions update `finalTranscriptIndex`/`interimTranscriptIndex` in contentSlice, driving auto-scroll

**Component tree:** `App` → `NavBar` (controls/settings) + `Content` (edit textarea or scrolling display)

**Keyboard shortcuts** (implemented in `Content.tsx`, disabled during edit mode): Space=start/stop, Escape=stop, arrows=jump words, click=reposition.

## Code Style

- No semicolons, arrow parens "avoid" (see `.prettierrc.json`)
- ESLint extends `react-app` with prettier integration
- Typed Redux hooks in `src/app/hooks.ts` (`useAppSelector`, `useAppDispatch`)
- International character support in tokenizer regex (À-ÿ, А-Я, а-я)
- 7 supported languages with browser auto-detection, default en-US

## Deployment (apollo)

Runs as a systemd user service serving the production build behind Tailscale.

- Service: `~/.config/systemd/user/prompterbot.service` — `ExecStartPre` runs `npm run build`, `ExecStart` runs `npm run preview -- --host 0.0.0.0 --port 47823 --strictPort`.
- Tailscale mount: `tailscale serve --bg --set-path=/prompterbot 47823` exposes it at `https://apollo.seahorse-peacock.ts.net/prompterbot/` (trailing slash required — the bare `/prompterbot` falls through to the existing `/` mount on :5173; tailscale serve has no exact-path or redirect option, so this is a known limitation).
- `vite.config.ts` quirks driven by this setup: `base: "./"` so assets resolve correctly after tailscale strips the `/prompterbot` prefix; `preview.allowedHosts` lists the tailnet hostname so vite preview's host check doesn't 403.
- Manage: `systemctl --user {status,restart} prompterbot`, `journalctl --user -u prompterbot -f`. User services stop at logout unless `loginctl enable-linger chad` is set.
