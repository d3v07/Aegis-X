import { Request, Response, NextFunction } from 'express';
import { authenticateJWT, AuthRequest } from '../../src/api/middleware/auth';
import jwt from 'jsonwebtoken';
import { prisma } from '../../src/db/client';

// Mock the Prisma Client
jest.mock('../../src/db/client', () => ({
  prisma: {
    user: {
      findUnique: jest.fn()
    }
  }
}));

describe('JWT Authentication Middleware', () => {
  const secret = 'test_secret_for_auth_tests';
  
  let mockRequest: Partial<AuthRequest>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction = jest.fn();

  beforeAll(() => {
    process.env.JWT_SECRET = secret;
  });

  beforeEach(() => {
    mockRequest = {
      headers: {}
    };
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    nextFunction = jest.fn();
    jest.clearAllMocks();
  });

  test('Should return 401 without authorization header', async () => {
    await authenticateJWT(mockRequest as AuthRequest, mockResponse as Response, nextFunction);
    
    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(nextFunction).not.toHaveBeenCalled();
  });

  test('Should return 403 with invalid token', async () => {
    mockRequest.headers = { authorization: 'Bearer invalid_token' };
    
    await authenticateJWT(mockRequest as AuthRequest, mockResponse as Response, nextFunction);
    
    expect(mockResponse.status).toHaveBeenCalledWith(403);
    expect(nextFunction).not.toHaveBeenCalled();
  });

  test('Should return 401 if valid token but user not in DB', async () => {
    const token = jwt.sign({ id: 'user-123', email: 'test@example.com' }, secret);
    mockRequest.headers = { authorization: `Bearer ${token}` };
    
    // DB returns null
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    await authenticateJWT(mockRequest as AuthRequest, mockResponse as Response, nextFunction);
    
    expect(prisma.user.findUnique).toHaveBeenCalledWith({ where: { id: 'user-123' }});
    expect(mockResponse.status).toHaveBeenCalledWith(401);
    expect(nextFunction).not.toHaveBeenCalled();
  });

  test('Should call next() and populate req.user for a valid user', async () => {
    const token = jwt.sign({ id: 'user-123', email: 'test@example.com' }, secret);
    mockRequest.headers = { authorization: `Bearer ${token}` };
    
    // DB returns user
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'user-123',
      email: 'test@example.com',
      role: 'admin'
    });

    await authenticateJWT(mockRequest as AuthRequest, mockResponse as Response, nextFunction);
    
    expect(mockRequest.user?.id).toBe('user-123');
    expect(mockRequest.user?.role).toBe('admin');
    expect(mockRequest.headers?.['x-user-role']).toBe('admin');
    expect(nextFunction).toHaveBeenCalled();
  });
});
