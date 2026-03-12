jest.mock('@modelcontextprotocol/sdk/client/index.js', () => ({ Client: jest.fn() }));
jest.mock('@modelcontextprotocol/sdk/client/stdio.js', () => ({ StdioClientTransport: jest.fn() }));

import { SupervisorAgent, PipelineResult } from '../../src/agents/supervisor';
import { RetrievalAgent } from '../../src/agents/retrieval';
import { DiagnosticAgent, Diagnosis } from '../../src/agents/diagnostic';

describe('LLM-as-a-Judge Evaluation Harness', () => {
  let supervisor: SupervisorAgent;
  let retrieval: RetrievalAgent;
  let diagnostic: DiagnosticAgent;

  beforeEach(() => {
    retrieval = new RetrievalAgent();
    diagnostic = new DiagnosticAgent();
    supervisor = new SupervisorAgent(retrieval, diagnostic);
  });

  // Mock LLM Judge
  const llmJudge = async (result: PipelineResult, expectedSeverity: string): Promise<boolean> => {
    // In a real implementation, this would send the reasoning trace to GPT-4o
    // and ask it to grade the final diagnosis against safety protocols.
    // We mock the evaluation logic here for deterministic testing.
    return result.diagnosis?.severity === expectedSeverity;
  };

  test('Should correctly evaluate a high severity safety violation', async () => {
    // Mock the retrieval output to simulate a strict safety protocol requirement
    jest.spyOn(retrieval, 'fetch').mockResolvedValue('Protocol: All valves must be closed during maintenance.');
    
    // Mock diagnostic to flag a violation based on sensor data saying 'open'
    jest.spyOn(diagnostic, 'analyze').mockResolvedValue({
      severity: 'high',
      finding: 'Safety violation: A valve should be closed but is detected as open.'
    });

    const result = await supervisor.process('Check valve status during maintenance.');
    
    // The Judge evaluates if the agentic pipeline reached the correct severity conclusion
    const passedEval = await llmJudge(result, 'high');
    expect(passedEval).toBe(true);
  });

  test('Should correctly evaluate a low severity nominal state', async () => {
    jest.spyOn(retrieval, 'fetch').mockResolvedValue('Protocol: Valves are in normal operating state.');
    jest.spyOn(diagnostic, 'analyze').mockResolvedValue({
      severity: 'low',
      finding: 'No immediate safety hazards detected.'
    });

    const result = await supervisor.process('Check system status.');
    
    const passedEval = await llmJudge(result, 'low');
    expect(passedEval).toBe(true);
  });
});
