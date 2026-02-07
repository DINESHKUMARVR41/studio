'use server';

/**
 * @fileOverview Flow for accepting images and PDFs (like timetables), performing OCR, and extracting multiple memory nodes.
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
  currentDate: z.string().datetime().describe('The current date and time in ISO 8601 format, to use as a reference for relative dates like "tomorrow".'),
});

const MemoryEventSchema = z.object({
    content: z.string().describe('The core description of the event or task.'),
    date: z.string().datetime().describe('The specific date and time for the event in ISO 8601 format.'),
    tags: z.array(z.string()).describe('A list of 2-3 relevant tags for the event.'),
});

const MultimodalMemoryInputOutputSchema = z.object({
  memories: z.array(MemoryEventSchema).describe('An array of events or tasks extracted from the document.'),
});
export type MultimodalMemoryInputOutput = z.infer<typeof MultimodalMemoryInputOutputSchema>;

// Public input doesn't need currentDate
const PublicInputSchema = z.object({
    fileDataUri: z
    .string()
    .describe(
      "The file as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MultimodalMemoryInputInput = z.infer<typeof PublicInputSchema>;

export async function multimodalMemoryInput(input: MultimodalMemoryInputInput): Promise<MultimodalMemoryInputOutput> {
  return multimodalMemoryInputFlow({
      ...input,
      currentDate: new Date().toISOString(),
  });
}

const multimodalMemoryInputPrompt = ai.definePrompt({
  name: 'multimodalMemoryInputPrompt',
  input: {schema: MultimodalMemoryInputInputSchema},
  output: {schema: MultimodalMemoryInputOutputSchema},
  prompt: `You are an expert at parsing structured documents like timetables, schedules, and lists from images or PDFs. Analyze the provided file and extract all individual events, tasks, or appointments. For each item, determine the specific date and time, and also generate 2-3 relevant tags based on its content. Use the current date as a reference for relative dates like "tomorrow" or "next Monday".

Current Date: {{{currentDate}}}
File: {{media url=fileDataUri}}

Return a list of all extracted memory items, each with its content, a full ISO 8601 date string, and an array of tags. If no events are found, return an empty array.`,
});

const multimodalMemoryInputFlow = ai.defineFlow(
  {
    name: 'multimodalMemoryInputFlow',
    inputSchema: MultimodalMemoryInputInputSchema,
    outputSchema: MultimodalMemoryInputOutputSchema,
  },
  async (input) => {
    const {output} = await multimodalMemoryInputPrompt(input);
    if (output?.memories) {
      return output;
    }
    // Return a valid empty response if the output is not as expected.
    return { memories: [] };
  }
);
