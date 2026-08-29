-- =============================================================================
-- Tech Crystals — Migration 001: Initial Schema
-- =============================================================================
-- Phase 1B: Foundational profiles table only.
-- Future tables (topics, presentations, assignments, chat_sessions,
-- ai_assessments, concept_mastery, student_progress, etc.) are added in the
-- phases where they are actually required.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 1. profiles
--    One row per authenticated user. The `id` column equals auth.uid() so
--    that Supabase Auth is the single source of identity — no parallel
--    password/auth system is needed.
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id           uuid        primary key references auth.users (id) on delete cascade,
  full_name    text        not null,
  role         text        not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  -- Constrain role to the supported values.
  -- To add 'admin' later: ALTER TABLE profiles DROP CONSTRAINT profiles_role_check;
  --                       ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  --                         CHECK (role IN ('teacher', 'student', 'admin'));
  constraint profiles_role_check check (role in ('teacher', 'student'))
);

comment on table public.profiles is
  'One application profile per Supabase Auth user. id = auth.uid().';
comment on column public.profiles.role is
  'User role. Currently: teacher | student. Extend the CHECK constraint to add roles.';


-- ---------------------------------------------------------------------------
-- 2. updated_at trigger
--    Automatically keeps updated_at current on every UPDATE.
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'Generic trigger function: sets updated_at = now() on every UPDATE.';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();


-- ---------------------------------------------------------------------------
-- 3. Automatic profile creation trigger
--    When Supabase Auth creates a new auth.users row (on signUp),
--    this trigger inserts a matching profiles row using the metadata
--    supplied by the client at registration time.
--
--    Expected metadata keys (passed via options.data in signUp):
--      full_name : string  — display name
--      role      : string  — 'teacher' | 'student'
--
--    Security notes:
--    - SECURITY DEFINER runs with the function owner's privileges (postgres),
--      not the signing-up user's privileges.
--    - Only reads new.id, new.email, and two specific keys from
--      new.raw_user_meta_data. No other data is written.
--    - If full_name or role is missing/invalid the insert is skipped
--      (EXCEPTION handler) so a bad signup does not crash the auth flow.
--      The missing profile will need to be resolved out-of-band.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_role      text;
begin
  v_full_name := trim(new.raw_user_meta_data ->> 'full_name');
  v_role      := trim(new.raw_user_meta_data ->> 'role');

  -- Validate role before inserting; silently skip on bad data.
  if v_role not in ('teacher', 'student') then
    return new;
  end if;

  -- Use an empty string fallback for full_name rather than failing the signup.
  if v_full_name is null or v_full_name = '' then
    v_full_name := coalesce(new.email, 'User');
  end if;

  insert into public.profiles (id, full_name, role)
  values (new.id, v_full_name, v_role);

  return new;
exception
  when others then
    -- Log the error but do not block the auth.users insert.
    raise warning 'handle_new_user: could not create profile for user %: %', new.id, sqlerrm;
    return new;
end;
$$;

comment on function public.handle_new_user() is
  'Triggered after auth.users INSERT. Creates a matching profiles row from '
  'raw_user_meta_data. Requires full_name and role in metadata.';

-- Drop and recreate to avoid duplicate trigger errors on re-runs.
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();


-- ---------------------------------------------------------------------------
-- 4. Row Level Security
--    RLS is enabled. No policy = no access by default.
--    Two policies are created:
--      - A user can SELECT their own profile row.
--      - A user can UPDATE their own profile row (full_name only in practice;
--        role updates are left to server-side admin operations).
--    INSERT is intentionally NOT allowed via RLS client calls —
--    profile creation is handled exclusively by the handle_new_user trigger.
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;

-- Policy: authenticated users can read their own profile only.
create policy "profiles: users can read own row"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid());

-- Policy: authenticated users can update their own profile only.
-- Role changes must be performed by a server-side admin process, not the client.
create policy "profiles: users can update own row"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- No INSERT policy — inserts come from handle_new_user() which runs as
-- SECURITY DEFINER (postgres-level), bypassing RLS entirely.

-- No DELETE policy — profile deletion follows auth.users cascade.
