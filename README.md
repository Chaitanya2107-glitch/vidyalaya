# Tech Crystals

An AI-powered personalized learning platform that transforms educational text into presentations and uses an AI learning chatbot to evaluate student understanding and update each student's personal dashboard in real time.

---

## Core Product Loop

```
Teacher provides educational text
        ↓
Gamma AI generates presentation
        ↓
Presentation assigned to students
        ↓
Student studies presentation
        ↓
AI Learning Chatbot assesses understanding
        ↓
Concept and topic mastery calculated
        ↓
Student dashboard updates in real time
        ↓
Strengths, weaknesses, and recommendations shown
```

---

## Prerequisites

- Node.js 18+
- npm 9+
- Python 3.11+
- A [Supabase](https://supabase.com) account (free tier works) — **database only**, no Supabase Auth

---

## Local Setup

### 1. Install dependencies

```bash
npm install
cd backend && pip install -r requirements.txt && cd ..
```

### 2. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned

### 3. Apply the database migrations

1. Open your Supabase project → **SQL Editor**
2. Run `supabase/migrations/20240101000000_initial_schema.sql` (if starting fresh)
3. Run `supabase/migrations/20240102000000_custom_auth.sql`

The second migration replaces Supabase Auth with a custom `profiles` table (email + bcrypt password hash).

### 4. Configure environment variables

**Next.js** — copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

```env
SESSION_SECRET=your-long-random-secret-string
AUTH_API_URL=http://localhost:8000
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Python backend** — copy `backend/.env.example` to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Get `SUPABASE_SERVICE_ROLE_KEY` from **Supabase Dashboard → Settings → API**.

> Never commit `.env.local` or `backend/.env`.

### 5. Start both servers

**Terminal 1 — Python auth API:**

```bash
cd backend
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Next.js:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Creating test users

Go to `/register`, fill in name, email, password, and role. Passwords are hashed with bcrypt by the Python API and stored in Supabase.

---

## Project Structure

```
tech-crystals/
├── app/
│   ├── (auth)/          login, register pages + server actions
│   ├── (teacher)/       teacher route group — layout + dashboard stub
│   ├── (student)/       student route group — layout + dashboard stub
│   ├── globals.css      Tailwind v4 + design tokens
│   └── layout.tsx       root layout
├── backend/
│   ├── main.py          FastAPI auth API (register/login, bcrypt)
│   └── requirements.txt
├── components/
│   └── layout/navbar.tsx
├── lib/
│   ├── auth/            JWT session helpers
│   ├── validation/      auth.ts — Zod schemas
│   └── utils.ts         cn() utility
├── types/database.ts    DB type definitions
├── supabase/migrations/ SQL migration files
├── proxy.ts             Next.js 16 middleware (JWT session + role routing)
└── .env.example         required environment variable names
```

---

## Auth Architecture

- **FastAPI** (`backend/`) — registers users, verifies passwords (bcrypt), writes to Supabase `profiles`
- **Next.js** — UI, JWT session cookies (`SESSION_SECRET`), role-based routing via `proxy.ts`
- **Supabase** — Postgres database only; no Supabase Auth

---

## Development Phases

| Phase | Name | Status |
|---|---|---|
| 1A | Project and UI Foundation | ✅ Complete |
| 1B | Supabase and Database | ✅ Complete |
| 1C | Authentication | ✅ Complete |
| 1D | Role-Based Routing and Authorization | ✅ Complete |
| 1E | Dashboard Shells and Verification | ⏳ Pending |
| 2 | Text-to-Presentation (Gamma AI) | ⏳ Pending |
| 3 | Student Learning System | ⏳ Pending |
| 4 | AI Learning Chatbot | ⏳ Pending |
| 5 | Learning Intelligence | ⏳ Pending |
| 6 | Real-Time Dashboard | ⏳ Pending |
| 7 | Teacher Analytics | ⏳ Pending |
| 8 | Testing and Refinement | ⏳ Pending |
| 9 | UI/UX Polish | ⏳ Pending |

---

## Development Rules

- Build phase by phase. Do not implement future phases until the current one is approved.
- No fake or hardcoded student data anywhere in the application.
- All progress and mastery data must come from real learning activity.
- All AI API keys must remain server-side. Never expose them to the browser.
- The AI chatbot must be tied to specific learning content — not a generic chatbot.
- Simulation is permanently excluded from this project.
- Real-time updates must be driven by actual database changes, not fake timers.

---

## Available Scripts

```bash
npm run dev      # Start Next.js development server
npm run build    # Production build (runs TypeScript check)
npm run lint     # ESLint
npm run start    # Start production server
```
