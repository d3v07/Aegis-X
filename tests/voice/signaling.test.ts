import { SignalingServer } from '../../src/voice/signaling';
import WebSocket from 'ws';

describe('WebRTC Signaling Server', () => {
  let server: SignalingServer;
  const PORT = 8083;

  beforeAll((done) => {
    server = new SignalingServer(PORT);
    server.start(done);
  });

  afterAll((done) => {
    server.stop(done);
  });

  test('Should broadcast messages to other clients', (done) => {
    const client1 = new WebSocket(`ws://localhost:${PORT}`);
    const client2 = new WebSocket(`ws://localhost:${PORT}`);
    
    const testMessage = { type: 'offer', sdp: 'v=0...' };

    client2.on('message', (data) => {
      const received = JSON.parse(data.toString());
      expect(received).toEqual(testMessage);
      client1.close();
      client2.close();
      done();
    });

    client1.on('open', () => {
      client2.on('open', () => {
        client1.send(JSON.stringify(testMessage));
      });
    });
  });
});
