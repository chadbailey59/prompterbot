import { useEffect, useRef, useState } from "react"
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import { setContent, selectRawText } from "./contentSlice"

import {
  setScrollSpeed,
  selectStatus,
  selectHorizontallyFlipped,
  selectVerticallyFlipped,
  selectFontSize,
  selectMargin,
  selectOpacity,
  selectScrollSpeed,
  selectFaceX,
  selectFaceY,
  selectFaceSize,
  selectFaceOpacity,
} from "../navbar/navbarSlice"

import { startTeleprompter, stopTeleprompter } from "../../app/thunks"

const SPEED_MIN = 5
const SPEED_MAX = 100
const SPEED_STEP = 5

export const Content = () => {
  const dispatch = useAppDispatch()

  const status = useAppSelector(selectStatus)
  const fontSize = useAppSelector(selectFontSize)
  const margin = useAppSelector(selectMargin)
  const opacity = useAppSelector(selectOpacity)
  const scrollSpeed = useAppSelector(selectScrollSpeed)
  const horizontallyFlipped = useAppSelector(selectHorizontallyFlipped)
  const verticallyFlipped = useAppSelector(selectVerticallyFlipped)
  const faceX = useAppSelector(selectFaceX)
  const faceY = useAppSelector(selectFaceY)
  const faceSize = useAppSelector(selectFaceSize)
  const faceOpacity = useAppSelector(selectFaceOpacity)
  const rawText = useAppSelector(selectRawText)

  const [isScrolling, setIsScrolling] = useState(false)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const offsetRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const lastFrameRef = useRef(0)
  const scrollSpeedRef = useRef(scrollSpeed)
  const isScrollingRef = useRef(isScrolling)
  const jumpRafRef = useRef<number | null>(null)

  useEffect(() => {
    scrollSpeedRef.current = scrollSpeed
  }, [scrollSpeed])
  useEffect(() => {
    isScrollingRef.current = isScrolling
  }, [isScrolling])

  const maxOffset = () => {
    const viewport = viewportRef.current
    const inner = innerRef.current
    if (!viewport || !inner) return 0
    return Math.max(0, inner.scrollHeight - viewport.clientHeight)
  }

  const applyOffset = () => {
    if (innerRef.current) {
      innerRef.current.style.transform = `translate3d(0, ${-offsetRef.current}px, 0)`
    }
  }

  const setOffset = (next: number) => {
    offsetRef.current = Math.max(0, Math.min(next, maxOffset()))
    applyOffset()
  }

  const glideTo = (target: number) => {
    if (jumpRafRef.current !== null) cancelAnimationFrame(jumpRafRef.current)
    const start = offsetRef.current
    const clamped = Math.max(0, Math.min(target, maxOffset()))
    const distance = clamped - start
    if (distance === 0) return
    const duration = 300
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - t, 3)
      setOffset(start + distance * eased)
      if (t < 1) {
        jumpRafRef.current = requestAnimationFrame(step)
      } else {
        jumpRafRef.current = null
      }
    }
    jumpRafRef.current = requestAnimationFrame(step)
  }

  // Reset position when leaving edit mode or when content changes.
  useEffect(() => {
    if (status !== "started") {
      setIsScrolling(false)
    }
    if (status === "editing") {
      offsetRef.current = 0
      applyOffset()
    }
  }, [status, rawText])

  // rAF scroll loop, runs whenever play mode is on and scrolling is enabled.
  useEffect(() => {
    if (status !== "started" || !isScrolling) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      return
    }

    lastFrameRef.current = performance.now()
    const tick = () => {
      const now = performance.now()
      const dt = Math.min((now - lastFrameRef.current) / 1000, 0.1)
      lastFrameRef.current = now

      const next = offsetRef.current + scrollSpeedRef.current * dt
      const max = maxOffset()
      offsetRef.current = next >= max ? max : next
      applyOffset()

      if (offsetRef.current >= max) {
        rafRef.current = null
        setIsScrolling(false)
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [status, isScrolling])

  // Keyboard controls during playback.
  useEffect(() => {
    if (status === "editing") return

    const handleKey = (event: KeyboardEvent) => {
      if (event.code === "Escape") {
        event.preventDefault()
        dispatch(stopTeleprompter())
      } else if (event.code === "Space") {
        event.preventDefault()
        if (status === "stopped") {
          dispatch(startTeleprompter())
          setIsScrolling(true)
        } else {
          setIsScrolling(prev => !prev)
        }
      } else if (event.code === "ArrowLeft") {
        event.preventDefault()
        dispatch(
          setScrollSpeed(Math.max(SPEED_MIN, scrollSpeedRef.current - SPEED_STEP)),
        )
      } else if (event.code === "ArrowRight") {
        event.preventDefault()
        dispatch(
          setScrollSpeed(Math.min(SPEED_MAX, scrollSpeedRef.current + SPEED_STEP)),
        )
      } else if (event.code === "ArrowUp") {
        event.preventDefault()
        const jump = (viewportRef.current?.clientHeight ?? 0) / 2
        glideTo(offsetRef.current - jump)
      } else if (event.code === "ArrowDown") {
        event.preventDefault()
        const jump = (viewportRef.current?.clientHeight ?? 0) / 2
        glideTo(offsetRef.current + jump)
      }
    }

    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [status, dispatch])

  if (status === "editing") {
    return (
      <main className="content-area">
        <textarea
          className="content"
          style={{ fontSize: `${fontSize}px`, padding: `0 ${margin}px` }}
          value={rawText}
          onChange={e => dispatch(setContent(e.target.value || ""))}
        />
      </main>
    )
  }

  return (
    <main className="content-area">
      <div
        aria-hidden="true"
        className="face-anchor"
        style={{
          left: `${faceX}%`,
          top: `${faceY}%`,
          fontSize: `${faceSize}px`,
          opacity: faceOpacity / 100,
        }}
      >
        🤓
      </div>
      <div
        ref={viewportRef}
        className="content content-play"
        style={{
          opacity: opacity / 100,
          transform: `scale(${horizontallyFlipped ? "-1" : "1"}, ${verticallyFlipped ? "-1" : "1"})`,
        }}
      >
        <div
          ref={innerRef}
          className="content-inner"
          style={{
            fontSize: `${fontSize}px`,
            padding: `0 ${margin}px`,
          }}
        >
          {rawText}
        </div>
      </div>
    </main>
  )
}
