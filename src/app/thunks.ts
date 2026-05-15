import type { AppThunk } from "./store"
import { start, stop } from "../features/navbar/navbarSlice"
import { setIsSpeaking } from "../features/content/contentSlice"

export const startTeleprompter = (): AppThunk => dispatch => {
  dispatch(start())
}

export const stopTeleprompter = (): AppThunk => dispatch => {
  dispatch(setIsSpeaking(false))
  dispatch(stop())
}

export const changeLanguage = (_language: string): AppThunk => () => {}
