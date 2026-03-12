import WebSocket, { Server } from 'ws';

export class VoiceStreamer {
  private wss: Server | null = null;
  private port: number;

  constructor(port: number = 8080) {
    this.port = port;
  }

  start(callback?: () => void) {
    this.wss = new Server({ port: this.port }, callback);
    
    this.wss.on('connection', (ws: WebSocket) => {
      ws.on('message', (message: string) => {
        try {
          const payload = JSON.parse(message.toString()) as { type: string; reason?: string; data?: string };
          this.handleMessage(ws, payload);
        } catch (error) {
          console.error('Invalid message format');
        }
      });
    });
  }

  private handleMessage(ws: WebSocket, payload: { type: string; reason?: string; data?: string }) {
    if (payload.type === 'audio') {
      // In reality, this would stream to STT, then LLM, then TTS.
      // Mocking transcription latency here.
      setTimeout(() => {
        ws.send(JSON.stringify({ 
          type: 'transcript', 
          text: 'Mocked transcription of audio chunk' 
        }));
      }, 50);
    } else if (payload.type === 'interrupt') {
      // Handle mid-sentence interruption from vision agent or user
      ws.send(JSON.stringify({
        type: 'system',
        status: 'interrupted',
        reason: payload.reason
      }));
    }
  }

  stop(callback?: () => void) {
    if (this.wss) {
      this.wss.close(callback);
    } else if (callback) {
      callback();
    }
  }
}
