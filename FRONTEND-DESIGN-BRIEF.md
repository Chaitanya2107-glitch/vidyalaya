# Tech Crystals — Frontend Design Brief (Google Stitch)

Use this document when designing UI in **Google Stitch**. You own the frontend. The backend is built separately in Next.js — your designs will be integrated into the codebase once they are ready.

**Product name:** Tech Crystals  
**Tagline:** AI-powered personalized learning platform  
**Audience:** Teachers and students in a classroom or tutoring setting  

---

## Division of Work

| Google Stitch (you) | Backend (separate — not your job) |
|---------------------|-----------------------------------|
| All UI design and visual polish | Database schema & migrations |
| Layout, colors, typography, components | Server actions & API logic |
| Page look and feel | Auth, validation, business rules |
| Responsive design | Supabase queries & integrations |
| Empty states, loading, error UI | Gamma AI, chatbot, progress logic |
| Component library | Data contracts (shapes below) |

**Important:** The current pages in the repo are **functional stubs only** — enough to test the backend. Do not treat them as the final design. Stitch designs are the source of truth for how the app should look.

**Build approach:** Slow and steady. One phase at a time. No fake data in designs.

---

## What We Are Building

Tech Crystals helps teachers turn educational text into AI-generated presentations, assign them to students, and track how well each student understands the material through an AI learning chatbot tied to that specific content.

### Core user journey

```
Teacher creates a topic + pastes lesson text
        → AI generates a presentation (Gamma AI)
        → Teacher assigns it to students
        → Student studies the presentation
        → Student talks to an AI tutor about that topic
        → System scores concept/topic mastery
        → Student dashboard updates (strengths, weaknesses, recommendations)
        → Teacher sees class and individual student analytics
```

---

## Tech Stack (for context only)

- **Frontend:** Next.js 16 + React 19 + Tailwind CSS v4 (your designs get implemented here)
- **Backend:** Next.js server actions, Zod validation, JWT session cookies
- **Database:** Supabase Postgres (not Supabase Auth)
- **Auth:** Custom — bcrypt passwords, httpOnly JWT cookies, teacher/student roles

You do not need to build or worry about the backend. Design against the **data contracts** in each screen section below.

---

## Design Direction

### Overall feel

- **Clean, calm, and trustworthy** — education product, not a gaming app or social feed
- **Professional but friendly** — approachable for students (~12–18) and credible for teachers
- **Clarity over decoration** — information hierarchy matters; avoid clutter
- **Modern SaaS aesthetic** — similar energy to Notion, Linear, or Google Classroom, with a distinct identity

### Visual personality

| Attribute | Direction |
|-----------|-----------|
| Mood | Focused, encouraging, intelligent |
| Density | Comfortable spacing — not cramped, not overly sparse |
| Corners | Soft rounded (`8px`–`12px` on cards and buttons) |
| Shadows | Subtle — light borders preferred over heavy drop shadows |
| Icons | Simple line icons (Lucide-style) |
| Imagery | Minimal — let content and data breathe; no stock photo heroes |

### Color palette

Match these tokens so integration into the codebase is smooth:

| Token | Hex | Usage |
|-------|-----|--------|
| Background | `#ffffff` | Page background |
| Surface | `#f7f8fa` | Page sections, auth background |
| Foreground / Text primary | `#1f2328` | Headings, body text |
| Text muted | `#57606a` | Secondary text, labels, captions |
| Border | `#e5e7eb` | Card borders, dividers, inputs |
| Accent | `#3b82d4` | Primary buttons, links, active states |

**Accent usage:** sparingly — primary CTAs, links, progress highlights, active nav.

### Optional semantic colors (later phases)

| Purpose | Suggested tone |
|---------|----------------|
| Success / mastered | Soft green (`#16a34a` on `#f0fdf4`) |
| Warning / needs work | Soft amber (`#d97706` on `#fffbeb`) |
| Error | Soft red (`#dc2626` on `#fef2f2`) |
| AI / chatbot | Subtle purple or teal — distinguish AI features |

### Typography

- **Font:** System UI — `-apple-system, "Segoe UI", system-ui, sans-serif`
- **Base size:** 15px, line-height 1.6
- **Headings:** Semibold, tight tracking on page titles

### Layout

- **Max content width:** `~1024px` for dashboards
- **Padding:** `16px` mobile, `24px`–`40px` desktop
- **Navbar height:** `56px`, sticky top, white background, bottom border

---

## User Roles

| Role | Primary goal |
|------|----------------|
| **Teacher** | Create content, generate presentations, assign work, monitor students |
| **Student** | View assignments, study, chat with AI tutor, track own progress |

Role badge in navbar: small pill showing `teacher` or `student`.

---

## Screens to Design

Design in this order. Each section includes what the screen needs and the **backend data shape** (when available).

---

### Phase 1 — Auth & Shell

#### 1. Landing page (`/`)

**Purpose:** First impression for logged-out visitors.

**Include:**
- App name: **Tech Crystals**
- Tagline: "AI-powered personalized learning platform"
- CTAs: **Sign in** (primary), **Create account** (outline)
- Centered layout on `#f7f8fa` background

**Backend:** None — static page.

**Status:** Functional stub exists — **redesign in Stitch**.

---

#### 2. Login (`/login`)

**Fields:** Email, Password  
**Actions:** Sign in, link to register  
**States:** Field errors, server error alert (wrong credentials)

**Backend data:**
```ts
// Submitted to loginAction
{ email: string; password: string }
// On success → redirects to role dashboard
// On error → { error: string }
```

**Status:** Functional stub — **redesign in Stitch**.

---

#### 3. Register (`/register`)

**Fields:** Full name, Email, Password, Role (Student / Teacher)  
**Actions:** Create account, link to login  
**States:** Success message, duplicate email error

**Backend data:**
```ts
// Submitted to registerAction
{ full_name: string; email: string; password: string; role: "teacher" | "student" }
// On success → { success: true }
// On error → { error: string }
```

**Status:** Functional stub — **redesign in Stitch**.

---

#### 4. Navbar (logged-in)

**Include:**
- Logo → role dashboard
- Nav links (teacher: Dashboard, Topics — more coming)
- User name + role pill + Sign out

**Backend data (available in layout):**
```ts
{ full_name: string; role: "teacher" | "student" }
```

**Status:** Minimal stub — **redesign in Stitch**.

---

#### 5. Teacher dashboard (`/teacher/dashboard`)

**Include:**
- Greeting with teacher name
- Summary cards: Topics, Presentations, Student Progress

**Backend data:**
```ts
{ full_name: string }
// topics count available — real number, not fake
```

**Status:** Functional stub with real topic count — **redesign in Stitch**.

---

#### 6. Student dashboard (`/student/dashboard`)

**Include:**
- Greeting with student name
- Cards: My Assignments, My Learning Progress, AI Learning Chatbot

**Backend data:**
```ts
{ full_name: string }
// assignment/progress data — coming in Phase 3+
```

**Status:** Empty stub — **design from scratch in Stitch**.

---

### Phase 2 — Teacher Content & Presentations

#### 7. Topics list (`/teacher/topics`) — **BACKEND READY**

**Include:**
- Page title, "+ New Topic" CTA
- Topic cards: title, subject, content preview, created date, delete action
- Empty state when no topics
- "Presentation: coming soon" placeholder per topic

**Backend data (live — design for this shape):**
```ts
topics: Array<{
  id: string;
  title: string;
  subject: string | null;
  content: string;
  created_at: string;   // ISO timestamp
  updated_at: string;
}>
```

**Actions available:** Create (→ `/teacher/topics/new`), Delete (per topic)

**Status:** Backend works. UI is a **minimal stub — this is a priority for Stitch**.

---

#### 8. Create topic (`/teacher/topics/new`) — **BACKEND READY**

**Fields:**
- Title (required, 2–200 chars)
- Subject (optional, max 100 chars)
- Educational content (required, 20–50,000 chars, large textarea)
- Note: "This text will be used to generate your presentation"

**Actions:** Save, Cancel

**Backend data:**
```ts
// Submitted to createTopicAction
{ title: string; subject?: string; content: string }
// On success → redirects to /teacher/topics
// On error → { error: string }
```

**Status:** Backend works. UI is a **minimal stub — priority for Stitch**.

---

#### 9. Edit topic (`/teacher/topics/[id]/edit`) — **NOT BUILT YET**

Same fields as create. Backend will be added when needed.

---

#### 10. Presentations list (`/teacher/topics/[id]/presentations`) — **NOT BUILT YET**

**Include:**
- Breadcrumb: Topics → {Topic name}
- Presentation cards: title, status (`generating` | `ready` | `failed`), created date
- CTA: "Generate presentation"

**Backend data (planned):**
```ts
presentations: Array<{
  id: string;
  topic_id: string;
  title: string;
  status: "generating" | "ready" | "failed";
  gamma_url: string | null;
  created_at: string;
}>
```

**Status:** Design now, backend coming next.

---

#### 11. Presentation preview (`/teacher/presentations/[id]`) — **NOT BUILT YET**

**Include:** Embedded Gamma viewer, topic metadata, Assign to students, Back

---

### Phase 3 — Student Assignments — **NOT BUILT YET**

#### 12. Assignments list (`/student/assignments`)

**Backend data (planned):**
```ts
assignments: Array<{
  id: string;
  presentation_title: string;
  topic_title: string;
  status: "not_started" | "in_progress" | "completed";
  due_date: string | null;
}>
```

---

#### 13. Assignment study view (`/student/assignments/[id]`)

**Include:** Presentation viewer, progress indicator, "Start AI learning session" CTA

---

### Phase 4 — AI Learning Chatbot — **NOT BUILT YET**

#### 14. AI chat session (`/student/assignments/[id]/chat`)

**Purpose:** Topic-specific tutor — NOT generic ChatGPT.

**Include:**
- Header: topic name + "AI Learning Session"
- Chat thread (student right, AI left)
- Context bar: "Discussing: {topic name}"
- Input + send, End session

**Backend data (planned):**
```ts
messages: Array<{
  id: string;
  role: "student" | "assistant";
  content: string;
  created_at: string;
}>
session: { id: string; topic_title: string; status: "active" | "ended" }
```

---

### Phase 5 — Student Progress — **NOT BUILT YET**

#### 15. Student progress (`/student/progress`)

**Include:** Stats cards, per-topic mastery bars, strengths / weaknesses / recommendations sections

**Backend data (planned):**
```ts
overview: { assigned: number; in_progress: number; mastered: number; needs_work: number }
topics: Array<{ topic_title: string; mastery_pct: number; concepts: Array<{ name: string; score: number }> }>
strengths: string[]
weaknesses: string[]
recommendations: string[]
```

---

### Phase 6 — Real-Time Updates

Design Phase 5 screens with live-update states: subtle score animations, toasts, "Last updated" timestamp.

---

### Phase 7 — Teacher Analytics — **NOT BUILT YET**

#### 16. Students list (`/teacher/students`)
#### 17. Student detail (`/teacher/students/[id]`)
#### 18. Class analytics (`/teacher/analytics`)

---

### Phase 9 — Polish (apply everywhere)

- Loading skeletons
- Empty states (icon + message + CTA)
- Error states (friendly + retry)
- Mobile-responsive (especially student screens)
- Focus states and accessibility

---

## Reusable Components to Design

| Component | Notes |
|-----------|-------|
| Button (primary, secondary, ghost, danger) | Primary = `#3b82d4` |
| Text input | Border, accent focus ring |
| Textarea | Tall, for lesson content |
| Select / dropdown | Role selector, filters |
| Card | White, border, rounded |
| Empty state | Icon + title + description + CTA |
| Alert (error, success, info) | Subtle colored backgrounds |
| Navbar | 56px, sticky |
| Role badge pill | Small, muted |
| Progress bar / ring | Mastery % |
| Chat bubble (student / AI) | Distinct alignment |
| Data table | Teacher analytics |
| Stat card | Number + label |
| Breadcrumb | Nested teacher pages |
| Modal / dialog | Confirm delete, assign students |
| Toast | Top-right |
| Loading skeleton | Card and list variants |

---

## UX Rules (Non-Negotiable)

1. **No fake data** — use empty states or clearly labeled placeholders. Never fabricate student progress.
2. **No generic chatbot** — AI is always tied to a specific topic/assignment. Show context prominently.
3. **Role separation** — teachers and students see different screens. Never mix.
4. **Encouraging student tone** — "Areas to improve", not "Failed concepts."
5. **Teacher UI = data-forward** — tables, stats, filters.
6. **Student UI = action-forward** — study, chat, progress.
7. **Accessibility** — contrast, focus rings, readable sizes.

---

## Navigation Structure

### Teacher
```
Dashboard
Topics
Presentations (under Topics or separate — pick one)
Students        (Phase 7)
Analytics       (Phase 7)
```

### Student
```
Dashboard
My Assignments  (Phase 3)
My Progress     (Phase 5)
```

Auth pages: no nav — centered forms only.

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|------------|----------|
| Mobile (`< 640px`) | Single column, hamburger nav if sidebar |
| Tablet (`640px`–`1024px`) | 2-column grids |
| Desktop (`> 1024px`) | Full layout, 3-column grids |

Student screens must work on mobile.

---

## What NOT to Design

- Admin panel, billing, social features
- Generic chatbot homepage
- Gamification (badges, leaderboards, streaks)
- Fake analytics or fabricated progress numbers

---

## Backend Build Status (for Stitch reference)

| Feature | Backend | Frontend (Stitch) |
|---------|---------|-------------------|
| Auth (login/register/logout) | Done | Redesign needed |
| Role routing (teacher/student) | Done | — |
| Teacher dashboard | Partial (topic count) | Redesign needed |
| Student dashboard | Stub only | Design from scratch |
| Topics CRUD | Done (create, list, delete) | **Priority — redesign** |
| Gamma presentations | Not started | Design ahead |
| Student assignments | Not started | Design ahead |
| AI chatbot | Not started | Design ahead |
| Mastery / progress | Not started | Design ahead |
| Teacher analytics | Not started | Design ahead |

---

## Stitch Priority Order

1. Login + Register
2. Teacher dashboard
3. **Topics list + Create topic** (backend is live — design against real data shapes above)
4. Student dashboard
5. Presentations (ahead of backend)
6. Student assignments
7. AI chat session
8. Progress + analytics screens

---

## Stitch Prompt Starter

> Design a screen for **Tech Crystals**, an AI-powered education platform. Style: clean, calm, modern SaaS — white backgrounds, light gray surfaces (`#f7f8fa`), accent blue (`#3b82d4`), system font, soft rounded corners, subtle borders. Audience: teachers and students. This screen is: **[screen name]**. Include: **[features from this doc]**. Use empty states instead of fake data. Mobile-responsive. This is the final design — the current codebase stubs will be replaced with your design.

---

## Design Review Checklist

- [ ] Serves teacher OR student — not both?
- [ ] Primary action obvious?
- [ ] Empty state designed?
- [ ] Error state designed?
- [ ] Matches color tokens?
- [ ] Student UI feels encouraging?
- [ ] Teacher UI surfaces data clearly?
- [ ] Matches backend data shape for that screen?
