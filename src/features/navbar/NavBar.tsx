import { useEffect, useRef, useState } from "react"
import { useAppDispatch, useAppSelector } from "../../app/hooks"

import {
  startTeleprompter,
  stopTeleprompter,
  changeLanguage,
} from "../../app/thunks"

import {
  toggleEdit,
  flipHorizontally,
  flipVertically,
  setFontSize,
  setMargin,
  setOpacity,
  setScrollOffset,
  setLanguage,
  setFaceX,
  setFaceY,
  setFaceSize,
  setFaceOpacity,
  selectStatus,
  selectHorizontallyFlipped,
  selectVerticallyFlipped,
  selectFontSize,
  selectMargin,
  selectOpacity,
  selectScrollOffset,
  selectLanguage,
  selectFaceX,
  selectFaceY,
  selectFaceSize,
  selectFaceOpacity,
  SUPPORTED_LOCALES,
} from "./navbarSlice"

import { resetTranscriptionIndices } from "../content/contentSlice"

export const NavBar = () => {
  const dispatch = useAppDispatch()
  const [optionsOpen, setOptionsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const status = useAppSelector(selectStatus)
  const fontSize = useAppSelector(selectFontSize)
  const margin = useAppSelector(selectMargin)
  const opacity = useAppSelector(selectOpacity)
  const scrollOffset = useAppSelector(selectScrollOffset)
  const horizontallyFlipped = useAppSelector(selectHorizontallyFlipped)
  const verticallyFlipped = useAppSelector(selectVerticallyFlipped)
  const language = useAppSelector(selectLanguage)
  const faceX = useAppSelector(selectFaceX)
  const faceY = useAppSelector(selectFaceY)
  const faceSize = useAppSelector(selectFaceSize)
  const faceOpacity = useAppSelector(selectFaceOpacity)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOptionsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <nav
      className="navbar is-black has-text-light is-unselectable"
      role="navigation"
      aria-label="main navigation"
    >
      <div className="navbar-brand">
        <div className="navbar-item">
          <div className="title has-text-grey">
            <div>Prompterbot</div>
            <ul className="is-size-7">
              <li className="first has-text-warning">
                <i className="fa-solid fa-triangle-exclamation"></i> Only works
                in Chrome
              </li>
            </ul>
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
            <div
              className={`dropdown is-right ${optionsOpen ? "is-active" : ""}`}
              ref={dropdownRef}
            >
              <div className="dropdown-trigger">
                <button
                  className={`button ${optionsOpen ? "options-open" : ""}`}
                  disabled={status !== "stopped"}
                  onClick={() => setOptionsOpen(o => !o)}
                  title="Options"
                >
                  <span className="icon is-small">
                    <i className="fa-solid fa-sliders" />
                  </span>
                </button>
              </div>
              <div className="dropdown-menu options-menu" role="menu">
                <div className="dropdown-content">
                  <div className="dropdown-item">
                    <label className="options-label">Language</label>
                    <div className="select is-small is-fullwidth">
                      <select
                        value={language}
                        onChange={e => {
                          const newLanguage = e.currentTarget.value
                          dispatch(setLanguage(newLanguage))
                          dispatch(changeLanguage(newLanguage))
                        }}
                        title="Select Language"
                      >
                        {Object.keys(SUPPORTED_LOCALES).map(locale => {
                          const label =
                            SUPPORTED_LOCALES[
                              locale as keyof typeof SUPPORTED_LOCALES
                            ]
                          return (
                            <option key={locale} value={locale}>
                              {label}
                            </option>
                          )
                        })}
                      </select>
                    </div>
                  </div>
                  <hr className="dropdown-divider" />
                  <div className="dropdown-item slider">
                    <label className="options-label">Font size</label>
                    <input
                      type="range"
                      step="5"
                      min="10"
                      max="200"
                      value={fontSize}
                      onChange={e =>
                        dispatch(
                          setFontSize(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <div className="dropdown-item slider">
                    <label className="options-label">Margin</label>
                    <input
                      type="range"
                      step="10"
                      min="0"
                      max="500"
                      value={margin}
                      onChange={e =>
                        dispatch(
                          setMargin(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <div className="dropdown-item slider">
                    <label className="options-label">Brightness</label>
                    <input
                      type="range"
                      step="10"
                      min="0"
                      max="100"
                      value={opacity}
                      onChange={e =>
                        dispatch(
                          setOpacity(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <div className="dropdown-item slider">
                    <label className="options-label">Line position</label>
                    <input
                      type="range"
                      step="10"
                      min="10"
                      max="200"
                      value={scrollOffset}
                      onChange={e =>
                        dispatch(
                          setScrollOffset(
                            parseInt(e.currentTarget.value, 10),
                          ),
                        )
                      }
                    />
                  </div>
                  <hr className="dropdown-divider" />
                  <div className="dropdown-item slider">
                    <label className="options-label">🤓 horizontal</label>
                    <input
                      type="range"
                      step="1"
                      min="0"
                      max="100"
                      value={faceX}
                      onChange={e =>
                        dispatch(
                          setFaceX(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <div className="dropdown-item slider">
                    <label className="options-label">🤓 vertical</label>
                    <input
                      type="range"
                      step="1"
                      min="0"
                      max="100"
                      value={faceY}
                      onChange={e =>
                        dispatch(
                          setFaceY(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <div className="dropdown-item slider">
                    <label className="options-label">🤓 size</label>
                    <input
                      type="range"
                      step="10"
                      min="50"
                      max="800"
                      value={faceSize}
                      onChange={e =>
                        dispatch(
                          setFaceSize(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <div className="dropdown-item slider">
                    <label className="options-label">🤓 opacity</label>
                    <input
                      type="range"
                      step="5"
                      min="0"
                      max="100"
                      value={faceOpacity}
                      onChange={e =>
                        dispatch(
                          setFaceOpacity(parseInt(e.currentTarget.value, 10)),
                        )
                      }
                    />
                  </div>
                  <hr className="dropdown-divider" />
                  <div className="dropdown-item">
                    <div className="buttons">
                      <button
                        className={`button is-small ${horizontallyFlipped ? "horizontally-flipped" : ""}`}
                        onClick={() => dispatch(flipHorizontally())}
                        title="Flip Text Horizontally"
                      >
                        <span className="icon is-small">
                          <i className="fa-solid fa-left-right" />
                        </span>
                        <span>Flip H</span>
                      </button>
                      <button
                        className={`button is-small ${verticallyFlipped ? "vertically-flipped" : ""}`}
                        onClick={() => dispatch(flipVertically())}
                        title="Flip Text Vertically"
                      >
                        <span className="icon is-small">
                          <i className="fa-solid fa-up-down" />
                        </span>
                        <span>Flip V</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
                  status === "started" ? stopTeleprompter() : startTeleprompter(),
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
  )
}
