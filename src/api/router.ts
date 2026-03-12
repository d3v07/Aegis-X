import { ChatRequest, ChatResponse, ModelProvider } from './models';

export class APIRouter {
  async route(request: ChatRequest): Promise<ChatResponse> {
    const model = this.classifyIntent(request.message);
    
    // In a real implementation, this would call the actual LLM backends
    return {
      message: `Processed with ${model}`,
      model: model
    };
  }

  private classifyIntent(message: string): ModelProvider {
    const complexKeywords = ['analyze', 'structural', 'integrity', 'diagnostic', 'nuanced', 'reasoning'];
    const simpleKeywords = ['helmet', 'safety', 'wearing', 'detected', 'status'];

    const lowercaseMessage = message.toLowerCase();
    
    if (complexKeywords.some(keyword => lowercaseMessage.includes(keyword))) {
      return 'gpt-4o';
    }
    
    if (simpleKeywords.some(keyword => lowercaseMessage.includes(keyword))) {
      return 'local-llama-3';
    }
    
    // Default to local model for high-frequency heuristic checks
    return 'local-llama-3';
  }
}

export const apiRouter = new APIRouter();