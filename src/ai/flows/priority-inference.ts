'use server';
/**
 * @fileOverview A priority inference AI agent.
 *
 * - inferPriority - A function that handles the priority inference process.
 * - PriorityInferenceInput - The input type for the inferPriority function.
 * - PriorityInferenceOutput - The return type for the inferPriority function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PriorityInferenceInputSchema = z.object({
  schedule: z
    .string()
    .describe(
      'A description of the user schedule including events, tasks, and deadlines.'
    ),
  preparationTime: z
    .string()
    .describe('An estimate of the preparation time needed for each task.'),
});
export type PriorityInferenceInput = z.infer<typeof PriorityInferenceInputSchema>;

const PriorityInferenceOutputSchema = z.object({
  prioritySuggestion: z
    .string()
    .describe(
      'A suggestion for task prioritization based on schedule density and preparation time.'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the priority suggestion, including schedule density and preparation time considerations.'
    ),
});
export type PriorityInferenceOutput = z.infer<typeof PriorityInferenceOutputSchema>;

export async function inferPriority(input: PriorityInferenceInput): Promise<PriorityInferenceOutput> {
  return inferPriorityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'priorityInferencePrompt',
  input: {schema: PriorityInferenceInputSchema},
  output: {schema: PriorityInferenceOutputSchema},
  prompt: `You are an expert in time management and productivity. Analyze the user's schedule and preparation time estimates to suggest a task prioritization strategy that reduces cognitive load.

  Schedule: {{{schedule}}}
  Preparation Time Estimates: {{{preparationTime}}}

  Consider schedule density, task dependencies, and preparation time when making your suggestion. Provide a clear explanation of your reasoning.

  Ensure the response is calm, assistive and non-authoritative. Avoid making any medical or psychological claims. Focus on time management and cognitive load reduction.

  Output the priority suggestion and the detailed reasoning behind it.
  `,
});

const inferPriorityFlow = ai.defineFlow(
  {
    name: 'inferPriorityFlow',
    inputSchema: PriorityInferenceInputSchema,
    outputSchema: PriorityInferenceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error('AI model failed to generate a priority suggestion.');
    }
    return output;
  }
);
