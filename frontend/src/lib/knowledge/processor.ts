import pdf from 'pdf-parse';
import { convert } from 'html-to-text';

export interface Chunk {
  text: string;
  metadata: {
    pageNumber?: number;
    source: string;
    [key: string]: any;
  };
}

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const data = await pdf(buffer);
  return data.text;
}

export async function extractTextFromUrl(url: string): Promise<string> {
  const response = await fetch(url);
  const html = await response.text();
  
  const text = convert(html, {
    wordwrap: 130,
    selectors: [
      { selector: 'a', options: { ignoreHref: true } },
      { selector: 'img', format: 'skip' },
      { selector: 'nav', format: 'skip' },
      { selector: 'footer', format: 'skip' },
      { selector: 'header', format: 'skip' },
      { selector: 'script', format: 'skip' },
      { selector: 'style', format: 'skip' },
    ]
  });

  return text;
}

export function cleanText(text: string): string {
  return text
    .replace(/\n\s*\n/g, '\n') // Remove multiple empty lines
    .replace(/[ \t]+/g, ' ')   // Remove multiple spaces
    .trim();
}

export function chunkText(text: string, source: string, chunkSize: number = 800, chunkOverlap: number = 100): Chunk[] {
  const chunks: Chunk[] = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + chunkSize;
    
    // Try to find a good breaking point (period, newline, or space)
    if (endIndex < text.length) {
      const searchRange = text.substring(endIndex - 50, endIndex + 50);
      const breakIndex = searchRange.lastIndexOf('.') !== -1 
        ? searchRange.lastIndexOf('.') + (endIndex - 50) + 1
        : searchRange.lastIndexOf('\n') !== -1
        ? searchRange.lastIndexOf('\n') + (endIndex - 50) + 1
        : endIndex;
      
      endIndex = breakIndex;
    }

    const chunkText = text.substring(startIndex, endIndex).trim();
    if (chunkText.length > 50) { // Avoid tiny chunks
      chunks.push({
        text: chunkText,
        metadata: { source }
      });
    }

    startIndex = endIndex - chunkOverlap;
  }

  return chunks;
}
