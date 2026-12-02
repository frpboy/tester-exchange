# 05. UI and UX

## Product feel

TesterCircle is where developers meet their first real users. The interface should feel like a
small, serious community tool, not a marketplace and not a game. Early users are not doing
anyone a favour; they are taking a recognised early role in someone else's launch. The design
has to make that role visible and worth having: clear status, visible reputation, and progress
that both sides can see.

The exchange mechanics (credits, commitments, check-ins) sit underneath as the fairness
system. The screens lead with people, apps, and launches, not with points.

## Design principles

1. **Mobile first, because installed first.** Every screen is designed for a phone in portrait
   opened from a home screen icon. Desktop is a wider version of the same layout, never the
   primary design.
2. **One clear action per screen.** Each screen has a single obvious primary action: Join as
   tester, Check in today, Post your app, Turn on notifications. Everything else is secondary.
3. **Progress is always visible.** Tester progress is shown as a number and a bar (4 of 12).
   Commitment progress is shown as Day N of 14. Nobody should have to calculate where a test
   stands.
4. **Show people and roles, not just counts.** An early user's profile carries their role and
   history (apps helped launch, check-in reliability). An app page shows a launch in progress,
   with its early users recognised on it, in line with privacy rules (display names and roles,
   never Play email addresses).
5. **Trust and genuine engagement cues.** Copy and UI repeatedly favour real use: focus areas
   tell testers what to actually try, check-ins reward showing up, and nothing in the UI
   rewards fake installs, ratings, or reviews.
6. **Plain language, no hype.** Short sentences, concrete numbers, no corporate filler and no
   generic praise. If a state is bad (0 testers, missed check-in), the UI says so plainly and
   shows the next step.
7. **Forgiving and honest states.** Demo mode is banner labelled, the browser mode bypass is
   banner labelled, offline has its own page, and errors say what happened and what to do.

## Brand

- **Name:** TesterCircle. One word, capital T and capital C in text, `TesterCircle` in the PWA
  manifest name and short name.
- **What the name promises:** a circle of people who test and launch together, where early
  users are inside the circle, not an audience outside it.
- **Colour:** the PWA theme colour is `#059669` (a deep green) from
  `public/manifest.webmanifest`, on a white background (`#ffffff`). Green reads as go, active,
  and checked in, which fits daily progress. Keep one accent colour only; do not introduce a
  second brand colour per screen.
- **Icons:** the current icons in `public/icons/` (192 and 512, plus maskable variants) are
  placeholders generated for the MVP. They must be replaced with a designed TesterCircle mark
  before public launch, including proper maskable safe zones.
- **Look and tone:** clean and safe, the kind of design a developer would not be embarrassed
  to show an employer or a client in five years. No mascots, no dark patterns, no countdown
  pressure tactics.
- **Role language:** the early user role and credential is called **Founding Member**. The
  first cohort of users who join TesterCircle early and help developers launch receive the
  Founding Member role and badge on their profile permanently. It never expires, it
  recognises that they were an initial customer and user of the apps they helped launch, it
  feeds their reputation, and it is the path to Ambassador and Moderator roles later. Use
  "Founding Member" exactly, everywhere, and do not mix in other terms for the same role.

## Information architecture

Top level navigation (in `components/Nav.tsx`) stays short:

- **Home (landing):** `/` (public)
- **Apps (board):** `/apps` (gated)
- **Post your app:** `/apps/new` (gated, also reachable from the board and dashboard)
- **Dashboard:** `/dashboard` (gated, the signed-in home: my commitments, apps I own, credits,
  notification settings)
- **Sign up:** `/signup` (public, onboarding is the same flow at `/onboarding`)
- **Login and logout:** `/login` plus logout in the navigation

Structure rules:

- The dashboard is the centre of daily use. A returning member should reach today's check-in
  in one tap from opening the app.
- The board is the centre of discovery. Posting an app is always one tap from the board.
- Profile and role information lives on the dashboard in the MVP and becomes a public profile
  page in the next step (see future UX work), because the Founding Member role needs a visible
  home.

## Screen by screen specification

### Landing page (`/`), public

- Purpose: explain TesterCircle in under a minute and convert a visitor into a signup.
- Content order: what it is (devs meet their first real users here), how it works in three
  steps (join and test, check in daily, list your app or keep helping launches), the Google
  rule (12 testers, 14 days, personal accounts created after 13 November 2023), the genuine
  engagement warning, the first live listing (Seali), the early user promise (join early
  launches, earn the Founding Member badge, build a visible record), an install section, and
  an FAQ.
- Primary action: Sign up. Secondary: see the first listing.
- Must work fully in a browser tab, must be shareable as a plain link, and must not ask for
  notification permission or install before the value is clear.

### Signup and onboarding (`/signup`, `/onboarding`), public

- Purpose: create the profile with the minimum data testing coordination needs.
- Fields: display name, Play Store email, platform (Android, iOS, both), device model,
  country, optional state and city.
- Include a short explanation near the email field: this is the address used to opt in to Play
  closed tests, it is not shown publicly.
- Include the notifications explanation box: what notifications are for, and that permission
  is asked later, after install, from the dashboard.
- End state: guidance to install the PWA and a link into the board.
- Error behaviour: missing required fields are called out by name; a failed save says so and
  keeps the typed values.

### Login (`/login`)

- Purpose: one job, sign in with Google.
- One primary button for Google sign-in via Supabase, plus a note that the same Google account
  is used for Play testing.
- In demo mode, the screen is clearly labelled as a local demo login.

### App board (`/apps`), gated

- Purpose: discovery. Answer two questions at a glance: which apps need people, and how close
  is each launch to its goal.
- Each app card (`components/AppCard.tsx`) shows: app name, platform tag, a short description,
  focus hint if present, and tester progress as a number and bar (for example 4 of 12).
- Platform filter at the top: All, Android, iOS.
- Sorting: newest first in the MVP (matches the store query). A "needs testers most" sort is
  future work.
- Empty state: if no apps match a filter, say so and offer to clear the filter or post an app.
- The Post your app action is visible from the board at all times.

### App detail (`/apps/[id]`), gated

- Purpose: decide and join. This is the launch page for one app.
- Content: full description, platform, package name if present, focus areas written as a short
  "what to test" list, tester progress, and the testing links in a sensible order: join the
  Google Group first if there is one (with a note that the opt-in link can say "not a tester"
  until you join), then the Play opt-in link, or the TestFlight link for iOS.
- Early users section: the people testing this app are recognised by display name and role
  (and later, their Founding Member badge), so joining visibly puts you on a launch record.
  Play emails are never shown.
- Primary action: Join as tester. If already joined, the action becomes a link to the
  commitment on the dashboard, and the page says since when you have been testing.
- Owner view: the same page shows live tester count and the commitment list for the owner.

### Post your app (`/apps/new`), gated

- Purpose: create a listing that a stranger can act on without asking questions.
- Fields: name, description, platform, Play opt-in link, Google Group link, TestFlight link,
  focus areas, optional package name.
- Guidance in the form: at least one testing link is needed; focus areas should list 3 to 5
  concrete things to try, not "test everything".
- Credits behaviour is stated before submit: first listing free, later listings cost 3
  credits, current balance shown. If the balance is short, explain how to earn (join an app,
  check in daily) instead of only blocking.
- Success: the app appears on the board immediately with 0 testers and its goal.

### Dashboard and commitments (`/dashboard`), gated

- Purpose: the daily home for both roles.
- Sections:
  - **My commitments:** each app I am testing, with start date, Day N of 14 progress, and the
    Check in button for today. Checked-in state is obvious; the button is disabled after
    today's check-in with text saying when the next one is due.
  - **My apps:** my listings with tester progress and a link to each app page.
  - **Credits:** current balance, and a one line reminder of how credits are earned and spent.
  - **My role:** in the next step, my Founding Member badge and stats (apps helped launch,
    check-in reliability, feedback given). The MVP dashboard has the data (profile, credits,
    check-ins) that feeds this; the badge display itself is not in the MVP UI yet.
  - **Notification settings:** the push subscribe and unsubscribe control (see below).
- The check-in action must be reachable in one tap after opening the installed app.

### Notification settings (part of dashboard)

- Component: `components/PushSettings.tsx`, logic in `lib/push.ts`.
- Copy explains the four notification types in plain words: daily check-in reminder, a tester
  joined your app, a tester checked in on your app, Day 14 complete.
- States: not supported by this browser, permission not asked, permission denied (with how to
  fix it in browser settings), subscribed, unsubscribed.
- On iOS, copy states the limit plainly: notifications need iOS 16.4 or newer and the
  installed app.

### Install gate (component, not a page)

- Component: `components/InstallGate.tsx`, driven by `lib/use-is-installed-pwa.ts`.
- Shown instead of interior content when the app is opened in a browser tab.
- Content: one line on why (home screen access and daily reminders), then platform specific
  steps for Android Chrome, iOS Safari, and desktop.
- While the installed check is running, show a simple loading state, not a flash of gated
  content.
- The development bypass shows a visible blue banner whenever it is active.

### Offline page (`public/offline.html`)

- Shown by the service worker when a navigation fails offline.
- Content: TesterCircle branding, a plain statement that the device is offline, and that
  check-ins need a connection and should be retried when back online. No dead buttons.

## Key user flows

### Flow 1: A dev posts their first app and meets their first users

1. Lands on `/` from a Reddit or Telegram link, reads the promise, taps Sign up.
2. Completes the profile, installs the PWA when guided.
3. Browses the board, joins one or two apps, checks in (earns credits and learns the tester
   experience first).
4. Posts their app free (first listing), with focus areas.
5. Watches the app page fill: tester count climbs toward 12, early users appear by name and
   role, Day counts start.
6. When 12 testers are opted in on Play, their 14 day clock is running and the dashboard
   tracks it to Day 14.

### Flow 2: An early user joins and builds a record

1. Signs up, installs, opens the board.
2. Picks an app whose focus areas match their device and interest, opens the detail page.
3. Follows the links in order (Google Group, then opt-in, or TestFlight), installs the app,
   taps Join as tester in TesterCircle.
4. Returns daily from the home screen icon, taps Check in, tries the focus areas, and gives
   feedback through the app's own channel.
5. At Day 14 the commitment completes. Their profile record grows: one more launch helped,
   reliability updated. In the next step this is crowned with the Founding Member badge for
   first cohort members, visible on their profile and on the apps they helped launch.

### Flow 3: An owner watches a launch fill up

1. Opens the dashboard to My apps, sees tester progress per listing.
2. Opens the app page to see who joined and when.
3. Gets a push notification when a new tester joins (once scheduled sending is built; in the
   MVP the count is visible in the app).
4. If progress stalls below 12, the next step is community action (share the listing, test
   more apps to stay visible), which the dashboard copy suggests plainly.

### Flow 4: Returning member, daily check-in

1. Opens TesterCircle from the home screen.
2. Dashboard shows today's commitments first.
3. Taps Check in on each, sees Day N advance and credits increase.
4. Total time target: under 30 seconds.

## UX copy rules

- **No em dashes anywhere in product copy.** Use full stops, commas, or a hyphen if needed.
- Plain words over jargon. Say "testers" and "early users", not "stakeholders" or "cohort
  participants" in the UI (cohort is fine in docs and community posts).
- No generic praise. Do not write "Great job!" or "Awesome!". State the fact: "Checked in.
  Day 6 of 14."
- Numbers are specific and current: "4 of 12 testers", never "lots of testers".
- No employer or client names, ever, in any public copy.
- Role words are used consistently: a person testing an app is an early user and a tester;
  the early user role and credential is always called Founding Member.
- Warnings are honest and early: the genuine engagement warning appears on the landing page
  and in the post an app flow, not buried in an FAQ only.

## Accessibility notes

- Progress is never colour alone: bars are always paired with numbers (4 of 12, Day 6 of 14).
- Tap targets for primary actions (Join, Check in, Post) must be comfortably large for
  one-handed phone use.
- Text contrast follows the single accent on white scheme; the deep green `#059669` on white
  is used for accents and large elements, body text stays near black.
- Forms use real labels tied to inputs, and error messages name the field.
- The install gate and offline page are plain, readable HTML with no interaction traps.
- Motion is minimal; nothing essential is communicated by animation.

## Responsive behaviour

- Portrait phone is the reference layout: single column, cards stacked, navigation compact.
- Wider screens widen the content column and can show the board in a grid; no separate desktop
  design system.
- The PWA manifest locks orientation to portrait, matching how members actually use it.
- Long app names, descriptions, and links must wrap or truncate gracefully on cards and never
  break the layout.

## Empty, error, and loading states

- **Empty board:** explain there are no apps yet for that filter and offer the two useful
  actions (clear filter, post your app).
- **No commitments:** the dashboard explains how to earn the first credit by joining an app,
  with a link to the board.
- **No apps owned:** the dashboard offers Post your app and states the first listing is free.
- **Already checked in:** the check-in area shows today's done state instead of an error.
- **Duplicate join:** joining the same app twice is prevented; the UI shows the existing
  commitment.
- **Save or network failure:** a plain error message, typed values kept, retry possible.
- **Demo mode:** a persistent banner; seeded apps (Seali, Scrobblix) make the board
  non-empty so the layout can be judged.
- **Offline:** the offline page for navigations; actions that need the network say so.

## Future UX work (vision and roadmap, not MVP)

- **Founding Member badge and public profile:** a shareable profile page showing the badge,
  role, apps helped launch, check-in reliability, and feedback count. First cohort members
  receive the Founding Member role permanently.
- **Reliability score display:** a simple, fair presentation of check-in consistency on
  profiles and app pages, designed so one bad week does not brand someone forever.
- **Ambassador and moderator paths:** visible progression from early user to community
  champion to moderator, with the role shown in the UI.
- **Moderator view:** a queue for reported listings and ghost testers, with actions to warn,
  pause a listing, or remove a member.
- **Owner insights:** a per app view of daily active testers across the 14 days, so owners can
  see engagement, not just the final count.
- **Priority access surfaces:** early users with strong records get first visibility of new
  listings, shown as a benefit of the role.
- **Onboarding checklist:** a first week checklist (install, join first app, first check-in,
  turn on notifications) to fix the activation problem the founder hit with Seali.
