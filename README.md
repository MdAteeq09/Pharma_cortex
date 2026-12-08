# PharmaCortex: Agentic Pharmacy Portal

Welcome to the future of pharmaceutical care. PharmaCortex is an intelligent, autonomous pharmacy management system that uses agentic AI to bridge the gap between patients and fulfillment.

## 🚀 Core Architecture: Brain, Hands, Eyes

### 🧠 The Brain (Reasoning & Orchestration)
**Clinical Reasoning Engine**: Powered by Google Gemini 1.5 Flash and Firebase Genkit 1.x.
- **Clinical Safety Gate**: A strict logic sequence that mandates verification (History -> Inventory -> Prescription) before any database mutation.
- **Predictive Refill Intelligence**: Uses clinical math to trigger alerts 2 days before supply depletion.

### ✋ The Hands (Real-World Fulfillment)
**Autonomous Execution**: The AI acts through structured tools and the Smart Medicine Finder.
- **Smart Medicine Finder**: A high-performance interface for searching, filtering, and ordering medications in real-time.
- **Atomic Mutations**: Updates inventory levels and creates order records in Cloud Firestore as linked transactions.
- **Clinical Communications**: Dispatches professional HTML order summaries via Nodemailer.

### 👁️ The Eyes (Multimodal Perception)
**Visual Intelligence**: Utilizing Gemini's vision capabilities for sensory input.
- **Prescription Parsing**: Converts photos of physical prescriptions into structured clinical data.
- **Bilingual Support**: High-accuracy processing in both **English** and **Marathi**.

## 🛠 Tech Stack
- **Framework**: Next.js 15 (App Router)
- **AI**: Firebase Genkit 1.x & Google Gemini 1.5 Flash
- **Database**: Cloud Firestore
- **Observability**: Langfuse (Audit Traces)
- **UI**: ShadCN UI & Tailwind CSS

## 📦 Deployment Instructions (GitHub)

To push this project to your GitHub account:

### Step 1: Initialize (If not already done)
```bash
git init
git add .
git commit -m "Initial commit: PharmaCortex with Smart Medicine Finder"
```

### Step 2: Handle "Remote Origin Already Exists"
If you get an error that `origin` already exists, run this:
```bash
git remote remove origin
```

### Step 3: Link to your new repository
```bash
git remote add origin https://github.com/MdAteeq09/Pharma_cortex.git
```

### Step 4: Push to Main
If you receive a "rejected" error (usually because the remote repo has an initial README), use the force flag to overwrite the remote with your local code:
```bash
git branch -M main
git push -f origin main
```

*Note: Use `git push -f` only when setting up a new repository or when you are sure you want to overwrite the remote history.*