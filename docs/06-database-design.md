# 06. Database Design

## Overview

- **Database:** Postgres, hosted by Supabase, project `tester-exchange`, region South Asia
  (Mumbai) `ap-south-1`.
- **Source of truth:** `supabase/schema.sql`. This document explains that file; if they ever
  disagree, the SQL wins and this doc should be fixed.
- **Seed data:** `supabase/seed.sql`.
- **Access model:** the app connects with the public anon key and the signed-in user's JWT.
  Row Level Security (RLS) on every table decides what each user can see and change. There is
  no custom API layer.
- **Conventions:** primary keys are UUIDs, timestamps are `timestamptz` defaulting to `now()`,
  dates for day counting are plain `date`, and every table uses `create table if not exists`
  plus `drop policy if exists` before creating policies, so the schema file can be re-run
  safely on a fresh or existing project.
- The `pgcrypto` extension is enabled for `gen_random_uuid()`.

## Entity relationships

```
auth.users (Supabase Auth)
  | 1
  +----< profiles            (one profile per user, same UUID)
  | 1
  +----< apps                (a user owns many apps, owner_id)
  | 1
  +----< commitments         (a user tests many apps)
  | 1
  +----< credit_transactions (a user has many ledger rows)
  | 1
  +----< push_subscriptions  (a user has many browser subscriptions)

apps
  | 1
  +----< commitments         (an app has many testers)

commitments
  | 1
  +----< checkins            (a commitment has up to one check-in per day)
```

In Mermaid:

```mermaid
erDiagram
    auth_users ||--|| profiles : "same uuid"
    auth_users ||--o{ apps : owns
    auth_users ||--o{ commitments : makes
    auth_users ||--o{ credit_transactions : has
    auth_users ||--o{ push_subscriptions : has
    apps ||--o{ commitments : receives
    commitments ||--o{ checkins : has
```

## Table: profiles

One row per registered user. The row is created during onboarding and keyed to the auth user.

| Column | Type | Rules | Purpose |
|--------|------|-------|---------|
| `id` | uuid | Primary key, references `auth.users(id)`, on delete cascade | The user's identity across the whole system |
| `display_name` | text | Not null, default empty string | Public name shown on app pages and (later) the Founding Member profile |
| `play_email` | text | Not null, default empty string | The Gmail address the user opts in to Play closed tests with. Sensitive: never shown publicly in UI listings |
| `platform` | text | Not null, default `android`, check in (`android`, `ios`, `both`) | What the user can test |
| `device_model` | text | Not null, default empty string | Main test device, helps owners judge coverage |
| `country` | text | Not null, default `India` | Country, matters for region locked Play tracks |
| `state_city` | text | Nullable | Optional state and city, used for Kerala and India community grouping |
| `credits` | integer | Not null, default 0 | Cached credit balance; the ledger in `credit_transactions` is the audit trail |
| `created_at` | timestamptz | Not null, default now | Signup time. Also the natural source for Founding Member cohort membership later: the first cohort can be identified by signup order and date |
| `updated_at` | timestamptz | Not null, default now | Last profile change (application maintained; no trigger in the MVP schema) |

Notes:

- Deleting the auth user deletes the profile (cascade).
- The TypeScript mirror is the `Profile` interface in `lib/types.ts`.
- There is deliberately no role or badge column yet. The Founding Member role is planned to be
  added either as a column (for example `is_founding_member boolean`) or as a separate roles
  table when the credential ships; see Future tables below. The data that feeds reputation
  (commitments, checkins, credit history) already exists.

## Table: apps

One row per listed app (a launch).

| Column | Type | Rules | Purpose |
|--------|------|-------|---------|
| `id` | uuid | Primary key, default `gen_random_uuid()` | Listing identity. Seed rows use fixed UUIDs (see Seed data) |
| `owner_id` | uuid | References `auth.users(id)`, on delete set null | The developer who listed the app. Nullable so a listing can survive an owner account deletion |
| `name` | text | Not null | App name |
| `description` | text | Not null, default empty string | What the app does, in plain words |
| `platform` | text | Not null, default `android`, check in (`android`, `ios`, `both`) | Which testers the app needs |
| `optin_link` | text | Nullable | Google Play closed test opt-in URL |
| `google_group_link` | text | Nullable | Google Group testers must join before opting in, where the owner uses the group route |
| `testflight_link` | text | Nullable | Apple TestFlight public link |
| `focus_areas` | text | Nullable | What to test: the concrete tasks early users should try |
| `package_name` | text | Nullable | Android package name, for example `com.frpboy.seali.google` |
| `tester_goal` | integer | Not null, default 12 | Testers needed. 12 matches Google's rule; kept as data so it can change |
| `created_at` | timestamptz | Not null, default now | Listing time; the board sorts newest first |

Notes:

- There is no stored tester count. The count shown everywhere is derived by counting
  `commitments` for the app, in `lib/store.ts`. This keeps the number impossible to fake by
  editing a field.
- At least one of the three testing links should be present for a useful listing. The MVP
  enforces this in the form and product copy, not with a database check constraint; adding a
  check is a hardening candidate.

## Table: commitments

A commitment is one user testing one app. It is the heart of the system: it is both the
exchange record and the start of someone's history as an early user of that app.

| Column | Type | Rules | Purpose |
|--------|------|-------|---------|
| `id` | uuid | Primary key, default `gen_random_uuid()` | Commitment identity |
| `app_id` | uuid | Not null, references `apps(id)`, on delete cascade | The app being tested |
| `user_id` | uuid | Not null, references `auth.users(id)`, on delete cascade | The tester (early user) |
| `started_on` | date | Not null, default current date | Day 1 of the 14 days. Day N is computed from this date in the app |
| `created_at` | timestamptz | Not null, default now | When the join happened |

Constraints and behaviour:

- `unique (app_id, user_id)`: a user can join an app once. Double joins are impossible at the
  database level.
- Deleting an app deletes its commitments (cascade), and their check-ins with them.
- Day N is not stored. It is derived as today minus `started_on` plus 1, displayed capped at
  14. Storing it would create a value that goes stale every midnight.

## Table: checkins

One row per day per commitment: the daily proof of presence.

| Column | Type | Rules | Purpose |
|--------|------|-------|---------|
| `id` | uuid | Primary key, default `gen_random_uuid()` | Check-in identity |
| `commitment_id` | uuid | Not null, references `commitments(id)`, on delete cascade | Which commitment this day belongs to |
| `checked_on` | date | Not null, default current date | The day being checked in |
| `created_at` | timestamptz | Not null, default now | When the check-in was recorded |

Constraints and behaviour:

- `unique (commitment_id, checked_on)`: one check-in per commitment per day, enforced by the
  database. A second attempt the same day fails with a unique violation, which the UI turns
  into an "already checked in" state. This rule is what makes daily credits and reliability
  statistics trustworthy.
- Check-in history per user is the raw material for check-in reliability in the Founding
  Member reputation profile: completed days divided by days since each commitment started.

## Table: credit_transactions

An append only ledger of every credit change. `profiles.credits` is the cached balance; this
table is how the balance can be audited and rebuilt.

| Column | Type | Rules | Purpose |
|--------|------|-------|---------|
| `id` | uuid | Primary key, default `gen_random_uuid()` | Ledger row identity |
| `user_id` | uuid | Not null, references `auth.users(id)`, on delete cascade | Whose balance changed |
| `amount` | integer | Not null | Signed change: positive for earning, negative for spending |
| `reason` | text | Not null | One of `join`, `checkin`, `post_app` in the MVP (documented in the schema as a comment; not a check constraint yet) |
| `ref_id` | uuid | Nullable | Reference to the related record (commitment, check-in, or app) where applicable |
| `created_at` | timestamptz | Not null, default now | When the change happened |

Credits logic (as implemented in app logic in `lib/store.ts` for the MVP):

| Action | Amount | Reason | Rule |
|--------|--------|--------|------|
| Join an app as a tester | +1 | `join` | Once per commitment, which the commitments unique rule already guarantees |
| Daily check-in | +1 | `checkin` | Once per day per commitment, guaranteed by the checkins unique rule |
| Post an app, first ever listing | 0 | none | The first listing is free, so new developers are not blocked at the door |
| Post an app, later listings | -3 | `post_app` | Requires a balance of at least 3 before posting |

Integrity notes:

- The intended invariant is: `profiles.credits` equals the sum of `amount` over the user's
  `credit_transactions`.
- Known gap, recorded honestly: nothing in the database stops a modified client from writing
  its own ledger rows or balance, because the RLS policy allows users to write their own
  credit rows (needed for the MVP flows). Moving credit changes into a Postgres function that
  runs with elevated rights, and tightening these policies to read only for clients, is the
  top hardening item in the TRD backlog and Phase 3 of the roadmap. For a small, known first
  cohort this risk is accepted; it must be closed before open public growth.

## Table: push_subscriptions

One row per browser push subscription. A user can have several (phone, desktop), and one
browser endpoint belongs to one subscription.

| Column | Type | Rules | Purpose |
|--------|------|-------|---------|
| `id` | uuid | Primary key, default `gen_random_uuid()` | Subscription identity |
| `user_id` | uuid | Not null, references `auth.users(id)`, on delete cascade | Who receives the notifications |
| `endpoint` | text | Not null, unique | The push service URL for this browser. Sensitive, treated like a credential |
| `p256dh` | text | Not null | Subscription public key from the Push API |
| `auth` | text | Not null | Subscription auth secret from the Push API |
| `created_at` | timestamptz | Not null, default now | First subscribed |
| `updated_at` | timestamptz | Not null, default now | Last refresh of the same endpoint |

Notes:

- The unique endpoint means re-subscribing from the same browser updates the existing row
  instead of piling up duplicates.
- Rows are only ever read by their owner through the client. The future reminder job will read
  them server side with a service role key.

## Indexes

| Index | Table and columns | Why |
|-------|-------------------|-----|
| `apps_created_idx` | apps (`created_at` desc) | The board lists newest first |
| `apps_platform_idx` | apps (`platform`) | The board platform filter |
| `commitments_user_idx` | commitments (`user_id`) | Dashboard: my commitments |
| `commitments_app_idx` | commitments (`app_id`) | App page and tester counts: who is testing this app |
| `checkins_commitment_idx` | checkins (`commitment_id`) | Day progress and reliability per commitment |
| `credit_tx_user_idx` | credit_transactions (`user_id`) | Balance audit and history per user |
| `push_subs_user_idx` | push_subscriptions (`user_id`) | Loading a user's subscriptions for sending |

Primary keys and unique constraints create their own indexes automatically.

## Row Level Security policies

RLS is enabled on all six tables. Policies as written in `schema.sql`:

| Table | Policy | Effect |
|-------|--------|--------|
| profiles | `profiles read` | Anyone can select profiles (used to show display names). Note: this also makes `play_email` readable through the API today, which is why the TRD backlog includes tightening profile reads and why the UI never displays other users' Play emails |
| profiles | `profiles own write` | A user can insert, update, and delete only the row where `id = auth.uid()` |
| apps | `apps public read` | Anyone can select apps; the board is public data |
| apps | `apps owner insert` | Insert only when `owner_id = auth.uid()` |
| apps | `apps owner update` | Update only own apps |
| apps | `apps owner delete` | Delete only own apps |
| commitments | `commitments own` | A user can manage only their own commitments; additionally, an app owner can read commitments to apps they own (via an `exists` check on apps), which powers the owner view |
| checkins | `checkins own` | Access only where the parent commitment belongs to the user |
| credit_transactions | `credits own` | A user can access only their own ledger rows |
| push_subscriptions | `push own` | A user can access only their own subscriptions; never publicly readable |

Policy style notes:

- Policies use `auth.uid()` from the Supabase JWT; anonymous users get no write access
  anywhere.
- The checkins policy deliberately goes through the commitments table instead of storing a
  user id on checkins, so ownership has a single source of truth.

## Seed data

`supabase/seed.sql` inserts two apps with fixed UUIDs, using `on conflict (id) do nothing` so
it is safe to run once on a fresh project:

| Fixed UUID | App | Platform | Links and details |
|------------|-----|----------|-------------------|
| `11111111-1111-1111-1111-111111111111` | Seali | android | Play opt-in link `https://play.google.com/apps/testing/com.frpboy.seali.google`, Google Group `https://groups.google.com/g/truebite-testers`, package `com.frpboy.seali.google`, focus: download a video, download audio only, check download history and settings. Goal 12 |
| `22222222-2222-2222-2222-222222222222` | Scrobblix | both | No testing links yet, focus: connect a Last.fm account, check recent tracks load correctly, report sync issues. Goal 12 |

Both seed rows have a null `owner_id`: they are house listings owned by the project itself,
which is why the apps table allows a null owner.

Demo mode note: when Supabase env vars are missing, the app does not use this database at all.
It seeds the same two apps in the browser from `lib/demo-data.ts`, using the slugs `seali` and
`scrobblix` as ids instead of UUIDs, and stores everything in localStorage.

## Future tables and schema changes

Planned, not in the MVP schema:

| Addition | Purpose |
|----------|---------|
| Founding Member role storage: either `profiles.is_founding_member` plus an awarded timestamp, or a `user_roles` table (user_id, role, awarded_at) | Records the permanent Founding Member credential, and later Ambassador and Moderator roles, without overloading the profile |
| `feedback` (id, app_id, user_id, body, created_at) | Lets early users leave structured feedback in TesterCircle itself, feeding the feedback quality part of reputation |
| `reports` (id, reporter_id, target_type, target_id, reason, status, created_at) | Reports of broken listings, spam, or ghost testers, feeding a moderation queue |
| `moderator_actions` (id, moderator_id, action, target_type, target_id, note, created_at) | An audit trail of warnings, pauses, and removals once moderators exist |
| `app_cycles` or a status column on apps | Marks a launch round complete at Day 14, so apps can close a round and open a new one cleanly |
| Credits Postgres function | Moves all balance changes into one server side function, with client policies tightened to read only |

Every future change should arrive as a new, dated SQL migration file rather than an edit to
the original `schema.sql`, once real user data exists.

## Addendum (3 Dec 2026): Phase 2/3 tables shipped

`supabase/schema.sql` now also creates:

- `user_roles` (permanent founding_member / ambassador / moderator rows, public read) with helper `is_moderator(uid)`.
- `feedback` (one row per app per tester, author-editable, public read).
- `reports` (reporter sees own, moderators see all via RLS; status open → resolved/dismissed) and `moderator_actions` (audit trail, moderator-only).
- `adjust_credits(p_user, p_amount, p_reason, p_ref)` security-definer function: the single writer for credits. Clients get SELECT on `credit_transactions` and INSERT/UPDATE on their own `profiles` row only, and **no direct write to `profiles.credits`** (`revoke update (credits)` closes the column; only `adjust_credits` moves the balance). The app calls the RPC instead of writing the ledger. The old "known gap" paragraph above is closed for credit writes.
