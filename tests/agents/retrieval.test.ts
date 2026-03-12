import { RetrievalAgent } from '../../src/agents/retrieval';

// Mock the MCP Client to avoid actual network calls during tests
jest.mock('@modelcontextprotocol/sdk/client/index.js', () => {
  return {
    Client: jest.fn().mockImplementation(() => {
      return {
        connect: jest.fn().mockResolvedValue(undefined),
        callTool: jest.fn().mockImplementation(async (request) => {
          if (request.name === 'semantic_search' && request.arguments.query.includes('lockout')) {
            return {
              content: [{ type: 'text', text: 'MCP Server Response: LOTO Procedure Verified.' }]
            };
          }
          return {
            content: [{ type: 'text', text: 'No relevant manuals found.' }]
          };
        }),
        close: jest.fn().mockResolvedValue(undefined)
      };
    })
  };
});

jest.mock('@modelcontextprotocol/sdk/client/stdio.js', () => {
  return {
    StdioClientTransport: jest.fn().mockImplementation(() => {
      return {};
    })
  };
});

describe('MCP Retrieval Agent', () => {
  let agent: RetrievalAgent;

  beforeEach(() => {
    agent = new RetrievalAgent();
  });

  afterEach(async () => {
    await agent.disconnect();
  });

  test('Should fetch relevant manual data via MCP tool call', async () => {
    await agent.connect();
    const data = await agent.fetch('lockout procedure');
    expect(data).toContain('LOTO Procedure Verified');
  });

  test('Should return a fallback message if no data is found via MCP', async () => {
    await agent.connect();
    const data = await agent.fetch('unknown generic query');
    expect(data).toContain('No relevant manuals found.');
  });
});
