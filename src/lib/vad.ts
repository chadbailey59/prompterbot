// Simple mic-level voice activity detector. Emits true while speech is
// detected, false otherwise, with a short hold time so brief gaps between
// words don't toggle the signal.

type VADListener = (isSpeaking: boolean) => void

export default class VAD {
  private audioContext: AudioContext | null = null
  private mediaStream: MediaStream | null = null
  private analyser: AnalyserNode | null = null
  private rafHandle: number | null = null
  private listeners: VADListener[] = []
  private speaking = false
  private lastVoiceAt = 0
  private voiceRisingSince = 0

  // Tuning. RMS thresholds are on a 0..1 scale of normalized PCM.
  private readonly RMS_THRESHOLD = 0.015
  private readonly ATTACK_MS = 1000 // voice must persist this long before "speaking" flips on
  private readonly HOLD_MS = 1000 // silence must persist this long before "speaking" flips off

  async start(): Promise<void> {
    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    })
    this.audioContext = new AudioContext()
    const source = this.audioContext.createMediaStreamSource(this.mediaStream)
    this.analyser = this.audioContext.createAnalyser()
    this.analyser.fftSize = 1024
    source.connect(this.analyser)

    const buffer = new Float32Array(this.analyser.fftSize)

    const tick = () => {
      if (!this.analyser) return
      this.analyser.getFloatTimeDomainData(buffer)
      let sumSq = 0
      for (let i = 0; i < buffer.length; i++) {
        sumSq += buffer[i] * buffer[i]
      }
      const rms = Math.sqrt(sumSq / buffer.length)
      const now = performance.now()

      if (rms > this.RMS_THRESHOLD) {
        this.lastVoiceAt = now
        if (this.voiceRisingSince === 0) this.voiceRisingSince = now
        if (
          !this.speaking &&
          now - this.voiceRisingSince >= this.ATTACK_MS
        ) {
          this.speaking = true
          this.emit(true)
        }
      } else {
        this.voiceRisingSince = 0
        if (this.speaking && now - this.lastVoiceAt > this.HOLD_MS) {
          this.speaking = false
          this.emit(false)
        }
      }

      this.rafHandle = requestAnimationFrame(tick)
    }

    this.rafHandle = requestAnimationFrame(tick)
  }

  stop(): void {
    if (this.rafHandle !== null) cancelAnimationFrame(this.rafHandle)
    this.rafHandle = null
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(t => t.stop())
      this.mediaStream = null
    }
    if (this.audioContext) {
      this.audioContext.close()
      this.audioContext = null
    }
    this.analyser = null
    this.voiceRisingSince = 0
    if (this.speaking) {
      this.speaking = false
      this.emit(false)
    }
  }

  onChange(listener: VADListener): void {
    this.listeners.push(listener)
  }

  private emit(isSpeaking: boolean): void {
    for (const l of this.listeners) l(isSpeaking)
  }
}
