import { NextResponse } from 'next/server';

/**
 * @fileOverview Warehouse fulfillment simulation endpoint.
 * Receives order data from the AI Pharmacist and returns a unique dispatch reference.
 */

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    
    console.log('--- [WAREHOUSE LOGISTICS] WEBHOOK RECEIVED ---');
    console.log(`Order ID: ${payload.order_id}`);
    console.log(`Langfuse Trace ID: ${payload.trace_id}`);
    console.log(`Payload: ${JSON.stringify(payload, null, 2)}`);
    
    // Simulate complex warehouse logic/latency
    const dispatchRef = `WH-${Math.random().toString(36).substring(7).toUpperCase()}`;
    
    console.log(`Result: Success - Dispatched with Ref: ${dispatchRef}`);
    console.log('--------------------------------------------');
    
    return NextResponse.json({
      status: 200,
      message: 'dispatched',
      dispatch_ref: dispatchRef,
      estimated_delivery: '24-48 Hours'
    });
  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ status: 500, message: 'Internal Server Error' }, { status: 500 });
  }
}
