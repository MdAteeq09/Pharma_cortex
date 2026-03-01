# CuraCare AI: Enterprise Technical Architecture

## 1. MISSION STATEMENT
CuraCare AI is an enterprise-grade agentic healthcare system. It automates pharmaceutical inventory and patient order management using a "Clinical Safety Gate" pattern, ensuring LLM-based decisions are grounded in real-time database state and medical compliance.

## 2. THE CORE PILLARS (BRAIN, HANDS, EYES)

### A. The Brain (Reasoning & Orchestration)
The intelligence layer powered by **Google Gemini 1.5 Flash** and **Firebase Genkit**.
- **Clinical Safety Gate**: A non-negotiable logic sequence that mandates verification before any database mutation.
- **Predictive Refill Intelligence**: Mathematical grounding that calculates exhaustion dates: `Exhaustion = Purchase Date + (Qty / Daily Dosage)`.
- **Contextual Memory**: Full conversation history management to prevent reasoning loops and ensure patient empathy.

### B. The Hands (Real-World Tools)
The operational layer that executes mutations and external interactions.
- **Atomic Fulfillment**: Executes `create_order` and `update_inventory` as linked transactions.
- **Logistics Bridge**: The `trigger_webhook` tool communicates with the warehouse API (`/api/webhook/warehouse`).
- **Patient Notification**: The `send_confirmation_email` tool dispatches professional HTML summaries to patients upon fulfillment.

### C. The Eyes (Multimodal Perception)
The sensory layer utilizing Gemini's vision capabilities.
- **Prescription Analysis**: Converts prescription photos into structured clinical data (medicineId, dosage, qty).
- **Multilingual Support**: High-accuracy parsing and response generation in both **English** and **Marathi**.

## 3. ENTERPRISE TECH STACK
- **Orchestration**: Next.js 15 (App Router) using Server Actions for end-to-end TypeScript safety.
- **AI Brain**: Firebase Genkit 1.x — manages tool-calling logic and schema validation.
- **Intelligence**: Google Gemini 1.5 Flash — utilized for high-speed clinical reasoning and multimodal processing.
- **Data Layer**: Cloud Firestore — provides real-time state synchronization.
- **Observability**: Langfuse — provides a full audit trail (traces/spans) for every pharmaceutical transaction.
- **Design System**: ShadCN UI & Tailwind CSS — ensures clinical accessibility.

## 4. SECURITY & COMPLIANCE
- **Firestore Security Rules**: Strict path-based ownership (`/users/{uid}`) and Admin Role verification.
- **Auditability**: Every order contains a `trace_id` linking the physical order to the LLM's specific reasoning chain in Langfuse.
