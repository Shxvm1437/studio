
'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/improve-sign-language-translation-accuracy.ts';
import '@/ai/flows/generate-sign-language-lesson-plan.ts';
import '@/ai/flows/chatbot.ts';
import '@/ai/flows/text-to-sign-video.ts';
import '@/ai/flows/translate-dashboard.ts';
import '@/ai/flows/translate-text.ts';
import '@/ai/flows/translate-media.ts';
