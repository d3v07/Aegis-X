import express, { Request, Response } from 'express';
import { apiRouter } from './router';
import { rateLimiter } from './middleware/rate-limiter';
import { policyMiddleware } from './middleware/policy';
import { authenticateJWT, AuthRequest } from './middleware/auth';
import { prisma } from '../db/client';
import { nodeRouter } from './routes/nodes';

const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

// Apply a default rate limit of 10 requests per minute
const defaultRateLimit = rateLimiter(10, 10 / 60);

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Register routes
app.use('/api/nodes', nodeRouter);

// A specific endpoint with a low rate limit for testing
app.post('/api/chat/limited', rateLimiter(1, 0.1), async (req: Request, res: Response) => {
  const { message } = req.body;
  const result = await apiRouter.route({ message });
  res.json(result);
});

app.post('/api/feedback', authenticateJWT, async (req: AuthRequest, res: Response) => {
  const { query, response, rating, comment } = req.body;
  
  if (!query || !response || rating === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const feedback = await prisma.feedback.create({
      data: {
        query,
        response,
        rating,
        comment,
        userId: req.user?.id
      }
    });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save feedback' });
  }
});

app.post('/api/chat', policyMiddleware, defaultRateLimit, async (req: Request, res: Response) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const result = await apiRouter.route({ message });
  res.json({ ...result, originalMessage: message });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

export { app };
