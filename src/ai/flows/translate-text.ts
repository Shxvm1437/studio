
'use server';
/**
 * @fileOverview A flow to translate text between languages using Gemini.
 *
 * - translateText - A function that handles general text translation.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to be translated.'),
  targetLanguage: z.string().describe('The target language (e.g., "Hindi", "Spanish").'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(input: TranslateTextInput): Promise<TranslateTextOutput> {
  const translateTextPrompt = ai.definePrompt({
    name: 'translateTextPrompt',
    input: {schema: TranslateTextInputSchema},
    output: {schema: TranslateTextOutputSchema},
    prompt: `You are a world-class professional translator. 
    Translate the following text into the specified language accurately while maintaining the original tone.

    Text: {{{text}}}
    Target Language: {{{targetLanguage}}}

    Return only the translated text.`,
  });

  const {output} = await translateTextPrompt(input);
  return output!;
}
