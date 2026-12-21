-- ===========================================================
--  Contact form storage for meetpala.netlify.app
--  Run once: Supabase dashboard -> SQL Editor -> New query
--            -> paste this file -> Run.
-- ===========================================================

create extension if not exists "pgcrypto";

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 80),
  email      text not null check (char_length(email) <= 120 and position('@' in email) > 1),
  phone      text not null check (char_length(phone) between 7 and 20),
  message    text not null check (char_length(message) between 10 and 1000),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- The public anon key may INSERT only. No select / update / delete
-- policy is created, so submissions can never be read back through
-- the browser key - they are visible in the dashboard (service role)
-- or to anyone you explicitly grant.
drop policy if exists "anon can submit contact form" on public.contact_messages;

create policy "anon can submit contact form"
  on public.contact_messages
  for insert
  to anon
  with check (true);

-- Newer Supabase projects do not hand table privileges to the API
-- roles automatically, so grant insert explicitly. No select grant is
-- given: the browser key can write a row and can never read one back.
grant usage on schema public to anon;
grant insert on public.contact_messages to anon;

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);
