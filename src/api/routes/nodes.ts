import express, { Request, Response } from 'express';

const router = express.Router();

// Mock storage for edge nodes
const nodes = new Map<string, { id: string; status: string; lastSeen: Date; latency: number }>();

router.post('/heartbeat', (req: Request, res: Response) => {
  const { id, latency } = req.body;
  
  if (!id) return res.status(400).json({ error: 'Node ID required' });

  nodes.set(id, {
    id,
    status: 'online',
    lastSeen: new Date(),
    latency: latency || 0
  });

  res.status(200).json({ status: 'received' });
});

router.get('/status', (req: Request, res: Response) => {
  res.json(Array.from(nodes.values()));
});

export { router as nodeRouter };
