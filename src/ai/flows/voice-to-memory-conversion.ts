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
      'Audio data as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
});
export type VoiceToMemoryInput = z.infer<typeof VoiceToMemoryInputSchema>;

const VoiceToMemoryOutputSchema = z.object({
  structuredMemory: z
    .string()
    .describe('A structured representation of the transcribed voice input as a memory node.'),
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

  Transcribe the following audio input and structure it into a memory node with relevant entities like dates, events, tasks, and subjects.

  Audio: {{media url=audioDataUri}}

  Return the structured memory node as a string.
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
    return output!;
  }
);
