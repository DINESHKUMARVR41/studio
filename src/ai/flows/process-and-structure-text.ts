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
  prompt: `You are an intelligent assistant that processes text into a structured memory.
The current date is {{{currentDate}}}. Use this as a reference for dates like "tomorrow".

Analyze the text: "{{{text}}}"

1.  **Is it a valid memory?**
    - If the text is valid (e.g., "call mom", "buy milk"), set \`isValid\` to \`true\`.
    - If the text is too vague or nonsensical (e.g., "thing", "asdf"), set \`isValid\` to \`false\`.
    - Provide a brief \`reasoning\` for your decision.

2.  **If valid, extract details:**
    -   \`content\`: The core action or event (e.g., "Call mom", "Buy milk").
    -   \`date\`: The date and time in ISO 8601 format. If not specified, omit this field.
    -   \`tags\`: An array of 2-3 relevant tags.
    -   \`isReminder\`: Set to \`true\` if a future date is present, otherwise \`false\`.

**IMPORTANT**: Always return all fields in the schema. For invalid inputs, return the other fields with default or empty values, for example, content as an empty string, tags as an empty array, and isReminder as false.

Examples (Current date: 2024-08-01T10:00:00.000Z):
- Input: "remind me to call the doctor tomorrow morning"
  -> Output: { "isValid": true, "reasoning": "This is a clear reminder.", "content": "Call the doctor", "date": "2024-08-02T09:00:00.000Z", "tags": ["health", "appointment"], "isReminder": true }
- Input: "check the oven in 15 minutes"
  -> Output: { "isValid": true, "reasoning": "This is a clear reminder.", "content": "Check the oven", "date": "2024-08-01T10:15:00.000Z", "tags": ["home", "cooking"], "isReminder": true }
- Input: "follow up"
  -> Output: { "isValid": false, "reasoning": "This reminder is too vague. Please provide more details.", "content": "", "tags": [], "isReminder": false }
- Input: "finished the big report"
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
    let output: ProcessAndStructureTextOutput | null = null;
    try {
        const result = await prompt(input);
        output = result.output;
    } catch (e) {
        console.error("Error calling prompt in processAndStructureTextFlow", e);
        // Fall through to the !output check below, which will handle this case.
    }
    
    if (!output) {
        return {
            isValid: false,
            reasoning: "Could not process this memory. The AI model failed to respond or the response was invalid.",
            content: "",
            tags: [],
            isReminder: false
        };
    }

    // Ensure that if it's valid, we at least have content.
    if (output.isValid && !output.content) {
        output.content = input.text;
    }
    return output;
  }
);
