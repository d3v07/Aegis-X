jest.mock('@modelcontextprotocol/sdk/client/index.js', () => ({ Client: jest.fn() }));
jest.mock('@modelcontextprotocol/sdk/client/stdio.js', () => ({ StdioClientTransport: jest.fn() }));

import { SupervisorAgent } from '../../src/agents/supervisor';
import { RetrievalAgent } from '../../src/agents/retrieval';
import { DiagnosticAgent } from '../../src/agents/diagnostic';
import { SelfCritiqueAgent } from '../../src/agents/self-critique';

describe('Multi-Agent Cognitive Pipeline', () => {
  let supervisor: SupervisorAgent;
  let retrieval: RetrievalAgent;
  let diagnostic: DiagnosticAgent;
  let critique: SelfCritiqueAgent;

  beforeEach(() => {
    retrieval = new RetrievalAgent();
    diagnostic = new DiagnosticAgent();
    critique = new SelfCritiqueAgent();
    supervisor = new SupervisorAgent(retrieval, diagnostic, critique);
  });

  test('Supervisor should coordinate retrieval, diagnostic, and critique steps', async () => {
    const query = 'What are the safety requirements for lockout-tagout on a pressure valve?';
    const result = await supervisor.process(query);

    expect(result.summary).toBeDefined();
    expect(result.steps).toContain('retrieval');
    expect(result.steps).toContain('diagnostic');
    expect(result.steps).toContain('self-critique');
  });

  test('Retrieval agent should fetch relevant manual data', async () => {
    const query = 'lockout-tagout pressure valve';
    const data = await retrieval.fetch(query);
    expect(data).toContain('LOTO');
  });

  test('Diagnostic agent should reason over findings', async () => {
    const findings = 'Manual says to close valve A. Current sensor shows valve A is open.';
    const diagnosis = await diagnostic.analyze(findings);
    expect(diagnosis.severity).toBe('high');
  });

  test('Self-Critique agent should override if high severity lacks LOTO protocol', async () => {
    // Force a high severity diagnosis and a plan that lacks LOTO.
    jest.spyOn(retrieval, 'fetch').mockResolvedValue('Manual: just look at the valve.');
    jest.spyOn(diagnostic, 'analyze').mockResolvedValue({ severity: 'high', finding: 'High pressure leak.' });
    
    const result = await supervisor.process('Check leak');
    
    expect(result.summary).toContain('Safety override triggered');
    expect(result.summary).toContain('Critique Failed');
  });
});
