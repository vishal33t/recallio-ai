# Recallio (MemoryVault AI)

> **Save anything. Recall everything.**
> An AI-powered screenshot knowledge base that turns scattered screenshots of jobs, internships, courses, products, and events into structured, searchable memories with automatic deadline reminders.

---

## Features

- **Drag-and-Drop Screenshot Upload** — Real-time upload progress with XHR, client-side validation (PNG, JPG, WEBP up to 5 MB), and background processing status polling.
- **Vision AI + OCR Fallback Pipeline** — Uses Google Gemini Vision (`@google/genai`) as primary analyzer with automatic Tesseract.js OCR fallback to extract structured metadata (title, summary, category, company, role, location, deadline, skills, and category-specific details).
- **Automatic Categorization** — Organizes memories into **Jobs**, **Internships**, **Courses**, **Products**, **Events**, and **Other**.
- **Hybrid Keyword + Semantic Search** — Combines full-text keyword matching with `pgvector` embeddings for natural-language recall.
- **Automatic Deadline Reminders** — Detects application and event deadlines from screenshots and schedules reminders automatically, with Email (Resend) and WhatsApp (Meta Cloud API) notification support.
- **Private Cloud Storage** — Stores screenshots in Supabase Storage with batched short-lived signed URLs.
- **Responsive Dashboard** — Clean SaaS interface with mobile navigation drawer, loading skeletons, inline editing, and one-click text copy.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js 15 (App Router), React 19, JavaScript |
| **Styling** | Tailwind CSS v4, Lucide React |
| **Database & ORM** | PostgreSQL (Supabase) + `pgvector`, Prisma 6 |
| **Authentication** | NextAuth v5 (`next-auth` beta) with Credentials + Prisma Adapter |
| **Storage** | Supabase Storage (private bucket + signed URLs) |
| **AI & OCR** | Google Gemini (`@google/genai`), Tesseract.js 5 |
| **Notifications** | Resend (Email), Meta Cloud API (WhatsApp) |

---

## Project Structure

```text
src/
├── app/
│   ├── api/                  # REST API routes (auth, screenshots, memories, reminders, cron)
│   ├── dashboard/            # Protected dashboard, upload, category views, memories, reminders, profile
│   ├── login/                # Sign-in page
│   └── register/             # Account registration page
├── components/               # Reusable UI components (Sidebar, Header, MobileNav, MemoryCard, etc.)
├── lib/                      # Brand config, navigation, Prisma client, Supabase storage helpers
└── services/                 # Business logic (aiService, processingService, memoryService)
prisma/
└── schema.prisma             # Database schema (User, Screenshot, ExtractedInformation, Reminder, etc.)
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

See [`.env.example`](.env.example) for detailed descriptions of all required and optional variables (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `RESEND_API_KEY`, `CRON_SECRET`, etc.).

### 3. Run database migrations

```bash
npx prisma migrate deploy
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma client and build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Run Prisma dev migrations |
| `npm run db:deploy` | Deploy Prisma migrations in production |

---

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import the project in Vercel and add all environment variables from `.env.example`.
3. Configure a Vercel Cron Job (or external scheduler) to call `POST /api/cron/process-reminders` with `Authorization: Bearer <CRON_SECRET>`.
4. Deploy — `postinstall` automatically runs `prisma generate`.
