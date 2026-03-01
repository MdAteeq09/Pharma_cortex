# CuraCare AI: Agentic Pharmacy Portal

Welcome to the future of pharmaceutical care. CuraCare AI is an intelligent pharmacy management system that uses agentic AI to bridge the gap between patients and fulfillment.

## 🚀 Core Features
- **AI Pharmacist**: Chat with a clinical AI to manage prescriptions, check stock, and place orders.
- **Multimodal Rx**: Upload a photo of your prescription for instant AI analysis.
- **Voice-Enabled**: Full speech-to-text support for accessible patient care.
- **Predictive Refills**: AI-powered tracking of your medication cycles with proactive alerts.
- **Audit Registry**: Every AI interaction is traced and audited via Langfuse for maximum safety.
- **Real-time Inventory**: Live warehouse synchronization for accurate stock management.

## 🛠 Tech Stack
- **Next.js 15 (App Router)**
- **Firebase Genkit (AI Orchestration)**
- **Google Gemini 1.5 Flash**
- **Cloud Firestore & Auth**
- **Langfuse (Observability)**
- **ShadCN UI & Tailwind CSS**

## 🔐 Security
This app implements a strict "Clinical Safety Gate" pattern. All data is protected by path-based Firestore Security Rules, ensuring patient data remains private and medical mutations are validated before execution.
