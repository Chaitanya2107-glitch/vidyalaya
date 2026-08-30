-- =============================================================================
-- Tech Crystals — Migration 002: Custom Auth (no Supabase Auth)
-- =============================================================================
-- Replaces auth.users-linked profiles with a self-contained user table.
-- Passwords are hashed by Next.js server actions (bcrypt) — never stored plaintext.
-- Run this in Supabase SQL Editor after backing up any test data.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Remove Supabase Auth trigger (no longer used)
-- ---------------------------------------------------------------------------

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Drop old profiles table (linked to auth.users)
-- ---------------------------------------------------------------------------

drop table if exists public.profiles cascade;

-- ---------------------------------------------------------------------------
-- 3. Create new profiles table — single source of user identity
-- ---------------------------------------------------------------------------

create table public.profiles (
  id            uuid        primary key default gen_random_uuid(),
  email         text        not null unique,
  password_hash text        not null,
  full_name     text        not null,
  role          text        not null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint profiles_role_check check (role in ('teacher', 'student'))
);

comment on table public.profiles is
  'Application users. Passwords are bcrypt hashes set by Next.js server actions.';
comment on column public.profiles.password_hash is
  'bcrypt hash only — never store or log plaintext passwords.';
comment on column public.profiles.email is
  'Unique login identifier. Stored lowercase by the auth service.';

-- ---------------------------------------------------------------------------
-- 4. updated_at trigger (reuses set_updated_at if it exists)
-- ---------------------------------------------------------------------------

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. Row Level Security — disabled; all access via service role on server
-- ---------------------------------------------------------------------------

alter table public.profiles disable row level security;
