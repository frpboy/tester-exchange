"use client";
import { useEffect, useState } from "react";
import { getExistingSubscription, pushSupported, subscribeToPush, unsubscribeFromPush } from "@/lib/push";

export default function PushSettings() {
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  const [supported] = useState(() => (typeof window !== "undefined" ? pushSupported() : true));

  useEffect(() => { getExistingSubscription().then((s) => setOn(!!s)).catch(() => {}); }, []);

  async function toggle() {
    const res = on ? await unsubscribeFromPush() : await subscribeToPush();
    setMsg(res.message);
    if (res.ok) setOn(!on);
  }

  return (
    <div className="rounded-xl border bg-white p-5">
      <h2 className="font-semibold">Notifications</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Get a daily check-in reminder, a note when a new tester joins your app, when a tester checks in, and when a test reaches Day 14.
        On iPhone, push only works on iOS 16.4 or newer and only from the installed home screen app, not from a Safari tab.
      </p>
      {!supported && <p className="mt-2 text-sm text-amber-700">This browser does not support web push. Try Chrome on Android, or install the app to your home screen on iPhone.</p>}
      <button onClick={toggle} disabled={!supported} className="mt-3 rounded bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-50">
        {on ? "Turn notifications off" : "Turn notifications on"}
      </button>
      {msg && <p className="mt-2 text-sm text-neutral-700">{msg}</p>}
    </div>
  );
}
