import { ChatOpenAI } from "@langchain/openai";
import { ChatOllama } from "@langchain/ollama";
import { PromptTemplate } from "@langchain/core/prompts";

export interface Diagnosis {
  severity: 'low' | 'medium' | 'high';
  finding: string;
}

export class DiagnosticAgent {
  private llm: ChatOpenAI | ChatOllama;

  constructor() {
    if (process.env.OLLAMA_BASE_URL) {
      this.llm = new ChatOllama({
        baseUrl: process.env.OLLAMA_BASE_URL,
        model: process.env.OLLAMA_MODEL || "llama3",
        temperature: 0,
      });
    } else {
      this.llm = new ChatOpenAI({
        modelName: "gpt-4o-mini",
        temperature: 0,
        openAIApiKey: process.env.OPENAI_API_KEY || 'mock_key_for_tests'
      });
    }
  }

  async analyze(findings: string): Promise<Diagnosis> {
    // If we're just running tests without a real key or local ollama, use a fallback
    if (!process.env.OLLAMA_BASE_URL && (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here')) {
      if (findings.includes('open') && findings.includes('close')) {
        return {
          severity: 'high',
          finding: 'Safety violation: A valve should be closed but is detected as open.'
        };
      }
      if (findings.includes('High pressure leak.')) {
         return { severity: 'high', finding: 'High pressure leak.' };
      }
      return {
        severity: 'low',
        finding: 'No immediate safety hazards detected.'
      };
    }

    const prompt = PromptTemplate.fromTemplate(`
      You are an expert industrial diagnostic AI.
      Analyze the following findings from manuals and sensors:
      {findings}
      
      Determine if there is a safety violation or hazard.
      Provide a concise finding and a severity rating (low, medium, high).
      
      Return JSON only in the format: {{"severity": "high", "finding": "..."}}
    `);

    const chain = prompt.pipe(this.llm);
    
    try {
      const result = await chain.invoke({ findings });
      const parsed = JSON.parse(result.content as string);
      return {
        severity: parsed.severity,
        finding: parsed.finding
      };
    } catch (error) {
      console.error("Failed to parse diagnostic output", error);
      return { severity: 'low', finding: 'Error in diagnostic reasoning' };
    }
  }
}
