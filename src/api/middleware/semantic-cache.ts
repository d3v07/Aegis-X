export class SemanticCache {
  private threshold: number;
  // Mocking an in-memory vector database (e.g. Redis, Pinecone)
  private cache: Map<string, { vector: number[]; response: string }>;

  constructor(threshold: number = 0.85) {
    this.threshold = threshold;
    this.cache = new Map();
  }

  // Mock embedding function: converts text to a simple vector based on char codes
  // In reality, this would call an embedding model like text-embedding-3-small
  private async embed(text: string): Promise<number[]> {
    const vector = new Array(256).fill(0);
    const normalized = text.toLowerCase();
    for (let i = 0; i < normalized.length; i++) {
      const charCode = normalized.charCodeAt(i) % 256;
      vector[charCode] += 1;
    }
    // Normalize vector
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
    const vector = await this.embed(query);
    // Use query as ID for this mock implementation
    this.cache.set(query, { vector, response });
  }
}
