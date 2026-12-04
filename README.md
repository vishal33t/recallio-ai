# Recallio (MemoryVault AI)

> **Save anything. Recall everything.**
> An AI-powered personal memory engine that transforms screenshots of job postings, internships, courses, events, and products into a structured, searchable knowledge base with conversational RAG, career skill analytics, and automated deadline reminders.

---

## Key Features

- **Conversational RAG Assistant (`Ask Recallio AI`)** — Ask natural-language questions across all saved screenshots. Uses 3072-dimensional `pgvector` cosine similarity retrieval + Google Gemini synthesis to generate grounded answers with clickable screenshot citations.
- **Career & Memory Analytics Hub** — Real-time telemetry tracking 14-day capture velocity, category distribution, most requested skills across saved opportunities, saved organizations, deadline radar (`T-XD` countdowns), and one-click **CSV / JSON export**.
- **Global `⌘K` Command Palette** — Press `⌘K` / `Ctrl+K` from any workspace page to search memories live, jump between views, or send a question directly to Recallio AI.
- **Vision AI + Tesseract OCR Pipeline** — Dual-stage extraction using Google Gemini Vision (`@google/genai`) with automatic Tesseract.js OCR fallback to capture titles, summaries, companies, roles, locations, deadlines, skills, and category-specific metadata.
- **Hybrid Keyword + Semantic Search** — Search by exact keywords, conceptual `pgvector` semantic similarity, or combined hybrid ranking across all 9 categories.
- **Automatic Deadline Reminders** — Detects due dates inside screenshots and schedules reminders automatically, with Email (Resend) and WhatsApp (Meta Cloud API) alerts.
- **Private Cloud Storage** — Stores screenshots in a private Supabase Storage bucket with batched short-lived signed URLs.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, JavaScript |
| **Styling** | Tailwind CSS v4, Lucide React, Geist & Geist Mono |
| **Database & Vector Store** | PostgreSQL (Supabase) + `pgvector`, Prisma 6 |
| **Authentication** | NextAuth v5 (`next-auth` beta) with Credentials + Prisma Adapter |
| **Storage** | Supabase Storage (private bucket + batched signed URLs) |
| **AI, Embeddings & OCR** | Google Gemini (`@google/genai`), `gemini-embedding-2` (3072-d), Tesseract.js 5 |
| **Notifications** | Resend (Email), Meta Cloud API (WhatsApp) |

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── ai/ask/           # Conversational RAG endpoint (pgvector + Gemini)
│   │   ├── analytics/        # Aggregated skills, timeline, and pipeline telemetry
│   │   ├── cron/             # Scheduled Email + WhatsApp reminder processor
│   │   ├── memories/         # Keyword & pgvector semantic search + info editing
│   │   ├── reminders/        # Reminder CRUD
│   │   └── screenshots/      # Upload (XHR), status polling, OCR/Vision processing
│   ├── dashboard/
│   │   ├── analytics/        # Vault & career analytics hub + CSV/JSON export
│   │   ├── ask/              # Ask Recallio AI RAG console
│   │   ├── memories/         # Hybrid search archive & memory inspector
│   │   ├── reminders/        # Deadline & notification manager
│   │   ├── upload/           # Drag-and-drop capture pipeline
│   │   └── [category]/       # Jobs, Internships, Courses, Products, Events, Other
│   ├── login/                # Sign-in page
│   └── register/             # Account registration page
├── components/               # Sidebar, CommandPalette (⌘K), AskAiStudio, AnalyticsView, etc.
├── lib/                      # Brand config, navigation, Prisma client, Supabase storage helpers
└── services/                 # aiService, analyticsService, processingService, memoryService
prisma/
└── schema.prisma             # User, Screenshot, ExtractedInformation (pgvector), Reminder
```

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd memoryvault-ai
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

See [`.env.example`](.env.example) for details (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `RESEND_API_KEY`, `CRON_SECRET`).

### 3. Run database migrations & start

```bash
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle and run ESLint checks |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Run Prisma dev migrations |
| `npm run db:deploy` | Deploy Prisma migrations in production |
