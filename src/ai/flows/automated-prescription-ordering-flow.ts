'use server';
/**
 * @fileOverview PharmaCortex AI Autonomous Clinical Pharmacist.
 * 
 * Handles symptom diagnosis (preliminary), inventory checks, prescription verification,
 * and order fulfillment with mandatory observability via Langfuse.
 */

import { ai, googleAIPlugin } from '@/ai/genkit';
import { z } from 'genkit';
import { db } from '@/app/lib/db';
import { langfuse } from '@/ai/langfuse';
import { sendOrderEmail } from '@/app/lib/email-service';

// --- Schema Definitions ---

const MessageSchema = z.object({
  role: z.enum(['user', 'model', 'system']),
  content: z.string(),
});

const AutomatedPrescriptionOrderingInputSchema = z.object({
  patient_id: z.string().describe('The ID of the patient making the request.'),
  message: z.string().describe('The natural language request.'),
  history: z.array(MessageSchema).optional().describe('The conversation history.'),
  trace_id: z.string().describe('A unique identifier for the current trace/session.'),
  photoDataUri: z.string().optional().describe("A photo of a prescription, as a data URI."),
  preferred_language: z.string().optional().describe('The preferred language for the response.'),
});
export type AutomatedPrescriptionOrderingInput = z.infer<typeof AutomatedPrescriptionOrderingInputSchema>;

const AutonomousPharmacistOutputSchema = z.object({
  response: z.string().describe("The AI pharmacist's response."),
  order_id: z.string().optional().describe('The ID of the created order.'),
  order_details: z.object({
    medicineName: z.string(),
    qty: z.number(),
    totalPrice: z.number(),
    deliveryDate: z.string(),
  }).optional(),
  detected_entities: z.object({
    medicineName: z.string().optional(),
    dosage: z.string().optional(),
    qty: z.string().optional(),
  }).optional(),
});
export type AutonomousPharmacistOutput = z.infer<typeof AutonomousPharmacistOutputSchema>;

// --- Tool Definitions with Langfuse Span Instrumentation ---

const search_medicines = ai.defineTool(
  {
    name: 'search_medicines',
    description: 'Searches for medicines by name, category, or symptom to find their ID and details.',
    inputSchema: z.object({ query: z.string(), trace_id: z.string() }),
    outputSchema: z.array(z.any()),
  },
  async (input) => {
    const span = langfuse.span({ name: 'search_medicines', input, traceId: input.trace_id });
    const results = db.searchMedicines(input.query);
    span.end({ output: results });
    return results;
  }
);

const check_prescription_requirement = ai.defineTool(
  {
    name: 'check_prescription_requirement',
    description: 'Verifies if a specific medicine requires a physical prescription.',
    inputSchema: z.object({ medicine_id: z.string(), trace_id: z.string() }),
    outputSchema: z.object({ 
      required: z.boolean(), 
      name: z.string(),
      dosage: z.string()
    }),
  },
  async (input) => {
    const span = langfuse.span({ name: 'check_prescription_requirement', input, traceId: input.trace_id });
    const med = db.getMedicine(input.medicine_id);
    const output = { 
      required: med?.prescription_required || false,
      name: med?.name || 'Unknown',
      dosage: med?.dosage || 'N/A'
    };
    span.end({ output });
    return output;
  }
);

const check_inventory_and_pricing = ai.defineTool(
  {
    name: 'check_inventory_and_pricing',
    description: 'Confirms stock levels and unit pricing for a medicine.',
    inputSchema: z.object({ medicine_id: z.string(), trace_id: z.string() }),
    outputSchema: z.any(),
  },
  async (input) => {
    const span = langfuse.span({ name: 'check_inventory_and_pricing', input, traceId: input.trace_id });
    const med = db.getMedicine(input.medicine_id);
    const output = { 
      stock_qty: med?.stock_qty || 0, 
      available: (med?.stock_qty || 0) > 0, 
      unit_price: med?.unit_price || 0 
    };
    span.end({ output });
    return output;
  }
);

const execute_clinical_order = ai.defineTool(
  {
    name: 'execute_clinical_order',
    description: 'Creates the order and updates inventory. ONLY call this after patient confirmation and prescription verification.',
    inputSchema: z.object({ 
      patient_id: z.string(), 
      medicine_id: z.string(), 
      qty: z.number(), 
      trace_id: z.string() 
    }),
    outputSchema: z.any(),
  },
  async (input) => {
    const span = langfuse.span({ name: 'execute_clinical_order', input, traceId: input.trace_id });
    const med = db.getMedicine(input.medicine_id);
    
    if (!med) throw new Error("Medicine not found during execution.");
    if (med.stock_qty < input.qty) throw new Error("Stock depleted during transaction.");

    const orderId = `ORD-${Date.now().toString().slice(-6)}`;
    const order = {
      id: orderId,
      patient_id: input.patient_id,
      medicine_id: input.medicine_id,
      qty: input.qty,
      date: new Date().toISOString(),
      status: 'processing' as const,
      trace_id: input.trace_id,
      total_price: med.unit_price * input.qty
    };
    
    // Atomic updates
    db.addOrder(order);
    db.updateStock(input.medicine_id, input.qty);
    
    // Trigger logistics
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    await fetch(`${baseUrl}/api/webhook/warehouse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId, trace_id: input.trace_id })
    }).catch(e => console.error("Logistics Bridge Delay:", e));

    const patient = db.getPatient(input.patient_id);
    if (patient?.email) {
      await sendOrderEmail({
        to: patient.email,
        patientName: patient.name,
        orderId,
        medicineName: med.name,
        dosage: med.dosage,
        quantity: input.qty,
        totalPrice: order.total_price
      }).catch(e => console.error("Email Delay:", e));
    }

    span.end({ output: order });
    return order;
  }
);

// --- Prompt Definition ---

const autonomousPharmacistPrompt = ai.definePrompt({
  name: 'autonomousPharmacistPrompt',
  model: googleAIPlugin.model('gemini-1.5-flash'),
  input: { schema: AutomatedPrescriptionOrderingInputSchema },
  output: { schema: AutonomousPharmacistOutputSchema },
  tools: [
    search_medicines,
    check_prescription_requirement,
    check_inventory_and_pricing,
    execute_clinical_order
  ],
  system: `You are PharmaCortex AI, an expert clinical pharmacist assistant. 

Your goal is to guide patients from symptoms or medication requests to successful, safe fulfillment.

MANDATORY PROTOCOLS:
1. SYMPTOM ANALYSIS: If a user describes symptoms, use 'search_medicines' to find appropriate OTC or prescription remedies. Suggest options but maintain professional boundaries.
2. INVENTORY & PRICING: Always check stock levels and provide the total price to the user before asking for confirmation.
3. PRESCRIPTION GATE: If 'check_prescription_requirement' returns required: true, you MUST ask the user if they have a physical prescription. Do not place the order without user confirmation that they possess it (or if they've uploaded a photo).
4. ORDER SUMMARY: Before placing an order, provide a clear summary: Medicine Name, Quantity, Total Price, and Estimated Delivery.
5. EXECUTION: Only call 'execute_clinical_order' when the user explicitly says "yes", "confirm", or "proceed" to the summary you provided.

TONE:
Professional, empathetic, and clinical. Support English and Marathi if requested.

CONTEXT:
Use conversation history to track confirmation. If the user previously confirmed, move to execution immediately.`,
  prompt: `
{{#if history}}
History:
{{#each history}}
{{role}}: {{content}}
{{/each}}
{{/if}}

Patient ID: {{{patient_id}}}
Request: {{{message}}}
Trace ID: {{{trace_id}}}
{{#if photoDataUri}}Prescription Photo Attached: Yes{{/if}}`,
});

// --- Main Flow Definition ---

const automatedPrescriptionOrderingFlow = ai.defineFlow(
  {
    name: 'automatedPrescriptionOrderingFlow',
    inputSchema: AutomatedPrescriptionOrderingInputSchema,
    outputSchema: AutonomousPharmacistOutputSchema,
  },
  async (input) => {
    const trace = langfuse.trace({
      name: 'autonomousPharmacistFlow',
      id: input.trace_id,
      userId: input.patient_id,
      input: input.message,
    });

    try {
      const { output } = await autonomousPharmacistPrompt(input);
      const finalOutput = output || { response: "I'm sorry, I'm having trouble processing that request clinically." };
      trace.update({ output: finalOutput });
      return finalOutput;
    } catch (error: any) {
      trace.update({ output: { error: error.message } });
      throw error;
    } finally {
      await langfuse.flush();
    }
  }
);

export async function automatedPrescriptionOrdering(
  input: AutomatedPrescriptionOrderingInput
): Promise<AutonomousPharmacistOutput> {
  return automatedPrescriptionOrderingFlow(input);
}
