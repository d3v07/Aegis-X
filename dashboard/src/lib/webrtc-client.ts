interface SignalingMessage {
  type: 'offer' | 'answer' | 'candidate';
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export class WebRTCClient {
  private peerConnection: RTCPeerConnection | null = null;
  private signalingWs: WebSocket | null = null;
  private signalingUrl: string;

  constructor(signalingUrl: string) {
    this.signalingUrl = signalingUrl;
  }

  async connect() {
    this.signalingWs = new WebSocket(this.signalingUrl);
    
    this.signalingWs.onmessage = async (message) => {
      const payload = JSON.parse(message.data) as SignalingMessage;
      await this.handleSignalingMessage(payload);
    };

    this.peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate && this.signalingWs) {
        this.signalingWs.send(JSON.stringify({
          type: 'candidate',
          candidate: event.candidate
        }));
      }
    };
  }

  private async handleSignalingMessage(payload: SignalingMessage) {
    if (!this.peerConnection) return;

    if (payload.type === 'offer' && payload.sdp) {
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);
      
      this.signalingWs?.send(JSON.stringify({
        type: 'answer',
        sdp: this.peerConnection.localDescription
      }));
    } else if (payload.type === 'candidate' && payload.candidate) {
      await this.peerConnection.addIceCandidate(new RTCIceCandidate(payload.candidate));
    }
  }

  disconnect() {
    this.peerConnection?.close();
    this.signalingWs?.close();
  }
}
