import SimplePeer from 'simple-peer'

export interface VoiceCallOptions {
  initiator: boolean
  stream?: MediaStream
  onSignal: (data: any) => void
  onStream: (stream: MediaStream) => void
  onError: (err: Error) => void
  onClose: () => void
}

export class VoiceCall {
  private peer: SimplePeer.Instance | null = null
  private localStream: MediaStream | null = null

  constructor(private options: VoiceCallOptions) {}

  async start() {
    try {
      // Get user's audio stream
      this.localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      })

      // Create WebRTC peer connection
      this.peer = new SimplePeer({
        initiator: this.options.initiator,
        stream: this.localStream,
        trickle: true,
      })

      this.peer.on('signal', (data) => {
        this.options.onSignal(data)
      })

      this.peer.on('stream', (stream) => {
        this.options.onStream(stream)
      })

      this.peer.on('error', (err) => {
        this.options.onError(err)
      })

      this.peer.on('close', () => {
        this.options.onClose()
      })
    } catch (err) {
      this.options.onError(err as Error)
    }
  }

  signal(data: any) {
    this.peer?.signal(data)
  }

  stop() {
    this.localStream?.getTracks().forEach((track) => track.stop())
    this.peer?.destroy()
    this.peer = null
    this.localStream = null
  }

  getLocalStream() {
    return this.localStream
  }
}
