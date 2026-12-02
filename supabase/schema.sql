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
