import type { PayloadAction } from "@reduxjs/toolkit"
import { createAppSlice } from "../../app/createAppSlice"

export interface ContentSliceState {
  rawText: string
}

const STORAGE_KEY = "prompterbot-script"

const defaultText = 'Click on the "Edit" button and paste your content here...'
const initialText = localStorage.getItem(STORAGE_KEY) ?? defaultText

const initialState: ContentSliceState = {
  rawText: initialText,
}

export const contentSlice = createAppSlice({
  name: "content",
  initialState,

  reducers: create => ({
    setContent: create.reducer((state, action: PayloadAction<string>) => {
      state.rawText = action.payload
      localStorage.setItem(STORAGE_KEY, action.payload)
    }),
  }),

  selectors: {
    selectRawText: state => state.rawText,
  },
})

export const { setContent } = contentSlice.actions
export const { selectRawText } = contentSlice.selectors
