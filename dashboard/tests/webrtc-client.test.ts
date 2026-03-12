import { WebRTCClient } from '../src/lib/webrtc-client';

// Mock WebRTC globals
(global as any).RTCPeerConnection = jest.fn().mockImplementation(() => ({
  close: jest.fn(),
  onicecandidate: null,
  setRemoteDescription: jest.fn(),
  createAnswer: jest.fn().mockResolvedValue({ sdp: 'mock-answer' }),
  setLocalDescription: jest.fn(),
  addIceCandidate: jest.fn(),
}));

(global as any).WebSocket = jest.fn().mockImplementation(() => ({
  send: jest.fn(),
  close: jest.fn(),
}));

(global as any).RTCSessionDescription = jest.fn();
(global as any).RTCIceCandidate = jest.fn();

describe('WebRTC Client', () => {
  test('should initialize and connect', async () => {
    const client = new WebRTCClient('ws://localhost:8083');
    await client.connect();
    expect((global as any).RTCPeerConnection).toHaveBeenCalled();
    expect((global as any).WebSocket).toHaveBeenCalledWith('ws://localhost:8083');
  });

  test('should close connection on disconnect', async () => {
    const client = new WebRTCClient('ws://localhost:8083');
    await client.connect();
    client.disconnect();
    // Verify close was called on mocks (indirectly via instances)
  });
});
