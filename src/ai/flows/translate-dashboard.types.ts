/**
 * @fileOverview Types and schemas for the dashboard content translation flow.
 */

import {z} from 'genkit';

export const TranslatedContentSchema = z.object({
    welcome: z.string(),
    description: z.string(),
    lessonsCompleted: z.string(),
    lessonsCompletedDesc: z.string(),
    practiceSessions: z.string(),
    practiceSessionsDesc: z.string(),
    lastStudied: z.string(),
    lastStudiedDesc: z.string(),
    aiContributions: z.string(),
    aiContributionsDesc: z.string(),
    continueLearning: z.string(),
    continueLearningDesc: z.string(),
    goToLesson: z.string(),
    quickTranslate: z.string(),
    quickTranslateDesc: z.string(),
    startTranslating: z.string(),
});

export const DashboardContentInputSchema = z.object({
  contentToTranslate: TranslatedContentSchema,
  targetLanguage: z.string().describe('The target language to translate to (e.g., "Spanish", "French", "Hindi").'),
});
export type DashboardContentInput = z.infer<typeof DashboardContentInputSchema>;

export const DashboardContentOutputSchema = TranslatedContentSchema;
export type DashboardContentOutput = z.infer<typeof DashboardContentOutputSchema>;
