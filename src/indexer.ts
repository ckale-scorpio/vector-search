import fs from "node:fs/promises";

import { openai, OpenAIEmbedding } from "@llamaindex/openai";
import {
  Document,
  MetadataMode,
  NodeWithScore,
  Settings,
  SimpleVectorStore,
  VectorStoreIndex,
} from "llamaindex";


import dotenv from 'dotenv';
import { storageContextFromDefaults } from "llamaindex/storage";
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

async function checkDirectoryExists(directoryPath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(directoryPath);
    return stats.isFile() || stats.isDirectory()
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      // 'ENOENT' means the file or directory does not exist
      return false;
    }
    // Re-throw other errors
    throw error;
  }
}

async function main() {

  // Load essay from abramov.txt in Node
  const path = "node_modules/llamaindex/examples/abramov.txt";

  const essay = await fs.readFile(path, "utf-8");

  // Create Document object with essay
  const document = new Document({ text: essay, id_: path });



  if (!await checkDirectoryExists("./vector_db")) {
    console.log("building new vector index")
    const vectorStore = await SimpleVectorStore.fromPersistDir("./vector_db")
    vectorStore.storesText = true
    vectorStore.toDict


    const storageContext = await storageContextFromDefaults({
      persistDir: "./vector_db",
      vectorStore: vectorStore,
    });

    console.log(storageContext.vectorStores)

    await VectorStoreIndex.fromDocuments([document], {
      storageContext,
    })


    // Split text and create embeddings. Store them in a VectorStoreIndex

    return
  }


  const vectorStore = await SimpleVectorStore.fromPersistDir("./vector_db")
  vectorStore.storesText = true


  const index = await VectorStoreIndex.fromVectorStore(vectorStore)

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