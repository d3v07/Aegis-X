import { Pinecone } from '@pinecone-database/pinecone';
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { OllamaEmbeddings } from "@langchain/ollama";

export class SemanticCache {
  private threshold: number;
  private cache: Map<string, { vector: number[]; response: string }>;
  private pinecone?: Pinecone;
  private embeddings?: GoogleGenerativeAIEmbeddings | OllamaEmbeddings;

  constructor(threshold: number = 0.85) {
    this.threshold = threshold;
    this.cache = new Map();
    
    if (process.env.OLLAMA_BASE_URL) {
      this.embeddings = new OllamaEmbeddings({
        baseUrl: process.env.OLLAMA_BASE_URL,
        model: process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text",
      });
    } else if (process.env.GEMINI_API_KEY) {
      this.embeddings = new GoogleGenerativeAIEmbeddings({
        apiKey: process.env.GEMINI_API_KEY
      });
    }

    if (process.env.PINECONE_API_KEY) {
      this.pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
    }
  }

  private async embed(text: string): Promise<number[]> {
    if (this.embeddings) {
      return await this.embeddings.embedQuery(text);
    }
    
    const vector = new Array(256).fill(0);
    const normalized = text.toLowerCase();
    for (let i = 0; i < normalized.length; i++) {
      const charCode = normalized.charCodeAt(i) % 256;
      vector[charCode] += 1;
    }
    const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
    return magnitude === 0 ? vector : vector.map(v => v / magnitude);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    let dotProduct = 0;
    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
    }
    return dotProduct;
  }

  async get(query: string): Promise<string | null> {
    if (this.pinecone && process.env.PINECONE_INDEX) {
      const queryVector = await this.embed(query);
      const index = this.pinecone.Index(process.env.PINECONE_INDEX);
      const results = await index.query({
        vector: queryVector,
        topK: 1,
        includeMetadata: true
      });
      
      if (results.matches && results.matches.length > 0) {
        const bestMatch = results.matches[0];
        if (bestMatch.score !== undefined && bestMatch.score >= this.threshold) {
          return bestMatch.metadata?.response as string;
        }
      }
      return null;
    }

    const queryVector = await this.embed(query);
    let bestMatch: string | null = null;
    let highestSimilarity = 0;

    for (const data of this.cache.values()) {
      const similarity = this.cosineSimilarity(queryVector, data.vector);
      if (similarity > highestSimilarity) {
        highestSimilarity = similarity;
        bestMatch = data.response;
      }
    }

    if (highestSimilarity >= this.threshold) {
      return bestMatch;
    }

    return null;
  }

  async set(query: string, response: string): Promise<void> {
    if (this.pinecone && process.env.PINECONE_INDEX) {
      const vector = await this.embed(query);
      const index = this.pinecone.Index(process.env.PINECONE_INDEX);
      await index.upsert({
        records: [{
          id: Buffer.from(query).toString('base64'),
          values: vector,
          metadata: { query, response }
        }]
      });
      return;
    }

    const vector = await this.embed(query);
    this.cache.set(query, { vector, response });
  }
}
