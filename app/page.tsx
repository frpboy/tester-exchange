import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="text-center py-8">
        <p className="text-sm font-semibold text-emerald-700">INDIA FIRST, KERALA INCLUDED, FREE FOREVER</p>
        <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Need 12 testers for 14 days?<br />Test others, get tested back.</h1>
        <p className="mx-auto mt-4 max-w-2xl text-neutral-600">
          TesterCircle is an India-first free test-for-test exchange for Google Play closed testing and iOS TestFlight feedback.
          Built for indie developers in India who cannot find real testers. No paid testers, no fake installs.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/signup" className="rounded bg-emerald-600 px-6 py-3 text-white font-medium">Sign up free</Link>
          <Link href="/apps" className="rounded border px-6 py-3 font-medium">Browse apps needing testers</Link>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ["1. Post your app", "Add your Play closed test opt-in link, Google Group or TestFlight link, and what testers should actually try. Your first app is free."],
            ["2. Test others, earn credits", "Join other apps as a tester. You earn 1 credit when you join and 1 credit for each daily check-in. Posting more apps costs 3 credits each."],
            ["3. Check in daily for 14 days", "Open the apps you committed to, use them for real, and tap check-in here each day. That is Day 1 to Day 14, for you and for your testers."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border bg-white p-5"><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm text-neutral-600">{d}</p></div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-2xl font-bold">First live listing: Seali</h2>
        <p className="mt-2 text-neutral-600">Seali is an Android video and audio downloader, a fork of Seal, and it is the first app live on TesterCircle. It needs 12 testers opted in for 14 days on its Play closed track.</p>
        <Link href="/apps/seali" className="mt-4 inline-block rounded bg-neutral-900 px-5 py-2.5 text-white text-sm">Test Seali</Link>
      </section>

      <section className="rounded-xl border bg-white p-6">
        <h2 className="text-2xl font-bold">Install it like a real app</h2>
        <p className="mt-2 text-neutral-600">
          This is an installable web app (PWA). Browse and sign up here in your browser, then install it to your home screen
          to use the app board, dashboard and daily check-ins. On Android: Chrome menu, then Install app. On iPhone: Safari,
          Share, then Add to Home Screen. Installed, it can send you daily check-in reminders, a note when a tester joins
          your app, and a Day 14 complete message.
        </p>
        <p className="mt-2 text-sm text-neutral-500">Honest iOS note: push notifications on iPhone only work on iOS 16.4 or newer, and only after Add to Home Screen. They do not work in a Safari tab.</p>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">Why India, why Kerala</h2>
        <p className="text-neutral-600 max-w-3xl">
          Most tester pools are global and hard to reach from here. TesterCircle starts with Indian indie devs, student builders,
          GDG and campus communities, and Flutter and Android developers in Kerala, then welcomes everyone who tests honestly.
          Same time zone, same Play Store region issues, easier to actually talk to your testers.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-4">FAQ</h2>
        <div className="space-y-4">
          {[
            ["What is Google's 12 testers for 14 days rule?", "If your personal Play developer account was created after 13 November 2023, Google requires a closed test with at least 12 testers opted in for at least 14 days before you can apply for production access. Organisation accounts do not have this rule."],
            ["Is there an Apple version of this rule?", "No. Apple has no 12 tester rule for TestFlight. On iOS TesterCircle is mainly for real feedback before App Store review."],
            ["Will just opting in be enough?", "No, and this matters. Google can reject production access if testers are not genuinely engaged. Install the app, open it, use the main features, give feedback, and check in daily. Do not just opt in and forget it."],
            ["Is this really free? Are there paid testers?", "Yes, it is free, and no, there are no paid testers here. Paid or incentivised installs break the spirit of closed testing and can hurt your Play account. This is a reciprocal community: you test, you get tested."],
            ["What email should I use?", "Use the Gmail address that you use on the Play Store on your phone. That is the address developers need to add to their closed test, or the address you use to join their Google Group."],
          ].map(([q, a]) => (
            <div key={q} className="rounded-xl border bg-white p-5"><h3 className="font-semibold">{q}</h3><p className="mt-1 text-sm text-neutral-600">{a}</p></div>
          ))}
        </div>
      </section>

      <section className="text-center rounded-xl bg-emerald-600 p-8 text-white">
        <h2 className="text-2xl font-bold">Ready to start your 14 days?</h2>
        <p className="mt-2">Sign up, post your app, and start testing others today.</p>
        <Link href="/signup" className="mt-4 inline-block rounded bg-white px-6 py-3 font-medium text-emerald-700">Create my free account</Link>
      </section>
    </div>
  );
}
