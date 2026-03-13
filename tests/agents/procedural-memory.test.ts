import { ProceduralMemory } from '../../src/agents/procedural-memory';
import { neo4jManager } from '../../src/db/neo4j';

// Mock Neo4j session
const mockSession = {
  run: jest.fn(),
  close: jest.fn().mockResolvedValue(undefined),
};

jest.mock('../../src/db/neo4j', () => ({
  neo4jManager: {
    getSession: jest.fn(() => Promise.resolve(mockSession)),
  },
}));

describe('Procedural Memory (Neo4j)', () => {
  let memory: ProceduralMemory;

  beforeEach(() => {
    memory = new ProceduralMemory();
    jest.clearAllMocks();
  });

  test('Should fetch workflow steps from Neo4j', async () => {
    const mockRecords = [
      {
        get: (key: string) => {
          if (key === 'id') return '1';
          if (key === 'action') return 'Identify material';
          if (key === 'order') return { toNumber: () => 1 };
          if (key === 'dependencies') return [];
        }
      },
    ];
    mockSession.run.mockResolvedValue({ records: mockRecords });

    const workflow = await memory.getWorkflow('hazardous-waste-sorting');
    
    expect(workflow.length).toBe(1);
    expect(workflow[0].action).toBe('Identify material');
    expect(mockSession.run).toHaveBeenCalledWith(expect.stringContaining('MATCH'), expect.any(Object));
  });

  test('Should use fallback if Neo4j query fails', async () => {
    mockSession.run.mockRejectedValue(new Error('Neo4j Down'));
    
    const workflow = await memory.getWorkflow('hazardous-waste-sorting');
    
    expect(workflow.length).toBe(3);
    expect(workflow[0].id).toBe('1');
  });
});
