import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance initialized with the Google AI plugin.
 * Strictly uses server-side environment variables for the API key.
 * 
 * Note: GOOGLE_GENAI_API_KEY is the preferred environment variable.
 */
export const googleAIPlugin = googleAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY
});

export const geminiFlashModel = googleAI.model('gemini-3-flash-preview');

export const ai = genkit({
  plugins: [googleAIPlugin],
});
