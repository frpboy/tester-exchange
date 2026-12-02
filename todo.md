# TesterCircle TODO

Updated 3 Dec 2026, 01:45 IST.

## Done tonight

- [x] Phase 2/3 build pushed to `main` (11 commits, latest `e2776ac4`)
- [x] `npm run build` passing (12 static pages)
- [x] Vercel deploy green: "Deployment has completed" for `e2776ac4` and for fix commit `501ca18`
- [x] Credits hardened via `adjust_credits()` RPC + column lock; icons as SVG; docs updated

## Open (parked for later)

1. **Promote production on Vercel** — `testercircle.vercel.app` still serves the old marketing page; the new Stamp and Seal build is live on `testercircle-six.vercel.app`. Promote the latest production deployment in the Vercel dashboard.
2. **Supabase env vars** — set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel, then run `supabase/schema.sql` + `supabase/seed.sql` in the SQL editor. Until then the app runs in demo mode (localStorage).
3. **VAPID + cron secrets** — `npx web-push generate-vapid-keys`, then set `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `SUPABASE_SERVICE_ROLE_KEY` (and optional `CRON_SECRET`) in Vercel so push and the 06:30 IST reminder cron actually send.
4. **Fine-grained GitHub token** — save it via the Wajo setup link so future pushes go straight from `git push` instead of the file-by-file route.
5. **Verify production after promotion** — check `/`, `/apps`, signup and the PWA install gate on the production domain once it serves the new build.
