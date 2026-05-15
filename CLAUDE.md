# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Prompterbot is a keyboard-driven teleprompter SPA that scrolls your script smoothly. Built with React 19, TypeScript, Redux Toolkit, Vite, and Bulma CSS. The voice/speech-recognition pipeline from the original fork ([jlecomte/voice-activated-teleprompter](https://github.com/jlecomte/voice-activated-teleprompter)) was removed in favor of a much simpler manual scroll model: a CSS `transform: translate3d` on an inner wrapper, driven by a rAF loop and controlled with the keyboard.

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

- `navbarSlice` — UI controls: status ("editing"/"started"/"stopped"), display settings (fontSize, margin, opacity, scrollSpeed), view transforms (flip H/V), face anchor (faceX/Y/size/opacity). All numeric settings persist to `localStorage` via a `readNumber(key, fallback)` helper.
- `contentSlice` — Just `rawText` (persisted to `localStorage` under `prompterbot-script`).

**Async actions** in `src/app/thunks.ts`: thin wrappers around `start`/`stop` reducers. No external integrations.

**Scroll mechanism** (`src/features/content/Content.tsx`):

- Outer `.content-play` is a fixed viewport with `overflow: hidden`.
- Inner `.content-inner` renders the raw script as a single string with `white-space: pre-wrap` and is animated via `transform: translate3d(0, -offsetPx, 0)`. Subpixel precision + GPU compositing → no scrollbar reflow, no integer-pixel snapping.
- A rAF loop runs only while `status === "started"` and the local `isScrolling` flag is on. It advances `offsetRef` by `scrollSpeed * dt` per frame and writes the transform.
- `glideTo(target)` ease-out animation (300ms, cubic) handles Up/Down half-screen jumps. A new glide cancels any in-flight one.

**Component tree:** `App` → `NavBar` (top bar + two fixed side panels of sliders) + `Content` (edit textarea or scrolling viewport).

**Keyboard shortcuts** (in `Content.tsx`, ignored in edit mode):

- `Space` — first press starts playback + begins scrolling; subsequent presses toggle scrolling on/off
- `Escape` — stop (exits play mode)
- `←` / `→` — adjust `scrollSpeed` by ±5, clamped to [5, 100]
- `↑` / `↓` — glide back/forward half a viewport height

## Code Style

- No semicolons, arrow parens "avoid" (see `.prettierrc.json`)
- ESLint extends `react-app` with prettier integration
- Typed Redux hooks in `src/app/hooks.ts` (`useAppSelector`, `useAppDispatch`)

## Deployment (apollo)

Runs as a systemd user service serving the production build behind Tailscale.

- Service: `~/.config/systemd/user/prompterbot.service` — `ExecStartPre` runs `npm run build`, `ExecStart` runs `npm run preview -- --host 0.0.0.0 --port 47823 --strictPort`.
- Tailscale mount: `tailscale serve --bg --set-path=/prompterbot 47823` exposes it at `https://apollo.seahorse-peacock.ts.net/prompterbot/` (trailing slash required — the bare `/prompterbot` falls through to the existing `/` mount on :5173; tailscale serve has no exact-path or redirect option, so this is a known limitation).
- `vite.config.ts` quirks driven by this setup: `base: "./"` so assets resolve correctly after tailscale strips the `/prompterbot` prefix; `preview.allowedHosts` lists the tailnet hostname so vite preview's host check doesn't 403.
- Manage: `systemctl --user {status,restart} prompterbot`, `journalctl --user -u prompterbot -f`. User services stop at logout unless `loginctl enable-linger chad` is set.
