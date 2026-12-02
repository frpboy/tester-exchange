# 03. Technical Requirements Document (TRD)

## Overview

TesterCircle is a single Next.js application backed by Supabase. There is no separate backend
server to run. The browser talks to Supabase directly with the public anon key, and Row Level
Security (RLS) in Postgres is the security boundary. The only server side code in the app
itself is the Web Push send route. Hosting is Vercel, the database and auth live in a Supabase
project in the South Asia (Mumbai) region.

## Architecture

Components:

- **Client PWA (Next.js App Router, React, TypeScript):** all pages and components, the data
  layer in `lib/store.ts`, the install gate, and the service worker.
- **Supabase Auth:** Google OAuth sign-in, session handling, user records in `auth.users`.
- **Supabase Postgres:** six tables (profiles, apps, commitments, checkins,
  credit_transactions, push_subscriptions) with RLS. Full detail in
  [06-database-design.md](06-database-design.md).
- **Web Push:** browser Push API plus the `web-push` Node library in
  `app/api/push/send/route.ts`, using VAPID keys from environment variables.
- **Vercel:** build, hosting, HTTPS, environment variables, and later the cron scheduler for
  reminders.
- **GitHub:** source of truth for code at `frpboy/tester-exchange`; Vercel deploys from it.

### System diagram (text)

```
  Member phone (installed PWA)            Developer / visitor (browser tab)
        |                                            |
        |  HTTPS                                     |  HTTPS (landing, signup only)
        v                                            v
  +-------------------------------------------------------------+
  |                    Vercel: Next.js app                      |
  |  Pages: /  /signup  /login  /apps  /apps/[id]  /apps/new    |
  |         /dashboard  /onboarding                            |
  |  Components: Nav, AppCard, InstallGate, PushSettings,       |
  |              PwaRegister (registers /sw.js)                 |
  |  Server route: POST /api/push/send  (web-push, VAPID)       |
  +----------------------+----------------------+---------------+
                         |                      |
              anon key + JWT, RLS        VAPID private key
                         |                      |
                         v                      v
  +--------------------------------+   +------------------------+
  |  Supabase (Mumbai, ap-south-1) |   |  Push services         |
  |  Auth: Google OAuth            |   |  (FCM / Apple / Mozilla)|
  |  Postgres: profiles, apps,     |   +------------------------+
  |  commitments, checkins,        |            ^
  |  credit_transactions,          |            | push message
  |  push_subscriptions            +------------+
  +--------------------------------+   subscription stored in
                                       push_subscriptions
```

### System diagram (Mermaid)

```mermaid
flowchart TD
    A[Member phone, installed PWA] -->|HTTPS| V[Vercel: Next.js app]
    B[Visitor browser tab] -->|landing and signup only| V
    V -->|anon key + user JWT, RLS enforced| S[Supabase: Auth + Postgres, Mumbai]
    V -->|POST /api/push/send with VAPID| P[Web Push services]
    P -->|push message| A
    G[GitHub repo frpboy/tester-exchange] -->|deploy on push| V
```

## Data flow

### Read path (board)

1. `/apps` page calls `listApps()` in `lib/store.ts`.
2. In Supabase mode, the store queries the `apps` table ordered by `created_at` descending,
   then queries `commitments` for `app_id` values and derives each app's `tester_count` by
   counting its commitments. Tester count is never a stored, hand edited field.
3. In demo mode, the store merges locally created apps from localStorage with the seed apps
   (Seali, Scrobblix) and counts local commitments the same way.

### Write path (join and check-in)

1. Join: insert a row into `commitments` (unique on app plus user). On success, add +1 credit:
   update `profiles.credits` and insert a `credit_transactions` row with reason `join`.
2. Check-in: insert into `checkins` for the commitment and today's date. The unique rule on
   (commitment_id, checked_on) makes a second check-in the same day fail at the database, and
   the UI reports "already checked in". On success, +1 credit with reason `checkin`.
3. Post an app: check how many apps the user already owns. First is free. Later apps require a
   balance of at least 3; on success deduct 3 with reason `post_app`, then insert the app row.

All writes go through the Supabase client with the signed-in user's JWT, so RLS decides what
is allowed. The app logic in `lib/store.ts` shapes the flow; the database constraints (unique
rules, foreign keys, checks) are the hard backstop.

## Auth flow

### Supabase mode (real)

1. User opens `/login` and starts Google sign-in through Supabase Auth
   (`supabase.auth.signInWithOAuth` with the Google provider).
2. Google redirects back to the Supabase callback URL configured in the Google Cloud OAuth
   client. Supabase creates or matches the user in `auth.users` and returns a session to the
   app.
3. The app stores the session via the Supabase client. `getCurrentUserLabel()` in
   `lib/store.ts` reads `supabase.auth.getSession()` to show who is signed in.
4. Onboarding writes the user's row in `profiles`, keyed by the same UUID as `auth.users.id`.
5. Logout calls Supabase sign-out and returns the user to a public page.
6. Supabase Dashboard configuration required: Google provider enabled with a Google Cloud
   OAuth client (web application), the Supabase callback URL registered as an authorised
   redirect URI in Google Cloud, and the Site URL plus redirect URLs set to the app origin
   (locally `http://localhost:3000`, in production the deployed domain).

### Demo mode

- If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is missing, `isDemoMode`
  in `lib/supabase.ts` is true.
- There is no Supabase client (`getSupabase()` returns null), all data lives in localStorage
  under `te:` prefixed keys, and login is a local demo login that only stores a display name.
- A banner labels demo mode everywhere it matters. Demo mode must never be presented as real
  auth, and production deploys must always set the Supabase variables.

## PWA and install gate design

### PWA pieces

- Manifest: `public/manifest.webmanifest`, name and short name TesterCircle, display
  `standalone`, start URL `/`, scope `/`, theme colour `#059669`, white background, portrait
  orientation, language `en-IN`, icons at 192 and 512 plus maskable variants in
  `public/icons/`.
- Service worker: `public/sw.js`, registered by `components/PwaRegister.tsx`. It caches an app
  shell, serves `public/offline.html` when a navigation fails offline, and implements `push`
  and `notificationclick` handlers.
- Icons are placeholders generated for the MVP and must be replaced with real brand icons
  before public launch.

### Install gate

- Hook: `lib/use-is-installed-pwa.ts` exposes `{ checked, installed, bypass }`.
- Detection: `window.matchMedia("(display-mode: standalone)")` matching, OR iOS Safari's
  `navigator.standalone === true`. The hook listens for display-mode changes.
- Component: `components/InstallGate.tsx` wraps the interior pages: `/dashboard`, `/apps`,
  `/apps/new`, and app detail (join and check-in actions).
- Public exceptions: `/` (landing) and `/signup` (and `/onboarding`, which reuses signup) are
  never gated. They must work in a tab for discovery, SEO, sharing links, and because
  installing is only possible from the tab in the first place.
- Gate screen content: short explanation plus platform specific steps. Android: Chrome menu,
  then Install app or Add to Home screen. iOS: Safari, Share, then Add to Home Screen.
  Desktop: install icon in the address bar.
- Dev bypass: `NEXT_PUBLIC_ALLOW_BROWSER_MODE=true` disables the gate for local development
  and shows a visible blue banner while active. It must be unset or false in production, or
  the gate is effectively off.

## Web Push design

- **Permission model:** permission is requested only from the dashboard notification settings
  (`components/PushSettings.tsx`), after install, with a plain explanation of what
  notifications are for. Never on first page load.
- **Subscribe flow:** `lib/push.ts` requests permission, then calls
  `pushManager.subscribe` with `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, and stores the subscription
  (endpoint, p256dh, auth) in `push_subscriptions` for the signed-in user. The endpoint column
  is unique, so re-subscribing the same browser updates rather than duplicates.
- **Unsubscribe:** dashboard toggle unsubscribes the browser subscription and removes the
  stored row.
- **Send route:** `POST /api/push/send` accepts `{ subscription, title, body, url }`. It
  returns 501 when VAPID keys are not configured, 400 for a malformed body or a subscription
  without endpoint and keys, and 502 if the push service rejects the send. On success it calls
  `webpush.sendNotification` with a JSON payload whose default title is TesterCircle and
  default target is `/dashboard`.
- **Intended notification types:** daily check-in reminder, new tester joined your app, a
  tester checked in on your app, Day 14 complete.
- **What is missing in the MVP:** there is no scheduler. A production reminder flow needs a
  job (planned: Vercel Cron) that queries who has not checked in today, loads their
  subscriptions with a service role client on the server, and calls the send logic per
  subscription. See the hardening backlog.
- **iOS limit:** Web Push on iPhone and iPad needs iOS 16.4 or newer and only works when the
  PWA is installed and opened from the home screen. It never works in a Safari tab. Android
  Chrome supports push more broadly, but TesterCircle still requires install for the interior.

## Security and privacy

### Access control

- RLS is enabled on all six tables. Summary (full policies in
  [06-database-design.md](06-database-design.md)):
  - `profiles`: readable by anyone (policy uses `true`) so names can be shown; writes only by
    the owner (`auth.uid() = id`).
  - `apps`: public read; insert, update, and delete only by the owner.
  - `commitments`: a user manages only their own; an app owner can also read commitments to
    their apps.
  - `checkins`: accessible only through owning the parent commitment.
  - `credit_transactions`: own rows only.
  - `push_subscriptions`: own rows only, never publicly readable, because endpoints are
    sensitive.
- The anon key is public by design and safe to ship in the client because RLS is the boundary.
- The service role key bypasses RLS. It is server only: never in client code, never in a
  `NEXT_PUBLIC_` variable, never committed. The MVP client does not use it at all; it is
  reserved for the future server side reminder job.

### Privacy rules

- **Minimal data:** the profile stores only what testing coordination needs (display name,
  Play email, platform, device model, country, optional state and city). No contacts, no
  location tracking, no analytics SDKs.
- **Play email is sensitive.** It is the address a tester uses to opt in to Play closed tests,
  so it can identify their Google account. Rules:
  - Never render another user's Play email in any public or member facing listing, board,
    app detail, or dashboard view.
  - Owners see that a tester joined and from when; they do not get a tester's Play email from
    the UI. Where coordination genuinely needs an email (for example adding a tester to a
    closed track list), that exchange happens deliberately, outside public UI, and this flow
    must be designed and reviewed before it is added.
  - Push endpoints are treated like credentials: own-only RLS, no logging of full endpoints.
- **Secrets handling:** VAPID private key and any service role key live only in Vercel
  environment variables. The database password for Supabase was generated by Supabase at setup
  and is not stored in this repo or in chat records; it can be reset in the Supabase
  dashboard.
- **No payments and no paid testers** means no payment data exists in the system at all.

## Environments and environment variables

Environments: local development, Vercel preview (per push, once connected), Vercel
production, plus the single Supabase project (Mumbai) used by all of them for the MVP.

| Variable | Where | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client and server | Supabase project URL. Missing means demo mode. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client and server | Public anon key, RLS enforced. Missing means demo mode. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only, optional, commented out in `.env.example` | Future server side jobs only. Never expose to the client. |
| `NEXT_PUBLIC_SITE_URL` | Client and server | Canonical site URL (`http://localhost:3000` locally, production domain later). |
| `NEXT_PUBLIC_ALLOW_BROWSER_MODE` | Client | Install gate dev bypass. `true` only locally, unset or false in production. |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Client and server | VAPID public key for push subscribe and send. |
| `VAPID_PRIVATE_KEY` | Server only | VAPID private key. Secret, Vercel env only, never commit. |
| `VAPID_SUBJECT` | Server only | VAPID contact, for example a `mailto:` address. |

## Deployment pipeline

1. **Source:** GitHub repo `frpboy/tester-exchange`, branch `main`.
2. **Database:** Supabase project `tester-exchange`, ref `tfszmmdeuqyhztfihjhi`, region
   South Asia (Mumbai) `ap-south-1`, URL `https://tfszmmdeuqyhztfihjhi.supabase.co`, status
   Healthy at setup on 2 Dec 2026. Schema and seed are applied manually in the SQL Editor
   (`supabase/schema.sql`, then `supabase/seed.sql`) for the MVP.
3. **App:** import the repo into Vercel, set the environment variables above, deploy.
   Framework preset Next.js, build command `npm run build`.
4. **After first deploy:** set the Supabase Site URL and redirect URLs to the production
   origin, and confirm Google OAuth works on that origin (the redirect URI in Google Cloud
   must match the Supabase callback).
5. **Custom domain (suggested):** `testers.frpboy.in` in Vercel Domains plus its DNS record,
   then update `NEXT_PUBLIC_SITE_URL` and the Supabase Site URL.
6. **Status honesty:** as of this document, the code is built and verified locally, the repo
   and the Supabase project exist, and the code push and Vercel deploy are in progress. Do not
   describe TesterCircle as live until a deployed URL has been opened and checked.

## Error handling

- **Database constraint errors are product signals:** a duplicate check-in returns a unique
  violation and the UI says the user already checked in today; a duplicate join is prevented
  by the unique commitment rule.
- **Store layer fallbacks:** in Supabase mode, if the apps query errors, `lib/store.ts` falls
  back to local seed data so the board is never a blank crash. Errors in demo mode fall back
  to empty defaults when localStorage parsing fails.
- **Push route errors:** 501 for missing VAPID configuration, 400 for bad input, 502 for a
  push service failure, with a JSON error message in each case.
- **Offline:** the service worker serves `public/offline.html` for failed navigations instead
  of a browser error page.
- **Auth errors:** failed OAuth returns the user to the login page; protected actions require a
  session in Supabase mode and RLS rejects anonymous writes regardless of what the UI allows.

## Known limitations and hardening backlog

In priority order:

1. **Credits as a database function:** move credit changes into a Postgres function or trigger
   so balances and ledger cannot diverge and cannot be manipulated from the client. MVP
   enforcement is app logic in `lib/store.ts`.
2. **Push reminder scheduler:** add a daily Vercel Cron (or equivalent) that finds missing
   check-ins, loads subscriptions server side, and sends reminders. Include quiet hours for
   India time and a cap of one reminder per user per day.
3. **Moderation and reporting:** report a listing, report a ghost tester, a moderator queue,
   and removal actions. MVP moderation is manual through the Supabase Table Editor.
4. **Rate limiting and abuse controls:** throttle posting and joining, add basic bot
   protection on signup, and watch for credit farming patterns (join and never check in).
5. **Real brand icons:** replace the placeholder PWA icons with designed TesterCircle icons,
   including maskable safe zones, before public launch.
6. **Profile read tightening:** review whether `profiles` should be world readable once real
   users exist; a safer default is signed-in-only reads and a public view that excludes
   `play_email` entirely.
7. **Tester count query efficiency:** the board currently counts commitments client side.
   Replace with a database view or aggregate query before the board grows past a few hundred
   apps.
8. **Verification signals:** add an owner-confirmed "tester actually opted in" marker and,
   later, a tester reliability score derived from check-in history.
9. **Backups and migrations:** move from hand run SQL files to tracked Supabase migrations
   before Phase 3 schema changes.
