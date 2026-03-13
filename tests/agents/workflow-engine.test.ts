import { WorkflowEngine } from '../../src/agents/workflow-engine';
import { WorkflowStep } from '../../src/agents/procedural-memory';

describe('Workflow Engine (DAG)', () => {
  let engine: WorkflowEngine;
  const mockWorkflow: WorkflowStep[] = [
    { id: '1', action: 'Identify material', order: 1, dependencies: [] },
    { id: '2', action: 'Check compatibility', order: 2, dependencies: ['1'] },
    { id: '3', action: 'Select container', order: 3, dependencies: ['2'] },
  ];

  beforeEach(() => {
    engine = new WorkflowEngine();
  });

  test('Should return the first step if nothing is completed', async () => {
    const nextSteps = await engine.getNextSteps(mockWorkflow, []);
    expect(nextSteps.length).toBe(1);
    expect(nextSteps[0].id).toBe('1');
  });

  test('Should return the second step after the first is completed', async () => {
    const nextSteps = await engine.getNextSteps(mockWorkflow, ['1']);
    expect(nextSteps.length).toBe(1);
    expect(nextSteps[0].id).toBe('2');
  });

  test('Should return multiple available steps if dependencies met', async () => {
    const branchWorkflow: WorkflowStep[] = [
      { id: '1', action: 'A', order: 1, dependencies: [] },
      { id: '2', action: 'B', order: 2, dependencies: ['1'] },
      { id: '3', action: 'C', order: 2, dependencies: ['1'] },
    ];
    const nextSteps = await engine.getNextSteps(branchWorkflow, ['1']);
    expect(nextSteps.length).toBe(2);
    expect(nextSteps.map(s => s.id)).toContain('2');
    expect(nextSteps.map(s => s.id)).toContain('3');
  });

  test('Should confirm workflow completion', () => {
    expect(engine.isWorkflowComplete(mockWorkflow, ['1', '2', '3'])).toBe(true);
    expect(engine.isWorkflowComplete(mockWorkflow, ['1', '2'])).toBe(false);
  });
});
