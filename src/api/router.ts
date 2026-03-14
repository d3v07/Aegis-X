import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOllama } from "@langchain/ollama";
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatRequest, ChatResponse, ModelProvider } from './models';

export class APIRouter {
  private classifier?: ChatGoogleGenerativeAI | ChatOllama;

  constructor() {
    if (process.env.OLLAMA_BASE_URL) {
      this.classifier = new ChatOllama({
        baseUrl: process.env.OLLAMA_BASE_URL,
        model: process.env.OLLAMA_MODEL || "llama3",
        temperature: 0,
      });
    } else if (process.env.GEMINI_API_KEY) {
      this.classifier = new ChatGoogleGenerativeAI({
        model: "gemini-2.5-flash",
        temperature: 0,
        apiKey: process.env.GEMINI_API_KEY
      });
    }
  }

  async route(request: ChatRequest): Promise<ChatResponse> {
    const model = await this.classifyIntent(request.message);
    
    // In a real implementation, this would call the actual LLM backends
    return {
      message: `Processed with ${model}`,
      model: model
    };
  }

  private async classifyIntent(message: string): Promise<ModelProvider> {
    if (this.classifier) {
      const prompt = PromptTemplate.fromTemplate(`
        Classify the following user message for an industrial safety agent into two categories:
        1. "complex": Requires deep reasoning, structural analysis, or diagnostic integration.
        2. "simple": High-frequency status checks, visual heuristics (e.g. PPE detection), or basic FAQs.
        
        Message: "{message}"
        
        Return ONLY one word: "complex" or "simple".
      `);

      const chain = prompt.pipe(this.classifier);
      try {
        const result = await chain.invoke({ message });
        const classification = (result.content as string).toLowerCase().trim();
        return classification === 'complex' ? 'gpt-4o' : 'local-llama-3';
      } catch (error) {
        console.error("LLM router classification failed, using keyword fallback.");
      }
    }

    // Keyword fallback
    const complexKeywords = ['analyze', 'structural', 'integrity', 'diagnostic', 'nuanced', 'reasoning'];
    const simpleKeywords = ['helmet', 'safety', 'wearing', 'detected', 'status'];

    const lowercaseMessage = message.toLowerCase();
    
    if (complexKeywords.some(keyword => lowercaseMessage.includes(keyword))) {
      return 'gpt-4o';
    }
    
    if (simpleKeywords.some(keyword => lowercaseMessage.includes(keyword))) {
      return 'local-llama-3';
    }
    
    return 'local-llama-3';
  }
}

export const apiRouter = new APIRouter();