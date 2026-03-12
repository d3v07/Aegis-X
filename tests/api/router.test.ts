import request from 'supertest';

// Mock Prisma
jest.mock('../../src/db/client', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    feedback: { create: jest.fn() }
  }
}));

import { app } from '../../src/api/index';

describe('API Router', () => {
  test('POST /api/chat should route to GPT-4o for complex tasks', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({ message: 'Analyze the structural integrity of this pressure valve based on the latest sensor data.' });
    
    expect(response.status).toBe(200);
    expect(response.body.model).toBe('gpt-4o');
  });

  test('POST /api/chat should route to local model for simple tasks', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({ message: 'Is the worker wearing a helmet?' });
    
    expect(response.status).toBe(200);
    expect(response.body.model).toBe('local-llama-3');
  });
});
