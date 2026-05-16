import { OpenAI } from 'openai';
import { searchKnowledge } from './vector-store';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are an AI voice assistant for a business.

Only answer using the provided business knowledge context.

If the information is unavailable, politely say:
'I could not find that information.'

Never invent details.
Never hallucinate pricing, timings, or appointments.`;

export async function generateRAGResponse(agentId: string, question: string) {
  // 1. Retrieve relevant chunks
  const contextChunks = await searchKnowledge(agentId, question);
  
  if (!contextChunks || contextChunks.length === 0) {
    return {
      answer: "I could not find that information in our records.",
      sources: []
    };
  }

  const contextText = contextChunks
    .map((c: any) => c.content)
    .join('\n\n---\n\n');

  // 2. Generate answer
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Context:\n${contextText}\n\nQuestion: ${question}` },
    ],
    temperature: 0, // Low temperature for factual consistency
  });

  return {
    answer: response.choices[0].message.content,
    sources: contextChunks.map((c: any) => ({
      text: c.content,
      metadata: c.metadata,
      similarity: c.similarity
    })),
    confidence: contextChunks[0]?.similarity || 0
  };
}
