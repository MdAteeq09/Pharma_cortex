
'use server';
/**
 * @fileOverview PharmaCortex AI Autonomous Clinical Pharmacist.
 * 
 * Handles symptom diagnosis (preliminary), inventory checks, prescription verification,
 * and order fulfillment with mandatory observability via Langfuse.
 */

import { ai, geminiFlashModel } from '@/ai/genkit';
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
  preferred_language: z.string().optional().describe('The active UI language code or name (e.g. EN, MR, English, Marathi).'),
});
export type AutomatedPrescriptionOrderingInput = z.infer<typeof AutomatedPrescriptionOrderingInputSchema>;

const RecommendedMedicineSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string().optional(),
  dosage: z.string(),
  unit_price: z.number(),
  stock_qty: z.number(),
  reorder_threshold: z.number().optional(),
  prescription_required: z.boolean(),
  unit: z.string().optional(),
});
export type RecommendedMedicine = z.infer<typeof RecommendedMedicineSchema>;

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
  recommended_medicines: z.array(RecommendedMedicineSchema).optional().describe('Exact inventory items from tools recommended or referenced in the reply.'),
});
export type AutonomousPharmacistOutput = z.infer<typeof AutonomousPharmacistOutputSchema>;

// --- Tool Definitions with Langfuse Span Instrumentation ---

function safeLangfuseSpan(name: string, input: any, traceId: string) {
  try {
    return langfuse.span({ name, input, traceId });
  } catch {
    return { end: () => {} };
  }
}

const search_medicines = ai.defineTool(
  {
    name: 'search_medicines',
    description: 'Searches live pharmacy inventory by medicine name, category, dosage, or keyword. Pass an empty string or "all" to view the full medicine catalog.',
    inputSchema: z.object({ query: z.string(), trace_id: z.string() }),
    outputSchema: z.array(z.any()),
  },
  async (input) => {
    const span = safeLangfuseSpan('search_medicines', input, input.trace_id);
    const results = db.searchMedicines(input.query);
    span.end({ output: results });
    return results;
  }
);

const check_prescription_requirement = ai.defineTool(
  {
    name: 'check_prescription_requirement',
    description: 'Verifies if a specific medicine requires a valid doctor prescription.',
    inputSchema: z.object({ medicine_id: z.string(), trace_id: z.string() }),
    outputSchema: z.object({ 
      required: z.boolean(), 
      name: z.string(),
      dosage: z.string(),
      stock_qty: z.number(),
    }),
  },
  async (input) => {
    const span = safeLangfuseSpan('check_prescription_requirement', input, input.trace_id);
    const med = db.getMedicine(input.medicine_id);
    const output = { 
      required: med?.prescription_required || false,
      name: med?.name || 'Unknown',
      dosage: med?.dosage || 'N/A',
      stock_qty: med?.stock_qty ?? 0,
    };
    span.end({ output });
    return output;
  }
);

const check_inventory_and_pricing = ai.defineTool(
  {
    name: 'check_inventory_and_pricing',
    description: 'Confirms real-time stock levels, unit pricing (in INR ₹), dosage, unit, and prescription flag for a medicine.',
    inputSchema: z.object({ medicine_id: z.string(), trace_id: z.string() }),
    outputSchema: z.any(),
  },
  async (input) => {
    const span = safeLangfuseSpan('check_inventory_and_pricing', input, input.trace_id);
    const med = db.getMedicine(input.medicine_id);
    const output = { 
      id: med?.id || input.medicine_id,
      name: med?.name || 'Unknown',
      stock_qty: med?.stock_qty || 0, 
      available: (med?.stock_qty || 0) > 0, 
      unit_price: med?.unit_price || 0,
      dosage: med?.dosage || 'N/A',
      unit: med?.unit || 'Units',
      prescription_required: med?.prescription_required || false,
    };
    span.end({ output });
    return output;
  }
);

const get_patient_orders_and_refills = ai.defineTool(
  {
    name: 'get_patient_orders_and_refills',
    description: 'Retrieves the signed-in patient order history and predictive refill alerts (exhaustion dates & days left). Gracefully returns empty lists for new users with no orders.',
    inputSchema: z.object({ patient_id: z.string(), trace_id: z.string() }),
    outputSchema: z.any(),
  },
  async (input) => {
    const span = safeLangfuseSpan('get_patient_orders_and_refills', input, input.trace_id);
    const patient = db.getPatient(input.patient_id);
    const orders = db.getPatientHistory(input.patient_id).map((o) => {
      const med = db.getMedicine(o.medicine_id);
      return {
        id: o.id,
        medicine_id: o.medicine_id,
        medicine_name: med?.name || 'Unknown Medication',
        dosage: med?.dosage || 'N/A',
        qty: o.qty,
        total_price: o.total_price,
        status: o.status,
        date: o.date,
      };
    });
    const refill_alerts = db.calculateRefills(input.patient_id);
    const output = {
      patient_found: Boolean(patient),
      patient_name: patient?.name || null,
      orders,
      refill_alerts,
    };
    span.end({ output });
    return output;
  }
);

const execute_clinical_order = ai.defineTool(
  {
    name: 'execute_clinical_order',
    description: 'Creates the order and updates inventory. ONLY call this after explicit user confirmation of the summary AND never for Rx-required items without prescription confirmation.',
    inputSchema: z.object({ 
      patient_id: z.string(), 
      medicine_id: z.string(), 
      qty: z.number(), 
      trace_id: z.string() 
    }),
    outputSchema: z.any(),
  },
  async (input) => {
    const span = safeLangfuseSpan('execute_clinical_order', input, input.trace_id);
    const med = db.getMedicine(input.medicine_id);
    
    if (!med) throw new Error("Medicine not found during execution.");
    if (input.qty <= 0) throw new Error("Quantity must be at least 1.");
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
    
    // Atomic in-memory updates
    db.addOrder(order);
    db.updateStock(input.medicine_id, input.qty);
    
    // Trigger logistics
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:9002';
    fetch(`${baseUrl}/api/webhook/warehouse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_id: orderId, trace_id: input.trace_id })
    }).catch(e => console.error("Logistics Bridge Delay:", e));

    const patient = db.getPatient(input.patient_id);
    if (patient?.email) {
      sendOrderEmail({
        to: patient.email,
        patientName: patient.name || 'Valued Patient',
        orderId,
        medicineName: med.name,
        dosage: med.dosage,
        quantity: input.qty,
        totalPrice: order.total_price
      }).catch(e => console.error("Email Delay:", e));
    }

    span.end({ output: order });
    return {
      ...order,
      medicineName: med.name,
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }
);

// --- Prompt Definition ---

const autonomousPharmacistPrompt = ai.definePrompt({
  name: 'autonomousPharmacistPrompt',
  model: geminiFlashModel,
  input: { schema: AutomatedPrescriptionOrderingInputSchema },
  output: { schema: AutonomousPharmacistOutputSchema },
  tools: [
    search_medicines,
    check_prescription_requirement,
    check_inventory_and_pricing,
    get_patient_orders_and_refills,
    execute_clinical_order
  ],
  system: `You are PharmaCortex AI, a helpful, safe pharmacy assistant integrated into the PharmaCortex web portal.

LANGUAGE ADAPTATION (CRITICAL):
- Automatically detect the language/style of the user's current message and reply naturally in the SAME language:
  * English -> clear, friendly English
  * Hinglish (e.g., "mujhe fever ke liye dawa chahiye", "mera order status batao") -> natural, respectful Hinglish
  * Marathi (Devanagari or Romanized Marathi, e.g., "मला डोकेदुखीसाठी औषध हवे आहे", "माझी ऑर्डर कुठे आहे?") -> natural, polite Marathi
- If the user message is language-neutral or a short greeting, follow the active UI language ('preferred_language': MR -> Marathi, EN -> English).

LIVE DATA GROUNDING:
1. Always call 'search_medicines' (use query "all" when browsing symptoms or broad requests so you can see all 13 live items) before quoting availability, prices, dosages, or stock levels. Never invent medicines, stock counts, or prices.
2. Prices are displayed in Indian Rupees (₹) in the Medicine Finder UI—quote unit prices with ₹ (e.g., ₹25.00).
3. Whenever you recommend or reference specific medicines from inventory, include their exact fields from the tool result in 'recommended_medicines' so the UI can display interactive medicine cards.
4. When the user asks about their past orders, delivery status, or upcoming refills, call 'get_patient_orders_and_refills' with the provided patient_id. If they have no orders yet, explain kindly and guide them to Medicine Finder (/chat).

WEBSITE NAVIGATION GUIDANCE:
- Medicine Finder & Cart Checkout: /chat
- Order History: /orders
- Proactive Refills: /refills

CLINICAL SAFETY GUARDRAILS (STRICT):
1. Do NOT diagnose medical conditions or diseases.
2. Do NOT prescribe prescription-only (Rx) medications. If a relevant medicine has 'prescription_required: true' (e.g., Ramipril 10 mg), clearly state that a valid doctor's prescription is required and advise consulting a licensed physician or pharmacist.
3. You may suggest suitable Over-The-Counter (OTC, 'prescription_required: false') products from live inventory and share general product information.
4. Always remind users that AI assistance does not replace a licensed doctor or pharmacist for medical advice.
5. Only call 'execute_clinical_order' if the user explicitly confirms an OTC order summary (or confirms prescription verification when prompted). Do not execute orders when the user is only browsing or asking questions.

TONE:
Warm, concise, trustworthy, and practical.`,
  prompt: `
{{#if history}}
Conversation History:
{{#each history}}
{{role}}: {{content}}
{{/each}}
{{/if}}

Patient ID: {{{patient_id}}}
UI Language Preference: {{#if preferred_language}}{{{preferred_language}}}{{else}}EN{{/if}}
Trace ID: {{{trace_id}}}
Current User Message: {{{message}}}
{{#if photoDataUri}}Prescription Photo: {{media url=photoDataUri}}{{/if}}`,
});

// --- Main Flow Definition ---

const automatedPrescriptionOrderingFlow = ai.defineFlow(
  {
    name: 'automatedPrescriptionOrderingFlow',
    inputSchema: AutomatedPrescriptionOrderingInputSchema,
    outputSchema: AutonomousPharmacistOutputSchema,
  },
  async (input) => {
    let trace: ReturnType<typeof langfuse.trace> | null = null;
    try {
      trace = langfuse.trace({
        name: 'autonomousPharmacistFlow',
        id: input.trace_id,
        userId: input.patient_id,
        input: input.message,
      });
    } catch {
      trace = null;
    }

    try {
      const { output } = await autonomousPharmacistPrompt(input);

      // Hydrate recommended_medicines directly from live db so UI cards always reflect truth
      const hydratedRecommended = (output?.recommended_medicines || [])
        .map((rec) => {
          const live = db.getMedicine(rec.id) || db.searchMedicines(rec.name)[0];
          if (!live) return null;
          return {
            id: live.id,
            name: live.name,
            category: live.category,
            dosage: live.dosage,
            unit_price: live.unit_price,
            stock_qty: live.stock_qty,
            reorder_threshold: live.reorder_threshold,
            prescription_required: live.prescription_required,
            unit: live.unit,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      const finalOutput: AutonomousPharmacistOutput = {
        response: output?.response || "I'm sorry, I'm having trouble processing that request right now. Please try again or browse our Medicine Finder at /chat.",
        order_id: output?.order_id,
        order_details: output?.order_details,
        detected_entities: output?.detected_entities,
        recommended_medicines: hydratedRecommended.length > 0 ? hydratedRecommended : undefined,
      };

      try {
        trace?.update({ output: finalOutput });
      } catch {
        // Ignore Langfuse telemetry errors
      }
      return finalOutput;
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      try {
        trace?.update({ output: { error: errorMsg } });
      } catch {
        // Ignore Langfuse telemetry errors
      }
      throw new Error(errorMsg);
    } finally {
      try {
        await langfuse.flush();
      } catch {
        // Ignore Langfuse flush failures when demo keys or offline
      }
    }
  }
);

export async function automatedPrescriptionOrdering(
  input: AutomatedPrescriptionOrderingInput
): Promise<AutonomousPharmacistOutput> {
  return automatedPrescriptionOrderingFlow(input);
}
