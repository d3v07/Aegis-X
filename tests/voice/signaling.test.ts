import { SignalingServer } from '../../src/voice/signaling';
import WebSocket from 'ws';

describe('WebRTC Signaling Server', () => {
  let server: SignalingServer;
  const PORT = 8084; // Using a different port to avoid conflicts with other tests

  beforeAll(async () => {
    server = new SignalingServer(PORT);
    await new Promise<void>((resolve) => {
      server.start(() => resolve());
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => {
      server.stop(() => resolve());
    });
  });

  test('Should broadcast messages to other clients', async () => {
    const client1 = new WebSocket(`ws://localhost:${PORT}`);
    const client2 = new WebSocket(`ws://localhost:${PORT}`);
    
    const testMessage = { type: 'offer', sdp: 'v=0...' };

    await Promise.all([
      new Promise<void>(resolve => client1.on('open', resolve)),
      new Promise<void>(resolve => client2.on('open', resolve))
    ]);

    const messagePromise = new Promise<void>((resolve) => {
      client2.on('message', (data) => {
        const received = JSON.parse(data.toString());
        expect(received).toEqual(testMessage);
        resolve();
      });
    });

    client1.send(JSON.stringify(testMessage));

    await messagePromise;
    
    client1.close();
    client2.close();
  });
});

