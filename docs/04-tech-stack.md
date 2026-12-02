# 04. Tech Stack

## The stack at a glance

| Layer | Choice | Version or detail |
|-------|--------|-------------------|
| Framework | Next.js, App Router | Next.js 15 (package range ^15.1.6), React 19 |
| Language | TypeScript | TypeScript 5.7, strict project config in `tsconfig.json` |
| Styling | Tailwind CSS | Tailwind 4 via `@tailwindcss/postcss`, utilities in `app/globals.css` |
| Backend platform | Supabase | `@supabase/supabase-js` 2.x client |
| Database | Supabase Postgres | Tables, constraints, indexes, and Row Level Security in `supabase/schema.sql` |
| Auth | Supabase Auth with Google OAuth | No passwords stored by TesterCircle |
| PWA | Web app manifest plus a hand written service worker | `public/manifest.webmanifest`, `public/sw.js` |
| Push notifications | Web Push API with the `web-push` Node library | VAPID keys, send route at `app/api/push/send/route.ts` |
| Hosting | Vercel | Next.js native hosting, HTTPS, env vars, cron available later |
| Source control | GitHub | Repo `frpboy/tester-exchange`, branch `main` |
| Package manager | npm | `package-lock.json` committed |

## Why each piece was chosen

### Next.js (App Router) and TypeScript

- One codebase is the whole product: pages, layouts, and the single server route for push.
  There is no separate API server to build, deploy, or pay for.
- App Router gives file based routing that maps directly onto the product structure:
  `app/apps`, `app/apps/[id]`, `app/apps/new`, `app/dashboard`, `app/signup`, `app/login`.
- React Server and Client Components let simple pages stay light while interactive pieces
  (board, dashboard, install gate, push settings) run on the client.
- TypeScript matches the shared types in `lib/types.ts` (Profile, AppListing, Commitment,
  Checkin) to the database shape, so a field renamed in the schema is caught at build time.
- It is the stack the founder already ships with, so maintenance does not depend on learning a
  new framework first.

### Tailwind CSS

- Utility classes keep styling inside the components, which suits a small team and a
  mobile-first PWA where most screens are cards, lists, progress bars, and forms.
- No component library to fight for a simple, clean look. The visual language is intentionally
  plain: white surfaces, one accent colour, clear progress numbers.
- Tailwind 4 with the PostCSS plugin keeps configuration close to zero.

### Supabase (Postgres, Auth, RLS)

- It replaces three things a solo founder would otherwise build by hand: a database, an auth
  system, and an API layer.
- Postgres is the right shape for this product: the core data is relational (users own apps,
  users commit to apps, commitments have check-ins, credit changes form a ledger), and the
  rules that matter most (one commitment per user and app, one check-in per day, credit
  reasons) are natural as unique constraints and foreign keys.
- Row Level Security puts authorisation in the database, next to the data. The client uses the
  public anon key, and policies decide who can read or write what. This is what makes a
  client-direct architecture safe enough for an MVP.
- Google OAuth through Supabase Auth removes password storage, password reset flows, and most
  account abuse surface. Members sign in with the same Google identity they use for Play
  testing.
- The project runs in South Asia (Mumbai), close to the first cohort in India, on the free
  tier.
- The data layer in the app (`lib/store.ts`) talks to Supabase through one client factory
  (`lib/supabase.ts`), and falls back to a clearly labelled demo mode on localStorage when the
  env vars are missing, which makes local development and demos possible before any backend
  exists.

### PWA and Web Push

- A PWA is installable from a link with no app store review, which matters for a community
  tool that needs to spread through Reddit posts, Telegram groups, and campus chats.
- The install gate needs only standard platform signals: the `display-mode: standalone` media
  query and iOS `navigator.standalone`, implemented in `lib/use-is-installed-pwa.ts`.
- Web Push with VAPID is the only notification channel that works across Android and desktop
  without a native app or a paid messaging service. The `web-push` library handles the
  protocol on the server route.
- The known cost of this choice is iOS: push works only on iOS 16.4 or newer and only after
  the PWA is installed. That is accepted and documented, because the primary cohort is Android.

### Vercel

- First class Next.js hosting: push to GitHub, get a build and a deployment, HTTPS included.
- Environment variables per environment, which is how secrets like the VAPID private key stay
  out of the repo.
- Vercel Cron is available on the same platform when the push reminder scheduler is built, so
  no extra infrastructure is needed later.
- The free Hobby tier is enough for the first cohort.

### GitHub

- The repo `frpboy/tester-exchange` is public, matching the open, community first nature of
  the project and the founder's other public projects.
- GitHub is also the identity anchor: Supabase sign-in for the project owner was done with the
  same GitHub account (`frpboy`).

## Costs and free-tier limits

The design target is 0 rupees to run until the community clearly outgrows free tiers.

| Service | Free tier used | What could force a paid step |
|---------|---------------|------------------------------|
| Vercel Hobby | Hosting, builds, bandwidth for small traffic | High bandwidth, team features, or cron frequency needs beyond the free allowance |
| Supabase Free | Postgres database (500 MB class), Auth users, API requests, Mumbai region | Database size, very high auth or API volume, or needing point in time recovery and other Pro features |
| Google OAuth | Free | Nothing at this scale |
| Web Push (FCM, Apple, Mozilla endpoints) | Free | Nothing; push services do not charge per message at this scale |
| GitHub | Free public repo | Nothing for this project |
| Domain (optional) | A subdomain of frpboy.in, such as testers.frpboy.in | Only if a separate domain is bought later |

Practical reading of the limits: the first cohort target is 20 to 30 active members and tens of
apps. That is far inside every free tier above. The first paid step, if it ever comes, would
most likely be Supabase Pro for database headroom and backups, and it should only happen after
the community proves it needs it.

## Alternatives considered

### Option A: No code community only (Discord, Discourse, Circle, or a Google Group)

- What it is: run the exchange inside an existing community platform, with a landing page for
  signups.
- Pros: fastest possible launch, built in moderation, profiles, and notifications.
- Cons: no control over the core mechanics. Credits, commitments, Day N of 14 tracking, tester
  progress, and the install and push behaviour would all be manual or bolted on with bots and
  spreadsheets. The original Seali problem was exactly a manual group that did not activate
  people.
- Verdict: rejected as the product, kept as a recruitment channel. TesterCircle members will
  still be recruited from Discord, Reddit, and Telegram communities.

### Option B: Low code (Supabase plus Glide or Airtable)

- What it is: database in Supabase or Airtable, screens built in a no code app builder.
- Pros: quick screens, less code to write.
- Cons: PWA install control, the install gate, service worker behaviour, and Web Push are
  either limited or impossible to shape precisely in most low code builders. Per user pricing
  can also appear exactly when the community grows. The product's most distinctive behaviours
  are the ones low code handles worst.
- Verdict: rejected. Supabase was kept, the builder was not.

### Option C: Fully custom backend without Supabase (custom API, custom auth, self hosted DB)

- What it is: a Node or similar API server, hand rolled auth, and a self managed Postgres.
- Pros: total control, no platform limits.
- Cons: weeks of work on auth, security, backups, and deployment before the first tester can
  join, and a permanent maintenance load for a solo founder. For an MVP whose main risk is
  cold start, spending the budget on plumbing instead of community is the wrong trade.
- Verdict: rejected for the MVP. Nothing in the data model locks TesterCircle to Supabase
  forever; the schema is plain Postgres SQL.

### Option D: Firebase instead of Supabase

- What it is: Firestore plus Firebase Auth plus Firebase Cloud Messaging.
- Pros: generous free tier, Google sign-in is native, FCM is a mature push channel.
- Cons: the data is relational and rule heavy (unique daily check-ins, credit ledger, joins
  across users, apps, and commitments). Firestore's document model makes those constraints and
  queries awkward, and security rules are harder to reason about than SQL RLS for this shape.
  FCM also does not remove the iOS PWA push limits.
- Verdict: rejected in favour of Postgres and RLS.

### Option E: Native Android and iOS apps

- Verdict: rejected for the MVP without prototyping. Store review delays, two codebases, and
  install friction work against a community that needs to spread by link. The PWA covers the
  need; native can be revisited if push limits on iOS become the top complaint.

## Decision summary

Next.js plus Supabase plus Vercel is the smallest stack that gives TesterCircle its four
distinctive behaviours (reciprocal credits, 14 day check-in tracking, an install-only PWA
interior, and Web Push reminders) with one codebase, one database, zero running cost, and no
separate backend to maintain.
