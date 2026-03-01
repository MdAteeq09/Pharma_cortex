# CuraCare AI: Agentic Pharmacy Portal

Welcome to the future of pharmaceutical care. CuraCare AI is an intelligent pharmacy management system that uses agentic AI to bridge the gap between patients and fulfillment.

## 🚀 Core Architecture: Brain, Hands, Eyes

### 🧠 The Brain
**Clinical Reasoning Engine**: Powered by Gemini 1.5 Flash and Genkit. It enforces a "Clinical Safety Gate" to ensure all medical orders are verified against inventory and history before execution.

### ✋ The Hands
**Real-World Fulfillment**: The AI doesn't just talk; it acts. It updates inventory, triggers warehouse webhooks, and sends professional clinical email confirmations to patients automatically.

### 👁️ The Eyes
**Multimodal Prescription Parsing**: Upload a photo of your prescription. The AI "sees" the medication details and automatically extracts them for your order history.

## 🛠 Features
- **Predictive Refills**: AI-powered tracking using our `Exhaustion = Purchase + (Qty/Dose)` formula.
- **Voice-Enabled**: Full speech-to-text support in English and Marathi for accessible care.
- **Audit Registry**: Every interaction is traced via Langfuse for maximum safety and transparency.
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
