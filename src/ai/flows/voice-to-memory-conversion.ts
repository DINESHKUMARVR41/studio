'use server';

/**
 * @fileOverview Converts voice input to structured memory nodes.
 *
 * - voiceToMemory - A function that transcribes voice input and structures it into memory nodes.
 * - VoiceToMemoryInput - The input type for the voiceToMemory function (audio data URI).
 * - VoiceToMemoryOutput - The return type for the voiceToMemory function (structured memory node).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceToMemoryInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VoiceToMemoryInput = z.infer<typeof VoiceToMemoryInputSchema>;

const VoiceToMemoryOutputSchema = z.object({
  content: z.string().describe('The transcribed content.'),
  tags: z.array(z.string()).describe('A list of suggested tags.'),
});
export type VoiceToMemoryOutput = z.infer<typeof VoiceToMemoryOutputSchema>;

export async function voiceToMemory(input: VoiceToMemoryInput): Promise<VoiceToMemoryOutput> {
  return voiceToMemoryFlow(input);
}

const voiceToMemoryPrompt = ai.definePrompt({
  name: 'voiceToMemoryPrompt',
  input: {schema: VoiceToMemoryInputSchema},
  output: {schema: VoiceToMemoryOutputSchema},
  prompt: `You are an AI assistant that converts voice input into structured memory nodes.

  Transcribe the audio, extract the core message, and suggest a few relevant tags.

  Audio: {{media url=audioDataUri}}

  Return the transcribed content and suggested tags.
  `,
});

const voiceToMemoryFlow = ai.defineFlow(
  {
    name: 'voiceToMemoryFlow',
    inputSchema: VoiceToMemoryInputSchema,
    outputSchema: VoiceToMemoryOutputSchema,
  },
  async input => {
    const {output} = await voiceToMemoryPrompt(input);
    if (!output) {
        throw new Error('AI model failed to transcribe the audio.');
    }
    return output;
  }
);
