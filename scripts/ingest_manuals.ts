import fs from 'fs';
import path from 'path';
import pdf from 'pdf-parse';
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { OllamaEmbeddings } from "@langchain/ollama";
import { Pinecone } from '@pinecone-database/pinecone';

async function ingestManuals(directory: string) {
  const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });
  const index = pc.Index(process.env.PINECONE_INDEX!);
  
  let embeddings;
  if (process.env.OLLAMA_BASE_URL) {
    embeddings = new OllamaEmbeddings({
      baseUrl: process.env.OLLAMA_BASE_URL,
      model: process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text",
    });
  } else {
    embeddings = new GoogleGenerativeAIEmbeddings({ apiKey: process.env.GEMINI_API_KEY });
  }

  const files = fs.readdirSync(directory).filter(f => f.endsWith('.pdf'));

  for (const file of files) {
    console.log(`Processing ${file}...`);
    const dataBuffer = fs.readFileSync(path.join(directory, file));
    const data = await pdf(dataBuffer);
    
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    const chunks = await splitter.splitText(data.text);
    const vectors = [];

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await embeddings.embedQuery(chunks[i]);
      vectors.push({
        id: `${file}-chunk-${i}`,
        values: embedding,
        metadata: {
          source: file,
          content: chunks[i],
          type: 'manual'
        }
      });
    }

    // Batch upsert to Pinecone
    await index.upsert({ records: vectors });
    console.log(`Successfully ingested ${chunks.length} chunks from ${file}.`);
  }
}

// Placeholder for CLI invocation
if (require.main === module) {
  const dir = process.argv[2] || './docs';
  if (process.env.PINECONE_API_KEY && process.env.OPENAI_API_KEY) {
    ingestManuals(dir).catch(console.error);
  } else {
    console.log("Skipping ingestion: Missing API keys.");
  }
}
