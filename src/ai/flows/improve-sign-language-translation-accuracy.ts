'use server';
/**
 * @fileOverview An AI agent that improves sign language translation accuracy by discerning context and intent.
 *
 * - improveSignLanguageTranslationAccuracy - A function that enhances translation accuracy using contextual understanding.
 * - ImproveSignLanguageTranslationAccuracyInput - The input type for the improveSignLanguageTranslationAccuracy function.
 * - ImproveSignLanguageTranslationAccuracyOutput - The return type for the improveSignLanguageTranslationAccuracy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveSignLanguageTranslationAccuracyInputSchema = z.object({
  signLanguageGesture: z
    .string()
    .describe('A description of the sign language gesture.'),
  context: z.string().describe('The surrounding context of the gesture.'),
  previousTranslations: z
    .array(z.string())
    .optional()
    .describe('A list of previous translations for context.'),
});
export type ImproveSignLanguageTranslationAccuracyInput = z.infer<
  typeof ImproveSignLanguageTranslationAccuracyInputSchema
>;

const ImproveSignLanguageTranslationAccuracyOutputSchema = z.object({
  improvedTranslation: z
    .string()
    .describe('The improved and contextually accurate translation.'),
  confidenceLevel: z
    .number()
    .describe(
      'A score (0-1) indicating the confidence level of the improved translation.'
    ),
  disambiguationNotes: z
    .string()
    .optional()
    .describe('Notes on how ambiguities were resolved.'),
});
export type ImproveSignLanguageTranslationAccuracyOutput = z.infer<
  typeof ImproveSignLanguageTranslationAccuracyOutputSchema
>;

export async function improveSignLanguageTranslationAccuracy(
  input: ImproveSignLanguageTranslationAccuracyInput
): Promise<ImproveSignLanguageTranslationAccuracyOutput> {
  return improveSignLanguageTranslationAccuracyFlow(input);
}

const improveSignLanguageTranslationAccuracyPrompt = ai.definePrompt({
  name: 'improveSignLanguageTranslationAccuracyPrompt',
  input: {schema: ImproveSignLanguageTranslationAccuracyInputSchema},
  output: {schema: ImproveSignLanguageTranslationAccuracyOutputSchema},
  prompt: `You are an AI expert in sign language translation, skilled at understanding context and intent.

  Given a sign language gesture, its context, and previous translations, provide an improved and contextually accurate translation.

  Gesture: {{{signLanguageGesture}}}
  Context: {{{context}}}
  Previous Translations: {{#if previousTranslations}}{{#each previousTranslations}}- {{{this}}}{{/each}}{{else}}None{{/if}}

  Consider any ambiguities and explain how they were resolved. Provide a confidence level (0-1) for your translation.

  Output the improved translation, confidence level, and disambiguation notes in the following JSON format:
  {
    "improvedTranslation": "string",
    "confidenceLevel": number (0-1),
    "disambiguationNotes": "string (optional)"
  }`,
});

const improveSignLanguageTranslationAccuracyFlow = ai.defineFlow(
  {
    name: 'improveSignLanguageTranslationAccuracyFlow',
    inputSchema: ImproveSignLanguageTranslationAccuracyInputSchema,
    outputSchema: ImproveSignLanguageTranslationAccuracyOutputSchema,
  },
  async input => {
    const {output} = await improveSignLanguageTranslationAccuracyPrompt(input);
    return output!;
  }
);
