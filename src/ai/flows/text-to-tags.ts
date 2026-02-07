'use server';

/**
 * @fileOverview Extracts tags from a given text.
 *
 * - textToTags - A function that suggests tags for a piece of text.
 * - TextToTagsInput - The input type for the textToTags function.
 * - TextToTagsOutput - The return type for the textToTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TextToTagsInputSchema = z.object({
  text: z.string().describe('The text content to analyze.'),
});
export type TextToTagsInput = z.infer<typeof TextToTagsInputSchema>;

const TextToTagsOutputSchema = z.object({
  tags: z.array(z.string()).describe('A list of suggested tags.'),
});
export type TextToTagsOutput = z.infer<typeof TextToTagsOutputSchema>;

export async function textToTags(input: TextToTagsInput): Promise<TextToTagsOutput> {
  return textToTagsFlow(input);
}

const textToTagsPrompt = ai.definePrompt({
  name: 'textToTagsPrompt',
  input: {schema: TextToTagsInputSchema},
  output: {schema: TextToTagsOutputSchema},
  prompt: `You are an AI assistant that structures information. Analyze the following text and suggest a few relevant tags (no more than 3-4) that categorize the content.
  
  Text: {{{text}}}

  Return the suggested tags.
  `,
});

const textToTagsFlow = ai.defineFlow(
  {
    name: 'textToTagsFlow',
    inputSchema: TextToTagsInputSchema,
    outputSchema: TextToTagsOutputSchema,
  },
  async input => {
    const {output} = await textToTagsPrompt(input);
    if (!output) {
      return { tags: [] };
    }
    return output;
  }
);
