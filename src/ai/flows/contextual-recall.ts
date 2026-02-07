'use server';

/**
 * @fileOverview Implements the Contextual Recall flow, allowing users to ask vague questions about their memories and receive relevant answers based on context and reasoning.
 *
 * - contextualRecall - A function that handles the contextual recall process.
 * - ContextualRecallInput - The input type for the contextualRecall function.
 * - ContextualRecallOutput - The return type for the contextualRecall function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ContextualRecallInputSchema = z.object({
  query: z.string().describe('The user\'s vague recall query.'),
});
export type ContextualRecallInput = z.infer<typeof ContextualRecallInputSchema>;

const ContextualRecallOutputSchema = z.object({
  answer: z.string().describe('The answer to the user\'s query based on contextual understanding.'),
  confidence: z.number().describe('A confidence score (0-1) indicating the certainty of the answer.'),
  reasoning: z.string().optional().describe('Optional explanation of the reasoning process used to arrive at the answer.'),
});
export type ContextualRecallOutput = z.infer<typeof ContextualRecallOutputSchema>;

export async function contextualRecall(input: ContextualRecallInput): Promise<ContextualRecallOutput> {
  return contextualRecallFlow(input);
}

const contextualRecallPrompt = ai.definePrompt({
  name: 'contextualRecallPrompt',
  input: {schema: ContextualRecallInputSchema},
  output: {schema: ContextualRecallOutputSchema},
  prompt: `You are a personal memory assistant. A user will ask a vague question, and you will use your knowledge of their memories to answer it as best as possible.

Query: {{{query}}}

Provide an answer, a confidence score (0-1), and, if possible, a brief explanation of your reasoning. Be honest about your confidence level and why you chose it. If you are uncertain about the answer, ask clarifying questions.
`,
});

const contextualRecallFlow = ai.defineFlow(
  {
    name: 'contextualRecallFlow',
    inputSchema: ContextualRecallInputSchema,
    outputSchema: ContextualRecallOutputSchema,
  },
  async input => {
    const {output} = await contextualRecallPrompt(input);
    if (!output) {
      return {
        answer: 'I was unable to process your request. Please try again.',
        confidence: 0,
        reasoning: 'The AI model did not return a valid response.'
      };
    }
    return output;
  }
);
