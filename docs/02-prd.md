# 02. Product Requirements Document (PRD)

## Product summary

- **Product name:** TesterCircle
- **Repo and slug:** `frpboy/tester-exchange` (public brand is TesterCircle, internal slug
  stays `tester-exchange`)
- **One line:** A free, India-first launch community where developers meet their initial
  customers and first real users, and early users earn a permanent Founding Member credential
  for helping apps launch. A test-for-test exchange with credits and daily check-ins is the
  mechanism underneath that keeps matching fair and active; it is not the product's identity.
- **Platforms served:** Google Play closed testing (Android) and Apple TestFlight (iOS)
- **Delivery form:** Installable PWA (Next.js on Vercel, Supabase backend)
- **Price:** Free. No paid testers, no paid listings, no payments in the MVP.
- **Status at writing (2 Dec 2026):** MVP code built locally and build-verified. GitHub repo
  and Supabase project exist. Code push and Vercel deploy in progress, not yet verified live.

## Problem statement

Developers with personal Google Play accounts created after 13 November 2023 must complete a
closed test with at least 12 opted-in testers for 14 continuous days before applying for
production access. Solo developers, especially outside large dev hubs, cannot reliably find 12
people who will opt in, install, use the app, and stay for 14 days. Existing options are
scattered Reddit and Google Group threads, paid services, or nothing at all for India and
Kerala. iOS developers face a smaller version of the same discovery problem for TestFlight
feedback. See [01-vision-and-problem.md](01-vision-and-problem.md) for the full background.

Beyond that rule sits the wider problem this product is really for: indie developers cannot
find their first 10 to 100 genuine users or customers. Stores give new apps no discovery,
friends drift away after a day, and general communities give a burst of attention that does
not sustain. TesterCircle therefore connects developers with initial customers, people who
join a launch early, use the product, and stay, and it gives those early users a recognised
role (Founding Member for the first cohort) instead of treating them as an anonymous favour.

## Objectives

1. Get a listed app from 0 testers to 12 opted-in, genuinely engaged testers.
2. Keep those testers active for 14 continuous days, with daily evidence of presence.
3. Make reciprocity fair and visible so no member only takes testers without giving tests.
4. Build a trusted first cohort in Kerala and India that can grow by word of mouth.
5. Keep the cost of running the product at zero rupees until it clearly outgrows free tiers.
6. Connect developers with initial customers, not just tester counts: a listed app should gain
   named early users who use it, give feedback, and can become its first community and
   word of mouth.
7. Recognise early users properly: the first cohort earns the permanent Founding Member role,
   and every early user's record (apps helped launch, check-in reliability, feedback quality)
   grows into reputation they can point to.

## Success metrics

### North star

Apps that complete a full cycle through TesterCircle: 12 or more testers opted in and 14
continuous days completed, ready for a production application (Android) or a feedback round
closed (iOS).

### MVP and launch targets

| Metric | Target | Notes |
|--------|--------|-------|
| First cohort size | 20 to 30 active members | Active means joined at least 1 app and checked in within the last 7 days |
| Seali tester count | 12 opted in | Seali is listing number 1 and the founder's own proof case |
| Seali closed test | 14 continuous days completed | Starts only when 12 testers are opted in on the Play side |
| Apps listed | 10 or more in the first cohort period | Quality over quantity; every listing must have working links |
| Apps completed | 3 or more full cycles in the first cohort period | Including Seali |
| Daily check-in retention | 60% or more of active commitments check in on a given day | The core health metric for genuine engagement |
| Tester completion rate | 50% or more of commitments reach Day 14 | Measures ghosting |
| Signup to first join conversion | 50% or more of new profiles join an app within 48 hours | Measures activation, the original Seali problem |
| Developers who met first users | Every listed app gains at least 5 named early users in its first week | The core promise: launches meet initial customers, not just a number |
| Repeat early users | 40% or more of early users join a second app within 30 days | Shows early users find the role worth repeating, not a one time favour |
| Founding Member awards | 100% of eligible first cohort members badged in Phase 2 | The credential only has value if it is actually awarded and visible |
| Early user record growth | Median apps helped launch per active early user rises quarter on quarter | Reputation depth, the asset early users are building |

### Guardrail metrics

- Zero tolerance for paid tester arrangements inside the community.
- Listings with broken opt-in or TestFlight links should be under 5% of the board at any time.
- No public exposure of members' Play email addresses (privacy guardrail, see TRD).

## Target users and personas

### Persona 1: The solo indie dev with a new Play account (primary)

- Example: a developer in Kerala or elsewhere in India, building alone, Play account created
  in 2024 or later.
- Has a finished app stuck in closed testing. Needs 12 testers for 14 days to unlock
  production.
- Has time to test others' apps daily, has no budget for paid testers.
- Frustration: posts in groups get ignored; friends uninstall after day 2.

### Persona 2: The Flutter or Android dev in India

- Ships side projects regularly, so they need tester exchanges again and again.
- Values a standing community over one-off threads. Happy to test daily if the system is fair
  and their own turn comes reliably.
- May also run a campus or local dev circle and can bring 3 to 5 people with them.

### Persona 3: The iOS indie dev

- Needs TestFlight feedback, not a policy quota. Wants real devices, real usage notes, and
  crash reports before App Store submission.
- Global iOS tester options are thin, so an Android-heavy community that also welcomes iOS is
  still attractive, especially "both platform" testers.

### Persona 4: The active tester building credit

- Does not have an app ready yet, or has one coming next month.
- Tests others' apps now to bank credits and reputation, so their own launch is fast later.
- These members are the backbone of the community and the pool future moderators come from.

### Persona 5: The initial customer and early adopter user

- Not primarily a developer. This is a person who likes being first: trying new apps at
  launch, shaping them with feedback, and collecting a credible record of the launches they
  were part of.
- Could be a student, a professional with a specific need an app solves, or a power user in a
  niche (music, downloads, productivity, local services).
- Motivation is recognition and access, not money: the Founding Member role for the first
  cohort, a visible profile record, priority access to new apps, and a path to Ambassador or
  Moderator.
- For developers, this persona is the difference between a tester count and a first customer:
  someone who might keep using the app after Day 14 and tell others about it.

### Not target users (MVP)

- Studios with organisation Play accounts (they do not face the 12 and 14 rule).
- Anyone selling testing as a service, or wanting to buy testers.
- Users looking for app reviews, ratings, or installs for ranking manipulation. TesterCircle
  is about testing, not store optimisation, and never asks for 5 star reviews.

## Scope: MVP (what is built)

The MVP was built on 2 December 2026 and is build-verified locally.

1. **Landing page** (`/`), public in a browser tab: what TesterCircle is, how it works, the
   12 testers for 14 days rule, the genuine engagement warning, Seali as the first live
   listing, an install section, and an FAQ.
2. **Signup and onboarding** (`/signup`, also `/onboarding`): display name, Play Store email,
   platform (Android, iOS, or both), device model, country, optional state and city. Saved to
   the `profiles` table. Includes an explanation of why notification permission will be asked
   later.
3. **Authentication:** Google OAuth via Supabase (`/login`, logout in navigation). Demo mode
   with a clearly labelled local demo login when Supabase env vars are missing.
4. **App board** (`/apps`): all listed apps, filter by platform, tester progress shown as a
   count against the goal (for example 4 of 12) with a progress bar.
5. **Post an app** (`/apps/new`): name, description, platform, Play opt-in link, Google Group
   link, TestFlight link, focus areas (what to test), optional package name.
6. **App detail and join** (`/apps/[id]`): full listing, testing links presented in a sensible
   order (join the Google Group first if the opt-in link says you are not a tester), and a
   Join as tester action that creates a commitment.
7. **Dashboard and commitments** (`/dashboard`): my commitments with start date, Day N of 14
   with progress, a daily check-in button (one check-in per day per commitment), and my
   credits balance.
8. **Credits:** join an app +1, daily check-in +1, first app listing free, every later listing
   costs 3 credits. Balance on the profile, ledger in `credit_transactions`, enforcement in
   app logic for the MVP.
9. **PWA install gate:** the interior (dashboard, board actions, post an app, app detail,
   join, check-in) only works when installed as a PWA. Landing and signup stay public.
10. **Web Push notifications:** permission flow after install, subscription stored per user,
    subscribe and unsubscribe in dashboard settings, and a server send endpoint stub at
    `/api/push/send` for daily check-in reminders, new tester joined, tester check-in, and
    Day 14 complete notifications.

## Out of scope for MVP

- Payments of any kind, paid testers, paid listings, or promoted listings.
- Automated verification against Play Console or App Store Connect (no API exists for a third
  party to confirm opt-ins; verification stays manual and trust based in the MVP).
- Native Android or iOS apps. The PWA is the product.
- A reminder scheduler or cron for push notifications (the send endpoint exists; scheduled
  sending is Phase 3).
- Database-enforced credits via Postgres functions (credits are app-logic enforced in the MVP;
  DB enforcement is a hardening item).
- Public tester leaderboards, reliability scores, and moderator tooling (planned, see
  roadmap).
- The Founding Member badge display and public, shareable profile pages. These are the first
  Phase 2 features. The MVP already stores everything that feeds them: profile signup date,
  commitments, check-ins, and credit history. Until the badge ships, no UI should imply a
  member already holds it.
- In-app chat or messaging between owners and testers (members coordinate through the linked
  Google Group or their own channels in the MVP).
- Screenshot upload as proof of testing (kept out deliberately to keep data minimal; check-ins
  plus community norms carry the MVP).

## User stories and acceptance criteria

### US-1: Discover and sign up

As a solo dev who just heard about TesterCircle, I want to understand it and sign up in under
three minutes, so that I can start earning testers today.

Acceptance criteria:
- Landing page explains the exchange, the 12 and 14 rule, and the no paid testers rule without
  requiring login or install.
- Signup form asks only for: display name, Play Store email, platform, device model, country,
  and optional state and city.
- On submit in Supabase mode, a row exists in `profiles` for my user; in demo mode the profile
  is stored locally and the demo banner is visible.
- After signup I am guided to install the PWA before entering the interior.

### US-2: Sign in with Google

As a returning member, I want to sign in with Google, so that I do not manage another
password.

Acceptance criteria:
- Login starts Supabase Google OAuth and returns me signed in, with my email shown in the app.
- Protected pages (dashboard, post an app) redirect or block anonymous users.
- Logout clears the session and returns me to a public page.
- In demo mode, the login is labelled as a demo login and never presented as real auth.

### US-3: Browse the board and join as a tester

As a tester, I want to see which apps need testers and join one, so that I start earning
credits and the owner gets closer to 12.

Acceptance criteria:
- Board lists apps with platform, short description, and tester progress (count and goal).
- Platform filter narrows the list to Android, iOS, or both.
- App detail shows the opt-in, Google Group, or TestFlight links that the owner provided, and
  the focus areas telling me what to test.
- Joining creates exactly one commitment for me and that app (a second join is impossible),
  sets the start date to today, and adds +1 credit with a ledger entry.
- The app's tester count on the board increases by 1.

### US-4: Daily check-in

As a tester on Day N of a commitment, I want to check in once a day, so that the owner sees I
am still active and I earn credit for showing up.

Acceptance criteria:
- Dashboard shows each of my commitments with its start date and Day N of 14, capped at 14.
- The check-in button records one check-in for today; a second check-in the same day is
  rejected by the database unique rule (commitment plus date) and the UI shows I already
  checked in.
- A successful check-in adds +1 credit with a ledger entry.
- Check-ins are only possible from the installed PWA (install gate applies).

### US-5: Post my app

As a developer whose turn it is, I want to list my app with its testing links, so that the
community can test it.

Acceptance criteria:
- The form requires a name and at least one way to test (opt-in link, Google Group link, or
  TestFlight link) and lets me add a description, focus areas, and package name.
- My first listing is free. A later listing requires and deducts 3 credits; if my balance is
  under 3, the form explains how to earn credits instead of failing silently.
- The new app appears on the board immediately with 0 testers and a goal of 12 by default.
- Only I can edit or delete my listing.

### US-6: Watch my app fill up

As an app owner, I want to see testers joining my app, so that I know when my Play closed
test clock can start.

Acceptance criteria:
- My app detail and board card show the live tester count against the goal.
- I can see commitments to my app (who is testing, from when), without seeing testers' Play
  email addresses in the UI.
- When the count reaches the goal, the UI makes that state obvious (full progress bar).

### US-7: Notifications

As a tester, I want a daily reminder to check in, and as an owner I want to know when a tester
joins, so that the 14 days do not silently break.

Acceptance criteria:
- After installing the PWA, I can turn notifications on from the dashboard with a plain
  explanation of what I will receive.
- Turning them on stores one subscription per browser endpoint for my user; turning them off
  removes or disables it.
- The send endpoint rejects requests when VAPID keys are not configured (HTTP 501) and never
  exposes the private key to the client.
- iOS behaviour and limits (16.4 or newer, installed only) are stated in the UI copy and docs.

### US-8: Install gate

As the product, I want the interior to run only as an installed PWA, so that members keep the
app on their home screen and push reminders can reach them.

Acceptance criteria:
- In a normal browser tab, dashboard, board, post an app, and app detail show the install
  gate with instructions for Android Chrome, iOS Safari, and desktop.
- Landing and signup work fully in a browser tab.
- When opened from the home screen (standalone display mode, or iOS standalone), the interior
  works without the gate.
- The development bypass flag shows a visible banner when active and is off in production.

### US-9: Earn the Founding Member role (Phase 2, on MVP data)

As an early user in the first cohort, I want my launches and reliability recognised with the
Founding Member role, so that being an initial customer of new apps builds a record I own.

Acceptance criteria:
- Eligibility is defined in writing before awards: member of the first cohort (first 20 to 30
  active members) who helped at least one app launch (joined and stayed active on a
  commitment).
- The Founding Member badge appears on the member's profile and next to their name on the app
  pages of launches they helped, and it never expires or gets revoked for inactivity.
- The profile shows the numbers behind the reputation: apps helped launch, check-in
  reliability, and feedback given, all computed from commitments, checkins, and feedback
  records, never hand edited.
- The badge is a step on a visible path: Founding Member today, Ambassador or community
  champion for members who bring in and support others, Moderator for trusted members who
  help run the community.
- Future potential to design later: a shareable credential or badge link a member can post
  outside TesterCircle, and priority access to new listings for members with strong records.

Note on status: the MVP implements profiles, credits, commitments, and check-ins, which are
the data source for this story. The badge, role display, and public profile are Phase 2 work
(see [07-roadmap-and-plan.md](07-roadmap-and-plan.md)) and are not claimed as built.

## Functional requirements

### Profiles and onboarding

- FR-P1: A profile must store display name, Play email, platform, device model, country,
  optional state and city, and a credits balance.
- FR-P2: Play email is collected because Play closed testing is tied to the Gmail address a
  tester opts in with. It is used for testing coordination and is never shown publicly in
  listings (see TRD privacy rules).
- FR-P3: Platform is one of Android, iOS, or both, and drives board filtering.

### Apps

- FR-A1: An app listing must store name, description, platform, optional opt-in link,
  optional Google Group link, optional TestFlight link, optional focus areas, optional
  package name, owner, and a tester goal defaulting to 12.
- FR-A2: Tester count is always derived from commitments, never a hand edited number.
- FR-A3: Owners can edit and delete only their own listings (enforced by RLS, see database
  doc).

### Commitments and check-ins

- FR-C1: A commitment is unique per user and app.
- FR-C2: Day N is computed from the commitment start date, from Day 1 on the start date to a
  maximum display of Day 14.
- FR-C3: A check-in is unique per commitment and calendar date.
- FR-C4: Check-ins are the only daily activity signal in the MVP; there is no passive
  tracking of what a tester does inside another app.

### Credits

- FR-CR1: Join +1, check-in +1, first listing free, later listings 3 credits each.
- FR-CR2: Every credit change writes a `credit_transactions` row with a reason of join,
  checkin, or post_app, and a reference id where applicable.
- FR-CR3: The balance shown to the user is `profiles.credits` and must match the ledger sum.

### Notifications

- FR-N1: Subscriptions are stored per user with endpoint, p256dh, and auth keys.
- FR-N2: A user can subscribe and unsubscribe from the dashboard at any time.
- FR-N3: Notification types for the MVP design: daily check-in reminder, new tester joined
  your app, a tester checked in on your app, and Day 14 complete. Scheduled sending is out of
  MVP scope; the endpoint and storage are in scope.

## Non-functional requirements

- **Cost:** total running cost stays at 0 rupees on free tiers for the first cohort
  (Vercel Hobby, Supabase Free).
- **Performance:** landing page usable on a mid-range Android phone on 4G; board and dashboard
  render without noticeable delay for hundreds of listings.
- **Mobile first:** every screen is designed for a phone in portrait first, because the
  product is an installed PWA.
- **Privacy and data minimalism:** collect only what testing coordination needs. No analytics
  trackers, no ad SDKs, no selling or sharing of data.
- **Security:** all table access through Supabase Row Level Security; service role key, if
  ever used, is server side only.
- **Reliability:** offline shell loads when the network drops; actions that fail show a plain
  error, never a silent success.
- **Honesty in product state:** demo mode is labelled; placeholder icons are flagged for
  replacement; nothing in the UI claims a tester was verified by Google.
- **Accessibility:** readable contrast, tap targets sized for touch, and text that does not
  depend on colour alone (progress is shown as numbers as well as bars).

## Risks

- **Cold start:** an empty exchange attracts nobody. Mitigation: seed with Seali and
  Scrobblix, recruit the first 20 to 30 members personally, and keep using global communities
  in parallel (see roadmap Phase 0 and 2).
- **Fake or lazy engagement:** testers who opt in but never use apps can cause Google
  rejections for owners. Mitigation: daily check-ins, visible progress, community norms, and
  later reliability scores and moderation.
- **Reciprocity imbalance:** many owners, few testers. Mitigation: credits gate listings, and
  first listing free only once.
- **Privacy mistake:** exposing Play emails would destroy trust fast. Mitigation: emails are
  never rendered in public UI; RLS limits profile reads to what the product needs and this is
  reviewed before launch.
- **Policy change:** Google could change or drop the 12 and 14 rule, removing the main
  acquisition hook. Mitigation: keep iOS feedback, launch feedback, and community value in the
  product from day one.
- **Platform limits:** iOS push only works installed on iOS 16.4 or newer. Mitigation: set
  expectations in copy; Android is the primary platform for the first cohort.

## Open questions

1. Should joining an app require the tester to confirm they actually opted in on Play or
   TestFlight (a self declaration step), or is the commitment click enough for the MVP cohort?
2. Should credits expire, or stay banked forever for members between projects?
3. When exactly should an owner mark a test cycle complete, and should the app then leave the
   board automatically or stay for a second round?
4. Do we need a Malayalam language option for Kerala campus outreach, or is English enough for
   the developer audience?
5. Should the public board be visible without an account (good for discovery and SEO) while
   join actions require signup? Current MVP shows the board behind the install gate; the
   landing page carries discovery.
6. What is the removal rule for ghost testers: how many missed check-in days before a
   commitment is flagged to the owner and the community?
