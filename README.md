# PharmaCortex: Agentic Pharmacy Portal

Welcome to the future of pharmaceutical care. PharmaCortex is an intelligent, autonomous pharmacy management system that uses agentic AI to bridge the gap between patients and fulfillment.

## 🚀 Core Architecture: Brain, Hands, Eyes

### 🧠 The Brain (Reasoning & Orchestration)
**Clinical Reasoning Engine**: Powered by Google Gemini 1.5 Flash and Firebase Genkit 1.x.
- **Clinical Safety Gate**: A strict logic sequence that mandates verification (History -> Inventory -> Prescription) before any database mutation.
- **Predictive Refill Intelligence**: Mathematical grounding using the `Exhaustion = Purchase + (Qty/Dose)` formula to trigger alerts 2 days before supply depletion.

### ✋ The Hands (Real-World Fulfillment)
**Autonomous Execution**: The AI doesn't just talk; it acts through structured tools.
- **Atomic Mutations**: Updates inventory levels and creates order records in Cloud Firestore as linked transactions.
- **Logistics Bridge**: Triggers a functional warehouse fulfillment webhook via internal API routes.
- **Clinical Communications**: Dispatches professional HTML order summaries to patients via Nodemailer.

### 👁️ The Eyes (Multimodal Perception)
**Visual Intelligence**: Utilizing Gemini's vision capabilities for sensory input.
- **Prescription Parsing**: Converts photos of physical prescriptions into structured clinical data (medicineId, dosage, qty).
- **Multilingual Support**: High-accuracy natural language processing in both **English** and **Marathi**.

## 🛠 Enterprise-Grade Tech Stack
- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/) using Server Actions for type-safe backend communication.
- **AI Orchestration**: [Firebase Genkit 1.x](https://firebase.google.com/docs/genkit) - manages tool-calling logic and schema validation.
- **Intelligence**: [Google Gemini 1.5 Flash](https://ai.google.dev/) - utilized for high-speed reasoning and multimodal processing.
- **Data Layer**: [Cloud Firestore](https://firebase.google.com/docs/firestore) - real-time state synchronization with strict Security Rules.
- **Observability**: [Langfuse](https://langfuse.com/) - provides a full audit trail (traces/spans) for every pharmaceutical transaction.
- **UI & Accessibility**: [ShadCN UI](https://ui.shadcn.com/) & [Tailwind CSS](https://tailwindcss.com/) - ensures clinical-grade accessible design.
- **Voice**: [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) - integrated microphone support for hands-free care.

## 🔐 Security & Compliance
This system implements a "Clinical Safety Gate" pattern. All patient data is protected by path-based Firestore Security Rules (`/users/{uid}`), ensuring medical privacy and validating that mutations are authorized before execution. Each order is uniquely linked to an LLM reasoning trace in Langfuse for maximum transparency.
