'use server';

import { db, Order } from '@/app/lib/db';
import { automatedPrescriptionOrdering } from '@/ai/flows/automated-prescription-ordering-flow';
import { aiPoweredPredictiveRefillInquiry } from '@/ai/flows/ai-powered-predictive-refill-inquiry-flow';
import { getTraceUrl } from '@/ai/langfuse';
import { revalidatePath } from 'next/cache';

export async function getInventory() {
  return db.getMedicines();
}

export async function getMedicine(id: string) {
  return db.getMedicine(id);
}

export async function getPatientInfo(patientId: string) {
  return db.getPatient(patientId);
}

export async function getUserHistory(patientId: string) {
  return db.getPatientHistory(patientId);
}

export async function getDashboardData() {
  const medicines = db.getMedicines();
  const lowStock = medicines.filter(m => m && m.stock_qty < m.reorder_threshold);
  const orders = db.getOrders();
  const patients = ['patient123']; 
  const refillAlerts = patients.flatMap(p => db.calculateRefills(p)).filter(a => a && a.alert);
  
  return {
    medicines,
    lowStock,
    refillAlerts,
    orders: [...orders].sort((a, b) => {
      const dateA = new Date(a?.date || 0).getTime();
      const dateB = new Date(b?.date || 0).getTime();
      return dateB - dateA;
    })
  };
}

export async function chatAction(
  patientId: string, 
  message: string, 
  history: Array<{ role?: string; content?: string }> = [], 
  photoDataUri?: string,
  preferredLanguage?: string
) {
  const safePatientId = (patientId || 'patient123').trim() || 'patient123';
  const trace_id = `tr-${Date.now().toString().slice(-6)}`;
  const trace_url = getTraceUrl(trace_id);
  const safeMessage = String(message || '').trim();
  const safeLanguage = preferredLanguage || 'EN';

  if (!safeMessage && !photoDataUri) {
    return {
      response: safeLanguage === 'MR'
        ? 'कृपया तुमचा प्रश्न किंवा औषधाचे नाव लिहा.'
        : 'Please enter a question or medicine name so I can assist you.',
      trace_url,
    };
  }

  const sanitizedHistory = (Array.isArray(history) ? history : [])
    .filter((item) => item && typeof item.content === 'string' && item.content.trim().length > 0)
    .slice(-12)
    .map((item) => ({
      role: (item.role === 'model' || item.role === 'assistant'
        ? 'model'
        : item.role === 'system'
          ? 'system'
          : 'user') as 'user' | 'model' | 'system',
      content: String(item.content),
    }));

  const lowerMsg = safeMessage.toLowerCase();
  
  try {
    // Route direct English refill timing queries to predictive refill flow;
    // extract matching medicine name (if any) instead of passing the full sentence.
    if (!photoDataUri && lowerMsg.includes('when') && (lowerMsg.includes('due') || lowerMsg.includes('refill') || lowerMsg.includes('exhaust'))) {
      const matchedMed = db.getMedicines().find((m) => lowerMsg.includes(m.name.toLowerCase()));
      const response = await aiPoweredPredictiveRefillInquiry({
        patientId: safePatientId,
        medicineName: matchedMed?.name,
        preferred_language: safeLanguage,
        user_message: safeMessage,
      });
      
      return {
        response,
        trace_url
      };
    } 
    
    // Default to main AI Pharmacy Assistant flow (supports inventory, orders, refills, English/Hinglish/Marathi)
    const result = await automatedPrescriptionOrdering({
      patient_id: safePatientId,
      message: safeMessage || 'Prescription attached',
      history: sanitizedHistory,
      trace_id,
      photoDataUri,
      preferred_language: safeLanguage
    });

    if (!result) {
      throw new Error('AI Pharmacy Assistant failed to return a valid response.');
    }

    // Refresh UI data if any orders/inventory changed
    revalidatePath('/admin');
    revalidatePath('/inventory');
    revalidatePath('/orders');
    revalidatePath('/refills');

    return {
      response: result.response,
      trace_url,
      order_id: result.order_id,
      order_details: result.order_details,
      entities: result.detected_entities,
      recommended_medicines: result.recommended_medicines,
    };

  } catch (error: unknown) {
    console.error('Chat Action Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Service temporarily unavailable';
    const isApiKeyError = /api[_ ]?key|unauthorized|permission/i.test(errorMessage);
    const isRateLimit = /429|503|quota|resource_exhausted|rate[_ ]?limit|unavailable|high demand/i.test(errorMessage);
    return {
      response: safeLanguage === 'MR'
        ? isRateLimit
          ? 'सध्या AI सेवेची मर्यादा पूर्ण झाली आहे. कृपया काही सेकंदांनंतर पुन्हा प्रयत्न करा किंवा Medicine Finder (/chat) वापरा.'
          : 'माफ करा, सध्या AI सहाय्यकाशी संपर्क साधताना तांत्रिक अडचण आली आहे. कृपया पुन्हा प्रयत्न करा किंवा Medicine Finder (/chat) वापरा.'
        : isRateLimit
          ? 'The AI assistant is temporarily busy due to API rate limits. Please wait a few seconds and try again, or use Medicine Finder (/chat).'
          : isApiKeyError
            ? 'I could not reach the Gemini AI service right now. Please verify the GOOGLE_GENAI_API_KEY configuration or browse medicines directly in Medicine Finder (/chat).'
            : `I encountered an error while processing your request (${errorMessage}). Please try again or use Medicine Finder (/chat).`,
      trace_url,
      error: true,
    };
  }
}

export async function updateInventory(medicineId: string, qtyToReduce: number) {
  const newQty = db.updateStock(medicineId, qtyToReduce);
  revalidatePath('/admin');
  revalidatePath('/inventory');
  return { new_stock_qty: newQty };
}

export async function getRefillAlerts(patientId: string) {
  return db.calculateRefills(patientId).filter(a => a && a.alert);
}

export async function createManualOrderAction(patientId: string, medicineId: string, quantity: number, dosage: string) {
  const med = db.getMedicine(medicineId);
  if (!med) throw new Error('Medicine not found');
  if (med.stock_qty < quantity) throw new Error('Insufficient stock');

  const orderId = `ORD-${Date.now().toString().slice(-6)}`;
  const order: Order = {
    id: orderId,
    patient_id: patientId,
    medicine_id: medicineId,
    qty: quantity,
    date: new Date().toISOString(),
    status: 'processing',
    trace_id: 'manual-order',
    total_price: med.unit_price * quantity
  };

  db.addOrder(order);
  db.updateStock(medicineId, quantity);

  revalidatePath('/admin');
  revalidatePath('/inventory');
  revalidatePath('/orders');
  revalidatePath('/refills');

  return {
    order_id: orderId,
    order_details: {
      medicineName: med.name,
      qty: quantity,
      totalPrice: order.total_price,
      deliveryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  };
}
