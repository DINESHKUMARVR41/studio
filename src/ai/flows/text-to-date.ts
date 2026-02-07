'use server';

/**
 * @fileOverview A flow for parsing dates and times from natural language.
 *
 * - textToDate - A function that handles the date extraction process.
 * - TextToDateInput - The input type for the textToDate function.
 * - TextToDateOutput - The return type for the textToDate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TextToDateInputSchema = z.object({
  text: z.string().describe('The text content to analyze for a date.'),
  currentDate: z.string().datetime().describe('The current date and time in ISO 8601 format, to use as a reference for relative times like "tomorrow".'),
});

const TextToDateOutputSchema = z.object({
  date: z.string().datetime().optional().describe('The extracted date and time in ISO 8601 format. If no specific date or time is found, this should be omitted.'),
  content: z.string().describe('The core subject of the text, with any date, time, or reminder-related phrases (like "remind me to") removed.'),
});
export type TextToDateOutput = z.infer<typeof TextToDateOutputSchema>;

// Input for the exported function doesn't need currentDate
const PublicInputSchema = z.object({
    text: z.string().describe('The text content to analyze for a date.'),
});
export type TextToDateInput = z.infer<typeof PublicInputSchema>;


export async function textToDate(input: TextToDateInput): Promise<TextToDateOutput> {
  return textToDateFlow({
      ...input,
      currentDate: new Date().toISOString(),
  });
}

const prompt = ai.definePrompt({
  name: 'textToDatePrompt',
  input: {schema: TextToDateInputSchema},
  output: {schema: TextToDateOutputSchema},
  prompt: `You are an expert at parsing dates and times from natural language. Analyze the following text.

The current date and time is: {{{currentDate}}}

Your task is to:
1. Identify any specific date and time mentioned in the text (e.g., "tomorrow at 5pm", "next Tuesday", "on June 5th", "in 15 minutes").
2. If a date/time is found, convert it to a full ISO 8601 format string and put it in the 'date' field. If no date/time is found, omit the 'date' field.
3. Extract the core subject of the text. Remove all date/time phrases and any leading phrases like "remind me to", "add a task", etc. Put this cleaned text in the 'content' field.

Examples (Current date: 2024-08-01T10:00:00.000Z):
- Text: "remind me to call the doctor tomorrow" -> Output: { "date": "2024-08-02T09:00:00.000Z", "content": "Call the doctor" } (Assume a reasonable time like 9am if not specified)
- Text: "remind me to check the oven in 10 minutes" -> Output: { "date": "2024-08-01T10:10:00.000Z", "content": "Check the oven" }
- Text: "Dentist appointment on August 15th at 2:30 PM" -> Output: { "date": "2024-08-15T14:30:00.000Z", "content": "Dentist appointment" }
- Text: "buy groceries this weekend" -> Output: { "date": "2024-08-03T12:00:00.000Z", "content": "Buy groceries" } (Assume Saturday noon)
- Text: "finish the report" -> Output: { "content": "Finish the report" } (No date specified)

Text to analyze:
"{{{text}}}"
`,
});

const textToDateFlow = ai.defineFlow(
  {
    name: 'textToDateFlow',
    inputSchema: TextToDateInputSchema,
    outputSchema: TextToDateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      return {
        content: input.text
      }
    }
    return output;
  }
);
