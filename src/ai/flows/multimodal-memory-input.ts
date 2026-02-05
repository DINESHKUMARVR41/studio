'use server';

/**
 * @fileOverview Flow for accepting images and PDFs, performing OCR, extracting entities, and creating memory nodes.
 *
 * - multimodalMemoryInput - A function that handles the multimodal memory input process.
 * - MultimodalMemoryInputInput - The input type for the multimodalMemoryInput function.
 * - MultimodalMemoryInputOutput - The return type for the multimodalMemoryInput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MultimodalMemoryInputInputSchema = z.object({
  fileDataUri: z
    .string()
    .describe(
      "The file as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MultimodalMemoryInputInput = z.infer<typeof MultimodalMemoryInputInputSchema>;

const MultimodalMemoryInputOutputSchema = z.object({
  extractedText: z.string().describe('The extracted text from the image or PDF.'),
  entities: z.array(z.string()).describe('The extracted entities from the text.'),
  success: z.boolean().describe('Whether the process was successful.'),
});
export type MultimodalMemoryInputOutput = z.infer<typeof MultimodalMemoryInputOutputSchema>;

export async function multimodalMemoryInput(input: MultimodalMemoryInputInput): Promise<MultimodalMemoryInputOutput> {
  return multimodalMemoryInputFlow(input);
}

const multimodalMemoryInputPrompt = ai.definePrompt({
  name: 'multimodalMemoryInputPrompt',
  input: {schema: MultimodalMemoryInputInputSchema},
  output: {schema: MultimodalMemoryInputOutputSchema},
  prompt: `You are an expert system for extracting information from documents and images.

  Extract all relevant entities from the following text. Entities are dates, events, tasks, and subjects.
  Return extractedText and the extracted entities.

  Document: {{{extractedText}}}
  `,
});

const multimodalMemoryInputFlow = ai.defineFlow(
  {
    name: 'multimodalMemoryInputFlow',
    inputSchema: MultimodalMemoryInputInputSchema,
    outputSchema: MultimodalMemoryInputOutputSchema,
  },
  async input => {
    try {
      const extractedText = await extractText(input.fileDataUri);

      const {output} = await multimodalMemoryInputPrompt({
        ...input,
        extractedText,
      });

      return {
        ...output,
        success: true,
      };
    } catch (e) {
      console.error('Error processing file:', e);
      return {
        extractedText: '',
        entities: [],
        success: false,
      };
    }
  }
);

async function extractText(fileDataUri: string): Promise<string> {
  // Simulate OCR and text extraction.
  // Replace this with actual OCR and text extraction logic.
  // For demonstration purposes, just return a placeholder text.
  return "This is a placeholder for the extracted text from the image or PDF.";
}
