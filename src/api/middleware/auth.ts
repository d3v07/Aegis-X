import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../db/client';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: string;
    email: string;
  };
}

export const authenticateJWT = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Missing or invalid authorization header.' });
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'aegis_fallback_secret_for_dev';

  try {
    const decoded = jwt.verify(token, secret) as { id: string; email: string };
    
    // Verify user exists in the database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'User not found in the database.' });
    }

    req.user = {
      id: user.id,
      role: user.role,
      email: user.email
    };

    // Also populate the x-user-role header so the policy middleware doesn't need to change immediately
    req.headers['x-user-role'] = user.role;

    next();
  } catch (error) {
    return res.status(403).json({ error: 'Forbidden', message: 'Invalid or expired token.' });
  }
};
