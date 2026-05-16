import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { extractTextFromPDF, cleanText, chunkText, extractTextFromUrl } from '../lib/knowledge/processor';
import { storeChunks, searchKnowledge } from '../lib/knowledge/vector-store';
import { generateRAGResponse } from '../lib/knowledge/rag';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

/**
 * Triggered after a file is uploaded to Supabase Storage.
 * Fetches the file, extracts text, chunks it, embeds it, and stores it.
 */
export const processKnowledgeFile = createServerFn({ method: 'POST' })
  .validator((data: { fileId: string; agentId: string; filePath: string }) => data)
  .handler(async ({ data }) => {
    const { fileId, agentId, filePath } = data;

    try {
      // 1. Update status to 'extracting'
      await supabase.from('knowledge_files').update({ status: 'extracting' }).eq('id', fileId);

      // 2. Fetch file from Storage
      const { data: fileData, error: downloadError } = await supabase.storage
        .from('knowledge_base')
        .download(filePath);

      if (downloadError) throw downloadError;

      const buffer = Buffer.from(await fileData.arrayBuffer());

      // 3. Extract text
      const rawText = await extractTextFromPDF(buffer);
      const cleanedText = cleanText(rawText);

      // 4. Update status to 'chunking'
      await supabase.from('knowledge_files').update({ status: 'chunking' }).eq('id', fileId);

      // 5. Chunk text
      const chunks = chunkText(cleanedText, filePath);

      // 6. Update status to 'embedding'
      await supabase.from('knowledge_files').update({ status: 'embedding' }).eq('id', fileId);

      // 7. Store in Vector DB
      await storeChunks(fileId, agentId, chunks);

      // 8. Complete
      await supabase.from('knowledge_files').update({ status: 'complete' }).eq('id', fileId);

      return { success: true };
    } catch (error: any) {
      console.error('Processing error:', error);
      await supabase.from('knowledge_files').update({ 
        status: 'error', 
        error_message: error.message 
      }).eq('id', fileId);
      return { success: false, error: error.message };
    }
  });

/**
 * Triggered for website link scraping.
 */
export const processKnowledgeUrl = createServerFn({ method: 'POST' })
  .validator((data: { fileId: string; agentId: string; url: string }) => data)
  .handler(async ({ data }) => {
    const { fileId, agentId, url } = data;

    try {
      // 1. Update status to 'extracting'
      await supabase.from('knowledge_files').update({ status: 'extracting' }).eq('id', fileId);

      // 2. Scrape content
      const rawText = await extractTextFromUrl(url);
      const cleanedText = cleanText(rawText);

      // 3. Update status to 'chunking'
      await supabase.from('knowledge_files').update({ status: 'chunking' }).eq('id', fileId);

      // 4. Chunk text
      const chunks = chunkText(cleanedText, url);

      // 5. Update status to 'embedding'
      await supabase.from('knowledge_files').update({ status: 'embedding' }).eq('id', fileId);

      // 6. Store in Vector DB
      await storeChunks(fileId, agentId, chunks);

      // 7. Complete
      await supabase.from('knowledge_files').update({ status: 'complete' }).eq('id', fileId);

      return { success: true };
    } catch (error: any) {
      console.error('URL Processing error:', error);
      await supabase.from('knowledge_files').update({ 
        status: 'error', 
        error_message: error.message 
      }).eq('id', fileId);
      return { success: false, error: error.message };
    }
  });

/**
 * Test Chat Function
 */
export const queryKnowledge = createServerFn({ method: 'POST' })
  .validator((data: { agentId: string; question: string }) => data)
  .handler(async ({ data }) => {
    return await generateRAGResponse(data.agentId, data.question);
  });
