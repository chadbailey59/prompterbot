import {
  createClient,
  LiveTranscriptionEvents,
  type LiveClient,
} from "@deepgram/sdk"

type SubscriberFunction = (
  final_transcript: string,
  interim_transcript: string,
) => void

const LANGUAGE_MAP: Record<string, string> = {
  "en-US": "en-US",
  "en-GB": "en-GB",
  "es-ES": "es",
  "fr-FR": "fr",
  "de-DE": "de",
  "pt-BR": "pt-BR",
  "nl-NL": "nl",
}

function mapLanguage(language: string): string {
  return LANGUAGE_MAP[language] ?? language.split("-")[0]
}

export default class SpeechRecognizer {
  private subscribers: SubscriberFunction[] = []
  private shouldListen: boolean = false
  private language: string
  private connection: LiveClient | null = null
  private mediaStream: MediaStream | null = null
  private mediaRecorder: MediaRecorder | null = null

  constructor(language: string = "en-US") {
    this.language = language
  }

  async start(): Promise<void> {
    this.shouldListen = true

    this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true })

    const apiKey = import.meta.env.VITE_DEEPGRAM_API_KEY
    if (!apiKey) {
      throw new Error(
        "VITE_DEEPGRAM_API_KEY is not set. Add it to your .env file.",
      )
    }

    const deepgram = createClient(apiKey)

    this.connection = deepgram.listen.live({
      language: mapLanguage(this.language),
      model: "nova-3",
      smart_format: false,
      interim_results: true,
      punctuate: false,
    })

    this.connection.on(LiveTranscriptionEvents.Transcript, data => {
      const transcript = data.channel?.alternatives?.[0]?.transcript ?? ""
      if (transcript === "") return

      const isFinal = data.is_final
      if (isFinal) {
        console.log("[Deepgram] Final transcript:", transcript)
      }
      const finalTranscript = isFinal ? transcript : ""
      const interimTranscript = isFinal ? "" : transcript

      for (const subscriber of this.subscribers) {
        subscriber(finalTranscript, interimTranscript)
      }
    })

    this.connection.on(LiveTranscriptionEvents.Error, error => {
      console.error("[Deepgram] Error:", error)
      if (this.shouldListen) {
        this.stopInternal()
        this.start()
      }
    })

    this.connection.on(LiveTranscriptionEvents.Close, () => {
      console.log("[Deepgram] Connection closed")
      if (this.shouldListen) {
        this.start()
      }
    })

    await new Promise<void>((resolve, reject) => {
      if (!this.connection) return reject(new Error("No connection"))
      this.connection.on(LiveTranscriptionEvents.Open, () => {
        console.log("[Deepgram] Connection opened")
        resolve()
      })
      this.connection.on(LiveTranscriptionEvents.Error, err => reject(err))
    })

    this.mediaRecorder = new MediaRecorder(this.mediaStream, {
      mimeType: "audio/webm",
    })

    this.mediaRecorder.ondataavailable = event => {
      if (event.data.size > 0 && this.connection) {
        this.connection.send(event.data)
      }
    }

    this.mediaRecorder.start(250)
  }

  stop(): void {
    this.shouldListen = false
    this.stopInternal()
  }

  private stopInternal(): void {
    if (this.mediaRecorder && this.mediaRecorder.state !== "inactive") {
      this.mediaRecorder.stop()
    }
    this.mediaRecorder = null

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(track => track.stop())
    }
    this.mediaStream = null

    if (this.connection) {
      this.connection.requestClose()
    }
    this.connection = null
  }

  onresult(subscriber: SubscriberFunction): void {
    this.subscribers.push(subscriber)
  }

  setLanguage(language: string): void {
    this.language = language
    if (this.shouldListen) {
      this.stopInternal()
      this.start()
    }
  }
}
