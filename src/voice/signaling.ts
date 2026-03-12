import WebSocket, { Server } from 'ws';

interface SignalingPayload {
  type: string;
  [key: string]: unknown;
}

export class SignalingServer {
  private wss: Server | null = null;
  private port: number;

  constructor(port: number = 8082) {
    this.port = port;
  }

  start(callback?: () => void) {
    this.wss = new Server({ port: this.port }, callback);
    
    this.wss.on('connection', (ws: WebSocket) => {
      ws.on('message', (message: string) => {
        try {
          const payload = JSON.parse(message.toString()) as SignalingPayload;
          this.broadcast(ws, payload);
        } catch (error) {
          console.error('Invalid signaling message format');
        }
      });
    });
  }

  private broadcast(sender: WebSocket, payload: SignalingPayload) {
    // Simple broadcast signaling logic for WebRTC handshake (offer/answer/ice)
    if (this.wss) {
      this.wss.clients.forEach((client) => {
        if (client !== sender && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(payload));
        }
      });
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
