export interface Diagnosis {
  severity: 'low' | 'medium' | 'high';
  finding: string;
}

export class DiagnosticAgent {
  async analyze(findings: string): Promise<Diagnosis> {
    // In a real implementation, this would involve LLM-based reasoning and self-critique.
    // Here we use simple rule-based analysis for demonstration.
    if (findings.includes('open') && findings.includes('close')) {
      return {
        severity: 'high',
        finding: 'Safety violation: A valve should be closed but is detected as open.'
      };
    }
    return {
      severity: 'low',
      finding: 'No immediate safety hazards detected.'
    };
  }
}
