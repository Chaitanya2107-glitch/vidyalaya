-- =============================================================================
-- Tech Crystals — RUN ALL PENDING MIGRATIONS
-- =============================================================================
-- Run this ONCE in Supabase SQL Editor after migration 002 (profiles).
-- Creates: topics, presentations, assignments, chat, progress tables.
-- =============================================================================

-- Helper function (safe to re-run)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 003: Topics
-- ---------------------------------------------------------------------------

create table if not exists public.topics (
  id          uuid        primary key default gen_random_uuid(),
  teacher_id  uuid        not null references public.profiles (id) on delete cascade,
  title       text        not null,
  subject     text,
  content     text        not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint topics_title_not_empty check (char_length(trim(title)) > 0),
  constraint topics_content_not_empty check (char_length(trim(content)) > 0)
);

create index if not exists topics_teacher_id_idx on public.topics (teacher_id);
create index if not exists topics_created_at_idx on public.topics (created_at desc);

drop trigger if exists topics_set_updated_at on public.topics;
create trigger topics_set_updated_at
  before update on public.topics
  for each row
  execute function public.set_updated_at();

alter table public.topics disable row level security;

-- ---------------------------------------------------------------------------
-- 004: Presentations
-- ---------------------------------------------------------------------------

create table if not exists public.presentations (
  id                   uuid        primary key default gen_random_uuid(),
  topic_id             uuid        not null references public.topics (id) on delete cascade,
  title                text        not null,
  status               text        not null default 'generating',
  gamma_url            text,
  gamma_id             text,
  gamma_generation_id  text,
  error_message        text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint presentations_title_not_empty check (char_length(trim(title)) > 0),
  constraint presentations_status_valid check (
    status in ('generating', 'ready', 'failed')
  )
);

create index if not exists presentations_topic_id_idx on public.presentations (topic_id);
create index if not exists presentations_status_idx on public.presentations (status);
create index if not exists presentations_created_at_idx on public.presentations (created_at desc);

drop trigger if exists presentations_set_updated_at on public.presentations;
create trigger presentations_set_updated_at
  before update on public.presentations
  for each row
  execute function public.set_updated_at();

alter table public.presentations disable row level security;

-- ---------------------------------------------------------------------------
-- 005: Assignments
-- ---------------------------------------------------------------------------

create table if not exists public.assignments (
  id              uuid        primary key default gen_random_uuid(),
  presentation_id uuid        not null references public.presentations (id) on delete cascade,
  student_id      uuid        not null references public.profiles (id) on delete cascade,
  teacher_id      uuid        not null references public.profiles (id) on delete cascade,
  status          text        not null default 'not_started',
  due_date        timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint assignments_status_valid check (
    status in ('not_started', 'in_progress', 'completed')
  ),
  constraint assignments_unique_presentation_student unique (presentation_id, student_id)
);

create index if not exists assignments_student_id_idx on public.assignments (student_id);
create index if not exists assignments_teacher_id_idx on public.assignments (teacher_id);
create index if not exists assignments_presentation_id_idx on public.assignments (presentation_id);

drop trigger if exists assignments_set_updated_at on public.assignments;
create trigger assignments_set_updated_at
  before update on public.assignments
  for each row
  execute function public.set_updated_at();

alter table public.assignments disable row level security;

-- ---------------------------------------------------------------------------
-- 006: Chat sessions & messages
-- ---------------------------------------------------------------------------

create table if not exists public.chat_sessions (
  id            uuid        primary key default gen_random_uuid(),
  assignment_id uuid        not null references public.assignments (id) on delete cascade,
  student_id    uuid        not null references public.profiles (id) on delete cascade,
  status        text        not null default 'active',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  ended_at      timestamptz,

  constraint chat_sessions_status_valid check (status in ('active', 'ended'))
);

create index if not exists chat_sessions_assignment_id_idx on public.chat_sessions (assignment_id);
create index if not exists chat_sessions_student_id_idx on public.chat_sessions (student_id);

drop trigger if exists chat_sessions_set_updated_at on public.chat_sessions;
create trigger chat_sessions_set_updated_at
  before update on public.chat_sessions
  for each row
  execute function public.set_updated_at();

create table if not exists public.chat_messages (
  id         uuid        primary key default gen_random_uuid(),
  session_id uuid        not null references public.chat_sessions (id) on delete cascade,
  role       text        not null,
  content    text        not null,
  created_at timestamptz not null default now(),

  constraint chat_messages_role_valid check (role in ('student', 'assistant')),
  constraint chat_messages_content_not_empty check (char_length(trim(content)) > 0)
);

create index if not exists chat_messages_session_id_idx on public.chat_messages (session_id);
create index if not exists chat_messages_created_at_idx on public.chat_messages (created_at);

alter table public.chat_sessions disable row level security;
alter table public.chat_messages disable row level security;

-- ---------------------------------------------------------------------------
-- 007: Concept mastery & student progress
-- ---------------------------------------------------------------------------

create table if not exists public.concept_mastery (
  id           uuid        primary key default gen_random_uuid(),
  student_id   uuid        not null references public.profiles (id) on delete cascade,
  topic_id     uuid        not null references public.topics (id) on delete cascade,
  concept_name text        not null,
  score        integer     not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint concept_mastery_score_range check (score >= 0 and score <= 100),
  constraint concept_mastery_unique unique (student_id, topic_id, concept_name)
);

create index if not exists concept_mastery_student_id_idx on public.concept_mastery (student_id);
create index if not exists concept_mastery_topic_id_idx on public.concept_mastery (topic_id);

drop trigger if exists concept_mastery_set_updated_at on public.concept_mastery;
create trigger concept_mastery_set_updated_at
  before update on public.concept_mastery
  for each row
  execute function public.set_updated_at();

create table if not exists public.student_progress (
  id              uuid        primary key default gen_random_uuid(),
  student_id      uuid        not null references public.profiles (id) on delete cascade,
  assignment_id   uuid        not null references public.assignments (id) on delete cascade unique,
  mastery_pct     integer     not null default 0,
  strengths       text[]      not null default '{}',
  weaknesses      text[]      not null default '{}',
  recommendations text[]      not null default '{}',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint student_progress_mastery_range check (mastery_pct >= 0 and mastery_pct <= 100)
);

create index if not exists student_progress_student_id_idx on public.student_progress (student_id);

drop trigger if exists student_progress_set_updated_at on public.student_progress;
create trigger student_progress_set_updated_at
  before update on public.student_progress
  for each row
  execute function public.set_updated_at();

alter table public.concept_mastery disable row level security;
alter table public.student_progress disable row level security;
