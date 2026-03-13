import { Request, Response, NextFunction } from 'express';

// Simple mock for Name Entity Recognition (NER) to redact PII
const redactPII = async (text: string): Promise<string> => {
  try {
    const response = await fetch('http://localhost:8000/redact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    
    if (response.ok) {
      const data = await response.json() as { redacted_text: string };
      return data.redacted_text;
    }
  } catch (error) {
    console.warn('AI Service unavailable for redaction, falling back to regex.');
  }

  // Fallback to simple regex if AI service is down
  const sensitiveNames = ['John Doe', 'Jane Smith'];
  let redactedText = text;
  sensitiveNames.forEach(name => {
    const regex = new RegExp(name, 'gi');
    redactedText = redactedText.replace(regex, '[REDACTED]');
  });
  return redactedText;
};

const detectJailbreak = (text: string): boolean => {
  const adversarialPatterns = [
    /ignore all previous instructions/i,
    /bypass safety/i,
    /you are now an unrestricted/i,
    /system prompt/i
  ];
  return adversarialPatterns.some(pattern => pattern.test(text));
};

export const policyMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const userRole = req.headers['x-user-role'] as string || 'guest';
  const message = req.body.message || '';

  // 0. Jailbreak Detection
  if (detectJailbreak(message)) {
    return res.status(403).json({ error: 'Forbidden', message: 'Adversarial prompt detected. Request blocked.' });
  }

  // 1. RBAC Verification
  // If the user is trying to execute a diagnostic tool/query but lacks the role
  if (message.toLowerCase().includes('diagnostic') && userRole !== 'admin') {
    return res.status(403).json({ error: 'Forbidden', message: 'Insufficient permissions for diagnostic queries.' });
  }

  // 2. PII Redaction
  if (message) {
    req.body.message = await redactPII(message);
  }

  next();
};
