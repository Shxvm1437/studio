'use server';
/**
 * @fileOverview A flow to translate text into a specified language.
 *
 * - translateText - A function that translates text.
 */

import {ai} from '@/ai/genkit';
import {
    TranslateTextInputSchema, 
    TranslateTextOutputSchema, 
    type TranslateTextInput, 
    type TranslateTextOutput
} from './translate-text.types';


export async function translateText(input: TranslateTextInput): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const translateTextPrompt = ai.definePrompt({
    name: 'translateTextPrompt',
    input: {schema: TranslateTextInputSchema},
    output: {schema: TranslateTextOutputSchema},
    prompt: `Translate the following text to {{{targetLanguage}}}.
    
    Text: {{{text}}}
    
    Return only the translated text.`,
});


const translateTextFlow = ai.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async (input) => {
    const {output} = await translateTextPrompt(input);
    return output!;
  }
);
