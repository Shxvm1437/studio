'use server';
/**
 * @fileOverview A flow to translate the dashboard content into a specified language.
 *
 * - translateDashboardContent - A function that translates the dashboard content.
 */

import {ai} from '@/ai/genkit';
import {
    DashboardContentInputSchema, 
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
    // We remove the output schema here to allow for dynamic keys without validation errors at the prompt level
    prompt: `You are a professional translator. 
    Translate every value in the following JSON object to {{{targetLanguage}}}. 
    Keep the keys exactly the same.
    
    JSON object:
    {{{contentToTranslateString}}}
    
    Return ONLY the translated JSON object as a raw string.`,
});


const translateDashboardContentFlow = ai.defineFlow(
  {
    name: 'translateDashboardContentFlow',
    inputSchema: DashboardContentInputSchema,
    outputSchema: TranslatedContentSchema,
  },
  async (input) => {
    const {text} = await translateDashboardContentPrompt({
        targetLanguage: input.targetLanguage,
        contentToTranslateString: JSON.stringify(input.contentToTranslate),
    });
    
    try {
        // Find the JSON block in the text if the model added markers
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        const jsonString = jsonMatch ? jsonMatch[0] : text;
        return JSON.parse(jsonString);
    } catch (e) {
        console.error("Failed to parse translation output:", text);
        return input.contentToTranslate; // Fallback to original
    }
  }
);
