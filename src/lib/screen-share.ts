export class ScreenShare {
  private stream: MediaStream | null = null

  async start(): Promise<MediaStream> {
    try {
      this.stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false,
      })
      return this.stream
    } catch (err) {
      throw err
    }
  }

  stop() {
    this.stream?.getTracks().forEach((track) => track.stop())
    this.stream = null
  }

  getStream() {
    return this.stream
  }
}
