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
    type DashboardContentOutput
} from './translate-dashboard.types';


export async function translateDashboardContent(input: DashboardContentInput): Promise<DashboardContentOutput> {
  return translateDashboardContentFlow(input);
}

const translateDashboardContentPrompt = ai.definePrompt({
    name: 'translateDashboardContentPrompt',
    input: {schema: DashboardContentInputSchema},
    output: {schema: DashboardContentOutputSchema},
    prompt: `Translate every field in the following JSON object to {{{targetLanguage}}}.
    
    JSON object:
    {{{json_stringify contentToTranslate}}}
    
    Return only the translated JSON object.`,
});


const translateDashboardContentFlow = ai.defineFlow(
  {
    name: 'translateDashboardContentFlow',
    inputSchema: DashboardContentInputSchema,
    outputSchema: DashboardContentOutputSchema,
  },
  async (input) => {
    const {output} = await translateDashboardContentPrompt(input);
    return output!;
  }
);
