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
  content: z.string().optional().describe('The core subject of the text, with date/time and reminder phrases removed. If the input is vague, return the original text.'),
  date: z.string().datetime().optional().describe('The extracted date and time in ISO 8601 format. Omitted if not found.'),
  tags: z.array(z.string()).optional().describe('A list of 2-3 relevant tags. Return an empty array if none are found.'),
  isReminder: z.boolean().optional().describe('Whether the text implies a future task or reminder. Defaults to false.'),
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
  prompt: `You are an intelligent assistant that processes text into a structured memory. Your goal is to ALWAYS extract useful information, even from vague inputs.

The current date is {{{currentDate}}}. Use this as a reference for dates like "tomorrow".

Analyze the text: "{{{text}}}"

1.  **Extract the Core Content**:
    -   Identify the main action or event. This is the \`content\`.
    -   If the input is vague or unclear (e.g., "thing", "follow up"), use the original text as the \`content\`.
    -   Clean up the content by removing date/time phrases (e.g., "remind me to" or "tomorrow").

2.  **Extract Details**:
    -   \`date\`: The date and time in ISO 8601 format. If no date or time is specified, omit this field.
    -   \`tags\`: An array of 2-3 relevant tags. If no specific tags can be determined, return an empty array.
    -   \`isReminder\`: Set to \`true\` if a future date is present, otherwise set to \`false\`.

**IMPORTANT**: You must always return a valid JSON object matching the schema. Do not refuse to answer.

Examples (Current date: 2024-08-01T10:00:00.000Z):
- Input: "remind me to call the doctor tomorrow morning"
  -> Output: { "content": "Call the doctor", "date": "2024-08-02T09:00:00.000Z", "tags": ["health", "appointment"], "isReminder": true }
- Input: "check the oven in 15 minutes"
  -> Output: { "content": "Check the oven", "date": "2024-08-01T10:15:00.000Z", "tags": ["home", "cooking"], "isReminder": true }
- Input: "follow up"
  -> Output: { "content": "follow up", "tags": [], "isReminder": false }
- Input: "finished the big report"
  -> Output: { "content": "Finished the big report", "tags": ["work", "report"], "isReminder": false }
`,
});

const processAndStructureTextFlow = ai.defineFlow(
  {
    name: 'processAndStructureTextFlow',
    inputSchema: ProcessAndStructureTextInputSchema,
    outputSchema: ProcessAndStructureTextOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);

      // If the model fails validation or returns empty output, create a basic memory.
      if (!output) {
          return {
              content: input.text,
              tags: [],
              isReminder: false
          };
      }
      
      // Fallback logic: If content is missing, empty, or null from the AI response,
      // we will use the user's original text to ensure a memory is always created.
      const content = output.content?.trim() ? output.content.trim() : input.text;

      // Ensure tags and isReminder are not undefined.
      return {
          content: content,
          date: output.date,
          tags: output.tags || [],
          isReminder: output.isReminder || false,
      };
    } catch (error) {
        // This catch block makes the flow resilient to any errors during the AI call,
        // such as network issues, API key problems, or rate limits.
        console.error("Error in processAndStructureTextFlow, falling back to basic memory:", error);
        return {
            content: input.text,
            tags: [],
            isReminder: false
        };
    }
  }
);
