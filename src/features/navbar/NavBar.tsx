import { useAppDispatch, useAppSelector } from "../../app/hooks"

import { startTeleprompter, stopTeleprompter } from "../../app/thunks"

import {
  toggleEdit,
  setFontSize,
  setMargin,
  setOpacity,
  setScrollSpeed,
  setFaceX,
  setFaceY,
  setFaceSize,
  setFaceOpacity,
  selectStatus,
  selectFontSize,
  selectMargin,
  selectOpacity,
  selectScrollSpeed,
  selectFaceX,
  selectFaceY,
  selectFaceSize,
  selectFaceOpacity,
} from "./navbarSlice"

import { resetTranscriptionIndices } from "../content/contentSlice"

type SliderProps = {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
}

const Slider = ({ label, value, min, max, step, onChange }: SliderProps) => (
  <div className="side-slider">
    <label className="options-label">{label}</label>
    <input
      type="range"
      step={step}
      min={min}
      max={max}
      value={value}
      onChange={e => onChange(parseInt(e.currentTarget.value, 10))}
    />
  </div>
)

export const NavBar = () => {
  const dispatch = useAppDispatch()

  const status = useAppSelector(selectStatus)
  const fontSize = useAppSelector(selectFontSize)
  const margin = useAppSelector(selectMargin)
  const opacity = useAppSelector(selectOpacity)
  const scrollSpeed = useAppSelector(selectScrollSpeed)
  const faceX = useAppSelector(selectFaceX)
  const faceY = useAppSelector(selectFaceY)
  const faceSize = useAppSelector(selectFaceSize)
  const faceOpacity = useAppSelector(selectFaceOpacity)

  return (
    <>
      <nav
        className="navbar is-black has-text-light is-unselectable"
        role="navigation"
        aria-label="main navigation"
      >
        <div className="navbar-brand">
          <div className="navbar-item">
            <div className="title has-text-grey">
              <div>Prompterbot</div>
            </div>
          </div>
        </div>
        <div className="navbar-menu is-active">
          <div className="navbar-end">
            <div className="buttons navbar-item">
              <button
                className={`button ${status === "editing" ? "editing" : ""}`}
                onClick={() => dispatch(toggleEdit())}
                title="Edit"
              >
                <span className="icon is-small">
                  <i className="fa-solid fa-pencil" />
                </span>
              </button>
              <button
                className="button"
                disabled={status !== "stopped"}
                onClick={() => dispatch(resetTranscriptionIndices())}
                title="Restart from the beginning"
              >
                <span className="icon is-small">
                  <i className="fa-solid fa-arrows-rotate" />
                </span>
              </button>
              <button
                className="button"
                disabled={status === "editing"}
                onClick={() =>
                  dispatch(
                    status === "started"
                      ? stopTeleprompter()
                      : startTeleprompter(),
                  )
                }
                title={status === "started" ? "Stop" : "Start"}
              >
                <span className="icon is-small">
                  <i
                    className={`fa-solid ${status === "started" ? "fa-stop" : "fa-play"}`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <aside className="side-panel side-panel-left">
        <Slider
          label="🤓 horizontal"
          value={faceX}
          min={0}
          max={100}
          step={1}
          onChange={v => dispatch(setFaceX(v))}
        />
        <Slider
          label="🤓 vertical"
          value={faceY}
          min={0}
          max={100}
          step={1}
          onChange={v => dispatch(setFaceY(v))}
        />
        <Slider
          label="🤓 size"
          value={faceSize}
          min={50}
          max={800}
          step={10}
          onChange={v => dispatch(setFaceSize(v))}
        />
        <Slider
          label="🤓 opacity"
          value={faceOpacity}
          min={0}
          max={100}
          step={5}
          onChange={v => dispatch(setFaceOpacity(v))}
        />
      </aside>

      <aside className="side-panel side-panel-right">
        <Slider
          label="Font size"
          value={fontSize}
          min={10}
          max={200}
          step={5}
          onChange={v => dispatch(setFontSize(v))}
        />
        <Slider
          label="Margin"
          value={margin}
          min={0}
          max={500}
          step={10}
          onChange={v => dispatch(setMargin(v))}
        />
        <Slider
          label="Brightness"
          value={opacity}
          min={0}
          max={100}
          step={10}
          onChange={v => dispatch(setOpacity(v))}
        />
        <Slider
          label="Scroll speed"
          value={scrollSpeed}
          min={10}
          max={100}
          step={1}
          onChange={v => dispatch(setScrollSpeed(v))}
        />
      </aside>
    </>
  )
}
