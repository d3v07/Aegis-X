export type ModelProvider = 'gpt-4o' | 'claude-3-5-sonnet' | 'local-llama-3';

export interface ChatRequest {
  message: string;
}

export interface ChatResponse {
  message: string;
  model: ModelProvider;
}
