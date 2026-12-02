-- TesterCircle: schema
-- Run in Supabase SQL Editor (or supabase db push) on a fresh project, then run seed.sql.
-- Auth: enable Google provider in Supabase Dashboard > Authentication > Providers.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  play_email text not null default '',
  platform text not null default 'android' check (platform in ('android','ios','both')),
  device_model text not null default '',
  country text not null default 'India',
  state_city text,
  credits integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete set null,
  name text not null,
  description text not null default '',
  platform text not null default 'android' check (platform in ('android','ios','both')),
  optin_link text,
  google_group_link text,
  testflight_link text,
  focus_areas text,
  package_name text,
  tester_goal integer not null default 12,
  created_at timestamptz not null default now()
);
create index if not exists apps_created_idx on public.apps(created_at desc);
create index if not exists apps_platform_idx on public.apps(platform);

create table if not exists public.commitments (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  started_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (app_id, user_id)
);
create index if not exists commitments_user_idx on public.commitments(user_id);
create index if not exists commitments_app_idx on public.commitments(app_id);

create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  commitment_id uuid not null references public.commitments(id) on delete cascade,
  checked_on date not null default current_date,
  created_at timestamptz not null default now(),
  unique (commitment_id, checked_on)
);
create index if not exists checkins_commitment_idx on public.checkins(commitment_id);

-- Ledger so credits are auditable. profiles.credits is the cached balance.
create table if not exists public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount integer not null,
  reason text not null, -- 'join', 'checkin', 'post_app'
  ref_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists credit_tx_user_idx on public.credit_transactions(user_id);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subscriptions(user_id);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.apps enable row level security;
alter table public.commitments enable row level security;
alter table public.checkins enable row level security;
alter table public.credit_transactions enable row level security;
alter table public.push_subscriptions enable row level security;

-- profiles: anyone signed in can read basic profiles, users write only their own
drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select using (true);
drop policy if exists "profiles own write" on public.profiles;
create policy "profiles own write" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

-- apps: public read, owners write their own
drop policy if exists "apps public read" on public.apps;
create policy "apps public read" on public.apps for select using (true);
drop policy if exists "apps owner insert" on public.apps;
create policy "apps owner insert" on public.apps for insert with check (auth.uid() = owner_id);
drop policy if exists "apps owner update" on public.apps;
create policy "apps owner update" on public.apps for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "apps owner delete" on public.apps;
create policy "apps owner delete" on public.apps for delete using (auth.uid() = owner_id);

-- commitments: users see and create only their own; app owners can see commitments to their apps
drop policy if exists "commitments own" on public.commitments;
create policy "commitments own" on public.commitments for all
  using (auth.uid() = user_id or exists (select 1 from public.apps a where a.id = app_id and a.owner_id = auth.uid()))
  with check (auth.uid() = user_id);

-- checkins: via owning the commitment
drop policy if exists "checkins own" on public.checkins;
create policy "checkins own" on public.checkins for all
  using (exists (select 1 from public.commitments c where c.id = commitment_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.commitments c where c.id = commitment_id and c.user_id = auth.uid()));

-- credit transactions: own only
drop policy if exists "credits own" on public.credit_transactions;
create policy "credits own" on public.credit_transactions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- push subscriptions: own only, never publicly readable (endpoints are sensitive)
drop policy if exists "push own" on public.push_subscriptions;
create policy "push own" on public.push_subscriptions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- Phase 2/3 additions (3 Dec 2026): recognition, feedback, moderation.
-- Same conventions as above: if-not-exists tables, drop-then-create policies,
-- so this file stays safe to re-run on a fresh or existing project.
-- ============================================================

-- Helper: is this user a moderator? Used by RLS on reports and moderator_actions.
create or replace function public.is_moderator(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = uid and role = 'moderator'
  );
$$;

-- Roles: founding_member, ambassador, moderator. Rows are inserted by the project
-- owner from the Supabase SQL editor (service role), never from the client.
-- Founding Member is permanent: nothing in this schema ever revokes a role.
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('founding_member','ambassador','moderator')),
  awarded_at timestamptz not null default now(),
  unique (user_id, role)
);

drop policy if exists "roles public read" on public.user_roles;
create policy "roles public read" on public.user_roles
  for select using (true);

-- Feedback: structured feedback a tester leaves on an app, inside TesterCircle.
-- One feedback per user per app; the author can edit or delete their own.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null default '',
  created_at timestamptz not null default now(),
  unique (app_id, user_id)
);

create index if not exists feedback_app_idx on public.feedback (app_id);
create index if not exists feedback_user_idx on public.feedback (user_id);

drop policy if exists "feedback public read" on public.feedback;
create policy "feedback public read" on public.feedback
  for select using (true);

drop policy if exists "feedback own write" on public.feedback;
create policy "feedback own write" on public.feedback
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Reports: members report a listing or another member. Reporters see only their
-- own reports; moderators see all. Status is open until a moderator acts.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('app','member')),
  target_id uuid not null,
  reason text not null default '',
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists reports_status_idx on public.reports (status);

drop policy if exists "reports insert own" on public.reports;
create policy "reports insert own" on public.reports
  for insert with check (auth.uid() = reporter_id);

drop policy if exists "reports own or moderator read" on public.reports;
create policy "reports own or moderator read" on public.reports
  for select using (auth.uid() = reporter_id or public.is_moderator(auth.uid()));

drop policy if exists "reports moderator update" on public.reports;
create policy "reports moderator update" on public.reports
  for update using (public.is_moderator(auth.uid()));

-- Moderator actions: the audit trail behind every moderation decision.
create table if not exists public.moderator_actions (
  id uuid primary key default gen_random_uuid(),
  moderator_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id uuid,
  note text not null default '',
  created_at timestamptz not null default now()
);

drop policy if exists "moderator actions read" on public.moderator_actions;
create policy "moderator actions read" on public.moderator_actions
  for select using (public.is_moderator(auth.uid()));

drop policy if exists "moderator actions insert" on public.moderator_actions;
create policy "moderator actions insert" on public.moderator_actions
  for insert with check (auth.uid() = moderator_id and public.is_moderator(auth.uid()));

-- Credits hardening: all balance changes move into one server-side function.
-- Clients call it via RPC; direct writes to credit_transactions and to
-- profiles.credits are no longer permitted by the policies below.
create or replace function public.adjust_credits(p_user uuid, p_amount integer, p_reason text, p_ref uuid default null)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_balance integer;
begin
  if p_amount = 0 then
    return (select credits from public.profiles where id = p_user);
  end if;

  insert into public.credit_transactions (user_id, amount, reason, ref_id)
  values (p_user, p_amount, p_reason, p_ref);

  update public.profiles
     set credits = credits + p_amount, updated_at = now()
   where id = p_user
   returning credits into new_balance;

  if new_balance is null then
    raise exception 'adjust_credits: no profile for user %', p_user;
  end if;
  if new_balance < 0 then
    raise exception 'adjust_credits: balance cannot go below zero';
  end if;

  return new_balance;
end;
$$;

-- Tighten the ledger and balance: read only from the client, writes go through adjust_credits.
drop policy if exists "credits own" on public.credit_transactions;
create policy "credits own read" on public.credit_transactions
  for select using (auth.uid() = user_id);

drop policy if exists "profiles own write" on public.profiles;
create policy "profiles own write" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles own update" on public.profiles;
create policy "profiles own update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Credits column lock: the client can never change the balance directly.
-- Only the security-definer function adjust_credits() may move it.
revoke update (credits) on public.profiles from anon, authenticated;
