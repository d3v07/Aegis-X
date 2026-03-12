import { Diagnosis } from './diagnostic';

export class SelfCritiqueAgent {
  async evaluate(plan: string, diagnosis: Diagnosis): Promise<{ approved: boolean; feedback?: string }> {
    // In a real implementation, this agent evaluates the diagnostic plan against strict safety rules (e.g. from Procedural Memory).
    // Here we implement deterministic logic for testing.

    const requiresLockout = plan.toLowerCase().includes('loto') || plan.toLowerCase().includes('lockout');
    const isHighSeverity = diagnosis.severity === 'high';

    if (isHighSeverity && !requiresLockout) {
      return {
        approved: false,
        feedback: 'Critique Failed: High severity hazards require a LOTO protocol in the plan. Rewrite the prompt.'
      };
    }

    return {
      approved: true
    };
  }
}
