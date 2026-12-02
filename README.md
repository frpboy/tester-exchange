# TesterCircle

TesterCircle is an India-first free test-for-test exchange for Google Play closed testing and iOS TestFlight feedback.
No paid testers. Built with Next.js (App Router, TypeScript), Supabase (Google Auth + Postgres), Tailwind CSS, deployed on Vercel.
It is also an installable PWA with Web Push notifications.

Note: the repo and project slug remains `tester-exchange`, the public brand is TesterCircle.

TesterCircle is where developers meet their initial customers and first real users. The
test-for-test exchange in this README is the mechanism underneath; the full story, including
the Founding Member role for early users, is in the documentation below.

## Documentation

Full docs live in [docs/](docs/), starting with the [docs index](docs/README.md).

- [Vision and problem](docs/01-vision-and-problem.md): why TesterCircle exists, the issue
  behind it, Google's 12 testers for 14 days rule, the market gap, the goal, and the plan's
  what, why, and how.
- [PRD](docs/02-prd.md): product requirements, personas (including the initial customer),
  success metrics, MVP scope, and user stories with acceptance criteria.
- [TRD](docs/03-trd.md): technical requirements, architecture, auth, the install gate, push
  design, security and privacy, and deployment.
- [Tech stack](docs/04-tech-stack.md): every technology choice, why it was chosen, free-tier
  costs, and alternatives considered.
- [UI and UX](docs/05-ui-ux.md): design principles, brand, screen-by-screen specification,
  key flows, and copy rules.
- [Database design](docs/06-database-design.md): every table, field, index, and RLS policy in
  `supabase/schema.sql`, plus seed data and the credits ledger.
- [Roadmap and plan](docs/07-roadmap-and-plan.md): the full phased plan, the Founding Member
  cohort launch, milestones, risks, and the decision log.

## What is included

- Landing page `/` with how it works, the Google 12 testers for 14 days rule, genuine engagement warning, and FAQ. Public, no install needed.
- Signup / onboarding `/signup` (also `/onboarding`): display name, Play Store email, platform, device model, country, state/city. Saved to the `profiles` table.
- Login `/login`: Google OAuth via Supabase. In demo mode this is a clearly labelled local demo login only.
- App board `/apps`: filter by platform, tester progress like 4/12.
- Post your app `/apps/new`: opt-in link, Google Group link, TestFlight link, focus areas, package name.
- App detail `/apps/[id]`: join as tester, which creates a commitment.
- Dashboard `/dashboard`: my commitments, Day N of 14, daily check-in (one per day per commitment, stored in `checkins`), credits balance, notification settings.
- PWA: manifest, icons, service worker, offline fallback, install gate for the app interior.
- Web Push: subscription capture, dashboard subscribe/unsubscribe, service worker push handlers, and a server send stub at `/api/push/send`.

## Demo mode

If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is missing, the app runs in demo mode:
a banner says so, data is stored only in the browser (localStorage), seeded with Seali and Scrobblix,
and login is a local demo login. Demo mode never pretends to be real auth or a real database.

## Credits logic (simple)

- Join an app as a tester: +1 credit
- Daily check-in on a commitment: +1 credit (one per day, enforced by a unique constraint in the database)
- Post an app: first app free, every later app costs 3 credits

The idea is "test 3 others to list your own, then keep earning by showing up daily". Balances live in
`profiles.credits`, with an auditable ledger in `credit_transactions` for when you want stricter server side accounting.
Current MVP enforces credits in app logic (`lib/store.ts`).

## PWA and the install gate

Public in a normal browser tab: the landing page `/` and signup `/signup` (needed for discovery, SEO, and to install at all).

Gated: `/dashboard`, `/apps`, `/apps/new`, and app detail / join / check-in actions. These use the
`useIsInstalledPWA` hook (`lib/use-is-installed-pwa.ts`) and `InstallGate` component. Installed means
`display-mode: standalone` matches, or iOS `navigator.standalone` is true. If not installed, the gate screen
shows platform specific instructions instead of the app content:

- Android: Chrome menu, then Install app / Add to Home screen
- iOS: Safari, Share, then Add to Home Screen
- Desktop: install icon in the address bar

Preview mode: the install-gate screen also has a "Preview the app in this tab" button. It sets a local
flag (`te:preview`), unlocks the app interior in a normal browser tab, and in demo mode signs you in
with a local demo identity so every page is browsable. Nothing is stored on a server, and real
Supabase auth is untouched. Exit any time from the preview banner.

Dev bypass: set `NEXT_PUBLIC_ALLOW_BROWSER_MODE=true` in `.env.local` to use the interior in a browser tab while developing.
A small blue banner shows when the bypass is active. Do not set this in production, or the gate is effectively off.

Manifest: `public/manifest.webmanifest` (name, short_name, standalone display, start_url `/`, theme and background colours,
stamp-mark icons in `public/icons/`).
Service worker: `public/sw.js`, registered by `components/PwaRegister.tsx`. It caches an app shell and serves
`public/offline.html` when a navigation fails offline.

## Notifications (Web Push)

What they are for: daily check-in reminders, a new tester joining your app, a tester checking in, and Day 14 complete.

Flow: the user turns notifications on in Dashboard settings (`components/PushSettings.tsx`, logic in `lib/push.ts`).
The browser requests permission, subscribes via the service worker push manager, and the subscription
(endpoint, p256dh, auth) is stored in the `push_subscriptions` table (RLS: users can only access their own).
Sending: `POST /api/push/send` with `{ subscription, title, body, url }`, using the `web-push` package.
That route is a working stub for one-off sends; the scheduled path is the daily reminder cron below.

Generate VAPID keys once:

```bash
npx web-push generate-vapid-keys
```

Put the public key in `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, the private key in `VAPID_PRIVATE_KEY` (secret, Vercel env only, never commit), and a contact in `VAPID_SUBJECT` such as `mailto:you@example.com`.

iOS limits, honestly: Web Push on iPhone and iPad requires iOS 16.4 or newer, and it only works after the user
adds the app to their home screen and opens it from there. Push does not work in a Safari tab on iOS. Android Chrome
supports push in a tab, but installing is still recommended.

## Setup: Supabase

1. Create a project at supabase.com (free tier is fine).
2. In the SQL Editor, run `supabase/schema.sql`, then `supabase/seed.sql`.
3. Authentication, then Providers, then Google: enable it. You need a Google Cloud OAuth client
   (Google Cloud Console, APIs and Services, Credentials, OAuth client ID, Web application).
   Use the Supabase callback URL shown on that provider page as the authorised redirect URI in Google Cloud.
4. Authentication, then URL Configuration: set Site URL to your site (locally `http://localhost:3000`,
   in production your domain), and add the same `/dashboard` redirect used by the login page if needed.
5. Project Settings, then API: copy the Project URL and the anon public key.

## Setup: local development

```bash
cp .env.example .env.local   # fill in the Supabase values, VAPID keys, and set NEXT_PUBLIC_ALLOW_BROWSER_MODE=true for browser testing
npm install
npm run dev
```

Open http://localhost:3000

## Deploy: Vercel

1. Import this folder as a Vercel project (or `vercel` from this folder).
2. Set environment variables in Vercel: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `NEXT_PUBLIC_SITE_URL` (your production URL), `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.
   For the reminder cron also set `SUPABASE_SERVICE_ROLE_KEY` and (recommended) `CRON_SECRET`.
   Leave `NEXT_PUBLIC_ALLOW_BROWSER_MODE` unset or false in production.
3. Deploy. Then in Supabase URL Configuration, set the Site URL to the production URL.
4. Custom domain suggestion: `testers.frpboy.in`. Add it in Vercel Domains and add the DNS record it shows you,
   then update `NEXT_PUBLIC_SITE_URL` and the Supabase Site URL to `https://testers.frpboy.in`.

The cron schedule lives in `vercel.json` (`/api/cron/daily-reminders` at 01:00 UTC, 06:30 IST). Vercel calls it
automatically on Hobby plans; if `CRON_SECRET` is set the route checks the Authorization header.

## Verify

```bash
npm run build
```

## Phase 2/3 additions in this build (3 Dec 2026)

- **Roles** (`user_roles`): permanent Founding Member, Ambassador, Moderator. Rows are granted by the project owner from the Supabase SQL editor; nothing revokes them. Badge chip component: `components/FoundingBadge.tsx`.
- **Public member profiles** (`/u/<user_id>`): badge plus reputation numbers computed from records (apps helped launch, check-in reliability, feedback given). Play email addresses are never shown.
- **Feedback** (`feedback`): one entry per tester per app, editable, shown on the app page for testers who joined. No ratings, no review asks.
- **Reports and moderation** (`reports`, `moderator_actions`, `is_moderator()`): report a listing or a member; a moderator queue at `/moderation` resolves or dismisses, every decision writes an audit row.
- **Credits hardening** (`adjust_credits()` RPC): all balance changes go through one security-definer Postgres function that writes the ledger row and updates `profiles.credits` atomically. Clients can no longer write `credit_transactions` or change `profiles.credits` (column-level UPDATE revoked, so only `adjust_credits` moves the balance). Demo mode keeps the same rules locally.
- **Daily reminder cron** (`/api/cron/daily-reminders` + `vercel.json`): runs 01:00 UTC (06:30 IST). One reminder per tester per day naming the apps still owed a check-in; an owner alert when a tester misses 2+ days in a row; dead push subscriptions are cleaned up. Needs `SUPABASE_SERVICE_ROLE_KEY` and VAPID keys in env; without them it returns 503 and sends nothing.
- **Real brand icons**: stamp-mark SVGs in the Stamp and Seal palette (regular + maskable, one file each) in `public/icons/`, wired into the manifest, layout metadata and service worker. The manifest theme colour now follows the brand (`#BC3F16` on paper `#FAF6EC`).
- **Preview mode and nav restyle** (3 Dec 2026): a temporary "Preview the app in this tab" button on the install gate unlocks every page in a normal browser tab with a local demo login, and the top navigation was rebuilt in the Stamp and Seal palette with fixed-height, baseline-aligned items.
