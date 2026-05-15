import type { AppThunk } from "./store"
import { start, stop } from "../features/navbar/navbarSlice"

export const startTeleprompter = (): AppThunk => dispatch => {
  dispatch(start())
}

export const stopTeleprompter = (): AppThunk => dispatch => {
  dispatch(stop())
}
