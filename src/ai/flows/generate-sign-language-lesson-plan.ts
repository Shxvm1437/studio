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

const GenerateSignLanguageLessonPlanInputSchema = z.object({
  topic: z.string().describe('The topic of the sign language lesson.'),
  learningObjectives: z.string().describe('The desired learning objectives for the lesson.'),
});
export type GenerateSignLanguageLessonPlanInput = z.infer<typeof GenerateSignLanguageLessonPlanInputSchema>;

const GenerateSignLanguageLessonPlanOutputSchema = z.object({
  lessonPlan: z.string().describe('The generated sign language lesson plan.'),
});
export type GenerateSignLanguageLessonPlanOutput = z.infer<typeof GenerateSignLanguageLessonPlanOutputSchema>;

export async function generateSignLanguageLessonPlan(input: GenerateSignLanguageLessonPlanInput): Promise<GenerateSignLanguageLessonPlanOutput> {
  return generateSignLanguageLessonPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSignLanguageLessonPlanPrompt',
  input: {schema: GenerateSignLanguageLessonPlanInputSchema},
  output: {schema: GenerateSignLanguageLessonPlanOutputSchema},
  prompt: `You are an experienced sign language educator. Your task is to generate a comprehensive and engaging sign language lesson plan based on the provided topic and learning objectives.

Topic: {{{topic}}}
Learning Objectives: {{{learningObjectives}}}

Consider the following aspects when creating the lesson plan:

*   Clear and concise explanations of sign language vocabulary related to the topic.
*   Interactive activities and exercises to reinforce learning.
*   Visual aids and examples to enhance understanding.
*   Assessment methods to evaluate student progress.
*   Adaptations for different learning styles and abilities.

Please provide a detailed lesson plan that incorporates these elements to facilitate effective sign language instruction.`,
});

const generateSignLanguageLessonPlanFlow = ai.defineFlow(
  {
    name: 'generateSignLanguageLessonPlanFlow',
    inputSchema: GenerateSignLanguageLessonPlanInputSchema,
    outputSchema: GenerateSignLanguageLessonPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
