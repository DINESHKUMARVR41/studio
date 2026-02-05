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
  content: z.string().describe('A concise summary of the document content.'),
  tags: z.array(z.string()).describe('A list of extracted entities or tags.'),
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
  prompt: `You are an expert system for extracting information from documents and images. Analyze the provided file. Extract the core summary of its content and a list of relevant tags or entities.
File: {{media url=fileDataUri}}`,
});

const multimodalMemoryInputFlow = ai.defineFlow(
  {
    name: 'multimodalMemoryInputFlow',
    inputSchema: MultimodalMemoryInputInputSchema,
    outputSchema: MultimodalMemoryInputOutputSchema,
  },
  async (input) => {
    try {
      const {output} = await multimodalMemoryInputPrompt(input);

      return {
        ...output!,
        success: true,
      };
    } catch (e) {
      console.error('Error processing file:', e);
      return {
        content: '',
        tags: [],
        success: false,
      };
    }
  }
);
