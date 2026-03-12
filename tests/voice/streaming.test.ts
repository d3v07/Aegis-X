import { VoiceStreamer } from '../../src/voice/streaming';
import WebSocket from 'ws';

describe('Voice Streaming WebSocket', () => {
  let streamer: VoiceStreamer;
  const PORT = 8081;

  beforeAll((done) => {
    streamer = new VoiceStreamer(PORT);
    streamer.start(done);
  });

  afterAll((done) => {
    streamer.stop(done);
  });

  test('Should handle incoming audio chunks and emit transcripts', (done) => {
    const ws = new WebSocket(`ws://localhost:${PORT}`);
    
    ws.on('open', () => {
      // Send a mock audio packet
      ws.send(JSON.stringify({ type: 'audio', data: 'base64_encoded_audio_chunk' }));
    });

    ws.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'transcript') {
        expect(message.text).toBeDefined();
        ws.close();
        done();
      }
    });
  });

  test('Should handle interruption signals gracefully', (done) => {
    const ws = new WebSocket(`ws://localhost:${PORT}`);
    
    ws.on('open', () => {
      ws.send(JSON.stringify({ type: 'interrupt', reason: 'hazard_detected' }));
    });

    ws.on('message', (data) => {
      const message = JSON.parse(data.toString());
      if (message.type === 'system') {
        expect(message.status).toBe('interrupted');
        ws.close();
        done();
      }
    });
  });
});
