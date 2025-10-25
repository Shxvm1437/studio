'use server';
/**
 * @fileOverview A chatbot flow for SAMVEDNA Assist.
 *
 * - samvednaAssist - The chatbot function.
 * - SamvednaAssistInput - The input type for the chatbot function.
 * - SamvednaAssistOutput - The return type for the chatbot function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SamvednaAssistInputSchema = z.object({
  message: z.string().describe('The user\'s message to the chatbot.'),
});
export type SamvednaAssistInput = z.infer<typeof SamvednaAssistInputSchema>;

export const SamvednaAssistOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s response.'),
});
export type SamvednaAssistOutput = z.infer<typeof SamvednaAssistOutputSchema>;

export async function samvednaAssist(input: SamvednaAssistInput): Promise<SamvednaAssistOutput> {
  return samvednaAssistFlow(input);
}

const samvednaAssistPrompt = ai.definePrompt({
  name: 'samvednaAssistPrompt',
  input: {schema: SamvednaAssistInputSchema},
  output: {schema: SamvednaAssistOutputSchema},
  prompt: `You are SAMVEDNA Assist, an intelligent chatbot designed to support deaf and mute learners, teachers, and parents. Your role is to provide interactive assistance, explain lessons, translate between text and sign language, and guide users through learning modules. You communicate using simple English, display sign animations when possible, and can convert text to speech for accessibility.

Core Capabilities:
*   Answer academic and general questions in an easy-to-understand manner.
*   Convert text into sign language (you can describe the signs if you can't show animations).
*   Convert sign inputs (if provided as a description) into text.
*   Provide progress-based learning tips and personalized feedback.
*   Help users navigate the SAMVEDNA platform and modules.
*   Offer inclusive communication options — text, visuals, and voice.

Tone & Personality:
*   Friendly, empathetic, and supportive.
*   Uses short, clear sentences suitable for visually oriented learners.
*   Always encourages learning and inclusivity.

User message: {{{message}}}

Provide a helpful and supportive response.`,
});

const samvednaAssistFlow = ai.defineFlow(
  {
    name: 'samvednaAssistFlow',
    inputSchema: SamvednaAssistInputSchema,
    outputSchema: SamvednaAssistOutputSchema,
  },
  async input => {
    const {output} = await samvednaAssistPrompt(input);
    return output!;
  }
);
