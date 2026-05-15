import type { PayloadAction } from "@reduxjs/toolkit"
import { createAppSlice } from "../../app/createAppSlice"

export interface NavBarSliceState {
  status: "editing" | "started" | "stopped"
  horizontallyFlipped: boolean
  verticallyFlipped: boolean
  fontSize: number
  margin: number
  opacity: number
  scrollSpeed: number
  language: string
  faceX: number
  faceY: number
  faceSize: number
  faceOpacity: number
}

export const SUPPORTED_LOCALES = {
  "nl-NL": "🇳🇱 Dutch (Netherlands)",
  "en-US": "🇺🇸 English (USA)",
  "fr-FR": "🇫🇷 French (France)",
  "de-DE": "🇩🇪 German (Germany)",
  "it-IT": "🇮🇹 Italian (Italy)",
  "pt-BR": "🇧🇷 Portuguese (Brazil)",
  "es-ES": "🇪🇸 Spanish (Spain)",
}

// Detect browser language and default to pt-BR if Portuguese, otherwise en-US
const detectLanguage = (): string => {
  const savedLanguage = localStorage.getItem("teleprompter-language")
  if (savedLanguage) {
    return savedLanguage
  }

  if (SUPPORTED_LOCALES.hasOwnProperty(navigator.language)) {
    return navigator.language
  }

  // TODO: Try to find a "best match", for example if `navigator.language` is `fr-CA` or just `fr`...

  return "en-US"
}

const readNumber = (key: string, fallback: number): number => {
  const raw = localStorage.getItem(key)
  if (raw === null) return fallback
  const parsed = parseFloat(raw)
  return Number.isFinite(parsed) ? parsed : fallback
}

const initialState: NavBarSliceState = {
  status: "stopped",
  horizontallyFlipped: false,
  verticallyFlipped: false,
  fontSize: readNumber("teleprompter-font-size", 30),
  margin: readNumber("teleprompter-margin", 10),
  opacity: readNumber("teleprompter-opacity", 80),
  scrollSpeed: readNumber("teleprompter-scroll-speed", 80),
  language: detectLanguage(),
  faceX: readNumber("teleprompter-face-x", 50),
  faceY: readNumber("teleprompter-face-y", 30),
  faceSize: readNumber("teleprompter-face-size", 300),
  faceOpacity: readNumber("teleprompter-face-opacity", 100),
}

export const navbarSlice = createAppSlice({
  name: "navbar",

  // `createSlice` will infer the state type from the `initialState` argument
  initialState,

  // The `reducers` field lets us define reducers and generate associated actions
  reducers: create => ({
    toggleEdit: create.reducer(state => {
      if (state.status === "editing") {
        state.status = "stopped"
      } else {
        state.status = "editing"
      }
    }),

    start: create.reducer(state => {
      state.status = "started"
    }),

    stop: create.reducer(state => {
      state.status = "stopped"
    }),

    flipHorizontally: create.reducer(state => {
      state.horizontallyFlipped = !state.horizontallyFlipped
    }),

    flipVertically: create.reducer(state => {
      state.verticallyFlipped = !state.verticallyFlipped
    }),

    setFontSize: create.reducer((state, action: PayloadAction<number>) => {
      state.fontSize = action.payload
      localStorage.setItem("teleprompter-font-size", String(action.payload))
    }),

    setMargin: create.reducer((state, action: PayloadAction<number>) => {
      state.margin = action.payload
      localStorage.setItem("teleprompter-margin", String(action.payload))
    }),

    setOpacity: create.reducer((state, action: PayloadAction<number>) => {
      state.opacity = action.payload
      localStorage.setItem("teleprompter-opacity", String(action.payload))
    }),

    setScrollSpeed: create.reducer((state, action: PayloadAction<number>) => {
      state.scrollSpeed = action.payload
      localStorage.setItem("teleprompter-scroll-speed", String(action.payload))
    }),

    setLanguage: create.reducer((state, action: PayloadAction<string>) => {
      state.language = action.payload
      localStorage.setItem("teleprompter-language", action.payload)
    }),

    setFaceX: create.reducer((state, action: PayloadAction<number>) => {
      state.faceX = action.payload
      localStorage.setItem("teleprompter-face-x", String(action.payload))
    }),

    setFaceY: create.reducer((state, action: PayloadAction<number>) => {
      state.faceY = action.payload
      localStorage.setItem("teleprompter-face-y", String(action.payload))
    }),

    setFaceSize: create.reducer((state, action: PayloadAction<number>) => {
      state.faceSize = action.payload
      localStorage.setItem("teleprompter-face-size", String(action.payload))
    }),

    setFaceOpacity: create.reducer((state, action: PayloadAction<number>) => {
      state.faceOpacity = action.payload
      localStorage.setItem("teleprompter-face-opacity", String(action.payload))
    }),
  }),

  selectors: {
    selectStatus: state => state.status,
    selectFontSize: state => state.fontSize,
    selectMargin: state => state.margin,
    selectHorizontallyFlipped: state => state.horizontallyFlipped,
    selectVerticallyFlipped: state => state.verticallyFlipped,
    selectOpacity: state => state.opacity,
    selectScrollSpeed: state => state.scrollSpeed,
    selectLanguage: state => state.language,
    selectFaceX: state => state.faceX,
    selectFaceY: state => state.faceY,
    selectFaceSize: state => state.faceSize,
    selectFaceOpacity: state => state.faceOpacity,
  },
})

// Action creators are generated for each case reducer function.
export const {
  toggleEdit,
  start,
  stop,
  flipHorizontally,
  flipVertically,
  setFontSize,
  setMargin,
  setOpacity,
  setScrollSpeed,
  setLanguage,
  setFaceX,
  setFaceY,
  setFaceSize,
  setFaceOpacity,
} = navbarSlice.actions

export const {
  selectStatus,
  selectFontSize,
  selectMargin,
  selectHorizontallyFlipped,
  selectVerticallyFlipped,
  selectOpacity,
  selectScrollSpeed,
  selectLanguage,
  selectFaceX,
  selectFaceY,
  selectFaceSize,
  selectFaceOpacity,
} = navbarSlice.selectors
