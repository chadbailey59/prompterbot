import { useEffect, useLayoutEffect, useRef } from "react"
import { escape } from "html-escaper"
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import { setContent, setFinalTranscriptIndex, setInterimTranscriptIndex, setIsSpeaking } from "./contentSlice"

import {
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

import {
  selectRawText,
  selectTextElements,
  selectFinalTranscriptIndex,
  selectInterimTranscriptIndex,
  selectIsSpeaking,
} from "./contentSlice"

import { startTeleprompter, stopTeleprompter } from "../../app/thunks"

export const Content = () => {
  const dispatch = useAppDispatch()

  const status = useAppSelector(selectStatus)
  const fontSize = useAppSelector(selectFontSize)
  const margin = useAppSelector(selectMargin)
  const opacity = useAppSelector(selectOpacity)
  const scrollSpeed = useAppSelector(selectScrollSpeed)
  const isSpeaking = useAppSelector(selectIsSpeaking)
  const horizontallyFlipped = useAppSelector(selectHorizontallyFlipped)
  const verticallyFlipped = useAppSelector(selectVerticallyFlipped)
  const faceX = useAppSelector(selectFaceX)
  const faceY = useAppSelector(selectFaceY)
  const faceSize = useAppSelector(selectFaceSize)
  const faceOpacity = useAppSelector(selectFaceOpacity)
  const rawText = useAppSelector(selectRawText)
  const textElements = useAppSelector(selectTextElements)
  const finalTranscriptIndex = useAppSelector(selectFinalTranscriptIndex)
  const interimTranscriptIndex = useAppSelector(selectInterimTranscriptIndex)

  const style = {
    fontSize: `${fontSize}px`,
    padding: `0 ${margin}px`,
  }

  const containerRef = useRef<null | HTMLDivElement>(null)
  const lastRef = useRef<null | HTMLDivElement>(null)
  const bottomSpacerRef = useRef<null | HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)

  // VAD-gated constant-speed scroll. While voice is detected, ramp scroll
  // velocity up to scrollSpeed (px/sec); while silent, ramp it down to 0.
  // Ramping is exponential so brief speech bursts don't jerk the view.
  const isSpeakingRef = useRef(isSpeaking)
  const scrollSpeedRef = useRef(scrollSpeed)
  const velocityRef = useRef(0)
  const lastFrameTimeRef = useRef(0)
  const fractionalScrollRef = useRef(0)

  useEffect(() => {
    isSpeakingRef.current = isSpeaking
  }, [isSpeaking])
  useEffect(() => {
    scrollSpeedRef.current = scrollSpeed
  }, [scrollSpeed])

  useEffect(() => {
    if (status !== "started") {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      velocityRef.current = 0
      fractionalScrollRef.current = 0
      return
    }

    lastFrameTimeRef.current = performance.now()
    velocityRef.current = 0
    fractionalScrollRef.current = 0

    // Time constants (seconds) for the exponential ramp.
    const ATTACK_TAU = 0.25
    const RELEASE_TAU = 0.6

    const tick = () => {
      const container = containerRef.current
      if (!container) {
        rafRef.current = null
        return
      }

      const now = performance.now()
      const dt = Math.min((now - lastFrameTimeRef.current) / 1000, 0.1)
      lastFrameTimeRef.current = now

      const target = isSpeakingRef.current ? scrollSpeedRef.current : 0
      const tau = isSpeakingRef.current ? ATTACK_TAU : RELEASE_TAU
      const alpha = 1 - Math.exp(-dt / tau)
      velocityRef.current += (target - velocityRef.current) * alpha

      // Accumulate sub-pixel motion so slow speeds still produce smooth scroll.
      fractionalScrollRef.current += velocityRef.current * dt
      const whole = Math.floor(fractionalScrollRef.current)
      if (whole > 0) {
        container.scrollTop += whole
        fractionalScrollRef.current -= whole
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [status])

  // Reset scroll to the top whenever the script is restarted from the beginning.
  useEffect(() => {
    if (
      containerRef.current &&
      finalTranscriptIndex === -1 &&
      interimTranscriptIndex === -1
    ) {
      containerRef.current.scrollTop = 0
    }
  }, [finalTranscriptIndex, interimTranscriptIndex])

  useLayoutEffect(() => {
    if (!containerRef.current || !bottomSpacerRef.current) {
      return
    }

    const containerHeight = containerRef.current.clientHeight
    bottomSpacerRef.current.style.height = `${containerHeight}px`
  }, [textElements.length])

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (status === "editing") return;

      const maxIndex = textElements.length - 1;

      if (event.code === "Escape") {
        event.preventDefault();
        dispatch(stopTeleprompter());
      } else if (event.code === "Space") {
        event.preventDefault();
        if (status === "stopped") {
          dispatch(startTeleprompter());
          dispatch(setIsSpeaking(true));
        } else if (status === "started") {
          dispatch(setIsSpeaking(!isSpeaking));
        }
      } else if (event.code === "ArrowUp") {
        event.preventDefault();
        dispatch(setFinalTranscriptIndex(Math.max(-1, finalTranscriptIndex - 15)));
        dispatch(setInterimTranscriptIndex(Math.max(-1, interimTranscriptIndex - 15)));
      } else if (event.code === "ArrowLeft") {
        event.preventDefault();
        dispatch(setFinalTranscriptIndex(Math.max(-1, finalTranscriptIndex - 5)));
        dispatch(setInterimTranscriptIndex(Math.max(-1, interimTranscriptIndex - 5)));
      } else if (event.code === "ArrowDown") {
        event.preventDefault();
        dispatch(setFinalTranscriptIndex(Math.min(maxIndex, finalTranscriptIndex + 15)));
        dispatch(setInterimTranscriptIndex(Math.min(maxIndex, interimTranscriptIndex + 15)));
      } else if (event.code === "ArrowRight") {
        event.preventDefault();
        dispatch(setFinalTranscriptIndex(Math.min(maxIndex, finalTranscriptIndex + 5)));
        dispatch(setInterimTranscriptIndex(Math.min(maxIndex, interimTranscriptIndex + 5)));
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  })

  return (
    <main className="content-area">
      {status === "editing" ? (
        <textarea
          className="content"
          style={style}
          value={rawText}
          onChange={e => dispatch(setContent(e.target.value || ""))}
        />
      ) : (
        <>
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
          className="content content-play"
          ref={containerRef}
          style={{
            ...style,
            opacity: opacity / 100,
            transform: `scale(${horizontallyFlipped ? "-1" : "1"}, ${verticallyFlipped ? "-1" : "1"})`,
          }}
        >
          {textElements.map((textElement, index, array) => {
            const itemProps =
              interimTranscriptIndex > 0 &&
              index === Math.min(interimTranscriptIndex, array.length - 1)
                ? { ref: lastRef }
                : {}

            const isBracket =
              textElement.type === "DELIMITER" &&
              textElement.value.startsWith("[")

            // For brackets, use the next TOKEN's index so the bracket
            // stays visible until the reader speaks past it.
            let effectiveIndex = textElement.index
            if (isBracket) {
              for (let i = index + 1; i < array.length; i++) {
                if (array[i].type === "TOKEN") {
                  effectiveIndex = array[i].index
                  break
                }
              }
            }

            let className: string
            if (
              finalTranscriptIndex > 0 &&
              effectiveIndex <= finalTranscriptIndex + 1
            ) {
              className = "final-transcript"
            } else if (
              interimTranscriptIndex > 0 &&
              effectiveIndex <= interimTranscriptIndex + 1
            ) {
              className = isBracket ? "bracket-hint" : "interim-transcript"
            } else {
              className = isBracket ? "bracket-hint" : "has-text-white"
            }

            return (
              <span
                key={textElement.index}
                onClick={() => {
                  dispatch(setFinalTranscriptIndex(index - 1))
                  dispatch(setInterimTranscriptIndex(index - 1))
                }}
                className={className}
                {...itemProps}
                dangerouslySetInnerHTML={{
                  __html: escape(textElement.value).replace(/\n/g, "<br>"),
                }}
              />
            )
          })}
          <div
            aria-hidden="true"
            ref={bottomSpacerRef}
            style={{ height: 0, flexShrink: 0 }}
          />
        </div>
        </>
      )}
    </main>
  )
}
