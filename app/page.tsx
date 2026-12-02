import Link from "next/link";
import Seal from "@/components/Seal";

export default function Home() {
  return (
    <div>
      {/* Hero: a printed poster */}
      <section className="paper-card relative overflow-visible px-6 py-10 sm:px-10">
        <div className="flex items-start justify-between gap-4">
          <p className="micro-stamp">India first · Kerala included · Free forever</p>
          <p className="micro hidden text-ink/50 sm:block">Form No. 12 / 14 · Est. 2026</p>
        </div>
        <div className="rule-double mt-4" />
        <div className="relative mt-8">
          <h1 className="max-w-2xl font-display text-5xl font-black leading-[1.05] sm:text-6xl">
            Need 12 testers for 14 days?
            <span className="mt-2 block italic text-stamp">Test others, get tested back.</span>
          </h1>
          <div className="pointer-events-none absolute -top-10 right-0 hidden sm:block">
            <Seal size={168} rotate={10} />
          </div>
          <div className="mt-6 flex justify-center sm:hidden">
            <Seal size={132} rotate={8} />
          </div>
        </div>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-inksoft">
          TesterCircle is an India-first free test-for-test exchange for Google Play closed testing and iOS TestFlight feedback.
          Built for indie developers in India who cannot find real testers. No paid testers, no fake installs.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className="btn-stamp">Sign up free</Link>
          <Link href="/apps" className="btn-line">Browse apps needing testers</Link>
        </div>
        <p className="micro mt-8 border-t border-kraft pt-3 text-ink/50">12 testers required · 14 days continuous · Real use only</p>
      </section>

      {/* How it works: numbered form steps */}
      <section className="mt-14">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <h2 className="font-display text-3xl font-bold">How it works</h2>
          <span className="micro text-ink/50">Section A · The procedure</span>
        </div>
        <div className="grid gap-5 pt-6 sm:grid-cols-3">
          {[
            ["Step 01", "Post your app", "Add your Play closed test opt-in link, Google Group or TestFlight link, and what testers should actually try. Your first app is free."],
            ["Step 02", "Test others, earn credits", "Join other apps as a tester. You earn 1 credit when you join and 1 credit for each daily check-in. Posting more apps costs 3 credits each."],
            ["Step 03", "Check in daily for 14 days", "Open the apps you committed to, use them for real, and tap check-in here each day. That is Day 1 to Day 14, for you and for your testers."],
          ].map(([n, t, d]) => (
            <div key={n} className="paper-card p-5">
              <p className="micro-stamp">{n}</p>
              <h3 className="mt-2 font-display text-xl font-bold">{t}</h3>
              <p className="mt-2 border-t border-kraft/70 pt-2 text-sm leading-relaxed text-inksoft">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* The Founding Member seal */}
      <section className="mt-14 border-y-2 border-ink py-10">
        <div className="flex flex-col items-center gap-8 sm:flex-row">
          <Seal size={190} rotate={-7} className="shrink-0" />
          <div>
            <p className="micro-stamp">The credential</p>
            <h2 className="mt-2 font-display text-3xl font-bold">Early members earn the Founding Member seal</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-inksoft">
              TesterCircle is where developers meet their first users. The people who show up first, test honestly and help
              an app launch are not an audience, they are Founding Members. The seal is their credential: it sits on their
              profile, it never expires, and it records the apps they helped launch.
            </p>
            <p className="micro mt-4 text-ink/50">First cohort · Permanent · Earned by showing up</p>
          </div>
        </div>
      </section>

      {/* First live listing, as a stamped entry */}
      <section className="paper-card relative mt-14 p-6 sm:p-8">
        <span className="micro-stamp absolute right-5 top-5 rotate-6 border-2 border-stamp px-2 py-1 text-xs">Approved · Live</span>
        <p className="micro text-ink/50">Ledger entry No. 001</p>
        <h2 className="mt-2 font-display text-3xl font-bold">First live listing: Seali</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-inksoft">
          Seali is an Android video and audio downloader, a fork of Seal, and it is the first app live on TesterCircle.
          It needs 12 testers opted in for 14 days on its Play closed track.
        </p>
        <div className="mt-5 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="h-5 w-5 rounded-full border border-dashed border-kraftdark/70" />
          ))}
        </div>
        <p className="micro mt-2 text-ink/50">0 / 12 testers stamped in so far</p>
        <Link href="/apps/seali" className="btn-ink btn-sm mt-5">Test Seali</Link>
      </section>

      {/* Install */}
      <section className="mt-14">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <h2 className="font-display text-3xl font-bold">Install it like a real app</h2>
          <span className="micro text-ink/50">Section B</span>
        </div>
        <div className="paper-card mt-6 p-6">
          <p className="leading-relaxed text-inksoft">
            This is an installable web app (PWA). Browse and sign up here in your browser, then install it to your home screen
            to use the app board, dashboard and daily check-ins. On Android: Chrome menu, then Install app. On iPhone: Safari,
            Share, then Add to Home Screen. Installed, it can send you daily check-in reminders, a note when a tester joins
            your app, and a Day 14 complete message.
          </p>
          <p className="mt-3 border-t border-kraft/70 pt-3 text-sm text-ink/60">
            Honest iOS note: push notifications on iPhone only work on iOS 16.4 or newer, and only after Add to Home Screen. They do not work in a Safari tab.
          </p>
        </div>
      </section>

      {/* Why India */}
      <section className="mt-14">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <h2 className="font-display text-3xl font-bold">Why India, why Kerala</h2>
          <span className="micro text-ink/50">Section C</span>
        </div>
        <p className="mt-5 max-w-3xl leading-relaxed text-inksoft">
          Most tester pools are global and hard to reach from here. TesterCircle starts with Indian indie devs, student builders,
          GDG and campus communities, and Flutter and Android developers in Kerala, then welcomes everyone who tests honestly.
          Same time zone, same Play Store region issues, easier to actually talk to your testers.
        </p>
      </section>

      {/* FAQ, as a ruled ledger */}
      <section className="mt-14">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <h2 className="font-display text-3xl font-bold">FAQ</h2>
          <span className="micro text-ink/50">Section D · Notes</span>
        </div>
        <div>
          {[
            ["What is Google's 12 testers for 14 days rule?", "If your personal Play developer account was created after 13 November 2023, Google requires a closed test with at least 12 testers opted in for at least 14 days before you can apply for production access. Organisation accounts do not have this rule."],
            ["Is there an Apple version of this rule?", "No. Apple has no 12 tester rule for TestFlight. On iOS TesterCircle is mainly for real feedback before App Store review."],
            ["Will just opting in be enough?", "No, and this matters. Google can reject production access if testers are not genuinely engaged. Install the app, open it, use the main features, give feedback, and check in daily. Do not just opt in and forget it."],
            ["Is this really free? Are there paid testers?", "Yes, it is free, and no, there are no paid testers here. Paid or incentivised installs break the spirit of closed testing and can hurt your Play account. This is a reciprocal community: you test, you get tested."],
            ["What email should I use?", "Use the Gmail address that you use on the Play Store on your phone. That is the address developers need to add to their closed test, or the address you use to join their Google Group."],
          ].map(([q, a], i) => (
            <div key={q} className="grid gap-1 border-b border-kraft py-5 sm:grid-cols-[3rem_1fr] sm:gap-4">
              <span className="micro-stamp">Q.{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-lg font-bold">{q}</h3>
                <p className="mt-1 text-sm leading-relaxed text-inksoft">{a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Closing stamp */}
      <section className="relative mt-14 overflow-hidden border-2 border-ink bg-ink px-6 py-10 text-center text-paper">
        <h2 className="font-display text-3xl font-bold">Ready to start your 14 days?</h2>
        <p className="mt-2 text-paper/70">Sign up, post your app, and start testing others today.</p>
        <Link href="/signup" className="btn-stamp mt-6">Create my free account</Link>
        <p className="micro mt-6 text-paper/50">Stamped and sealed · TesterCircle, Est. 2026</p>
      </section>
    </div>
  );
}
