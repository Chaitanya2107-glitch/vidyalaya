# Tech Crystals

An AI-powered personalized learning platform. Teachers turn educational text into AI-generated presentations, assign them to students, and an AI chatbot assesses understanding — updating each student's dashboard with real mastery data.

**Repo:** https://github.com/Chaitanya2107-glitch/vidyalaya (branch: `main`)

---

## For New Agents — Start Here

Read this section first. It tells you what's done, what's not, and where to pick up.

### Current status (as of last session)

| Phase | Name | Backend | Frontend |
|-------|------|---------|----------|
| 1A | Project & UI foundation | Done | Stitch redesign pending |
| 1B | Database (Supabase Postgres) | Done | — |
| 1C | Authentication | Done | Stitch redesign pending |
| 1D | Role-based routing | Done | — |
| 1E | Dashboard shells | Partial | Stitch redesign pending |
| 2 (step 1) | Teacher topics (CRUD) | **Done** | Stitch redesign pending |
| 2 (step 2) | Gamma AI presentations | **Done** | Stitch redesign pending |
| 3 | Student assignments | Not started | — |
| 4 | AI learning chatbot | Not started | — |
| 5 | Learning intelligence | Not started | — |
| 6 | Real-time dashboard | Not started | — |
| 7 | Teacher analytics | Not started | — |
| 8 | Testing & refinement | Not started | — |
| 9 | UI/UX polish | Not started | Stitch handles this |

### Where to start next (backend)

**Next task: Phase 2, step 3 — Presentation preview & assign to students**

Before building:
1. Confirm migration `20240104000000_presentations.sql` has been applied in Supabase
2. Read `app/(teacher)/teacher/presentations/actions.ts` for existing patterns
3. Add `assignments` table migration (or extend presentations for assignment flow per roadmap)
4. Wire assign-to-students server action
5. Student assignment list view (functional stub)

Do **not** build polished UI — functional stubs only. See division of work below.

### Division of work

| Owner | Responsibility |
|-------|----------------|
| **Google Stitch** (parallel) | All frontend design — layouts, colors, components, polish |
| **Backend agent (you)** | Migrations, server actions, validation, auth, API integrations |

- Existing pages are **functional stubs** for testing backend logic
- Do not spend time on UI polish — Stitch designs will replace stubs
- Frontend design spec lives in [`FRONTEND-DESIGN-BRIEF.md`](FRONTEND-DESIGN-BRIEF.md)

### Development rules (non-negotiable)

1. Build **phase by phase** — do not skip ahead
2. **No fake or hardcoded data** — all progress must come from real activity
3. **No simulation** — no fake timers or mock updates
4. **AI keys server-side only** — never expose to browser
5. **AI chatbot tied to content** — not a generic chatbot
6. **Go slow** — small steps, test each piece, avoid bugs
7. **Backend focus** — minimal UI wiring only

---

## Product Vision

```
Teacher creates topic + pastes lesson text
        ↓
AI generates presentation (Gamma AI)
        ↓
Teacher assigns to students
        ↓
Student studies presentation
        ↓
AI chatbot assesses understanding (topic-specific)
        ↓
Concept/topic mastery calculated
        ↓
Student dashboard updates (strengths, weaknesses, recommendations)
        ↓
Teacher sees class + individual analytics
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4 |
| Auth | Custom — bcrypt + JWT httpOnly cookies (no Supabase Auth) |
| Database | Supabase Postgres (service role key, server-side only) |
| Validation | Zod |
| Forms | react-hook-form |
| Middleware | `proxy.ts` (Next.js 16 — replaces `middleware.ts`) |

**No Python backend.** Auth was briefly FastAPI, then consolidated into Next.js server actions.

---

## What's Been Built

### Authentication
- Register (`/register`) — name, email, password, role (teacher/student)
- Login (`/login`) — bcrypt verify, JWT session cookie
- Logout — clears cookie
- `proxy.ts` — protects `/teacher/*` and `/student/*`, enforces role separation
- Session: `lib/auth/session.ts` (jose JWT, 7-day expiry, httpOnly cookie)

### Database tables (applied via SQL migrations)

| Table | Purpose | Migration |
|-------|---------|-----------|
| `profiles` | Users — email, password_hash, full_name, role | `20240102000000_custom_auth.sql` |
| `topics` | Teacher lesson topics — title, subject, content | `20240103000000_topics.sql` |
| `presentations` | Gamma AI presentations per topic — status, URL | `20240104000000_presentations.sql` |

> Migration `20240101000000_initial_schema.sql` is superseded by `20240102000000_custom_auth.sql`. On a fresh project, run 002, 003, and 004.

### Teacher topics (Phase 2, step 1)
- `GET /teacher/topics` — list teacher's topics
- `GET /teacher/topics/new` — create topic form
- Server actions: `createTopicAction`, `deleteTopicAction`, `getTeacherTopics`
- Validation: `lib/validation/topic.ts` (title, optional subject, content 20–50k chars)
- Auth guard: `lib/auth/require-teacher.ts`

### Gamma AI presentations (Phase 2, step 2)
- `GET /teacher/topics/[id]/presentations` — list + generate presentations for a topic
- `GET /teacher/presentations/[id]` — preview ready presentation (Gamma iframe)
- Server actions: `generatePresentationAction`, `getTopicPresentations`, `getPresentationById`
- Gamma client: `lib/ai/gamma.ts` (server-only, uses `GAMMA_API_KEY`)
- Validation: `lib/validation/presentation.ts`
- Status polling: syncs `generating` → `ready`/`failed` on page load via Gamma API

### Dashboards (stubs)
- `/teacher/dashboard` — shows real topic count, links to topics
- `/student/dashboard` — empty placeholder cards

### Routes

```
/                          Landing (redirects if logged in)
/login                     Login
/register                  Register
/teacher/dashboard         Teacher home
/teacher/topics            Topics list
/teacher/topics/new        Create topic
/teacher/topics/[id]/presentations  Topic presentations (generate + list)
/teacher/presentations/[id]  Presentation preview
/student/dashboard         Student home
```

---

## Project Structure

```
tech-crystals/
├── app/
│   ├── (auth)/                 login, register, actions.ts
│   ├── (teacher)/              teacher layout + routes
│   │   └── teacher/
│   │       ├── dashboard/
│   │       └── topics/         list, new, actions.ts
│   ├── (student)/              student layout + dashboard
│   ├── globals.css             design tokens
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── layout/navbar.tsx       minimal stub — Stitch replaces
│   └── teacher/                delete-topic-button.tsx
├── lib/
│   ├── auth/
│   │   ├── session.ts          JWT create/verify/cookie
│   │   ├── password.ts         bcrypt hash/verify
│   │   └── require-teacher.ts  auth guard for teacher actions
│   ├── supabase/
│   │   └── admin.ts            service role client (server only)
│   ├── validation/
│   │   ├── auth.ts             login/register Zod schemas
│   │   └── topic.ts            create topic Zod schema
│   └── utils.ts
├── supabase/migrations/        SQL files — run manually in Supabase SQL Editor
├── types/database.ts             TypeScript DB types (manual, match migrations)
├── proxy.ts                      auth + role routing (Next.js 16)
├── FRONTEND-DESIGN-BRIEF.md      Stitch design spec — not for backend agent
├── .env.example
└── README.md                     this file
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- npm 9+
- Supabase account (free tier)

### Steps

```bash
npm install
cp .env.example .env.local   # fill in values below
npm run dev
```

### Environment variables (`.env.local`)

```env
SESSION_SECRET=long-random-secret-string
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

<<<<<<< HEAD
Optional (future phases):
```env
AI_PROVIDER=openai
OPENAI_API_KEY=
GAMMA_API_KEY=
```

=======
Required for features beyond auth/topics (the rest of the app depends on these):
```env
OPENAI_API_KEY=       # AI tutor chat + mastery assessment (lib/ai/tutor.ts)
GAMMA_API_KEY=        # Presentation generation (lib/ai/gamma.ts)
```

Without `OPENAI_API_KEY`, the student chat/assessment flow returns an error
but does not crash. Without `GAMMA_API_KEY`, presentation generation fails
immediately (topic creation still works).

>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)
### Database migrations

Run in **Supabase → SQL Editor** in order:

1. `supabase/migrations/20240102000000_custom_auth.sql`
2. `supabase/migrations/20240103000000_topics.sql`
3. `supabase/migrations/20240104000000_presentations.sql`
<<<<<<< HEAD
=======
4. `supabase/migrations/RUN_ALL_PENDING.sql` — **required.** Creates
   `assignments`, `chat_sessions`, `chat_messages`, `concept_mastery`, and
   `student_progress`. Without this, assignments, the AI chatbot, and both
   progress/analytics dashboards fail with "table not found" errors.

After running migrations, verify everything is wired up:
```bash
node scripts/check-setup.mjs
```
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)

### Test accounts

Register at `/register` as teacher or student. Old Supabase Auth accounts do not work — start fresh.

---

## Auth Architecture

```
Browser
  → Server Action (login/register)
  → bcrypt verify/hash
  → Supabase profiles table (service role)
  → JWT set in httpOnly cookie (SESSION_SECRET)

Every request
  → proxy.ts reads JWT cookie
  → redirects unauthenticated users to /login
  → enforces teacher/student route separation

Server Components / Actions
  → getSession() or getProfile() from cookie
  → createAdminClient() for DB queries
```

**Security notes:**
- `SUPABASE_SERVICE_ROLE_KEY` and `SESSION_SECRET` never exposed to browser
- RLS disabled on tables — all access via service role on server
- Teachers can only access their own topics (checked in server actions)

---

## Database Schema (current)

### `profiles`
```sql
id            uuid PK
email         text UNIQUE
password_hash text          -- bcrypt, never plaintext
full_name     text
role          text          -- 'teacher' | 'student'
created_at    timestamptz
updated_at    timestamptz
```

### `topics`
```sql
id          uuid PK
teacher_id  uuid FK → profiles.id
title       text
subject     text NULL       -- optional category
content     text            -- lesson text for Gamma AI
created_at  timestamptz
updated_at  timestamptz
```

### `presentations`
```sql
id                   uuid PK
topic_id             uuid FK → topics.id
title                text
status               text          -- 'generating' | 'ready' | 'failed'
gamma_url            text NULL
gamma_id             text NULL
gamma_generation_id  text NULL     -- Gamma API job ID for polling
error_message        text NULL
created_at           timestamptz
updated_at           timestamptz
```

---

## Known Issues / Manual Steps

- **Migration must be run manually** in Supabase SQL Editor — no Supabase CLI wired up
- **`SUPABASE_SERVICE_ROLE_KEY` required** — register/login will fail without it
- **UI is not final** — Stitch is designing frontend in parallel; do not polish stubs
- **Migration 001 superseded** — use 002 + 003 on fresh projects
<<<<<<< HEAD
=======
- **`RUN_ALL_PENDING.sql` required for anything beyond topics/presentations** — assignments, the AI chatbot, and both dashboards depend on the tables it creates (see Local Setup above)
>>>>>>> fa9b270 (Fix mastery avg bug, lint errors, and README migration docs)

---

## Scripts

```bash
npm run dev      # Development server (localhost:3000)
npm run build    # Production build + TypeScript check
npm run lint     # ESLint
npm run start    # Production server
```

---

## Phase Roadmap (remaining)

| Phase | What to build |
|-------|---------------|
| 2 step 2 | ~~`presentations` table, Gamma AI integration, generate + store URL~~ **Done** |
| 2 step 3 | Presentation preview, assign to students |
| 3 | `assignments` table, student assignment list + study view |
| 4 | `chat_sessions` + `chat_messages`, topic-specific AI tutor |
| 5 | `concept_mastery` + `student_progress`, mastery scoring |
| 6 | Real-time dashboard updates (Supabase realtime or polling) |
| 7 | Teacher analytics — class overview, per-student detail |
| 8 | End-to-end testing |
| 9 | UI polish (Stitch) |

---

## Related Files

- [`FRONTEND-DESIGN-BRIEF.md`](FRONTEND-DESIGN-BRIEF.md) — full screen list, design tokens, data contracts for Stitch
- [`types/database.ts`](types/database.ts) — TypeScript types matching migrations
- [`AGENTS.md`](AGENTS.md) — Next.js 16 agent notes (auto-generated by `next dev`)
