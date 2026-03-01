/**
 * @fileOverview Types and schemas for the dashboard content translation flow.
 */

import {z} from 'genkit';

/**
 * A generalized schema for translating a dictionary of strings.
 * This allows the flow to handle any set of keys from any page.
 */
export const TranslatedContentSchema = z.record(z.string());

export const DashboardContentInputSchema = z.object({
  contentToTranslate: TranslatedContentSchema,
  targetLanguage: z.string().describe('The target language to translate to (e.g., "Spanish", "French", "Hindi").'),
});
export type DashboardContentInput = z.infer<typeof DashboardContentInputSchema>;

export const DashboardContentOutputSchema = TranslatedContentSchema;
export type DashboardContentOutput = z.infer<typeof DashboardContentOutputSchema>;
