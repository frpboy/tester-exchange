# TesterCircle TODO

Updated 3 Dec 2026, 01:55 IST.

## Done tonight

- [x] Phase 2/3 build pushed to `main` (roles, profiles, feedback, moderation, credits RPC, reminder cron)
- [x] `npm run build` passing (12 static pages)
- [x] Vercel deploys green: `e2776ac4` (Phase 2/3) and `501ca18` (fix commit)
- [x] Credits hardened via `adjust_credits()` RPC + column lock; icons as SVG; docs updated
- [x] Preview mode: "Preview the app in this tab" on the install gate opens every page in a normal tab with a local demo login, no install needed (`74d265dd`, deployed green)
- [x] Nav restyle and alignment: fixed-height bar, baseline-aligned Stamp and Seal labels, brand colours (`74d265dd`, deployed green)

## Open (parked for later)

1. **Promote production on Vercel** — `testercircle.vercel.app` still serves the old marketing page; the new Stamp and Seal build is live on `testercircle-six.vercel.app`. Promote the latest production deployment in the Vercel dashboard.
2. **Connect Supabase (real auth + database)** — waiting on the user's project URL and anon key (Supabase → Settings → API). Then set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel and run `supabase/schema.sql` + `supabase/seed.sql` in the SQL editor. Google OAuth needs the Google Cloud client wired to the Supabase callback URL.
3. **VAPID + cron secrets** — `npx web-push generate-vapid-keys`, then set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `SUPABASE_SERVICE_ROLE_KEY` (and optional `CRON_SECRET`) in Vercel so push and the 06:30 IST reminder cron actually send.
4. **Fine-grained GitHub token** — save it via the Wajo setup link so future pushes go straight from `git push` instead of the file-by-file route.
5. **Verify production after promotion** — check `/`, `/apps`, signup, preview mode and the PWA install gate on the production domain once it serves the new build.
6. **Locate and remove "Section D · Notes" text** — user reported stray section-style text they want gone "from all over everything"; not found in the repo or past chats yet, waiting on where they saw it.
