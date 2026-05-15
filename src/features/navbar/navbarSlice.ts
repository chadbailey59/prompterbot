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
  faceX: number
  faceY: number
  faceSize: number
  faceOpacity: number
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
  scrollSpeed: readNumber("teleprompter-scroll-speed", 30),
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
  selectFaceX,
  selectFaceY,
  selectFaceSize,
  selectFaceOpacity,
} = navbarSlice.selectors
