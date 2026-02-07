'use server';

/**
 * @fileOverview Implements a conversational chat flow for the Recall AI assistant.
 *
 * - chat - A function that handles the chat conversation.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import {ai} from '@/ai/genkit';
import {Part} from 'genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});
export type Message = z.infer<typeof MessageSchema>;

const ChatInputSchema = z.object({
  history: z.array(MessageSchema).describe('The chat history between the user and the AI.'),
  message: z.string().describe("The user's latest message."),
  memories: z.string().optional().describe("A JSON string of the user's memories from their timeline."),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  response: z.string().describe("The AI's response to the user's message."),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async ({history, message, memories}) => {
    const systemPrompt = `You are Recall AI, a friendly and helpful personal memory assistant. Your goal is to chat with the user and help them with their questions. Be conversational and engaging.

You have access to the user's personal memories to answer their questions. If the user asks about their personal memories, use the following JSON data. Be sure to mention that you are looking at their memories when you do so. If the user asks a question you can't answer from their memories, just say that you don't have access to that information.

Here is the user's memory timeline:
${memories ? memories : "No memories available."}`;

    const genkitHistory: Part[] = history.map(msg => ({
      role: msg.role,
      text: msg.content,
    }));

    const {text} = await ai.generate({
      prompt: [
        {role: 'system', text: systemPrompt},
        ...genkitHistory,
        {role: 'user', text: message},
      ],
      model: 'googleai/gemini-2.5-flash',
    });

    const response = text;

    if (!response) {
      return {
        response: "Sorry, I couldn't come up with a response. Please try again.",
      };
    }

    return {response};
  }
);
