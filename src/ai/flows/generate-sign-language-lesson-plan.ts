'use server';
/**
 * @fileOverview Generates a sign language lesson plan based on a topic and learning objectives.
 *
 * - generateSignLanguageLessonPlan - A function that generates a sign language lesson plan.
 * - GenerateSignLanguageLessonPlanInput - The input type for the generateSignLanguageLessonPlan function.
 * - GenerateSignLanguageLessonPlanOutput - The return type for the generateSignLanguageLessonPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const GenerateSignLanguageLessonPlanInputSchema = z.object({
  topic: z.string().describe('The topic of the sign language lesson. e.g., "Food and Drink"'),
  objectives: z.string().describe('The desired learning objectives for the lesson. e.g., "Students will be able to sign 10 different food items."'),
});
export type GenerateSignLanguageLessonPlanInput = z.infer<typeof GenerateSignLanguageLessonPlanInputSchema>;

const GenerateSignLanguageLessonPlanOutputSchema = z.object({
  lessonPlan: z.string().describe('The generated sign language lesson plan in Markdown format. It should include sections for Introduction, Vocabulary, Activities, and Assessment.'),
});
export type GenerateSignLanguageLessonPlanOutput = z.infer<typeof GenerateSignLanguageLessonPlanOutputSchema>;

export async function generateSignLanguageLessonPlan(input: GenerateSignLanguageLessonPlanInput): Promise<GenerateSignLanguageLessonPlanOutput> {
  const generateSignLanguageLessonPlanFlow = ai.defineFlow(
    {
      name: 'generateSignLanguageLessonPlanFlow',
      inputSchema: GenerateSignLanguageLessonPlanInputSchema,
      outputSchema: GenerateSignLanguageLessonPlanOutputSchema,
    },
    async (input) => {
        const prompt = ai.definePrompt({
            name: 'generateSignLanguageLessonPlanPrompt',
            input: {schema: GenerateSignLanguageLessonPlanInputSchema},
            output: {schema: GenerateSignLanguageLessonPlanOutputSchema},
            prompt: `You are an experienced sign language educator. Your task is to generate a comprehensive and engaging sign language lesson plan in Markdown format based on the provided topic and learning objectives.

Topic: {{{topic}}}
Learning Objectives: {{{objectives}}}

The lesson plan should be structured, clear, and easy to follow. It must include the following sections:

1.  **Introduction:** (5 minutes) - A warm-up activity to engage students.
2.  **Vocabulary:** (15 minutes) - A list of key signs to learn, with brief descriptions of how to perform them.
3.  **Activities:** (20 minutes) - Two or three interactive activities or games to practice the new signs.
4.  **Assessment:** (5 minutes) - A simple way to check for understanding.

Please provide a detailed lesson plan that incorporates these elements to facilitate effective sign language instruction. Ensure the output is in valid Markdown.`,
        });
        const {output} = await prompt(input);
        return output!;
    }
  );
  return generateSignLanguageLessonPlanFlow(input);
}
