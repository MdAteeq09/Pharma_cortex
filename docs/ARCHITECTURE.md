# PharmaCortex: Enterprise Technical Architecture

## 1. MISSION STATEMENT
PharmaCortex is an enterprise-grade agentic healthcare system. It automates pharmaceutical inventory and patient order management using a "Clinical Safety Gate" pattern, ensuring LLM-based decisions are grounded in real-time database state and medical compliance.

## 2. THE CORE PILLARS (BRAIN, HANDS, EYES)

### A. The Brain (Reasoning & Orchestration)
The intelligence layer powered by **Google Gemini 1.5 Flash** and **Firebase Genkit**.
- **Clinical Safety Gate**: A non-negotiable logic sequence defined in `automated-prescription-ordering-flow.ts` that mandates:
    1. History Retrieval
    2. Prescription Verification
    3. Inventory Check
    4. Patient Confirmation
    5. Final Execution (Order + Inventory Update)
- **Predictive Refill Intelligence**: Mathematical grounding that calculates exhaustion dates: `Exhaustion = Purchase Date + (Qty / Daily Dosage)`. It flags "Alert Orange" exactly 2 days before exhaustion.

### B. The Hands (Real-World Tools)
The operational layer that executes mutations and external interactions.
- **Atomic Fulfillment**: Executes `create_order` and `update_inventory` as linked Firestore mutations via Genkit tools.
- **Logistics Bridge**: The `trigger_webhook` tool communicates with the warehouse API (`/api/webhook/warehouse`) and returns a dispatch reference.
- **Patient Notification**: The `send_confirmation_email` tool dispatches professional HTML summaries via Nodemailer upon successful warehouse dispatch.

### C. The Eyes (Multimodal Perception)
The sensory layer utilizing Gemini's vision capabilities.
- **Prescription Analysis**: Converts prescription photos (via `photoDataUri`) into structured clinical data.
- **Voice Perception**: Uses the browser's Web Speech API for real-time Marathi and English transcription.
- **Multilingual UI**: Comprehensive localization across all dashboards (Admin & Patient) using a central translation registry.

## 3. DATA PERSISTENCE & SECURITY
- **Firestore**: Managed as the source of truth for `Medicines`, `Orders`, and `RefillAlerts`.
- **Security Rules**: Enforces user-level ownership. Users can only read/write to `/users/{uid}/*` paths. Global inventory `/medicines/*` is publicly readable but admin-writable.
- **Role-Based Access**: Administrative tasks (Inventory Management, Global Surveillance) are restricted to accounts verified in the `roles_admin` collection.

## 4. OBSERVABILITY & AUDIT
- **Langfuse Instrumentation**: Every AI flow and tool call is wrapped in a `trace` or `span`.
- **Trace Linkage**: Every physical order document in Firestore stores a `trace_id`, allowing auditors to view the exact LLM reasoning steps that led to that specific clinical order.

## 5. REVALIDATION STRATEGY
- **Real-Time UI**: Uses Next.js `revalidatePath` within server actions to ensure that when the "Hands" (AI) update the inventory, the "Operations Dashboard" reflects the change immediately without a manual page refresh.
