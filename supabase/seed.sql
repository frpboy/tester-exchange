-- Seed data. Safe to run once on a fresh project.
-- Fixed UUIDs so the landing page links (/apps/seali in demo mode) and seed rows stay stable.
-- In Supabase mode app ids are UUIDs; the demo fallback uses the slugs 'seali' and 'scrobblix'.

insert into public.apps (id, name, description, platform, optin_link, google_group_link, testflight_link, focus_areas, package_name, tester_goal)
values
  ('11111111-1111-1111-1111-111111111111',
   'Seali',
   'Android video and audio downloader, a fork of Seal. Save videos and audio from supported sites for offline use.',
   'android',
   'https://play.google.com/apps/testing/com.frpboy.seali.google',
   'https://groups.google.com/g/truebite-testers',
   null,
   'Download a video, download audio only, check download history and settings.',
   'com.frpboy.seali.google',
   12),
  ('22222222-2222-2222-2222-222222222222',
   'Scrobblix',
   'Last.fm listening history and scrobble tracker for Windows and Android. See what you listened to, cleanly organised.',
   'both',
   null, null, null,
   'Connect a Last.fm account, check recent tracks load correctly, report sync issues.',
   null,
   12)
on conflict (id) do nothing;
