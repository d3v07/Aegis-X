import { Request, Response, NextFunction } from 'express';

export class TokenBucket {
  private tokens: number;
  private lastRefill: number;
  private readonly capacity: number;
  private readonly refillRate: number; // tokens per millisecond

  constructor(capacity: number, refillRatePerSecond: number) {
    this.capacity = capacity;
    this.refillRate = refillRatePerSecond / 1000;
    this.tokens = capacity;
    this.lastRefill = Date.now();
  }

  tryConsume(tokensNeeded: number = 1): boolean {
    this.refill();
    if (this.tokens >= tokensNeeded) {
      this.tokens -= tokensNeeded;
      return true;
    }
    return false;
  }

  private refill(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const tokensToAdd = timePassed * this.refillRate;
    this.tokens = Math.min(this.capacity, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }

  getAvailableTokens(): number {
    this.refill();
    return this.tokens;
  }
}

// Simple in-memory storage for buckets keyed by user/facility ID
const buckets = new Map<string, TokenBucket>();

export const rateLimiter = (capacity: number, refillRatePerSecond: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Using a default identifier for now, in real life this would be user/facility ID from auth
    const identifier = (req.headers['x-client-id'] as string) || 'default';
    
    if (!buckets.has(identifier)) {
      buckets.set(identifier, new TokenBucket(capacity, refillRatePerSecond));
    }
    
    const bucket = buckets.get(identifier)!;
    
    if (bucket.tryConsume(1)) {
      next();
    } else {
      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.'
      });
    }
  };
};
