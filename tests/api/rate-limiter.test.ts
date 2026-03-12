import request from 'supertest';

// Mock Prisma
jest.mock('../../src/db/client', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    feedback: { create: jest.fn() }
  }
}));

import { app } from '../../src/api/index';

describe('Token Bucket Rate Limiting', () => {
  test('Requests within the rate limit should pass', async () => {
    // Each test uses a unique client ID to avoid interference
    const client_id = 'client_pass';
    const response = await request(app)
      .post('/api/chat/limited')
      .set('x-client-id', client_id)
      .send({ message: 'Is the worker wearing a helmet?' });
    
    expect(response.status).toBe(200);
  });

  test('Requests exceeding the rate limit should be throttled (429)', async () => {
    const client_id = 'client_throttle';
    
    // First request should pass
    await request(app)
      .post('/api/chat/limited')
      .set('x-client-id', client_id)
      .send({ message: 'First request' });

    // Second request should be throttled (capacity is 1, refill rate is 0.1/s)
    const response = await request(app)
      .post('/api/chat/limited')
      .set('x-client-id', client_id)
      .send({ message: 'Second request' });
    
    expect(response.status).toBe(429);
    expect(response.body.error).toBe('Too Many Requests');
  });
});
