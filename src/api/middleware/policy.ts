import { Request, Response, NextFunction } from 'express';

// Simple mock for Name Entity Recognition (NER) to redact PII
const redactPII = (text: string): string => {
  // In a real implementation, this would use a deterministic NER model.
  // We'll mock it by redacting known test names.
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

export const policyMiddleware = (req: Request, res: Response, next: NextFunction) => {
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
    req.body.message = redactPII(message);
  }

  next();
};
