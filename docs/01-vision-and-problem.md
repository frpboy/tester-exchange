# 01. Vision and Problem

## The short version

TesterCircle is where developers meet their initial customers and first real users. The
headline problem for an indie developer is not only passing a store gate; it is finding the
first 10 to 100 genuine people who will actually use a new app. TesterCircle is a free,
India-first launch community built around that meeting. Developers launch here and find early
users; early users join launches, use apps properly (including the 14 days a Google Play
closed test needs), and are recognised for it with a permanent role: Founding Member.

Underneath, a test-for-test exchange with credits and daily check-ins keeps the matching fair
and active. That exchange is the mechanism, not the identity. No paid testers, no fake
engagement, no shortcuts that get apps rejected.

This document explains why it exists, starting with the personal problem that caused it.

## The issue I faced

My app is Seali, an Android video and audio downloader built as a fork of the open source Seal
app. Seali went live on the Google Play closed (Alpha) track on 29 November 2026, India only.
Everything on the Play Console side was done: the build was approved, the track was active, and
the opt-in link worked.

Then nothing happened. Zero testers opted in.

That matters because of Google's rule (explained below): a new personal developer account
cannot apply for production access until a closed test has run with at least 12 opted-in
testers for 14 continuous days. With 0 testers, the 14 day clock never even starts. The app
sits in closed testing indefinitely, not because the app is broken, but because there are no
testers.

The obvious fix was to ask my own people. I already had a Google Group, FRPBOY PROJECTS, with
19 members, and I attached that group to the Seali closed track so any member could opt in. I
also posted about Seali on my usual channels. Still, opt-ins stayed at or near zero.

That experience taught me the real lesson behind TesterCircle:

- The problem is not finding a link to share. I had links.
- The problem is not even finding people. I had a 19 member group.
- The problem is activation and genuine engagement: getting real people to opt in, install,
  actually use the app, and keep it for 14 straight days.

A list of email addresses does not solve that. A community with reciprocity, daily check-ins,
visible progress, and light accountability might.

## The bigger problem: every launch needs first users

The Seali story is one sharp example of a general problem. Indie developers struggle to find
their first 10 to 100 genuine users or customers at all:

- App stores do not give a new app meaningful discovery. Without early users there are no
  usage signals, no feedback, and no word of mouth, so most launches quietly die at zero.
- Friends and family are a day one audience, not a user base. They install to be kind and
  drift away, which is exactly the pattern that broke the Seali closed test.
- Posting in general communities gets a burst of polite attention, then nothing sustained.
  Nobody in those places has a reason to come back to your app tomorrow.
- Paid acquisition is out of reach or poor value for a free indie app, and paid testers
  produce shallow engagement that stores can detect and reject.

So the real product question is bigger than one Google rule: where does a developer's first
real community come from? TesterCircle's answer is to make early users a recognised role
instead of an anonymous favour. Developers bring their launches; early users bring real usage
and feedback; both sides get something that lasts: developers get a launch that actually
starts, and early users get the Founding Member credential and a growing reputation as the
person who was there at the start of real apps.

Google's rule, below, is the most concrete and urgent version of this problem, and it is the
wedge TesterCircle starts with.

## Google's rule, stated precisely

- Google Play requires developers with **personal developer accounts created after
  13 November 2023** to run a closed test before they can apply for production access.
- The closed test must have **at least 12 testers opted in** and must run for
  **14 continuous days**.
- Testers must be genuinely engaged. Google can and does reject production applications where
  testers appear to have opted in without really using the app. One reported pattern is
  testers who install, never open, or uninstall early.
- Organisation accounts and older personal accounts are not under the same requirement, which
  is why many experienced developers have never hit this wall and underestimate it.
- **Apple has no equivalent rule.** On iOS, TestFlight testing is voluntary. Developers want
  TestFlight testers for feedback quality, crash discovery, and confidence before App Store
  review, not because a policy forces a tester count. TesterCircle therefore treats iOS as a
  feedback track, not a compliance track.

## The market gap, from research done on 2 December 2026

Before building anything, I researched whether a tester exchange already exists for Kerala or
India. The short answer: no dedicated one does.

### Kerala: communities exist, tester pools do not

- **uLearn Foundation** runs a large Kerala student and builder community (Discord plus campus
  chapters, tens of thousands of members) supported by the Kerala Startup Mission. It offers
  peer feedback and reach to students. It has no app testing channel and no tester
  verification.
- **GDG Cloud Kochi and GDG Cochin** are active Google Developer Groups. They are good places
  to meet Android and Flutter developers in person at events like DevFest and Cloud Community
  Day. Neither runs a formal testing program.
- **Kerala Startup Mission (KSUM) and IEDC campus cells** (around 550 IEDCs) offer mentoring,
  programmes, and launch visibility. Most funding routes need a registered company. They do not
  provide testers.
- **FlutterKerala** exists as a GitHub organisation but shows little confirmable recent
  activity. **Kerala JS** (Google Group) appears dormant, with visible posts from 2017.
- No verifiable Kerala Facebook, LinkedIn, or Telegram tester group was found. Those groups
  are mostly not indexable, so this is an absence of evidence, not proof of absence, but there
  is clearly no well known Kerala tester pool a solo dev can just join.

### India: big dev communities, still no exchange

- **r/developersIndia** has over 968,000 members (as of late September 2026) and runs a monthly
  Showcase Sunday thread. It is good for feedback and visibility. It is not a tester exchange,
  and normal subreddit rules apply to self promotion.
- **FOSS United**, a non-profit with an active forum, has a Project Showcase category that is
  relatively low traffic. Useful for open source apps, and campus FOSS clubs exist, but again
  it is a showcase, not a reciprocal testing system.
- GDG chapters and GDG on Campus groups exist across India and are free to join, with the same
  limitation as the Kochi chapters: people, not a testing system.

### Global: exchanges exist, and they set the pattern

- **r/AndroidClosedTesting**: the main Reddit home for this problem, built around daily
  "test mine, I will test yours" posts. Free and reciprocal by norm, with no formal
  verification beyond screenshots and good faith.
- **google-play-test-users** (Google Group): a free reciprocal pool with recent activity in
  2026.
- **Testers Community** (app, Google Group, and r/TestersCommunity): a free credit system
  where you test 3 apps and then you can post yours. It claims tens of thousands of
  developers, though its own numbers are inconsistent across pages. The same operator also
  sells a paid tester service, which is exactly the model TesterCircle will not copy.
- **Newer exchange apps** (TheClosedTest, BetaLobby, PeerPlay, SwapTest): all claim to be free
  and use ideas like device-verified installs and daily check-ins. They are new, small, and
  unproven, which shows both that demand is real and that nobody has won this space yet.
  PeerPlay's founder reported 117 developers shipped through it by September 2026.
- **Broader beta communities** (r/alphaandbetausers, r/betatests, r/PlayMyApp) help with
  feedback but are not tied to the 12 testers for 14 days rule.
- **iOS options are thinner**: r/TestFlight (about 31K members), TestFlight public link posts
  on the Apple Developer Forums, and public link directories such as Departures.to and
  Airport, with mixed and unverified current activity.

### What the research ruled out

- **Paid tester services** (per-report marketplaces like Beta Family at 19 USD per report from
  its testers, Fiverr gigs, paid WhatsApp tester packages, and similar) solve the count on
  paper but create two problems: cost for a hobby or indie dev, and shallow engagement that
  risks a Google rejection. TesterCircle is free and reciprocal by design.
- **Fake or lazy engagement** is the known failure mode of this whole category. Any solution
  that only tracks opt-ins will eventually produce rejections. The design has to track daily
  presence, which is why daily check-ins and visible Day N of 14 progress are core features,
  not extras.

## The goal

Build an India-first, free community where developers find their first users and early users
get recognised for powering launches, with these properties:

1. **Starts where I am:** Kerala and India based Android, Flutter, and iOS developers first,
   because no one owns that niche and because time zone, language, and Play country settings
   (Seali's track is India only, for example) make local testers more useful, not less.
2. **Android and iOS together:** Play closed testing for compliance, TestFlight for feedback,
   in one community, since the iOS-only options are thin everywhere.
3. **Free forever for the exchange itself:** reciprocity and credits instead of money.
4. **Genuine engagement by design:** daily check-ins, progress visibility, and community norms
   that remove ghost testers.
5. **Small and trusted before big:** a first cohort of 20 to 30 active members who actually
   test is worth more than 1,000 signups who do not.
6. **Early users are recognised, permanently:** the first cohort who join early and help
   developers launch receive the **Founding Member** role and badge on their profile. It never
   expires. It is a credential that says: this person was an initial customer and user who
   helped real apps launch. It feeds a visible reputation (apps helped launch, check-in
   reliability, feedback quality), and over time it can bring shareable proof, priority access
   to new apps, and a path to Ambassador, community champion, and Moderator roles. Early users
   are not doing developers a favour for nothing; they are building a record that means
   something.

## The solution: what, why, how

### What

TesterCircle is a web app that works as an installable PWA. A developer signs up, completes a
short profile (including the Gmail address they use for Play closed testing), lists a launch,
and meets early users. An early user browses a board of apps that need people, joins apps,
uses them, checks in daily, and earns credits and reputation. Credits unlock listing their own
app when they have one. App owners watch tester counts move toward 12 and days move toward 14
in one dashboard, and they see the named early users behind those numbers. First cohort early
users carry the Founding Member role, so a launch here also gives a new app its first
recognised community, not just a tester count.

### Why

Because the bottleneck is coordination and sustained engagement, not technology or links. A
shared board solves discovery. Credits solve reciprocity fairness (you cannot only take).
Daily check-ins solve the 14 day retention problem and create the evidence of genuine use that
both the app owner and Google care about. A PWA solves distribution: nothing to install from a
store, join from a link, and push notifications can bring testers back each day.

### How

- **Reciprocity engine:** join an app (+1 credit), daily check-in (+1 credit), first app
  listing free, later listings cost 3 credits. Simple enough to explain in one sentence: test
  others to list yours, then keep showing up.
- **Progress made visible everywhere:** every app card shows testers as X of 12, every
  commitment shows Day N of 14. Progress people can see is progress they protect.
- **Install-first app:** the interior only works as an installed PWA, so TesterCircle sits on
  the home screen next to the apps being tested, and Web Push reminders can land daily.
- **Seeded with real apps:** my own apps, Seali first and Scrobblix second, are the first
  listings, so the board is never empty and I am the first user of my own system.
- **Borrowed reach, owned home:** recruit in the global and Indian communities listed above,
  but bring members into TesterCircle where the tracking lives.

## What success looks like

- Seali reaches 12 opted-in testers and completes 14 continuous days, and I can apply for Play
  production access.
- A first cohort of 20 to 30 members is active: joining, checking in, and finishing tests.
- Other solo devs in India finish their closed tests through the community and say so publicly.
- TesterCircle becomes the obvious answer when a Kerala or India dev asks "where do I find
  closed testers?".

The detailed targets and metrics are in [02-prd.md](02-prd.md), and the phased plan to get
there is in [07-roadmap-and-plan.md](07-roadmap-and-plan.md).
