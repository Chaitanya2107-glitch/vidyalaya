-- =============================================================================
-- Tech Crystals — Migration 003: Topics
-- =============================================================================
-- Phase 2 (step 1): Teachers create topics with educational text.
-- Presentations (Gamma AI) are added in a later migration.
-- =============================================================================

create table public.topics (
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

comment on table public.topics is
  'Educational topics created by teachers. Content is used for presentation generation.';
comment on column public.topics.content is
  'Raw educational text supplied by the teacher for AI presentation generation.';
comment on column public.topics.subject is
  'Optional subject or category label (e.g. Biology, Algebra).';

create index topics_teacher_id_idx on public.topics (teacher_id);
create index topics_created_at_idx on public.topics (created_at desc);

create trigger topics_set_updated_at
  before update on public.topics
  for each row
  execute function public.set_updated_at();

alter table public.topics disable row level security;
