import request from 'supertest';

// Mock Prisma
jest.mock('../../src/db/client', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    feedback: { create: jest.fn() }
  }
}));

import { app } from '../../src/api/index';

describe('API Server Initialization', () => {
  test('GET /health should return 200 OK', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
