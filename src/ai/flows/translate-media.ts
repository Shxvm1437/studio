
'use server';
/**
 * @fileOverview A flow to translate text found in images or videos using Gemini.
 *
 * - translateMedia - A function that extracts and translates text from media.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateMediaInputSchema = z.object({
  mediaDataUri: z.string().describe("The media as a data URI (image or video)."),
  targetLanguage: z.string().describe('The target language (e.g., "Hindi", "Spanish").'),
});
export type TranslateMediaInput = z.infer<typeof TranslateMediaInputSchema>;

const TranslateMediaOutputSchema = z.object({
  extractedText: z.string().describe('The text extracted from the media.'),
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateMediaOutput = z.infer<typeof TranslateMediaOutputSchema>;

export async function translateMedia(input: TranslateMediaInput): Promise<TranslateMediaOutput> {
  const translateMediaPrompt = ai.definePrompt({
    name: 'translateMediaPrompt',
    input: {schema: TranslateMediaInputSchema},
    output: {schema: TranslateMediaOutputSchema},
    prompt: `You are a world-class OCR and translation expert. 
    Look at the provided media and extract any text you find. 
    Then, translate that text into {{{targetLanguage}}}.

    Media: {{media url=mediaDataUri}}

    Return the extracted text and the translated version in JSON format.`,
  });

  const {output} = await translateMediaPrompt(input);
  return output!;
}
