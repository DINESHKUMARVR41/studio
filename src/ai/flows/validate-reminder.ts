'use server';

/**
 * @fileOverview A flow for validating if a given text is an actionable reminder.
 *
 * - validateReminder - A function that analyzes text to see if it's a valid reminder.
 * - ValidateReminderInput - The input type for the validateReminder function.
 * - ValidateReminderOutput - The return type for the validateReminder function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateReminderInputSchema = z.object({
  text: z.string().describe('The text content to validate as a reminder.'),
});
export type ValidateReminderInput = z.infer<typeof ValidateReminderInputSchema>;

const ValidateReminderOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the text is a valid, actionable reminder.'),
  reasoning: z.string().describe('An explanation of why the reminder is or is not valid. This will be shown to the user.'),
  correctedText: z.string().optional().describe('A suggested, more specific version of the reminder text if it was too vague.'),
});
export type ValidateReminderOutput = z.infer<typeof ValidateReminderOutputSchema>;

export async function validateReminder(input: ValidateReminderInput): Promise<ValidateReminderOutput> {
  return validateReminderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validateReminderPrompt',
  input: {schema: ValidateReminderInputSchema},
  output: {schema: ValidateReminderOutputSchema},
  prompt: `You are an intelligent assistant helping a user validate their reminders. Your task is to analyze the user's input text and determine if it's an actionable and specific reminder.

A valid reminder should be clear and not too vague.
- GOOD: "Call the doctor tomorrow morning", "Pick up dry cleaning on Friday at 5pm", "Finish the report by Wednesday"
- BAD: "remember to do that thing", "follow up", "shopping"

Your task:
1. Analyze the following text: "{{{text}}}"
2. Determine if it's a valid, actionable reminder. Set 'isValid' to true or false.
3. Provide a concise 'reasoning' for your decision. If it's invalid, explain why (e.g., "This reminder is too vague. Please provide more details."). If it's valid, provide a confirmation (e.g., "This is a clear reminder.").
4. If the reminder is slightly vague but understandable, suggest a 'correctedText' to make it more specific (e.g., for "buy groceries", suggest "Buy groceries today").
`,
});

const validateReminderFlow = ai.defineFlow(
  {
    name: 'validateReminderFlow',
    inputSchema: ValidateReminderInputSchema,
    outputSchema: ValidateReminderOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
        return {
            isValid: false,
            reasoning: "Could not determine if this is a valid reminder."
        };
    }
    return output;
  }
);
