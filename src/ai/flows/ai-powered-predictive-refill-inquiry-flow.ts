'use server';
/**
 * @fileOverview A Genkit flow for handling patient refill inquiries. 
 * grounded in actual patient order history and clinical dosage math.
 *
 * - aiPoweredPredictiveRefillInquiry - The main function to call for refill inquiries.
 * - PredictiveRefillInquiryInput - The input type for the refill inquiry.
 * - PredictiveRefillInquiryOutput - The return type for the refill inquiry.
 */

import { ai, geminiFlashModel } from '@/ai/genkit';
import { z } from 'genkit';
import { db } from '@/app/lib/db';

/**
 * Zod schema for the input of the predictive refill inquiry flow.
 */
const PredictiveRefillInquiryInputSchema = z.object({
  patientId: z.string().describe('The ID of the patient making the inquiry.'),
  medicineName: z.string().optional().describe('The name of the medicine for which to check refill status.'),
  medicineId: z.string().optional().describe('The ID of the medicine for which to check refill status.'),
  preferred_language: z.string().optional().describe('The preferred language for the response.'),
  user_message: z.string().optional().describe('Original user message for language/tone matching.'),
});

export type PredictiveRefillInquiryInput = z.infer<typeof PredictiveRefillInquiryInputSchema>;

const PredictiveRefillInquiryOutputSchema = z
  .string()
  .describe('A natural language response regarding the patient\'s refill status.');

export type PredictiveRefillInquiryOutput = z.infer<typeof PredictiveRefillInquiryOutputSchema>;

const RefillInquiryPromptOutputSchema = z.object({
  response: z
    .string()
    .describe('A clear, empathetic natural language response regarding the patient refill status.'),
});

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
    if (input.medicine_name && input.medicine_name.trim().length > 0) {
      const target = input.medicine_name.trim().toLowerCase();
      const matched = results.filter(r => r.medicine_name.toLowerCase().includes(target));
      if (matched.length > 0) {
        filtered = matched;
      }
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
  model: geminiFlashModel,
  input: {schema: PredictiveRefillInquiryInputSchema},
  output: {schema: RefillInquiryPromptOutputSchema},
  tools: [calculateRefillTool],
  system: `You are PharmaCortex AI, an AI Pharmacy Assistant helping patients check their medication refill schedule.

PROACTIVE REFILL FORMULA:
1. Days Covered = Quantity Purchased / Daily Dosage.
2. Exhaustion Date = Purchase Date + Days Covered.
3. Alert Trigger = Exhaustion Date - 2 Days.

Always call the 'calculateRefill' tool using the patientId.
If the tool returns an empty list, politely let the patient know they currently have no recorded orders or refill alerts on file, and guide them to Medicine Finder (/chat) or Order History (/orders).
If results are found, summarize them clearly and empathetically with human-readable dates.
If an alert is triggered (daysLeft <= 2), highlight it and suggest reordering via Medicine Finder (/chat) or checking Proactive Refills (/refills).

LANGUAGE RULE:
Match the user's message language naturally (English, Hinglish, or Marathi). If unclear, follow Preferred Language (EN -> English, MR -> Marathi).`,
  prompt: `Patient ID: {{{patientId}}}
{{#if medicineName}}Medicine Name: {{{medicineName}}}{{/if}}
{{#if user_message}}User Message: {{{user_message}}}{{/if}}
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
    return output?.response || "I'm sorry, I couldn't process your refill inquiry at this moment.";
  }
);

export async function aiPoweredPredictiveRefillInquiry(
  input: PredictiveRefillInquiryInput
): Promise<PredictiveRefillInquiryOutput> {
  return aiPoweredPredictiveRefillInquiryFlow(input);
}
