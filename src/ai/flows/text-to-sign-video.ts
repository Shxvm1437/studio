'use server';
/**
 * @fileOverview A flow to generate a sign language video from text.
 *
 * - textToSignVideo - A function that creates a video of an avatar signing the given text.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'genkit';
import * as fs from 'fs';
import { Readable } from 'stream';
import type { MediaPart } from 'genkit';

const TextToSignVideoInputSchema = z.string();
const TextToSignVideoOutputSchema = z.object({
  video: z.string().optional(),
});

export async function textToSignVideo(
  prompt: z.infer<typeof TextToSignVideoInputSchema>
): Promise<z.infer<typeof TextToSignVideoOutputSchema>> {
  return textToSignVideoFlow(prompt);
}

const textToSignVideoFlow = ai.defineFlow(
  {
    name: 'textToSignVideoFlow',
    inputSchema: TextToSignVideoInputSchema,
    outputSchema: TextToSignVideoOutputSchema,
  },
  async (prompt) => {
    let { operation } = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: `A 3D animated avatar of a friendly person, against a clean, neutral background. The avatar is signing the following text in American Sign Language (ASL): "${prompt}"`,
      config: {
        durationSeconds: 5,
        aspectRatio: '1:1',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes.
    while (!operation.done) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      operation = await ai.checkOperation(operation);
    }

    if (operation.error) {
      throw new Error('Failed to generate video: ' + operation.error.message);
    }
    
    const videoPart = operation.output?.message?.content.find((p) => !!p.media);
    if (!videoPart || !videoPart.media?.url) {
      throw new Error('Failed to find the generated video in the model response');
    }
    
    try {
        const fetch = (await import('node-fetch')).default;
        const videoDownloadResponse = await fetch(
            `${videoPart.media.url}&key=${process.env.GEMINI_API_KEY}`
        );

        if (!videoDownloadResponse.ok || !videoDownloadResponse.body) {
            throw new Error(`Failed to download video: ${videoDownloadResponse.statusText}`);
        }

        const videoBuffer = await videoDownloadResponse.arrayBuffer();
        const base64Video = Buffer.from(videoBuffer).toString('base64');
        
        return {
          video: `data:video/mp4;base64,${base64Video}`,
        };
    } catch(e: any) {
        console.error("Error downloading or encoding video:", e);
        throw new Error("Failed to process the generated video file.");
    }
  }
);
