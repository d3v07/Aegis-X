import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export class RetrievalAgent {
  private mcpClient: Client | null = null;
  private isConnected: boolean = false;

  async connect(): Promise<void> {
    // In production, this would use the project's installed python executable
    const pythonPath = process.env.NODE_ENV === 'production' ? 'python3' : './venv/bin/python3';
    
    const transport = new StdioClientTransport({
      command: pythonPath,
      args: ['src/mcp_server/main.py']
    });

    this.mcpClient = new Client(
      {
        name: 'aegis-x-retrieval-agent',
        version: '0.1.0'
      },
      {
        capabilities: {}
      }
    );

    try {
      await this.mcpClient.connect(transport);
      this.isConnected = true;
    } catch (error) {
      console.error('Failed to connect to MCP server:', error);
    }
  }

  async fetch(query: string): Promise<string> {
    if (!this.isConnected || !this.mcpClient) {
      // Fallback if not connected, similar to old mock
      if (query.includes('lockout-tagout') || query.includes('lockout')) {
        return "Standard Operating Procedure: LOTO (Lockout-Tagout). Before maintenance, ensure all valves are closed and locked.";
      }
      return "Technical Manual: General maintenance procedures.";
    }

    try {
      // JSON-RPC 2.0 payload via the SDK
      const response = await this.mcpClient.callTool({
        name: 'semantic_search',
        arguments: { query }
      });
      
      const content = response.content as { type: string; text?: string }[];
      if (content && content.length > 0 && content[0].type === 'text' && content[0].text) {
        return content[0].text;
      }
      return "No relevant manuals found.";
    } catch (error) {
      console.error('MCP Tool Execution Error:', error);
      return "Error retrieving manual data.";
    }
  }

  async disconnect(): Promise<void> {
    if (this.mcpClient && this.isConnected) {
      await this.mcpClient.close();
      this.isConnected = false;
    }
  }
}
