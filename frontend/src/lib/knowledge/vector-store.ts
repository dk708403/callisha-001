import { OpenAI } from 'openai';
import { createClient } from '@supabase/supabase-js';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY! // Use service key for vector ops
);

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts,
  });

  return response.data.map(item => item.embedding);
}

export async function storeChunks(
  fileId: string,
  agentId: string,
  chunks: { text: string; metadata: any }[]
) {
  // Process in batches of 100 for scalability
  const batchSize = 100;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    const embeddings = await generateEmbeddings(batch.map(c => c.text));

    const records = batch.map((chunk, index) => ({
      file_id: fileId,
      agent_id: agentId,
      content: chunk.text,
      embedding: embeddings[index],
      metadata: chunk.metadata,
    }));

    const { error } = await supabase.from('knowledge_chunks').insert(records);
    if (error) throw error;
  }
}

export async function searchKnowledge(agentId: string, query: string, limit: number = 5) {
  const [queryEmbedding] = await generateEmbeddings([query]);

  const { data, error } = await supabase.rpc('match_knowledge_chunks', {
    query_embedding: queryEmbedding,
    match_threshold: 0.5,
    match_count: limit,
    p_agent_id: agentId,
  });

  if (error) throw error;
  return data;
}
