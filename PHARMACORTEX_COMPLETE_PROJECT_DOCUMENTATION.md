# PharmaCortex — Complete Technical Analysis & Universal AI Project Knowledge Document

> **Document Purpose:** Self-contained, source-verified technical reference for **PharmaCortex** (referred to in earlier docs as *CuraCare AI* and in `package.json` as `nextn`). Designed so any AI assistant or engineer can understand the complete repository, architecture, data flows, gaps, and bugs without repository access.
> **Analysis Basis:** Direct static inspection of every configuration file, source file, security rule, and documentation file under `Pharma_cortex/`, plus execution of `npm run typecheck` and `npm run lint`. No runtime E2E tests against live Firebase or Gemini APIs were executed during this analysis.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Complete Project Structure](#2-complete-project-structure)
3. [Complete Technology Stack](#3-complete-technology-stack)
4. [System Architecture & Diagrams](#4-system-architecture--diagrams)
5. [Complete Firebase Analysis](#5-complete-firebase-analysis)
6. [Module-by-Module Analysis](#6-module-by-module-analysis)
7. [AI Integration Deep Dive](#7-ai-integration-deep-dive)
8. [Medicine Image Handling Investigation](#8-medicine-image-handling-investigation)
9. [Functions, Methods, and Algorithms](#9-functions-methods-and-algorithms)
10. [Dataset and Inputs](#10-dataset-and-inputs)
11. [Security, Error Handling, and Performance](#11-security-error-handling-and-performance)
12. [Deployment and Execution](#12-deployment-and-execution)
13. [Current Status Matrix & Future Scope](#13-current-status-matrix--future-scope)
14. [Testing and Debugging Guide](#14-testing-and-debugging-guide)
15. [Instructions for Future AI Assistants](#instructions-for-future-ai-assistants)

---

## 1. Project Overview

### 1.1 Exact Project Name & Purpose
- **Product / UI Name:** **PharmaCortex** / **PharmaCortex AI** (branding in `src/components/Navbar.tsx`, `src/app/layout.tsx`, `README.md`).
- **Package Name:** `nextn` (`Pharma_cortex/package.json`, version `0.1.0`).
- **Legacy / Prototype Name:** **CuraCare AI** (still present in `docs/blueprint.md` and `firestore.rules` header comments).
- **Purpose:** A Next.js 15 App Router web application for pharmacy operations and patient medication ordering, combining:
  - Role-based patient and administrator portals gated by Firebase Authentication.
  - A **Smart Medicine Finder** catalog, filtering, cart, and checkout experience (`src/components/MedicineFinder.tsx`).
  - Admin operations and inventory analytics dashboards (`src/app/admin/page.tsx`, `src/app/inventory/page.tsx`).
  - Patient and admin order history and predictive refill monitoring (`src/app/orders/page.tsx`, `src/app/refills/page.tsx`).
  - Server-side Google Genkit + Gemini 1.5 Flash AI pharmacist flows with Langfuse trace instrumentation and Nodemailer email dispatch (`src/ai/`, `src/app/actions/pharmacy.ts`, `src/app/lib/email-service.ts`).

### 1.2 Problem the Project Aims to Solve
The system aims to bridge patients and pharmacy fulfillment by:
1. Giving patients a guided way to browse medications, check OTC vs. prescription requirements, place orders, track order lifecycle, and see upcoming refill exhaustion dates.
2. Giving pharmacy administrators real-time visibility into low-stock alerts, category stock distribution, transaction audit logs, and patient refill alerts.
3. Providing an AI clinical pharmacist layer capable of symptom-to-medicine lookup, prescription gating, inventory checks, order execution, predictive refill math, and audit tracing.

### 1.3 Target Users & Responsibilities
| Role Identifier | UI Label | How Assigned | Primary Responsibilities & Access |
| :--- | :--- | :--- | :--- |
| `user` | **Patient** (`Patient Care Portal`) | Default on `/signup` (`users/{uid}.role = 'user'`) or fallback in `FirebaseProvider` when no `roles_admin/{uid}` doc exists | Browse/search/order medicines (`/chat`), view own order history (`/orders`), view own refill cycle (`/refills`). Redirected away from `/admin` and `/inventory`. |
| `admin` | **Administrator** (`Supervising Clinical Interface`) | Firestore `users/{uid}.role === 'admin'` **OR** existence of `/roles_admin/{uid}` when `/users/{uid}` does not exist | All patient routes plus `/admin` (Operations Dashboard) and `/inventory` (Admin Inventory Registry & Analytics), global order view in `/orders`, global refill view in `/refills`. |

### 1.4 Main Features & Modules
1. **Authentication & Role Guard:** Email/password login and patient enrollment via Firebase Auth + Firestore `/users/{uid}` and `/roles_admin/{uid}` (`src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/firebase/provider.tsx`, `src/components/AuthGuard.tsx`).
2. **Smart Medicine Finder (Active `/chat` route):** Search, category/stock/prescription filtering, sorting, cart, 18% GST total display, details modal, mock prescription modal, manual order submission (`src/app/chat/page.tsx`, `src/components/MedicineFinder.tsx`).
3. **Operations & Inventory Dashboards:** Server-rendered admin pages showing stock tables, low-stock flags, Recharts bar/pie charts, ROI projections, refill alerts, and recent orders (`src/app/admin/page.tsx`, `src/components/AdminDashboard.tsx`, `src/app/inventory/page.tsx`, `src/components/InventoryAnalytics.tsx`).
4. **Order History:** Searchable order cards with status progress bar, Langfuse trace external link, and simulated invoice toast (`src/app/orders/page.tsx`).
5. **Predictive Refills:** Displays refill alerts (`days_left <= 2`) computed from order quantity and hardcoded 1 unit/day consumption, with a toast-only notify/reminder button (`src/app/refills/page.tsx`, `src/app/lib/db.ts`).
6. **AI Pharmacist Assistant (Implemented in code, currently orphaned from routing):** Conversational chat UI with Web Speech API voice input, webcam prescription capture, simulated reasoning chain, and Genkit/Gemini tool calling (`src/components/ChatInterface.tsx`, `src/app/actions/pharmacy.ts`, `src/ai/flows/*`).
7. **Localization:** English (`EN`) and Marathi (`MR`) switching via React state in `FirebaseProvider` across `Navbar`, `AdminDashboard`, `OrdersPage`, `RefillsPage`, and `ChatInterface`.

### 1.5 Current Implementation Status (Reality vs. Documentation)
**Critical Architectural Reality:** While `README.md`, `docs/ARCHITECTURE.md`, `docs/backend.json`, and `firestore.rules` describe a Firestore-backed autonomous agentic pharmacy with multimodal prescription vision parsing, the **actual codebase** behaves differently in several decisive ways:
- **In-Memory Data Store:** All medicines (13 seeded items), orders (1 seeded order + runtime orders), and patients (1 seeded patient `'patient123'`) live in a Node.js `global` in-memory object (`globalStore` in `src/app/lib/db.ts`), **not** Cloud Firestore.
- **Firestore Usage:** Cloud Firestore is used **only** for user profiles (`/users/{uid}`) and admin role lookup (`/roles_admin/{uid}`).
- **Orphaned AI Chat UI:** `src/app/chat/page.tsx` renders `<MedicineFinder />`, **not** `<ChatInterface />`. Consequently, `ChatInterface.tsx`, `chatAction`, `automatedPrescriptionOrderingFlow`, and `aiPoweredPredictiveRefillInquiryFlow` are **never triggered by any active page route**.

### 1.6 Partially Implemented Features
- **Authentication & RBAC:** Client-side Firebase Auth and `AuthGuard` work in UI code, but Server Actions (`src/app/actions/pharmacy.ts`) and `/api/webhook/warehouse` have **no server-side authentication or admin checks**.
- **AI Pharmacist Flows:** Defined with Genkit and Gemini 1.5 Flash, but fail `tsc --noEmit` due to `googleAIPlugin.model('gemini-1.5-flash')` returning `Promise<ModelAction>`, ignore `photoDataUri` image content in the prompt, omit `preferred_language` in the ordering prompt, and have no active route mounting `ChatInterface`.
- **Refill Management:** Mathematical exhaustion calculation works for `'patient123'` in `db.ts`, but `getDashboardData()` hardcodes `patients = ['patient123']`, daily dosage is hardcoded to `1`, and the notify/reminder UI action only triggers a client toast.
- **Order Management:** Orders are created with status `'processing'`, but there is no UI or server action to transition statuses, and "Download Invoice" only displays simulated toasts.
- **Localization (`EN`/`MR`):** Translated in `Navbar`, `OrdersPage`, `RefillsPage`, `AdminDashboard`, and `ChatInterface`, but **not** in `MedicineFinder`, `InventoryPage`, `LoginPage`, or `SignupPage`, and language preference is not persisted across reloads.

### 1.7 Planned / Not Implemented Features
- Firestore persistence for `/medicines`, `/users/{patientId}/orders`, `/users/{patientId}/orderHistory`, and `/users/{patientId}/refill_alerts` (schemas/rules exist, code does not read/write them).
- Firebase Storage (no upload/download logic or `storageBucket` config).
- Real prescription image upload/OCR/vision analysis (camera capture in `ChatInterface` sends `photoDataUri` only as `"Prescription Photo Attached: Yes"` text; `MedicineFinder` modal has no `<input type="file">`).
- Real SMS/email reminder generation & delivery for refills (no SMS provider; `email-service.ts` only handles order confirmation emails inside `execute_clinical_order` using Nodemailer/Ethereal fallback).
- Payment gateway integration (none exists).
- Real PDF invoice generation.
- Medicine creation, editing, or restocking UI for admins.

### 1.8 Known Bugs, Limitations, and Technical Debt
1. **Orphaned `ChatInterface` (`src/app/chat/page.tsx`):** `/chat` renders `<MedicineFinder />` instead of `<ChatInterface />`, leaving the entire AI chat UI unreachable.
2. **TypeScript Compilation Failures (`npm run typecheck` exits 2 with 16 errors):** Masked by `typescript: { ignoreBuildErrors: true }` in `next.config.ts`. Most critically, `googleAIPlugin.model('gemini-1.5-flash')` returns `Promise<ModelAction>` instead of a `ModelArgument` in both Genkit flows.
3. **Infinite Modal Loop on Prescription Checkout (`src/components/MedicineFinder.tsx` lines 161–166, 557–561):** Clicking "Establish Authorization" closes the prescription modal and calls `handleCheckout()` again, which re-checks `cart.some(item => item.medicine.prescription_required)` and immediately re-opens the modal forever. Prescription-required items (`Ramipril 10 mg`) cannot be checked out via `MedicineFinder`.
4. **Currency & Tax Mismatch:** `MedicineFinder.tsx` renders prices in `₹` and displays an `18% GST` total (`cartTotal * 1.18`), whereas `createManualOrderAction` saves `total_price: med.unit_price * quantity` (without GST), and `OrdersPage`, `InventoryPage`, `ChatInterface`, and `email-service.ts` render `$`.
5. **Multimodal Prescription Blindness (`automated-prescription-ordering-flow.ts` line 212):** Prompt renders `{{#if photoDataUri}}Prescription Photo Attached: Yes{{/if}}` instead of passing `{{media url=photoDataUri}}` to Gemini.
6. **Refill Flow Query Bug (`src/app/actions/pharmacy.ts` line 61):** `chatAction` passes the entire raw user message as `medicineName: safeMessage` into `aiPoweredPredictiveRefillInquiry`.
7. **Simulated Reasoning Chain (`src/components/ChatInterface.tsx` lines 402–425):** The 5-step "Reasoning Chain" panel animates fixed `setTimeout` delays (`400ms` × 3 + `200ms`) rather than streaming real Genkit tool execution events.
8. **Hardcoded Patient ID in Admin Refill Surveillance (`src/app/actions/pharmacy.ts` line 29):** `getDashboardData()` only evaluates `const patients = ['patient123']`, ignoring orders created by real Firebase UIDs.
9. **Volatile State:** `globalStore` in `db.ts` resets whenever the Node.js server restarts or across serverless instances.
10. **Unconfigured ESLint & Duplicate Lockfile:** `npm run lint` fails non-interactively (masked by `ignoreDuringBuilds: true`), and an extra `package-lock.json` exists in `d:\Full_Stack_Projects\Pharma\`.

---

## 2. Complete Project Structure

### 2.1 Workspace & Repository Layout
Note that the workspace parent folder `d:\Full_Stack_Projects\Pharma\` contains an orphan `package-lock.json` and the actual Git repository folder `Pharma_cortex/`.

```text
d:\Full_Stack_Projects\Pharma\
├── package-lock.json                                  # Extra lockfile triggering Next.js workspace root warning
└── Pharma_cortex/                                     # Actual Git repository & Next.js project root
    ├── .env                                           # Local env vars (GOOGLE_GENAI_API_KEY, NEXT_PUBLIC_APP_URL)
    ├── .firebaserc                                    # Default Firebase project ID mapping
    ├── .genkit/                                       # Local untracked Genkit runtime/trace artifacts
    ├── .gitignore                                     # Standard Node/Next/.env ignore rules
    ├── .idx/                                          # Firebase Studio / Project IDX workspace config
    │   ├── dev.nix
    │   ├── icon.png
    │   └── mcp.json
    ├── .modified                                      # Studio marker file
    ├── apphosting.yaml                                # Firebase App Hosting runtime config
    ├── components.json                                # ShadCN UI generator configuration
    ├── firestore.rules                                # Cloud Firestore security rules
    ├── next-env.d.ts                                  # Next.js TypeScript ambient declarations
    ├── next.config.ts                                 # Next.js config (build/lint error ignores, image remotePatterns)
    ├── package.json                                   # Dependencies & npm scripts
    ├── package-lock.json                              # Project lockfile
    ├── postcss.config.mjs                             # PostCSS config (tailwindcss)
    ├── README.md                                      # High-level project readme & Git push guide
    ├── tailwind.config.ts                             # Tailwind theme & color token config
    ├── tsconfig.json                                  # TypeScript compiler config (`@/*` -> `./src/*`)
    ├── docs/
    │   ├── ARCHITECTURE.md                            # Intended "Brain, Hands, Eyes" architecture doc
    │   ├── backend.json                               # Intended Firestore entity & path blueprint
    │   └── blueprint.md                               # Original CuraCare AI feature & style blueprint
    └── src/
        ├── ai/
        │   ├── dev.ts                                 # Genkit CLI dev entrypoint importing both flows
        │   ├── genkit.ts                              # Genkit + GoogleAI plugin initialization
        │   ├── langfuse.ts                            # Langfuse client & trace URL helper
        │   └── flows/
        │       ├── ai-powered-predictive-refill-inquiry-flow.ts
        │       └── automated-prescription-ordering-flow.ts
        ├── app/
        │   ├── favicon.ico                            # App icon asset
        │   ├── globals.css                            # Tailwind base + CSS theme variables + chat bubble classes
        │   ├── layout.tsx                             # Root HTML shell, Google Fonts Inter, FirebaseClientProvider, AuthGuard, Navbar, Toaster
        │   ├── page.tsx                               # Root `/` server redirect to `/chat`
        │   ├── actions/
        │   │   └── pharmacy.ts                        # Next.js Server Actions (inventory, dashboard, chat, manual order, refills)
        │   ├── admin/
        │   │   └── page.tsx                           # Admin Operations Dashboard route (`/admin`)
        │   ├── api/
        │   │   └── webhook/
        │   │       └── warehouse/
        │   │           └── route.ts                   # Mock warehouse dispatch POST API (`/api/webhook/warehouse`)
        │   ├── chat/
        │   │   └── page.tsx                           # `/chat` route (currently renders MedicineFinder)
        │   ├── inventory/
        │   │   └── page.tsx                           # Admin Inventory Registry & ROI route (`/inventory`)
        │   ├── lib/
        │   │   ├── db.ts                              # In-memory globalStore database & seed data
        │   │   ├── email-service.ts                   # Nodemailer HTML order confirmation email sender
        │   │   └── placeholder-images.json            # Unused placeholder image metadata (3 Unsplash entries)
        │   ├── login/
        │   │   └── page.tsx                           # Login page (`/login`)
        │   ├── orders/
        │   │   └── page.tsx                           # Patient/Admin Order History page (`/orders`)
        │   ├── refills/
        │   │   └── page.tsx                           # Patient/Admin Refill Cycle page (`/refills`)
        │   └── signup/
        │       └── page.tsx                           # Patient Enrollment page (`/signup`)
        ├── components/
        │   ├── AdminDashboard.tsx                     # Client dashboard tables (inventory, refills, orders)
        │   ├── app-sidebar.tsx                        # Unused ShadCN sidebar component (hardcoded Dr. Michael Roberts)
        │   ├── AuthGuard.tsx                          # Client-side route & role protection wrapper
        │   ├── ChatInterface.tsx                      # Orphaned AI Pharmacist chat, voice, camera & manual order UI
        │   ├── FirebaseErrorListener.tsx              # Global Firestore permission-error listener that throws to ErrorBoundary
        │   ├── InventoryAnalytics.tsx                 # Recharts BarChart & PieChart for `/inventory`
        │   ├── MedicineFinder.tsx                     # Active medicine catalog, filter, cart & checkout UI
        │   ├── Navbar.tsx                             # Top header, language toggle (EN/MR), user dropdown & nav bar
        │   └── ui/                                    # 34 ShadCN UI Radix/Tailwind primitives
        ├── firebase/
        │   ├── app.ts                                 # Duplicate Firebase initialization helper (unused; index.ts defines its own)
        │   ├── client-provider.tsx                    # Client wrapper initializing Firebase once via useMemo
        │   ├── config.ts                              # Hardcoded Firebase web SDK config object
        │   ├── error-emitter.ts                       # Typed pub/sub emitter for `permission-error`
        │   ├── errors.ts                              # `FirestorePermissionError` builder for LLM-friendly rule debugging
        │   ├── index.ts                               # Main Firebase init + barrel exports
        │   ├── non-blocking-login.tsx                 # Unused non-blocking auth helpers (anonymous, email signup/signin)
        │   ├── non-blocking-updates.tsx               # Non-blocking Firestore write wrappers emitting permission errors
        │   ├── provider.tsx                           # `FirebaseProvider`, `useFirebase`, `useAuth`, `useFirestore`, `useUser`, `useLogout`
        │   └── firestore/
        │       ├── use-collection.tsx                 # Unused real-time Firestore collection hook
        │       └── use-doc.tsx                        # Unused real-time Firestore doc hook
        ├── hooks/
        │   ├── use-mobile.tsx                         # Viewport `< 768px` hook (used by `ui/sidebar.tsx`)
        │   └── use-toast.ts                           # Toast state manager (used by active UI pages/components)
        └── lib/
            ├── placeholder-images.json                # Empty placeholder array (`{ "placeholderImages": [] }`)
            ├── placeholder-images.ts                  # Unused export `PlaceHolderImages`
            └── utils.ts                               # `cn()` Tailwind class merge helper
```

### 2.2 Detailed File Dependency Reference

| File Path | Responsibility | Key Imports | Depended On By |
| :--- | :--- | :--- | :--- |
| `src/app/layout.tsx` | Root layout, Inter font, wraps app in `FirebaseClientProvider` -> `AuthGuard` -> `Navbar` + `main` + `Toaster` | `globals.css`, `Toaster`, `Navbar`, `FirebaseClientProvider`, `AuthGuard` | All Next.js App Router pages |
| `src/app/page.tsx` | Server-side redirect from `/` to `/chat` | `next/navigation` (`redirect`) | Root route `/` |
| `src/app/login/page.tsx` | Email/password login form | `firebase/auth`, `useAuth`, ShadCN UI | Unauthenticated users via `AuthGuard` |
| `src/app/signup/page.tsx` | Creates Firebase Auth user + non-blocking write to `/users/{uid}` (`role: 'user'`) + redirects to `/chat` | `firebase/auth`, `firebase/firestore`, `useAuth`, `useFirestore`, `setDocumentNonBlocking` | Login page link, `AuthGuard` public path |
| `src/app/chat/page.tsx` | Renders `<MedicineFinder />` (despite `/chat` route name) | `MedicineFinder` | Default authenticated landing route for `user` |
| `src/app/admin/page.tsx` | Force-dynamic Server Component fetching `getDashboardData()` and rendering `AdminDashboard` | `AdminDashboard`, `getDashboardData` | Admin landing route `/admin` |
| `src/app/inventory/page.tsx` | Force-dynamic Server Component computing inventory KPIs & ROI and rendering `InventoryAnalytics` + master table | `getDashboardData`, `InventoryAnalytics`, ShadCN UI | Admin navigation `/inventory` |
| `src/app/orders/page.tsx` | Client page showing user's orders or all orders (if `role === 'admin'`), search, progress bar, Langfuse link, mock invoice toast | `pharmacy.ts`, `useFirebase`, `useToast`, `db.ts` types | Navbar `/orders` |
| `src/app/refills/page.tsx` | Client page showing patient or global refill alerts (`days_left <= 2`) with toast-only notify/reminder action | `pharmacy.ts`, `useFirebase`, `useToast`, `db.ts` types | Navbar `/refills` |
| `src/app/actions/pharmacy.ts` | Server Actions exposing `db` operations and Genkit AI flows + `revalidatePath` | `db.ts`, both AI flows, `langfuse.ts`, `next/cache` | `admin/page.tsx`, `inventory/page.tsx`, `orders/page.tsx`, `refills/page.tsx`, `MedicineFinder.tsx`, `ChatInterface.tsx` |
| `src/app/api/webhook/warehouse/route.ts` | `POST` endpoint simulating warehouse dispatch with random `WH-*` ref | `next/server` | `automated-prescription-ordering-flow.ts` (`execute_clinical_order` tool) |
| `src/app/lib/db.ts` | In-memory `globalStore` holding `medicines`, `orders`, `patients`, plus CRUD & `calculateRefills` | None (pure TypeScript + Node `global`) | `pharmacy.ts`, both AI flows, UI type imports |
| `src/app/lib/email-service.ts` | `'use server'` Nodemailer HTML confirmation dispatcher (Ethereal fallback) | `nodemailer` | `automated-prescription-ordering-flow.ts` |
| `src/ai/genkit.ts` | Initializes `googleAI` plugin & `ai` Genkit instance | `genkit`, `@genkit-ai/google-genai` | Both AI flows |
| `src/ai/dev.ts` | Loads `.env` and registers flows for `genkit start` CLI | `dotenv`, both AI flows | `npm run genkit:dev`, `npm run genkit:watch` |
| `src/ai/langfuse.ts` | Initializes `Langfuse` SDK + `getTraceUrl(traceId)` | `langfuse` | `pharmacy.ts`, `automated-prescription-ordering-flow.ts` |
| `src/ai/flows/automated-prescription-ordering-flow.ts` | Defines 4 Genkit tools + `autonomousPharmacistPrompt` + `automatedPrescriptionOrderingFlow` | `genkit.ts`, `db.ts`, `langfuse.ts`, `email-service.ts` | `pharmacy.ts` (`chatAction`), `dev.ts` |
| `src/ai/flows/ai-powered-predictive-refill-inquiry-flow.ts` | Defines `calculateRefillTool` + `refillInquiryPrompt` + `aiPoweredPredictiveRefillInquiryFlow` | `genkit.ts`, `db.ts` | `pharmacy.ts` (`chatAction`), `dev.ts` |
| `src/components/AuthGuard.tsx` | Blocks unauthenticated access, redirects based on `role` (`admin` -> `/admin`, `user` -> `/chat`) | `useUser` (`firebase/provider`), `next/navigation` | `src/app/layout.tsx` |
| `src/components/Navbar.tsx` | Header, role-filtered nav links, `EN`/`MR` language toggle, logout dropdown | `useFirebase`, `useLogout`, ShadCN UI | `src/app/layout.tsx` |
| `src/components/MedicineFinder.tsx` | Patient context sidebar, search/filter/sort medicine grid, `MedicineImage`, cart, checkout, modals | `useFirebase`, `pharmacy.ts`, `next/image`, `useToast` | `src/app/chat/page.tsx` |
| `src/components/ChatInterface.tsx` | **Orphaned** AI chat UI with voice, webcam, simulated reasoning chain, manual order modal | `useFirebase`, `pharmacy.ts`, `useToast` | **None** (not imported anywhere) |
| `src/components/AdminDashboard.tsx` | Client tables for inventory, refill alerts, and top 8 orders with `Force Refresh` (`router.refresh()`) | `useFirebase`, `db.ts` types, `next/navigation` | `src/app/admin/page.tsx` |
| `src/components/InventoryAnalytics.tsx` | Recharts BarChart (top 6 categories) & PieChart (stock health) | `recharts`, `ui/chart`, `db.ts` types | `src/app/inventory/page.tsx` |
| `src/components/app-sidebar.tsx` | **Unused** sidebar component with hardcoded Dr. Michael Roberts profile | `ui/sidebar`, `next/navigation` | **None** |
| `src/firebase/index.ts` | `initializeFirebase()`, `getSdks()`, re-exports hooks/providers | `firebase/app`, `firebase/auth`, `firebase/firestore`, `config.ts` | `client-provider.tsx`, `signup/page.tsx` |
| `src/firebase/provider.tsx` | Auth state listener, Firestore profile/admin listener, `language` state, hooks | `firebase/auth`, `firebase/firestore`, `FirebaseErrorListener` | `client-provider.tsx`, `Navbar`, `AuthGuard`, `OrdersPage`, `RefillsPage`, `MedicineFinder`, `ChatInterface`, `AdminDashboard`, `LoginPage`, `SignupPage` |

### 2.3 Environment Variable Names (Secrets Omitted)
- **Present in `.env`:**
  - `GOOGLE_GENAI_API_KEY` — Gemini API key consumed by `@genkit-ai/google-genai` in `src/ai/genkit.ts`.
  - `NEXT_PUBLIC_APP_URL` — Base URL used by `execute_clinical_order` (`src/ai/flows/automated-prescription-ordering-flow.ts`) to `POST` to `/api/webhook/warehouse`.
- **Optional environment variables referenced in code (not currently in `.env`):**
  - `GOOGLE_API_KEY`, `GEMINI_API_KEY` — Fallback keys checked in `src/ai/genkit.ts`.
  - `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST` — Checked in `src/ai/langfuse.ts` (defaults to demo placeholders and `https://cloud.langfuse.com`).
  - `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` — Checked in `src/app/lib/email-service.ts` (defaults to Ethereal test SMTP).
- **Assets & Image Directories:** There is **no `public/` directory**. Local static assets consist only of `src/app/favicon.ico` and `.idx/icon.png`. Medicine images are remote HTTPS URLs configured in `src/app/lib/db.ts` and `src/components/MedicineFinder.tsx`.

---

## 3. Complete Technology Stack

| Category | Technology | Declared Version (`package.json`) | Usage Location(s) | Actual Status |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router + Turbopack) | `15.5.9` | `src/app/**`, `next.config.ts` | **Actively used** |
| **UI Library** | React / React DOM | `^19.2.1` | All `.tsx` pages and components | **Actively used** |
| **Language** | TypeScript | `^5` | `tsconfig.json`, all `.ts`/`.tsx` files | **Actively used** (`tsc --noEmit` currently fails; ignored in build) |
| **Styling** | Tailwind CSS + `tailwindcss-animate` + PostCSS | `^3.4.1` / `^1.0.7` / `^8` | `tailwind.config.ts`, `postcss.config.mjs`, `src/app/globals.css` | **Actively used** |
| **Component Library** | ShadCN UI (`@radix-ui/*` + `lucide-react` + `cva` + `clsx` + `tailwind-merge`) | `lucide-react ^0.475.0`, Radix `1.x–2.x` | `src/components/ui/*`, `src/lib/utils.ts` | **Actively used** (`dialog`, `select`, `table`, `card`, `badge`, `progress`, `toast`, `dropdown-menu`, `avatar`, `scroll-area`, `separator`, `alert`, `button`, `input`, `label`) |
| **Charts** | Recharts | `^2.15.1` | `src/components/InventoryAnalytics.tsx`, `src/components/ui/chart.tsx` | **Actively used** on `/inventory` |
| **Backend Architecture** | Next.js Server Actions + Route Handler | Next.js `15.5.9` | `src/app/actions/pharmacy.ts`, `src/app/api/webhook/warehouse/route.ts`, `src/app/lib/email-service.ts` | **Actively used** (except `chatAction` & webhook are only called by orphaned `ChatInterface`) |
| **Database (Active App Data)** | In-Memory Node `globalStore` | N/A (custom JS object) | `src/app/lib/db.ts` | **Actively used** for medicines, orders, patients, refills |
| **Authentication & Profile DB** | Firebase JS SDK (`firebase/auth`, `firebase/firestore`) | `^11.9.1` | `src/firebase/*`, `src/app/login/page.tsx`, `src/app/signup/page.tsx` | **Partially used** (Auth + `/users` + `/roles_admin` active; Firestore medicine/order/refill collections unused; Firebase Storage unused) |
| **AI Orchestration** | Firebase Genkit + Genkit CLI | `^1.28.0` | `src/ai/genkit.ts`, `src/ai/dev.ts`, `src/ai/flows/*` | **Configured / Orphaned** (broken `tsc` model call; only reachable via orphaned `ChatInterface` or `genkit:dev`) |
| **AI Model** | `@genkit-ai/google-genai` (`gemini-1.5-flash`) | `^1.28.0` | `src/ai/genkit.ts`, both flow files | **Configured / Orphaned** |
| **Schema Validation** | Zod (imported via `genkit` re-export) | `^3.24.2` | `src/ai/flows/*.ts` | **Configured / Orphaned** (direct `'zod'` import unused) |
| **Observability** | Langfuse SDK | `^3.36.0` | `src/ai/langfuse.ts`, `automated-prescription-ordering-flow.ts`, `pharmacy.ts` | **Partially used / Orphaned** (falls back to demo keys; UI links in `/orders` and `ChatInterface` point to hardcoded `project/demo`) |
| **Email Service** | Nodemailer | `^6.9.13` | `src/app/lib/email-service.ts` | **Configured / Orphaned** (called only by `execute_clinical_order` AI tool) |
| **Forms & Carousels & Dates** | `react-hook-form`, `@hookform/resolvers`, `embla-carousel-react`, `react-day-picker`, `date-fns` | `^7.54.2`, `^4.1.3`, `^8.6.0`, `^9.11.3`, `^3.6.0` | `ui/form.tsx`, `ui/carousel.tsx`, `ui/calendar.tsx` | **Unused / Template remnants** (`@hookform/resolvers`, `date-fns`, `patch-package` have zero imports in `src/`; `ui/calendar.tsx` has type errors) |
| **Env Loading** | `dotenv` | `^16.5.0` | `src/ai/dev.ts` | **Used only by Genkit CLI script** |
| **Hosting & Deployment** | Firebase App Hosting | `apphosting.yaml` | `Pharma_cortex/apphosting.yaml`, `.firebaserc` | **Configured** (`maxInstances: 1`) |
| **Version Control** | Git | N/A | `Pharma_cortex/.git` (`origin`: `MdAteeq09/Pharma_cortex.git`) | **Actively used** |

---

## 4. System Architecture & Diagrams

### 4.1 Overall System Architecture
PharmaCortex runs as a single Next.js 15 full-stack application split into two distinct data planes:
1. **Identity Plane (Firebase Client SDK):** Browser clients authenticate directly with Firebase Authentication and subscribe to `/users/{uid}` and `/roles_admin/{uid}` in Cloud Firestore via `FirebaseProvider`.
2. **Operational & AI Plane (Next.js Server + `globalStore`):** Next.js Server Components and Server Actions (`src/app/actions/pharmacy.ts`) read and mutate the in-memory `globalStore` (`src/app/lib/db.ts`). The AI layer (Genkit + Gemini 1.5 Flash + Langfuse + Nodemailer + `/api/webhook/warehouse`) also operates exclusively on `globalStore`, though its frontend entry (`ChatInterface`) is currently unmounted.

```mermaid
flowchart TD
    Browser["Browser Client (React 19 / Next.js App Router)"]
    FirebaseAuth["Firebase Authentication (Email/Password)"]
    Firestore["Cloud Firestore (/users & /roles_admin only)"]
    NextServer["Next.js 15 Server (App Router & Server Actions)"]
    GlobalDB["In-Memory globalStore (src/app/lib/db.ts)"]
    GenkitFlows["Genkit AI Flows (Gemini 1.5 Flash via @genkit-ai/google-genai)"]
    GeminiAPI["Google Gemini API"]
    Langfuse["Langfuse Cloud (Trace & Span Audit)"]
    WarehouseAPI["Next.js Route Handler (/api/webhook/warehouse)"]
    SMTP["Nodemailer SMTP / Ethereal Fallback"]

    Browser <-->|"Auth SDK (Login/Signup/Session)"| FirebaseAuth
    Browser <-->|"onSnapshot & setDoc (/users, /roles_admin)"| Firestore
    Browser -->|"Server Component Props & Server Actions"| NextServer
    NextServer <-->|"Read/Mutate Medicines, Orders, Refills"| GlobalDB
    NextServer -->|"chatAction (Orphaned in active UI)"| GenkitFlows
    GenkitFlows <-->|"Tools read/write"| GlobalDB
    GenkitFlows <-->|"LLM & Tool Calling"| GeminiAPI
    GenkitFlows -->|"Traces & Spans"| Langfuse
    GenkitFlows -->|"POST dispatch"| WarehouseAPI
    GenkitFlows -->|"sendOrderEmail()"| SMTP
```

*Explanation:* Authentication and role resolution happen entirely on the client against Firebase Auth and Firestore, while all pharmacy business data lives in Node.js server memory (`globalStore`) accessed via Server Components and Server Actions.

### 4.2 Frontend-to-Backend Communication
Frontend pages and client components communicate with the backend in three ways:
1. **Server Component Props (SSR):** `src/app/admin/page.tsx` and `src/app/inventory/page.tsx` (`force-dynamic`) directly invoke `getDashboardData()` on the server and pass serialized props to client components.
2. **Next.js Server Actions:** Client components (`MedicineFinder`, `OrdersPage`, `RefillsPage`, and orphaned `ChatInterface`) invoke `'use server'` functions in `src/app/actions/pharmacy.ts`. Mutations trigger `revalidatePath('/admin' | '/inventory' | '/orders' | '/refills')`.
3. **Direct Client Firebase SDK:** `LoginPage`, `SignupPage`, and `FirebaseProvider` talk directly to Firebase Auth and Cloud Firestore without passing through Next.js API routes.

```mermaid
flowchart LR
    subgraph Client ["Client Components ('use client')"]
        MF["MedicineFinder (/chat)"]
        OP["OrdersPage (/orders)"]
        RP["RefillsPage (/refills)"]
        CI["ChatInterface (Orphaned)"]
        LP["Login & Signup (/login, /signup)"]
    end

    subgraph SSR ["Force-Dynamic Server Pages"]
        AP["AdminPage (/admin)"]
        IP["InventoryPage (/inventory)"]
    end

    subgraph ServerActions ["Server Actions (pharmacy.ts)"]
        GI["getInventory / getPatientInfo / getUserHistory"]
        GD["getDashboardData / getRefillAlerts"]
        MO["createManualOrderAction"]
        CA["chatAction"]
    end

    MF -->|"useEffect + Checkout"| GI
    MF -->|"Checkout"| MO
    OP -->|"useEffect"| GI
    OP -->|"Admin role"| GD
    RP -->|"useEffect"| GD
    CI -.->|"Orphaned"| CA
    CI -.->|"Orphaned"| MO
    AP --> GD
    IP --> GD
    LP -->|"Client SDK"| FB["Firebase Auth + Firestore"]
```

*Explanation:* Active client pages call Server Actions over Next.js's RPC mechanism, whereas Admin and Inventory pages render fresh data on each request via `export const dynamic = 'force-dynamic'`.

### 4.3 Authentication & Role-Based Routing Workflow
```mermaid
sequenceDiagram
    actor U as User
    participant UI as AuthGuard / Login / Signup
    participant Auth as Firebase Auth
    participant FS as Cloud Firestore

    U->>UI: Opens any route (e.g. / or /admin)
    UI->>Auth: onAuthStateChanged listener
    alt Not signed in
        Auth-->>UI: user = null
        UI->>UI: AuthGuard redirects to /login
    else User signs up (/signup)
        U->>UI: Submits name, age, email, password
        UI->>Auth: createUserWithEmailAndPassword()
        Auth-->>UI: UserCredential (uid)
        UI->>FS: setDocumentNonBlocking(/users/{uid}, role="user")
        UI->>UI: Redirects to /chat
    else User signed in
        Auth-->>UI: firebaseUser
        UI->>FS: onSnapshot(/users/{uid})
        alt /users/{uid} exists
            FS-->>UI: role = data.role || "user"
        else /users/{uid} missing
            UI->>FS: onSnapshot(/roles_admin/{uid})
            FS-->>UI: role = exists ? "admin" : "user"
        end
        UI->>UI: AuthGuard enforces PUBLIC_PATHS & ADMIN_PATHS (/admin, /inventory)
    end
```

*Explanation:* `FirebaseProvider` resolves the user's role by first listening to `/users/{uid}`; only if that document does not exist does it check `/roles_admin/{uid}`. `AuthGuard` then performs client-side redirects based on `role`.

### 4.4 AI Processing Workflow (Implemented Backend, Orphaned Frontend)
```mermaid
sequenceDiagram
    participant CI as ChatInterface (Orphaned)
    participant PA as chatAction (pharmacy.ts)
    participant RF as Refill Flow
    participant OF as Ordering Flow
    participant DB as globalStore (db.ts)
    participant LF as Langfuse
    participant WH as /api/webhook/warehouse
    participant EM as email-service.ts

    CI->>CI: Runs simulated 5-step timer animation
    CI->>PA: chatAction(patientId, message, history, photoDataUri, lang)
    alt Message matches "when" + ("due"|"refill"|"exhaust") and no photo
        PA->>RF: aiPoweredPredictiveRefillInquiry()
        RF->>DB: calculateRefillTool -> db.calculateRefills(patientId)
        RF-->>PA: Natural language refill response
    else Default ordering path
        PA->>OF: automatedPrescriptionOrdering()
        OF->>LF: langfuse.trace(id = trace_id)
        Note over OF: Gemini 1.5 Flash calls tools as needed
        OF->>DB: search_medicines -> db.searchMedicines()
        OF->>DB: check_prescription_requirement -> db.getMedicine()
        OF->>DB: check_inventory_and_pricing -> db.getMedicine()
        opt User confirmed order
            OF->>DB: execute_clinical_order -> addOrder() + updateStock()
            OF->>WH: POST /api/webhook/warehouse (fire & forget)
            OF->>EM: sendOrderEmail() if patient.email exists
        end
        OF->>LF: trace.update() & langfuse.flush()
        OF-->>PA: AutonomousPharmacistOutput
        PA->>PA: revalidatePath(/admin, /inventory, /orders, /refills)
    end
    PA-->>CI: { response, trace_url, order_id, order_details, entities }
```

*Explanation:* `chatAction` routes refill-phrased questions to the refill flow and everything else to the ordering flow. Each tool call in the ordering flow creates a Langfuse span, mutates `globalStore` if confirmed, and fires webhook/email side effects asynchronously.

### 4.5 Main Pharmacy Operation Workflow (Active Order Flow)
```mermaid
flowchart TD
    Start["Patient visits /chat (renders MedicineFinder)"] --> Fetch["useEffect calls getInventory(), getPatientInfo(), getUserHistory()"]
    Fetch --> Browse["Patient searches, filters (Category/Stock/Rx), sorts medicines"]
    Browse --> Cart["Patient clicks Add to Cart (local React state)"]
    Cart --> Checkout["Patient clicks Complete Order"]
    Checkout --> RxCheck{"Any cart item has prescription_required = true?"}
    RxCheck -- "Yes (BUG)" --> RxModal["Opens Verification Required modal -> Establish Authorization recalls handleCheckout() -> Infinite loop"]
    RxCheck -- "No (OTC)" --> Loop["For each cart item: createManualOrderAction(uid, medId, qty, '1 per day')"]
    Loop --> Server["Server Action validates stock, adds Order to globalStore, deducts stock_qty"]
    Server --> Reval["revalidatePath('/admin', '/inventory', '/orders', '/refills')"]
    Reval --> Refresh["Clears cart, shows toast, re-fetches getInventory()"]
```

*Explanation:* In the live app, orders are placed through `MedicineFinder`'s cart using `createManualOrderAction`, bypassing the AI pharmacist entirely and encountering an infinite modal loop if any cart item requires a prescription.

---

## 5. Complete Firebase Analysis

### 5.1 Firebase Initialization & Configuration
- **Project ID:** `studio-3869996886-48dd1` (`.firebaserc` & `src/firebase/config.ts`).
- **Initialized Services (`src/firebase/index.ts` and duplicate `src/firebase/app.ts`):**
  - `initializeApp()` is attempted first (for Firebase App Hosting automatic env injection), falling back to `initializeApp(firebaseConfig)` from `src/firebase/config.ts`.
  - Only `getAuth(firebaseApp)` and `getFirestore(firebaseApp)` are initialized.
- **Note on Redundancy:** `src/firebase/app.ts` duplicates `initializeFirebase()` and `getSdks()` identically to `src/firebase/index.ts`; nothing imports `app.ts`.

### 5.2 Firebase Authentication
- **Authentication Methods Implemented:**
  - `signInWithEmailAndPassword` in `src/app/login/page.tsx`.
  - `createUserWithEmailAndPassword` in `src/app/signup/page.tsx`.
  - `signOut` via `useLogout()` in `src/firebase/provider.tsx`, invoked by `src/components/Navbar.tsx`.
  - *Unused helpers:* `src/firebase/non-blocking-login.tsx` exports `initiateAnonymousSignIn`, `initiateEmailSignUp`, and `initiateEmailSignIn`, none of which are imported anywhere. (`docs/backend.json` lists `"anonymous"` as a provider, but no UI uses anonymous auth.)
- **Login Process:** `LoginPage` awaits `signInWithEmailAndPassword(auth, email, password)`. On success, `FirebaseProvider`'s `onAuthStateChanged` listener fires, resolves the profile/role, and `AuthGuard` redirects `/login` -> `/admin` (if `role === 'admin'`) or `/chat` (otherwise). Notice there is no `"Forgot?"` reset handler (`<Link href="#">`).
- **Registration Process:** `SignupPage` awaits `createUserWithEmailAndPassword(auth, email, password)`, constructs `{ uid, email, name, age: parseInt(age, 10), role: 'user', createdAt }`, calls `setDocumentNonBlocking(doc(db, 'users', user.uid), profileData, { merge: true })`, and immediately pushes `/chat`.
- **Session Handling & Profile Retrieval (`src/firebase/provider.tsx`):**
  - Subscribes to `onAuthStateChanged(auth, ...)`.
  - When signed in, attaches `onSnapshot` to `/users/{firebaseUser.uid}`.
  - **If `/users/{uid}` exists:** sets `role: data.role || 'user'`, `name: data.name || null`, `age: data.age || null`.
  - **If `/users/{uid}` does NOT exist:** attaches a *nested* `onSnapshot` to `/roles_admin/{firebaseUser.uid}` (note: this inner listener's unsubscribe function is not stored/cleaned up!) and sets `role: adminSnap.exists() ? 'admin' : 'user'`, `name: displayName || emailPrefix || 'User'`, `age: null`.
- **Error Handling:**
  - `LoginPage` and `SignupPage` catch Auth exceptions and render a destructive `<Alert>`.
  - `FirebaseProvider` logs `onAuthStateChanged` and profile `onSnapshot` errors to `console.error`.
  - `non-blocking-updates.tsx`, `use-collection.tsx`, and `use-doc.tsx` wrap permission failures into `FirestorePermissionError` (`src/firebase/errors.ts`) and emit `'permission-error'` via `errorEmitter` (`src/firebase/error-emitter.ts`). `FirebaseErrorListener.tsx` catches the event and throws during React render to bubble to Next.js's error boundary.

### 5.3 Cloud Firestore Collections & Schema Analysis

#### A. Actively Used Collections (Verified in `src/`)
1. **`/users/{userId}`**
   - **Document ID:** Firebase Auth `uid`.
   - **Read by:** `src/firebase/provider.tsx` (`onSnapshot`).
   - **Created by:** `src/app/signup/page.tsx` (`setDocumentNonBlocking` with `{ merge: true }`).
   - **Updated/Deleted by:** Not updated or deleted anywhere in `src/`.
   - **Fields written on signup (`src/app/signup/page.tsx` lines 35–42):**
     - `uid`: `string` (required in signup payload — Firebase Auth UID)
     - `email`: `string | null` (Firebase Auth email)
     - `name`: `string` (User's full legal name)
     - `age`: `number` (`parseInt(age, 10)`)
     - `role`: `string` (Hardcoded `'user'`)
     - `createdAt`: `string` (ISO 8601 timestamp)
   - **Example Document:**
     ```json
     {
       "uid": "abc123xyzUid",
       "email": "jane.smith@example.com",
       "name": "Jane Smith",
       "age": 25,
       "role": "user",
       "createdAt": "2026-10-23T09:00:00.000Z"
     }
     ```
2. **`/roles_admin/{uid}`**
   - **Document ID:** Firebase Auth `uid`.
   - **Read by:** `src/firebase/provider.tsx` (only when `/users/{uid}` does not exist). Also checked by `firestore.rules` `isAdmin()`.
   - **Created/Updated/Deleted by:** Nothing in `src/` (must be provisioned manually in Firebase Console / Admin SDK; `firestore.rules` denies all client writes).
   - **Fields:** Existence-only marker document (`{}` or arbitrary metadata; app only checks `adminSnap.exists()`).

#### B. Documented / Rules-Only Collections (NOT Used by Application Code)
The following paths exist in `firestore.rules` and/or `docs/backend.json`, **but zero files in `src/` read, create, update, or delete them**:
- `/medicines/{medicineId}` (`firestore.rules`, `docs/backend.json`)
- `/users/{patientId}/orders/{orderId}` (`firestore.rules`, `docs/backend.json`)
- `/users/{patientId}/orderHistory/{historyId}` (`firestore.rules` only)
- `/users/{patientId}/refill_alerts/{alertId}` (`docs/backend.json` only — note: `firestore.rules` has NO rule for `refill_alerts`, so any client access would be denied by default!)

### 5.4 Firestore Security Rules Analysis (`firestore.rules`)
- **Rules Summary:**
  - `/users/{userId}`: `get` by owner or admin; `create` by owner; `update` by owner provided `role` key is unchanged (`!request.resource.data.diff(resource.data).affectedKeys().hasAny(['role'])`); `list` and `delete` disallowed.
  - `/medicines/{medicineId}`: `get, list` public (`if true`); `create, update, delete` admin only (`exists(/databases/$(database)/documents/roles_admin/$(request.auth.uid))`).
  - `/users/{patientId}/orders/{orderId}` & `/orderHistory/{historyId}`: `get, list` by owner or admin; `create` by owner when `request.resource.data.patientId == patientId`; `update`/`delete` by existing owner or admin (preserving `patientId`).
  - `/roles_admin/{uid}`: `get` by any signed-in user (`isSignedIn()`); `list, create, update, delete` denied (`false`).
- **Identified Security Gaps:**
  1. **Self-Assigned Admin Role on `/users/{userId}` Create:** Line 56 says `allow create: if isOwner(userId);` with **no** constraint on `request.resource.data.role`. A malicious user could create `/users/{theirUid}` with `{ role: 'admin' }` directly via the client SDK, bypassing `AuthGuard` and gaining UI access to `/admin` and `/inventory` (because `FirebaseProvider` trusts `users/{uid}.role === 'admin'` before checking `roles_admin`, though Firestore `isAdmin()` itself checks `roles_admin`).
  2. **Admin Enumeration via `/roles_admin/{uid}`:** Line 96 allows `get: if isSignedIn()` for *any* `{uid}`, not just `request.auth.uid == uid`, enabling any authenticated user to probe whether arbitrary UIDs are admins.
  3. **Missing Rule for `refill_alerts`:** Documented in `docs/backend.json`, absent from `firestore.rules`.
  4. **Orphaned Rules vs. Server Actions:** Because pharmacy data lives in `globalStore` inside Next.js Server Actions (which do not verify Firebase ID tokens), Firestore security rules do not protect actual medicine/order/refill data at all.

### 5.5 Firebase Storage Analysis
- **Status:** **NOT configured and NOT used.**
- `firebase/storage` is not imported anywhere in `src/`.
- `src/firebase/config.ts` has no `storageBucket` property.
- `ChatInterface.tsx` captures camera images into an in-memory base64 `data:image/jpeg;base64,...` string in React state and passes it directly as `photoDataUri` to `chatAction` without uploading to Storage. `MedicineFinder.tsx`'s prescription modal has no file upload implementation at all.

---

## 6. Module-by-Module Analysis

### A. Dashboard (`/admin` and `/inventory`)
- **Routes & Files:**
  - `/admin`: `src/app/admin/page.tsx` -> `src/components/AdminDashboard.tsx`.
  - `/inventory`: `src/app/inventory/page.tsx` -> `src/components/InventoryAnalytics.tsx`.
- **Data Source:** Both pages use `export const dynamic = 'force-dynamic'` and call `getDashboardData()` (`src/app/actions/pharmacy.ts`), which reads `globalStore` from `src/app/lib/db.ts`.
- **Statistics & Cards:**
  - `/admin`: Renders 3 cards/tables — Inventory Status (all 13 medicines, stock, `Out`/`Low`/`Healthy` badge), Predictive Refill Alerts (only for `'patient123'`), and Recent Transaction Log (top 8 orders sorted descending by date). Includes a `Force Refresh` button (`router.refresh()`).
  - `/inventory`: Renders 4 KPI cards (`Total Products`, `Available Units`, `Low Stock Alerts`, `Projected ROI`), Recharts `BarChart` (top 6 categories by stock) and `PieChart` (Healthy vs. Low Stock vs. Out of Stock — **note bug in `InventoryAnalytics.tsx` line 59**: `{ name: "Out of Stock", value: "#94a3b8", fill: "#94a3b8" }` passes a hex color string instead of `outOfStockCount` as `value`!), Operational Intelligence card (`totalTimeSavedHours` at 12 min/order, `$65/hr`, `$25/lead`), and Master Inventory List table.
- **Navigation:** Top `Navbar.tsx` shows `Inventory` link only to `role === 'admin'`. Note: `Navbar.tsx` has **no** direct nav link to `/admin` (admins land on `/admin` via `AuthGuard` redirect from `/` or `/login`).
- **End-to-End Flow:** `User opens /admin or /inventory` -> `AuthGuard` checks `role === 'admin'` client-side -> Next.js SSR runs `getDashboardData()` -> reads `globalStore` -> renders `AdminDashboard` / `InventoryPage` + `InventoryAnalytics`.

### B. Medicine Inventory (`MedicineFinder` & `db.ts`)
- **Active Data Source:** `INITIAL_MEDICINES` in `src/app/lib/db.ts` (13 products), persisted in Node `globalStore.medicines`.
- **Medicine Schema (`Medicine` in `src/app/lib/db.ts`):**
  `id`, `name`, `category`, `stock_qty`, `reorder_threshold`, `prescription_required`, `dosage`, `unit_price`, `unit`, `description`, `imageUrl?`.
- **Search, Filtering & Sorting (`src/components/MedicineFinder.tsx` lines 106–128):**
  - *Search:* Case-insensitive substring match on `m.name` or `m.category` (client-side `useMemo`). (Server-side `db.searchMedicines` also searches `m.description`.)
  - *Category Filter:* 12 hardcoded badges (`All`, `Pain Relief`, `Antibiotics`, `Vitamins`, `Respiratory`, `Digestive`, `Skin Care`, `Diabetes`, `Cardiac`, `Supplements`, `Eye Care`, `Urology`). Note: `Antibiotics` and `Diabetes` have 0 seeded medicines.
  - *Stock Filter:* `All`, `In Stock` (`stock_qty > 0`), `Low Stock` (`0 < stock_qty < reorder_threshold`), `Out of Stock` (`stock_qty <= 0`).
  - *Prescription Filter:* `All`, `Required` (`prescription_required === true`), `Non-Prescription` (`false`).
  - *Sorting:* `name-asc`, `name-desc`, `price-low`, `price-high`.
- **Stock Management, Restocking & Creation:**
  - Stock is **only** decremented on order (`db.updateStock(id, qty)` clamps at `0`).
  - `updateInventory(medicineId, qtyToReduce)` exists in `pharmacy.ts` but is never called by any UI.
  - There is **no** UI or function for restocking (`+qty`) or creating/editing/deleting medicines.
- **Price & Quantity Calculations:** Cart clamps `qty` between `1` and `medicine.stock_qty`; UI computes `Subtotal`, `GST (18%)`, and `Total Amount (cartTotal * 1.18)` in `₹`, though `createManualOrderAction` ignores GST and saves `med.unit_price * quantity`.
- **Image Rendering & Firestore Operations:** Rendered via `MedicineImage` (`next/image`) in `MedicineFinder.tsx`. Zero Firestore operations exist for medicines.
- **End-to-End Flow:** `User visits /chat` -> `MedicineFinder` calls `getInventory()` -> `pharmacy.ts` returns `db.getMedicines()` -> client filters/sorts `useMemo` -> `MedicineImage` renders `med.imageUrl`.

### C. Order Management
- **Creation Paths:**
  1. **Active UI (`MedicineFinder.tsx`):** Loops over cart items and calls `createManualOrderAction(user?.uid || 'patient123', item.medicine.id, item.qty, '1 per day')`.
  2. **Orphaned UI (`ChatInterface.tsx`):** Manual Order drawer calls `createManualOrderAction(...)`; AI chat calls `chatAction` -> `execute_clinical_order` tool.
- **Order Schema (`Order` in `src/app/lib/db.ts`):**
  `id` (`ORD-` + last 6 digits of timestamp), `patient_id`, `medicine_id`, `qty`, `date` (ISO string), `status` (`'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'`), `trace_id` (`'manual-order'` or `tr-...`), `total_price`.
- **Retrieval (`src/app/orders/page.tsx`):**
  - If `role === 'admin'`: calls `getDashboardData()` (all orders in `globalStore`, sorted newest first).
  - Else if `user`: calls `getUserHistory(user.uid)` (filters `globalStore.orders` by `patient_id === user.uid`).
- **Lifecycle & Status Updates:** All newly created orders are set to `'processing'`. Seed order `ORD-001` is `'delivered'`. **There is no UI or Server Action to update order status** after creation.
- **Inventory Updates & Patient Association:** Both `createManualOrderAction` and `execute_clinical_order` validate `med.stock_qty >= qty`, push the order to `globalStore.orders`, and call `db.updateStock(medicineId, qty)`. Note that `createManualOrderAction` does **not** use a database transaction and does **not** trigger the warehouse webhook or email service.
- **Error Handling:** `createManualOrderAction` throws `'Medicine not found'` or `'Insufficient stock'`, caught in `MedicineFinder`/`ChatInterface` to display a destructive toast.
- **End-to-End Flow:** `User clicks Complete Order` -> `createManualOrderAction` -> validates & mutates `globalStore.orders` + `globalStore.medicines` -> `revalidatePath(...)` -> toast & `getInventory()` refresh.

### D. Refill Management
- **Data Source:** `db.calculateRefills(patientId)` in `src/app/lib/db.ts`, reading `globalStore.patients`, `globalStore.orders`, and `globalStore.medicines`.
- **Upcoming Refill Identification & Deadline Logic:**
  - **Threshold is 2 days (`daysLeft <= 2`), NOT 7 days.** (No 7-day deadline logic exists anywhere in the codebase.)
  - For each historical order of `patientId`: `dailyDosage = 1` (hardcoded), `daysCovered = order.qty / 1`, `exhaustionDate = purchaseDate + daysCovered * 86400000ms`, `daysLeft = Math.ceil((exhaustionDate - today) / 86400000ms)`, `alert = daysLeft <= 2`.
  - **Critical Limitation:** `db.getPatient(patientId)` only has `'patient123'` (`John Doe`), so `calculateRefills(user.uid)` returns `[]` for any newly signed-up Firebase user! And `getDashboardData()` only queries `['patient123']`.
- **Patient Selection, Reminder Inputs, SMS/Email Content Generation & Delivery:**
  - **Not implemented for refills.** `src/app/refills/page.tsx` has no patient selector, no reminder input form, no SMS/email content generation, no output validation, and no copy functionality. Clicking `Notify Patient` / `Set Reminder` calls `handleNotify`, which **only** triggers a `toast()` message. No external SMS or email delivery is integrated for refills.
- **End-to-End Flow:** `User visits /refills` -> `RefillsPage` calls `getDashboardData()` (admin) or `getRefillAlerts(user.uid)` (user) -> `db.calculateRefills` filters `daysLeft <= 2` -> renders cards -> clicking Notify/Reminder displays local toast.

### E. AI Pharmacist Assistant
- **Current Routing Status:** **Orphaned.** `src/components/ChatInterface.tsx` implements the UI, **but `src/app/chat/page.tsx` renders `<MedicineFinder />` instead.**
- **Flow & Config Files:** `src/ai/genkit.ts`, `src/ai/langfuse.ts`, `src/ai/flows/automated-prescription-ordering-flow.ts`, `src/ai/flows/ai-powered-predictive-refill-inquiry-flow.ts`, `src/app/actions/pharmacy.ts`.
- **Capabilities Coded (in `ChatInterface.tsx` + flows):**
  - Conversation `history` mapped to `{ role: 'user' | 'model', content }`.
  - Web Speech API microphone input (`en-US` / `mr-IN`).
  - Webcam capture (`getUserMedia` + canvas `toDataURL('image/jpeg')`).
  - Simulated 5-step Reasoning Chain sidebar (`setTimeout` animations).
  - Extracted Entities sidebar (`medicineName`, `dosage`, `qty`).
  - Inline `OrderCard` rendering on `orderId` + `orderDetails`.
  - Langfuse trace links (`https://cloud.langfuse.com/project/demo/traces/${trace_id}`).
- **Known Issues:** Orphaned from `/chat`, `tsc` error on `googleAIPlugin.model(...)`, `photoDataUri` not passed as `{{media}}`, `preferred_language` missing from ordering prompt, refill inquiry passes full message as `medicineName`, and `ChatInterface` `steps` type error.

### F. Authentication and User Roles
- **User Types:** `'user'` (Patient) and `'admin'` (Administrator).
- **Registration & Login:** `/signup` and `/login` (Firebase Auth Email/Password).
- **Access Restrictions & Routing:** `AuthGuard.tsx` allows `['/login', '/signup']` publicly, restricts `['/inventory', '/admin']` to non-`'user'` roles (i.e., `'admin'`), and routes `/` -> `/admin` (admin) or `/chat` (user).
- **Role Verification Gap:** Enforced strictly client-side in `AuthGuard.tsx` and `Navbar.tsx`; Server Actions do not check auth tokens or roles.

### G. Localization (English & Marathi)
- **Supported Languages:** `'EN'` (default) and `'MR'` stored in React state inside `FirebaseProvider` (`src/firebase/provider.tsx`), toggled in `Navbar.tsx`.
- **Translated Components:** `Navbar.tsx`, `AdminDashboard.tsx`, `OrdersPage`, `RefillsPage`, `ChatInterface.tsx` (each maintains a local `translations` dictionary).
- **Untranslated Components:** `MedicineFinder.tsx`, `InventoryPage`, `LoginPage`, `SignupPage`.
- **AI Language Propagation:** `ChatInterface` maps `'EN'` -> `'English'` and `'MR'` -> `'Marathi'` and passes `preferredLanguage` to `chatAction`:
  - `aiPoweredPredictiveRefillInquiryFlow` includes `{{#if preferred_language}}Preferred Language: {{{preferred_language}}}{{/if}}` and instructs the model to respond in it.
  - `automatedPrescriptionOrderingFlow` accepts `preferred_language` in its Zod schema **but never interpolates it into `autonomousPharmacistPrompt`**.

---

## 7. AI Integration Deep Dive

### 7.1 Technology Role Distinction
| Component | Role in PharmaCortex |
| :--- | :--- |
| **Google Genkit (`genkit`, `@genkit-ai/google-genai`)** | Orchestration framework defining `ai`, `ai.defineTool`, `ai.definePrompt`, and `ai.defineFlow`, plus local dev server (`genkit start`). |
| **Google Gemini (`gemini-1.5-flash`)** | Underlying LLM configured in `autonomousPharmacistPrompt` and `refillInquiryPrompt` for natural language reasoning and tool invocation. |
| **Next.js Server Actions (`'use server'`)** | RPC transport (`chatAction` in `src/app/actions/pharmacy.ts`) invoked by client components to execute server-only AI flows and revalidate Next.js caches. |
| **Zod (`import { z } from 'genkit'`)** | Runtime & compile-time schema definition for flow inputs/outputs and Genkit tool parameters/structured JSON outputs. |

### 7.2 Flow 1: `automatedPrescriptionOrderingFlow`
- **File:** `src/ai/flows/automated-prescription-ordering-flow.ts` (exported wrapper: `automatedPrescriptionOrdering`).
- **Model Config:** `model: googleAIPlugin.model('gemini-1.5-flash')` — **currently causes TS2322 (`Promise<ModelAction>` is not assignable to `ModelArgument`)**.
- **Input Schema (`AutomatedPrescriptionOrderingInputSchema`):**
  `{ patient_id: string, message: string, history?: Array<{role: 'user'|'model'|'system', content: string}>, trace_id: string, photoDataUri?: string, preferred_language?: string }`.
- **Output Schema (`AutonomousPharmacistOutputSchema`):**
  `{ response: string, order_id?: string, order_details?: { medicineName: string, qty: number, totalPrice: number, deliveryDate: string }, detected_entities?: { medicineName?: string, dosage?: string, qty?: string } }`.
- **Tools Provided (all read/write `globalStore` in `db.ts` and record Langfuse spans):**
  1. `search_medicines({ query, trace_id })` -> `db.searchMedicines(query)`
  2. `check_prescription_requirement({ medicine_id, trace_id })` -> `db.getMedicine(medicine_id)` -> `{ required, name, dosage }`
  3. `check_inventory_and_pricing({ medicine_id, trace_id })` -> `db.getMedicine(medicine_id)` -> `{ stock_qty, available, unit_price }`
  4. `execute_clinical_order({ patient_id, medicine_id, qty, trace_id })` -> validates stock, creates `ORD-*` in `db.addOrder`, calls `db.updateStock`, fires non-awaited `POST ${NEXT_PUBLIC_APP_URL || 'http://localhost:9002'}/api/webhook/warehouse`, calls `sendOrderEmail()` if `db.getPatient(patient_id)?.email` exists.
- **System Prompt Instructions:** Greeting protocol (no tools on `"hi"`/`"hello"`), Symptom analysis (`search_medicines`), Inventory & pricing check, Prescription gate (`check_prescription_requirement`), Order summary before confirmation, Execute only on explicit confirmation.
- **Error Handling & Observability:** Wraps flow in `langfuse.trace({ id: input.trace_id, userId: input.patient_id, input: input.message })`, updates trace on success or error, rethrows `Error(errorMsg)`, and flushes Langfuse in `finally`. `chatAction` catches errors and returns a fallback string.
- **Does it currently work?** **Not verified at runtime and broken under `tsc --noEmit`:** (1) `googleAIPlugin.model(...)` returns a `Promise`, (2) `ChatInterface` is unmounted, (3) `photoDataUri` is never sent as image media, (4) `preferred_language` is ignored in the prompt, (5) non-`'patient123'` users have no record in `db.patients`, so `sendOrderEmail` will not trigger for real Firebase users.

### 7.3 Flow 2: `aiPoweredPredictiveRefillInquiryFlow`
- **File:** `src/ai/flows/ai-powered-predictive-refill-inquiry-flow.ts` (exported wrapper: `aiPoweredPredictiveRefillInquiry`).
- **Model Config:** `model: googleAIPlugin.model('gemini-1.5-flash')` — **same TS2322 `Promise<ModelAction>` type error**.
- **Input Schema:** `{ patientId: string, medicineName?: string, medicineId?: string, preferred_language?: string }`.
- **Output Schema:** `z.string()`.
- **Tool Provided:** `calculateRefillTool` (`calculateRefill`) -> calls `db.calculateRefills(patient_id)`, optionally filters by `medicine_name` case-insensitive substring, returns `{ medicine, daysLeft, alert, exhaustionDate }[]`.
- **Caller Bug:** `chatAction` (`src/app/actions/pharmacy.ts` line 58–63) routes messages containing `'when'` AND (`'due'` | `'refill'` | `'exhaust'`) here, passing `medicineName: safeMessage` (the full user sentence instead of an extracted medicine name).
- **Error Handling:** None inside the flow itself; relies on `chatAction`'s `try/catch`.

### 7.4 Autonomy Assessment (Current vs. Future Plans)
- **Not a fully autonomous agentic system:** It does **not** perform autonomous multi-step background planning, persistent memory across sessions, real prescription OCR/vision verification, or real Firestore/payment execution. Currently it is a **single-turn tool-calling LLM prompt pattern** backed by an in-memory store and an orphaned chat component.

---

## 8. Medicine Image Handling Investigation

### 8.1 Trace Case Verification (`16066` — Panthenol Spray)
The exact record:
```js
{
  id: '16066',
  name: 'Panthenol Spray',
  category: 'Skin Care',
  stock_qty: 85,
  reorder_threshold: 20,
  prescription_required: false,
  dosage: '130 g',
  unit_price: 160.95,
  unit: 'Spray',
  imageUrl: 'https://mldrzrohgleb.i.optimole.com/DZ7UBIM-7k3QV524/w:300/h:300/q:auto/https://farmakom.ua/wp-content/uploads/2019/03/Pantenol-sprej-aerozol-58-g-130-g.jpg'
}
```
- **Where is it present?** **Local code only** (`INITIAL_MEDICINES` in `src/app/lib/db.ts` lines 47–59). It is **not** read from or synced with Cloud Firestore.

### 8.2 End-to-End Image URL Data Path
1. `INITIAL_MEDICINES` (`src/app/lib/db.ts`) defines `imageUrl` on each of the 13 `Medicine` objects.
2. Module-level `CLINICAL DATA SYNC LOGIC` (`db.ts` lines 223–241) copies `INITIAL_MEDICINES` into `globalStore.medicines` (or updates `imageUrl`, `name`, `category`, `description`, `unit_price`, `dosage` if `globalStore.medicines` already exists during module re-evaluation).
3. `MedicineFinder` (`src/components/MedicineFinder.tsx`, mounted at `/chat`) calls `getInventory()` -> `db.getMedicines()`.
4. Each medicine card, cart row, recent-order row, and detail modal renders `<MedicineImage src={med.imageUrl} alt={med.name} medicineId={med.id} />`.
5. `MedicineImage` (`MedicineFinder.tsx` lines 37–63) initializes `imgSrc` to `src || DEFAULT_MED_IMAGE` (`https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?...`), renders Next.js `<Image src={imgSrc} fill ... />`, and on error switches `imgSrc` to `DEFAULT_MED_IMAGE`.
6. Next.js Image Optimization validates the hostname against `images.remotePatterns` in `next.config.ts`:
   - `placehold.co`, `images.unsplash.com`, `picsum.photos`, `mldrzrohgleb.i.optimole.com`, `farmakom.ua`.

### 8.3 Why Unrelated Images (Buildings, Bridges, Landscapes) Appeared
1. **Unsplash & Picsum Stock URLs:** `INITIAL_MEDICINES` lines 60–215 use generic `images.unsplash.com/photo-...` URLs, `next.config.ts` whitelists `picsum.photos` (which serves random photos like bridges/buildings/landscapes unless seeded/specific), and `DEFAULT_MED_IMAGE` is a generic Unsplash photo.
2. **Silent Fallback on Host/Network Error:** Any broken URL or unwhitelisted hostname triggers `onError` in `MedicineImage`, silently replacing the image with `DEFAULT_MED_IMAGE` (or previously threw `Runtime Error: Invalid src prop`, as seen in git commit `f1f1fc4` for `mldrzrohgleb.i.optimole.com`).
3. **Unused Placeholder Files:** `src/app/lib/placeholder-images.json` and `src/lib/placeholder-images.ts` exist but are **not** used by `MedicineFinder`.

### 8.4 Why Changing an Image URL May Not Update the Dashboard
1. **`/admin` and `/inventory` Do Not Render Images:** `AdminDashboard.tsx` and `src/app/inventory/page.tsx` render text-only tables (`TableCell`). Images only appear in `MedicineFinder.tsx` (`/chat`).
2. **Firestore Updates Have Zero Effect:** Editing `/medicines/{id}` in Firestore does nothing because `getInventory()` reads `src/app/lib/db.ts`, not Firestore.
3. **Node `globalStore` Module Caching:** In a running server process, `CLINICAL DATA SYNC LOGIC` only executes when `db.ts` is freshly evaluated/reloaded. Without a server reload/restart in production, `globalStore.medicines` retains old URLs.
4. **Unwhitelisted Hostname in `next.config.ts`:** If the new `imageUrl` uses a domain not listed in `next.config.ts` `images.remotePatterns`, Next.js `<Image>` fails with `Invalid src prop` (or falls back to `DEFAULT_MED_IMAGE`).
5. **Next.js Image Cache:** Cached optimized images live under `.next/cache/images/` (`Pharma_cortex/.next/cache/images/`).

### 8.5 Correct Manual Procedure to Update an Image URL for One Medicine
1. Open `Pharma_cortex/src/app/lib/db.ts` and locate the target item in `INITIAL_MEDICINES` (e.g., `id: '16066'`).
2. Replace its `imageUrl` string with the verified HTTPS image URL.
3. Check the URL's hostname; if it is not already in `Pharma_cortex/next.config.ts` under `images.remotePatterns`, add a `{ protocol: 'https', hostname: '<domain>', port: '', pathname: '/**' }` entry.
4. Restart the Next.js server (and clear `.next/cache/images` if the exact same URL path was replaced remotely) and hard-refresh `/chat` in the browser.

---

## 9. Functions, Methods, and Algorithms

### 9.1 Core Data & Business Logic (`src/app/lib/db.ts`)
- `db.getMedicines()`: Returns `globalStore.medicines || []`.
- `db.getMedicine(id)`: String-coerced lookup by `m.id === id`; returns `Medicine | null`.
- `db.searchMedicines(query)`: Case-insensitive substring filter across `name`, `category`, and `description`.
- `db.getOrders()`, `db.getPatient(id)`, `db.getPatientHistory(patientId)`: Array getters/filters on `globalStore`.
- `db.updateStock(medicineId, qtyToReduce)`: Deducts stock via `Math.max(0, med.stock_qty - qtyToReduce)`; returns new `stock_qty` or `null`. **Note:** Does not prevent over-deduction if caller skips checking `med.stock_qty < qty`.
- `db.addOrder(order)`: Pushes `Order` onto `globalStore.orders`.
- `db.calculateRefills(patientId)` (**Predictive Refill Algorithm**):
  1. Look up `patient = db.getPatient(patientId)`; return `[]` if missing.
  2. Fetch `history = db.getPatientHistory(patientId)`.
  3. For each order, resolve `med = db.getMedicine(order.medicine_id)`.
  4. Assume `dailyDosage = 1`; compute `daysCovered = order.qty / dailyDosage`.
  5. Compute `exhaustionDate = purchaseDate + daysCovered * 24 * 60 * 60 * 1000`.
  6. Compute `daysLeft = Math.ceil((exhaustionDate - today) / (1000 * 60 * 60 * 24))`.
  7. Set `alert = daysLeft <= 2` and return `RefillAlert[]`.

### 9.2 Server Actions (`src/app/actions/pharmacy.ts`)
- `getInventory()`, `getMedicine(id)`, `getPatientInfo(patientId)`, `getUserHistory(patientId)`: Thin async wrappers over `db.*`.
- `getDashboardData()`: Aggregates `medicines`, `lowStock` (`stock_qty < reorder_threshold`), `refillAlerts` (hardcoded `patients = ['patient123']`, filtered by `a.alert === true`), and `orders` sorted descending by `date`.
- `chatAction(patientId, message, history, photoDataUri, preferredLanguage)`:
  - Generates `trace_id = 'tr-' + Date.now().toString().slice(-6)` and `trace_url = getTraceUrl(trace_id)`.
  - Routes to `aiPoweredPredictiveRefillInquiry` if `!photoDataUri && lowerMsg.includes('when') && (lowerMsg.includes('due') || lowerMsg.includes('refill') || lowerMsg.includes('exhaust'))`.
  - Otherwise calls `automatedPrescriptionOrdering` and runs `revalidatePath('/admin' | '/inventory' | '/orders' | '/refills')`.
  - Catches errors and returns `{ response: "I encountered an error...", trace_url }`.
- `updateInventory(medicineId, qtyToReduce)`: Calls `db.updateStock` and revalidates `/admin` and `/inventory`.
- `getRefillAlerts(patientId)`: Returns `db.calculateRefills(patientId).filter(a => a && a.alert)`.
- `createManualOrderAction(patientId, medicineId, quantity, dosage)`:
  - Validates medicine exists and `med.stock_qty >= quantity` (throws `Error` otherwise).
  - Creates `Order` (`status: 'processing'`, `trace_id: 'manual-order'`, `total_price: med.unit_price * quantity`), calls `db.addOrder` and `db.updateStock`, revalidates all 4 operational routes, returns `{ order_id, order_details }`. Note: `dosage` parameter is accepted but unused!

### 9.3 Email & Webhook Services
- `sendOrderEmail(data)` (`src/app/lib/email-service.ts`): Builds an HTML order confirmation email and dispatches via `nodemailer.createTransport` using `EMAIL_HOST`/`EMAIL_PORT`/`EMAIL_USER`/`EMAIL_PASS` (falling back to Ethereal test credentials). Catches errors and returns `{ success: boolean, message, messageId?, previewUrl? }`.
- `POST` (`src/app/api/webhook/warehouse/route.ts`): Parses JSON `{ order_id, trace_id }`, logs to stdout, returns `{ status: 200, message: 'dispatched', dispatch_ref: 'WH-...', estimated_delivery: '24-48 Hours' }`.

### 9.4 Frontend Algorithms (`MedicineFinder.tsx`, `InventoryPage`, `InventoryAnalytics.tsx`)
- **Medicine Search/Filter/Sort (`MedicineFinder.tsx`):** `useMemo` chains substring match (`name`/`category`), exact category match, prescription boolean match, stock status thresholds, and `.sort()` by `localeCompare` or numeric `unit_price`.
- **ROI Projection (`src/app/inventory/page.tsx` lines 25–34):**
  `totalTimeSavedHours = Math.round((totalOrders * 12) / 60)` -> `automationSavings = totalTimeSavedHours * 65` -> `leadGenerationValue = activeAlerts * 25` -> `projectedROI = automationSavings + leadGenerationValue`.
- **Category Aggregation (`InventoryAnalytics.tsx` lines 35–43):** Reduces `medicines` by summing `stock_qty` per `category`, sorts descending, slices top 6.

---

## 10. Dataset and Inputs

- **Data Persistence Model:** Static seed data in code (`INITIAL_MEDICINES`, 1 seed order, 1 seed patient) hydrated into a mutable in-memory Node `globalStore` (`src/app/lib/db.ts`), paired with dynamic Firestore documents **only** for user accounts (`/users/{uid}`).
- **Medicine Seed Dataset:** 13 pharmaceutical items (`16066` Panthenol Spray through `202006` Ramipril 10 mg), predominantly featuring German product descriptions (e.g., *Schaumspray zur Anwendung auf der Haut...*). Only 1 item (`Ramipril 10 mg`, ID `202006`) has `prescription_required: true`.
- **Patient & Order Seed Data:** Single patient `patient123` (`John Doe`, age `45`, `CC-9988-AA`, `john.doe@example.com`, history `['Hypertension', 'Seasonal Allergies']`) and single order `ORD-001` (`Paracetamol 500 mg`, `qty: 2`, 7 days ago, `delivered`).
- **External Datasets & ML Training:** **None.** There is no SQLite database, no Excel loader (despite `docs/blueprint.md` mentioning SQLite/Excel), and no custom-trained ML model. Intelligence relies strictly on prompting pre-trained `gemini-1.5-flash` via `@genkit-ai/google-genai`.

---

## 11. Security, Error Handling, and Performance

### 11.1 Security Findings & Risks
1. **Unauthenticated Server Actions:** Every `'use server'` function in `src/app/actions/pharmacy.ts` (`getDashboardData`, `updateInventory`, `createManualOrderAction`, `chatAction`, `getUserHistory`) accepts raw `patientId` / `medicineId` parameters with **no Firebase ID token verification**. Any client could invoke `getDashboardData()` or `createManualOrderAction()` for any `patientId`.
2. **Client-Side-Only RBAC (`AuthGuard.tsx`):** Admin protection relies on `useRouter().replace(...)` in client React code. SSR pages (`/admin`, `/inventory`) still render and execute `getDashboardData()` on the server before `AuthGuard` redirects on the client!
3. **Firestore Role Escalation Gap (`firestore.rules` line 56):** `allow create: if isOwner(userId);` does not restrict `request.resource.data.role`, allowing a newly authenticated user to write `role: 'admin'` to `/users/{uid}` and pass `FirebaseProvider`'s UI admin check.
4. **Admin UID Probing (`firestore.rules` line 96):** `/roles_admin/{uid}` allows `get` for any signed-in user rather than `request.auth.uid == uid`.
5. **Unauthenticated Webhook (`/api/webhook/warehouse`):** Accepts any `POST` JSON without signature or bearer token verification.
6. **Hardcoded Fallback Credentials (`src/app/lib/email-service.ts` lines 32–33 & `src/ai/langfuse.ts` lines 9–10):** `email-service.ts` embeds hardcoded fallback Ethereal test credentials in source code, and `langfuse.ts` embeds fallback demo keys.
7. **Firebase Client Config (`src/firebase/config.ts`):** Contains standard public Firebase web app identifiers (`apiKey`, `projectId`, `appId`, etc.), which are public by design for client SDKs and rely on Firestore Security Rules for protection.
8. **XSS Vector in Email HTML (`src/app/lib/email-service.ts`):** Interpolates `data.patientName` and `data.medicineName` directly into template strings without HTML escaping.

### 11.2 Error Handling & Data Consistency
- **Firestore Errors:** `non-blocking-updates.tsx`, `use-collection.tsx`, and `use-doc.tsx` catch permission errors and throw `FirestorePermissionError` globally via `FirebaseErrorListener` (crashing the React tree intentionally for debugging).
- **Inventory Update Safety:** `createManualOrderAction` and `execute_clinical_order` check `med.stock_qty < qty` synchronously in Node memory, which avoids race conditions within a single Node process, **but** fails to provide persistence or multi-instance consistency. `db.updateStock` clamps at `0`.
- **Missing Server Error Handling:** `createManualOrderAction` is not awaited inside a transaction; `MedicineFinder` loops sequentially `for (const item of cart)` so a failure on item 2 leaves item 1 ordered and deducted.

### 11.3 Performance & Deployment Considerations
- **SSR Overhead:** `/admin` and `/inventory` use `force-dynamic`, re-computing on every request.
- **Image Optimization:** Uses `next/image` with `fill` and `remotePatterns` caching in `.next/cache/images`.
- **Serverless Incompatibility:** `apphosting.yaml` sets `maxInstances: 1`, which masks `globalStore` state-sharing issues while running on a single warm instance, **but** any instance recycle/cold start wipes all runtime orders and stock mutations.
- **Unclosed Firestore Listener (`src/firebase/provider.tsx` line 125):** Nested `onSnapshot(adminDocRef, ...)` inside the `/users/{uid}` snapshot callback is never unsubscribed on user logout or re-auth.

---

## 12. Deployment and Execution

### 12.1 Installation & Environment Setup
All commands run inside `Pharma_cortex/` (`d:\Full_Stack_Projects\Pharma\Pharma_cortex`):
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables in `Pharma_cortex/.env` (names only — never commit real values):**
   - Required for AI flows: `GOOGLE_GENAI_API_KEY` (or `GOOGLE_API_KEY` / `GEMINI_API_KEY`)
   - Required for webhook self-call: `NEXT_PUBLIC_APP_URL` (e.g., `http://localhost:9002` or deployed origin)
   - Optional for Langfuse observability: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST`
   - Optional for SMTP email dispatch: `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`

### 12.2 Local Run & Build Commands (`Pharma_cortex/package.json`)
- **Development server (Next.js + Turbopack):** `npm run dev` (note: `.idx/dev.nix` binds `--port $PORT --hostname 0.0.0.0`, and `automated-prescription-ordering-flow.ts` defaults `NEXT_PUBLIC_APP_URL` fallback to `http://localhost:9002`).
- **Genkit Developer UI:** `npm run genkit:dev` (`genkit start -- tsx src/ai/dev.ts`) or `npm run genkit:watch`.
- **Typecheck:** `npm run typecheck` (`tsc --noEmit`).
- **Lint:** `npm run lint` (`next lint`).
- **Production Build:** `npm run build` (`NODE_ENV=production next build` — note: on Windows PowerShell, `NODE_ENV=production` syntax in `package.json` may fail without `cross-env` unless run under bash/POSIX or `set NODE_ENV=production`).
- **Production Start:** `npm run start` (`next start`).

### 12.3 Hosting & Firebase Configuration
- **Firebase Project:** `studio-3869996886-48dd1` (`.firebaserc`).
- **Firebase App Hosting (`apphosting.yaml`):** Configured with `runConfig: { maxInstances: 1 }`.
- **Firebase Rules Deployment:** `firestore.rules` exists at `Pharma_cortex/firestore.rules` (note: no `firebase.json` is present in `Pharma_cortex/`).

---

## 13. Current Status Matrix & Future Scope

### 13.1 Feature Implementation Status Table

| Feature | Status | Evidence / Files |
| :--- | :--- | :--- |
| **Authentication** | **Implemented but not verified** (at runtime; verified statically) | `src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/firebase/provider.tsx`, `src/components/AuthGuard.tsx`, `src/components/Navbar.tsx` |
| **Dashboard** | **Implemented but not verified** (admin `/admin` & `/inventory` SSR + Recharts) | `src/app/admin/page.tsx`, `src/components/AdminDashboard.tsx`, `src/app/inventory/page.tsx`, `src/components/InventoryAnalytics.tsx` |
| **Medicine Inventory** | **Partially implemented** (in-memory `globalStore`, read/deduct only, no Firestore, no add/restock UI) | `src/app/lib/db.ts`, `src/app/actions/pharmacy.ts`, `src/app/inventory/page.tsx`, `src/components/MedicineFinder.tsx` |
| **Order Management** | **Partially implemented** (create & read in `globalStore`; no status updates; mock invoice toast; Rx loop bug in `MedicineFinder`) | `src/app/orders/page.tsx`, `src/app/actions/pharmacy.ts` (`createManualOrderAction`, `getUserHistory`), `src/components/MedicineFinder.tsx` |
| **Refill Management** | **Partially implemented** (2-day cycle math works only for seeded `'patient123'`; toast-only notify button) | `src/app/refills/page.tsx`, `src/app/lib/db.ts` (`calculateRefills`), `src/app/actions/pharmacy.ts` (`getDashboardData`, `getRefillAlerts`) |
| **AI Reminder Generation** | **Planned / Not implemented** (`RefillsPage` only fires a static toast; no AI reminder text/SMS/email generation) | `src/app/refills/page.tsx` (`handleNotify`) |
| **AI Pharmacist Assistant** | **Configured but not integrated** (Genkit flows & `ChatInterface` exist, but `/chat` mounts `MedicineFinder` and flows fail `tsc`) | `src/components/ChatInterface.tsx` (orphaned), `src/app/chat/page.tsx`, `src/app/actions/pharmacy.ts` (`chatAction`), `src/ai/flows/*` |
| **Smart Medicine Finder** | **Partially implemented** (search/filter/sort/cart work in code; Rx checkout loops infinitely; currency/GST mismatch) | `src/app/chat/page.tsx`, `src/components/MedicineFinder.tsx` |
| **Prescription Verification** | **UI only** (`MedicineFinder` Rx modal loops; `ChatInterface` camera sends text note only, no vision/OCR) | `src/components/MedicineFinder.tsx` (lines 537–564), `src/ai/flows/automated-prescription-ordering-flow.ts` (line 212) |
| **24/7 AI Chatbot** | **Configured but not integrated** (`ChatInterface` is unmounted from any route) | `src/components/ChatInterface.tsx`, `src/app/chat/page.tsx` |
| **SMS/Email Delivery** | **Partially implemented** (Email-only via Nodemailer inside orphaned AI tool; no SMS anywhere; no refill emails) | `src/app/lib/email-service.ts`, `src/ai/flows/automated-prescription-ordering-flow.ts` (lines 154–165) |
| **Payment Gateway** | **Not found** | Absent across entire codebase |

### 13.2 Technical Debt, Improvements & Future Scope
- **Immediate Bug Fixes:**
  1. Fix `googleAIPlugin.model('gemini-1.5-flash')` -> `'googleai/gemini-1.5-flash'` (or `await`) in both Genkit flows.
  2. Fix `MedicineFinder.tsx` prescription checkout loop by separating prescription authorization state from `handleCheckout` and adding real file input.
  3. Mount `ChatInterface` on a dedicated route (e.g., `/assistant` or split `/chat` vs `/finder`) so the AI Pharmacist is reachable.
  4. Fix `InventoryAnalytics.tsx` line 59 (`value: outOfStockCount` instead of `"#94a3b8"`).
  5. Fix `ChatInterface.tsx` `steps` typing, pass `{{media url=photoDataUri}}` and `preferred_language` into `autonomousPharmacistPrompt`, and align currency (`₹` vs `$`) and GST calculation.
- **Architectural Improvements (Future Scope):**
  1. Migrate `src/app/lib/db.ts` (`globalStore`) to Cloud Firestore using `firebase-admin` on the server (or Firestore transactions) for `/medicines`, `/users/{uid}/orders`, and `/users/{uid}/refill_alerts`.
  2. Enforce server-side Firebase ID token verification in all Server Actions and `/api/webhook/warehouse`.
  3. Close `firestore.rules` `allow create` role-escalation loophole on `/users/{userId}` and add rules for `refill_alerts`.
  4. Integrate Firebase Storage for prescription uploads and real PDF generation for invoices.

---

## 14. Testing and Debugging Guide

### 14.1 Observed Check Results
- **Automated Unit / Integration / E2E Tests:** **None exist** in the repository (no Jest, Vitest, Playwright, or Cypress).
- **`npm run typecheck` (`tsc --noEmit`):** **FAILED (Exit Code 2, 16 errors):**
  - `src/ai/flows/ai-powered-predictive-refill-inquiry-flow.ts(83,3)`: `TS2322` (`Promise<ModelAction>` not assignable to `ModelArgument`).
  - `src/ai/flows/automated-prescription-ordering-flow.ts(176,3)`: `TS2322` (`Promise<ModelAction>` not assignable to `ModelArgument`).
  - `src/app/actions/pharmacy.ts(27,37)`, `src/app/inventory/page.tsx(21,45 / 21,50 / 182,36)`, `src/app/lib/db.ts(306,24)`: `TS7006` implicit `any` on `globalStore` arrays.
  - `src/components/ChatInterface.tsx(404, 407, 409, 420, 421, 424)`: `TS2322` (`"loading"` / `"completed"` not assignable to `"pending"`).
  - `src/components/ui/calendar.tsx(57, 60)`: `TS2353` / `TS7031` (`react-day-picker` v9 incompatible `IconLeft` prop).
- **`npm run lint` (`next lint`):** **FAILED (Exit Code 1):** No ESLint configuration file exists in `Pharma_cortex/`, causing `next lint` to prompt interactively for setup and warn about multiple `package-lock.json` files (`D:\Full_Stack_Projects\Pharma\package-lock.json` vs `Pharma_cortex\package-lock.json`).

### 14.2 Common Failure Points & Debugging Playbooks
1. **Firebase Permission Errors (`Missing or insufficient permissions`):**
   - Thrown by `FirebaseErrorListener` using `FirestorePermissionError` (`src/firebase/errors.ts`).
   - Check `firestore.rules` against the exact path and operation logged in the error JSON. Note: `/users/{uid}` is writable only by matching `auth.uid`; `/roles_admin/{uid}` cannot be written from the client.
2. **Next.js Image Loading Errors (`Invalid src prop` or wrong fallback bottle image):**
   - Ensure the image hostname is listed in `Pharma_cortex/next.config.ts` (`images.remotePatterns`).
   - Verify the URL in `INITIAL_MEDICINES` (`src/app/lib/db.ts`) returns HTTP 200 and restart the server so `globalStore` updates.
3. **AI API Errors (`Model timeout`, `API key not valid`, or Genkit prompt error):**
   - Verify `GOOGLE_GENAI_API_KEY` in `Pharma_cortex/.env`.
   - Fix the `googleAIPlugin.model('gemini-1.5-flash')` `Promise<ModelAction>` issue in both files under `src/ai/flows/` before running `npm run genkit:dev`.
4. **Data Reset / Missing Orders Between Requests:**
   - Expected whenever the Next.js server restarts because `src/app/lib/db.ts` stores data in Node `globalStore`, not Firestore.
5. **Webhook `ECONNREFUSED` in `execute_clinical_order`:**
   - Ensure `NEXT_PUBLIC_APP_URL` in `.env` matches the actual local/deployed port (code defaults to `http://localhost:9002`).

---

## INSTRUCTIONS FOR FUTURE AI ASSISTANTS

When assisting the user with **PharmaCortex**, you MUST adhere to the following rules:

1. **Read this document first** before proposing architectural changes, debugging issues, or adding features to PharmaCortex.
2. **Inspect actual source files before editing:** Never rely solely on `README.md`, `docs/ARCHITECTURE.md`, `docs/backend.json`, or `docs/blueprint.md`—those files describe aspirational/legacy designs (such as Firestore-backed medicines/orders, SQLite/Excel, and live prescription OCR) that are **not** implemented in `src/`.
3. **Preserve existing functionality:** Do not break active routes (`/login`, `/signup`, `/chat` with `MedicineFinder`, `/orders`, `/refills`, `/admin`, `/inventory`) or Firebase Auth/profile listeners when refactoring.
4. **Never invent database fields, routes, functions, or APIs:** Confirm exact field names (`stock_qty` in `db.ts` vs `stockQty` in `docs/backend.json`), routes, and function signatures directly in `Pharma_cortex/src/`.
5. **Explicitly distinguish implemented vs. planned features:** Always inform the user when a requested capability (e.g., `ChatInterface` routing, Firestore persistence for medicines/orders, Firebase Storage uploads, SMS refill delivery, payment gateway, server-side auth checks) is orphaned, partially implemented, or unimplemented.
6. **Explain changes clearly and list affected files:** State every file path you modify, why it changed, and any side effects (e.g., `next.config.ts` `remotePatterns`, `globalStore` reset behavior, `tsc --noEmit` status).
7. **Never expose credentials or secrets:** Never output contents of `.env`, API keys, private tokens, or SMTP passwords—reference environment variable names only.
8. **Ask for clarification when intent or status is ambiguous:** For example, ask whether the user wants `/chat` to stay `MedicineFinder`, switch to `ChatInterface`, or split into two separate routes before modifying routing.
