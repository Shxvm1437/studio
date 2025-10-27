'use server';
/**
 * @fileOverview A flow to translate the dashboard content into a specified language.
 *
 * - translateDashboardContent - A function that translates the dashboard content.
 */

import {ai} from '@/ai/genkit';
import {
    DashboardContentInputSchema, 
    DashboardContentOutputSchema, 
    type DashboardContentInput, 
    type DashboardContentOutput,
    TranslatedContentSchema
} from './translate-dashboard.types';
import { z } from 'zod';


export async function translateDashboardContent(input: DashboardContentInput): Promise<DashboardContentOutput> {
  return translateDashboardContentFlow(input);
}

const PromptInputSchema = z.object({
    contentToTranslateString: z.string(),
    targetLanguage: z.string(),
});

const translateDashboardContentPrompt = ai.definePrompt({
    name: 'translateDashboardContentPrompt',
    input: {schema: PromptInputSchema},
    output: {schema: DashboardContentOutputSchema},
    prompt: `Translate every field in the following JSON object to {{{targetLanguage}}}.
    
    JSON object:
    {{{contentToTranslateString}}}
    
    Return only the translated JSON object.`,
});


const translateDashboardContentFlow = ai.defineFlow(
  {
    name: 'translateDashboardContentFlow',
    inputSchema: DashboardContentInputSchema,
    outputSchema: DashboardContentOutputSchema,
  },
  async (input) => {
    const {output} = await translateDashboardContentPrompt({
        targetLanguage: input.targetLanguage,
        contentToTranslateString: JSON.stringify(input.contentToTranslate),
    });
    return output!;
  }
);
