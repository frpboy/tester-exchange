"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import InstallGate from "@/components/InstallGate";
import { getApp, getCurrentUserLabel, joinApp, listCommitments } from "@/lib/store";
import type { AppListing } from "@/lib/types";

export default function AppDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<AppListing | null>(null);
  const [joined, setJoined] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getApp(params.id).then(setApp);
    listCommitments().then((cs) => setJoined(cs.some((c) => c.app_id === params.id)));
  }, [params.id]);

  async function join() {
    const user = await getCurrentUserLabel();
    if (!user) { router.push("/login"); return; }
    await joinApp(params.id);
    setJoined(true);
    setMsg("You are now a tester for this app. Install it from the link below, use it today, then check in from your dashboard. +1 credit earned.");
    getApp(params.id).then(setApp);
  }

  if (!app) return <p>Loading...</p>;
  return (
    <InstallGate><div className="mx-auto max-w-2xl">
      <Link href="/apps" className="text-sm underline">Back to app board</Link>
      <h1 className="mt-3 text-3xl font-bold">{app.name}</h1>
      <p className="mt-1 text-sm uppercase text-neutral-500">{app.platform} · {app.tester_count}/{app.tester_goal} testers</p>
      <p className="mt-4 text-neutral-700">{app.description}</p>
      {app.focus_areas && <div className="mt-4 rounded-xl border bg-white p-5"><h2 className="font-semibold">What to test</h2><p className="mt-1 text-sm text-neutral-600">{app.focus_areas}</p></div>}
      <div className="mt-4 space-y-2 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Testing links</h2>
        {app.optin_link && <p className="text-sm">Play closed test: <a className="underline text-emerald-700" href={app.optin_link} target="_blank" rel="noreferrer">{app.optin_link}</a></p>}
        {app.google_group_link && <p className="text-sm">Google Group (join first if the opt-in link says you are not a tester): <a className="underline text-emerald-700" href={app.google_group_link} target="_blank" rel="noreferrer">{app.google_group_link}</a></p>}
        {app.testflight_link && <p className="text-sm">TestFlight: <a className="underline text-emerald-700" href={app.testflight_link} target="_blank" rel="noreferrer">{app.testflight_link}</a></p>}
        {!app.optin_link && !app.testflight_link && !app.google_group_link && <p className="text-sm text-neutral-500">The developer has not added a testing link yet.</p>}
      </div>
      {joined ? <p className="mt-5 rounded bg-emerald-50 p-4 text-sm text-emerald-800">You have joined as a tester. Go to your <Link className="underline" href="/dashboard">dashboard</Link> to check in daily.</p>
        : <button onClick={join} className="mt-5 rounded bg-emerald-600 px-6 py-3 text-white font-medium">Join as tester</button>}
      {msg && <p className="mt-3 text-sm">{msg}</p>}
      <p className="mt-5 text-sm text-neutral-500">Please genuinely use this app. Opting in without using it can cause the developer&apos;s production application to be rejected by Google.</p>
    </div></InstallGate>
  );
}
