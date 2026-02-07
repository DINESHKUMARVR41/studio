'use server';

/**
 * @fileOverview A flow for validating, parsing, and structuring text into a memory.
 *
 * - processAndStructureText - A function that handles text processing.
 * - ProcessAndStructureTextInput - The input type for the function.
 * - ProcessAndStructureTextOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProcessAndStructureTextInputSchema = z.object({
  text: z.string().describe('The text content to process.'),
  currentDate: z.string().datetime().describe('The current date and time in ISO 8601 format, to use as a reference for relative times like "tomorrow".'),
});

const ProcessAndStructureTextOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the text is a valid, actionable item.'),
  reasoning: z.string().describe('An explanation of why the item is or is not valid. This will be shown to the user.'),
  content: z.string().optional().describe('The core subject of the text, with date/time and reminder phrases removed.'),
  date: z.string().datetime().optional().describe('The extracted date and time in ISO 8601 format. Omitted if not found.'),
  tags: z.array(z.string()).optional().describe('A list of suggested tags.'),
  isReminder: z.boolean().optional().describe('Whether the text implies a future task or reminder.'),
});
export type ProcessAndStructureTextOutput = z.infer<typeof ProcessAndStructureTextOutputSchema>;

// Input for the exported function doesn't need currentDate
const PublicInputSchema = z.object({
    text: z.string().describe('The text content to process.'),
});
export type ProcessAndStructureTextInput = z.infer<typeof PublicInputSchema>;


export async function processAndStructureText(input: ProcessAndStructureTextInput): Promise<ProcessAndStructureTextOutput> {
  return processAndStructureTextFlow({
      ...input,
      currentDate: new Date().toISOString(),
  });
}

const prompt = ai.definePrompt({
  name: 'processAndStructureTextPrompt',
  input: {schema: ProcessAndStructureTextInputSchema},
  output: {schema: ProcessAndStructureTextOutputSchema},
  prompt: `You are an intelligent assistant helping a user process text into a structured memory. Your task is to parse and categorize the user's input. Assume most inputs are valid unless they are completely nonsensical.

The current date and time is: {{{currentDate}}}

Analyze the following text: "{{{text}}}"

1.  **Validate**: First, determine if the text is a valid, actionable item. Extremely vague or nonsensical inputs like "remember that thing" or "asdfghjkl" are invalid.
    - If it is invalid, set 'isValid' to false and provide a 'reasoning' explaining why (e.g., "This reminder is too vague."). Do not return other fields.
    - If it is valid, set 'isValid' to true and provide a 'reasoning' (e.g., "This is a clear reminder.").

2.  **Parse & Extract**: If the text is valid, proceed with extraction:
    -   **Content**: Extract the core subject. Remove all date/time phrases and any leading phrases like "remind me to". If the original text was slightly vague (e.g., "buy groceries"), use the more direct action as content (e.g., "Buy groceries"). Put this cleaned/corrected text in the 'content' field.
    -   **Date**: Identify any specific date and time mentioned. Convert it to a full ISO 8601 format. Put this in the 'date' field. If no date/time is found, omit the field.
    -   **Tags**: Based on the core content, suggest 2-3 relevant tags and put them in the 'tags' array.
    -   **isReminder**: Set 'isReminder' to true if a date was found, otherwise false.

Examples (Current date: 2024-08-01T10:00:00.000Z):
- Valid Text: "remind me to call the doctor tomorrow morning"
  -> Output: { "isValid": true, "reasoning": "This is a clear reminder.", "content": "Call the doctor", "date": "2024-08-02T09:00:00.000Z", "tags": ["health", "appointment"], "isReminder": true }
- Valid Text: "check the oven in 15 minutes"
  -> Output: { "isValid": true, "reasoning": "This is a clear reminder.", "content": "Check the oven", "date": "2024-08-01T10:15:00.000Z", "tags": ["home", "cooking"], "isReminder": true }
- Valid Text: "Pick up milk after work"
  -> Output: { "isValid": true, "reasoning": "This is a clear reminder.", "content": "Pick up milk", "date": "2024-08-01T17:00:00.000Z", "tags": ["shopping", "groceries"], "isReminder": true } (Assume 'after work' means around 5 PM)
- Invalid Text: "follow up"
  -> Output: { "isValid": false, "reasoning": "This reminder is too vague. Please provide more details." }
- Valid Text (no date): "finished the big report"
  -> Output: { "isValid": true, "reasoning": "This is a clear memory.", "content": "Finished the big report", "tags": ["work", "report"], "isReminder": false }
`,
});

const processAndStructureTextFlow = ai.defineFlow(
  {
    name: 'processAndStructureTextFlow',
    inputSchema: ProcessAndStructureTextInputSchema,
    outputSchema: ProcessAndStructureTextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
        return {
            isValid: false,
            reasoning: "Could not process this memory. The AI model failed to respond."
        };
    }
    // Ensure that if it's valid, we at least have content.
    if (output.isValid && !output.content) {
        output.content = input.text;
    }
    return output;
  }
);
