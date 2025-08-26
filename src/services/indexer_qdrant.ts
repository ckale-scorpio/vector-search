import fs from "node:fs/promises";

import { openai, OpenAIEmbedding } from "@llamaindex/openai";
import {
  Document,
  MetadataMode,
  NodeWithScore,
  Settings,
  VectorStoreIndex,
} from "llamaindex";


import dotenv from 'dotenv';
import { storageContextFromDefaults } from "llamaindex/storage";

import { QdrantVectorStore } from '@llamaindex/qdrant';

dotenv.config();


Settings.llm = openai({
  apiKey: process.env.OPENAI_API_KEY,
  model: "gpt-4o",
});

// Update Embed Model to huggingface
Settings.embedModel = new OpenAIEmbedding({
  model: "text-embedding-3-small",
  apiKey: process.env.OPENAI_API_KEY,
});



async function main() {

  // Load essay from abramov.txt in Node
  const path = "node_modules/llamaindex/examples/abramov.txt";

  const essay = await fs.readFile(path, "utf-8");

  // Create Document object with essay
  const document = new Document({ text: essay, id_: path });

  // initialize qdrant vector store
const vectorStore = new QdrantVectorStore({
  url: "http://localhost:6333",
});

const storageContext = await storageContextFromDefaults({
  vectorStore: vectorStore,
});

  
  const index = await VectorStoreIndex.fromDocuments([document], storageContext)
  


  // const queryEngine = index.asQueryEngine()

  console.log(index.vectorStores)

  const retriever = index.asRetriever()
  const nodes = await retriever.retrieve("What did the author do in the zoo in Prague?")

/*
  const { message, sourceNodes } = await queryEngine.query({
    query: "What did the author do in the zoo in Prague?",
  });

  // Output response with sources
  console.log(message.content);
  */

  if (nodes) {
    nodes.forEach((source: NodeWithScore, index: number) => {
      console.log(
        `\n${index}: Score: ${source.score} - ${source.node.getContent(MetadataMode.NONE).substring(0, 50)}...\n`,
      );
    });
  }
}

main().catch(console.error);