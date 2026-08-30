-- =============================================================================
-- Tech Crystals — Migration 004: Presentations (Gamma AI)
-- =============================================================================
-- Phase 2 (step 2): Store Gamma AI presentation generation jobs per topic.
-- =============================================================================

create table public.presentations (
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

comment on table public.presentations is
  'AI-generated presentations for teacher topics via Gamma API.';
comment on column public.presentations.status is
  'generating | ready | failed';
comment on column public.presentations.gamma_url is
  'Public Gamma URL when generation completes successfully.';
comment on column public.presentations.gamma_generation_id is
  'Gamma API generation job ID used for status polling.';
comment on column public.presentations.error_message is
  'Failure reason when status is failed.';

create index presentations_topic_id_idx on public.presentations (topic_id);
create index presentations_status_idx on public.presentations (status);
create index presentations_created_at_idx on public.presentations (created_at desc);

create trigger presentations_set_updated_at
  before update on public.presentations
  for each row
  execute function public.set_updated_at();

alter table public.presentations disable row level security;
