'use server';
/**
 * @fileOverview A Genkit flow for handling patient refill inquiries. 
 * grounded in actual patient order history and clinical dosage math.
 *
 * - aiPoweredPredictiveRefillInquiry - The main function to call for refill inquiries.
 * - PredictiveRefillInquiryInput - The input type for the refill inquiry.
 * - PredictiveRefillInquiryOutput - The return type for the refill inquiry.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { db } from '@/app/lib/db';
import { googleAI } from '@genkit-ai/google-genai';

/**
 * Zod schema for the input of the predictive refill inquiry flow.
 */
const PredictiveRefillInquiryInputSchema = z.object({
  patientId: z.string().describe('The ID of the patient making the inquiry.'),
  medicineName: z.string().optional().describe('The name of the medicine for which to check refill status.'),
  medicineId: z.string().optional().describe('The ID of the medicine for which to check refill status.'),
  preferred_language: z.string().optional().describe('The preferred language for the response.'),
});

export type PredictiveRefillInquiryInput = z.infer<typeof PredictiveRefillInquiryInputSchema>;

const PredictiveRefillInquiryOutputSchema = z
  .string()
  .describe('A natural language response regarding the patient\'s refill status.');

export type PredictiveRefillInquiryOutput = z.infer<typeof PredictiveRefillInquiryOutputSchema>;

const CalculateRefillOutputSchema = z.array(
  z.object({
    medicine: z.string().describe('The name of the medicine.'),
    daysLeft: z.number().describe('Number of days left until the medicine is exhausted.'),
    alert: z.boolean().describe('True if a refill alert should be triggered (daysLeft <= 2).'),
    exhaustionDate: z
      .string()
      .datetime()
      .describe('The estimated date when the medicine will be exhausted (ISO 8601 format).'),
  })
);

/**
 * The 'calculateRefill' tool performs actual clinical math on the database.
 */
const calculateRefillTool = ai.defineTool(
  {
    name: 'calculateRefill',
    description:
      'Calculates the predicted refill schedule and exhaustion dates based on order history and dosage.',
    inputSchema: z.object({
      patient_id: z.string().describe('The ID of the patient.'),
      medicine_name: z.string().optional().describe('Optional: Name of the specific medicine to check.'),
    }),
    outputSchema: CalculateRefillOutputSchema,
  },
  async input => {
    console.log(`AI Intelligence: Calculating refills for patient ${input.patient_id}`);
    
    const results = db.calculateRefills(input.patient_id);
    
    let filtered = results;
    if (input.medicine_name) {
      filtered = results.filter(r => r.medicine_name.toLowerCase().includes(input.medicine_name!.toLowerCase()));
    }

    return filtered.map(f => ({
      medicine: f.medicine_name,
      daysLeft: f.days_left,
      alert: f.alert,
      exhaustionDate: f.exhaustion_date
    }));
  }
);

/**
 * AI Pharmacist prompt for handling refill inquiries with empathy and proactivity.
 */
const refillInquiryPrompt = ai.definePrompt({
  name: 'refillInquiryPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: PredictiveRefillInquiryInputSchema},
  output: {schema: PredictiveRefillInquiryOutputSchema},
  tools: [calculateRefillTool],
  system: `You are an AI Pharmacist. Your primary goal is to assist patients with refill inquiries.

PROACTIVE REFILL FORMULA:
1. Days Covered = Quantity Purchased / Daily Dosage.
2. Exhaustion Date = Purchase Date + Days Covered.
3. Alert Trigger = Exhaustion Date - 2 Days.

To do this, you MUST use the 'calculateRefill' tool.
When the user asks about refills, call the tool.

Summarize the results clearly and empathetically.
Format exhaustion dates in a human-readable format (e.g., "January 1, 2024").
If an alert is triggered (daysLeft <= 2), emphasize this and suggest ordering soon.

Respond in the user's preferred language if provided.`,
  prompt: `Patient ID: {{{patientId}}}
{{#if medicineName}}Medicine Name: {{{medicineName}}}{{/if}}
{{#if preferred_language}}Preferred Language: {{{preferred_language}}}{{/if}}
`,
});

const aiPoweredPredictiveRefillInquiryFlow = ai.defineFlow(
  {
    name: 'aiPoweredPredictiveRefillInquiryFlow',
    inputSchema: PredictiveRefillInquiryInputSchema,
    outputSchema: PredictiveRefillInquiryOutputSchema,
  },
  async input => {
    const {output} = await refillInquiryPrompt(input);
    return output || "I'm sorry, I couldn't process your refill inquiry at this moment.";
  }
);

export async function aiPoweredPredictiveRefillInquiry(
  input: PredictiveRefillInquiryInput
): Promise<PredictiveRefillInquiryOutput> {
  return aiPoweredPredictiveRefillInquiryFlow(input);
}
