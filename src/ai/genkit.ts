import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Genkit instance initialized with the Google AI plugin.
 * Explicitly checks for multiple environment variable names to ensure the API key is picked up.
 * Exports the plugin instance for model resolution in flows.
 */
export const googleAIPlugin = googleAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY
});

export const ai = genkit({
  plugins: [googleAIPlugin],
});
