"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InstallGate from "@/components/InstallGate";
import PushSettings from "@/components/PushSettings";
import { checkIn, getCurrentUserLabel, getProfile, listApps, listCheckins, listCommitments } from "@/lib/store";
import { dayNumber, today } from "@/lib/demo-data";
import type { AppListing, Checkin, Commitment, Profile } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [apps, setApps] = useState<AppListing[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    setProfile(await getProfile());
    setCommitments(await listCommitments());
    setCheckins(await listCheckins());
    setApps(await listApps());
  }
  useEffect(() => {
    getCurrentUserLabel().then((u) => { if (!u) router.push("/login"); });
    load();
  }, [router]);

  async function doCheckIn(id: string) {
    const res = await checkIn(id);
    setMsg(res.message);
    load();
  }

  const appName = (id: string) => apps.find((a) => a.id === id)?.name ?? id;

  return (
    <InstallGate>
      <h1 className="text-3xl font-bold">My dashboard</h1>
      <p className="mt-2 text-neutral-600">
        {profile ? <>Signed in as {profile.display_name} ({profile.play_email}). Credits balance: <strong>{profile.credits ?? 0}</strong></> : <>No profile yet. <Link className="underline" href="/signup">Complete your signup profile</Link> to earn credits.</>}
      </p>
      {msg && <p className="mt-3 rounded bg-emerald-50 p-3 text-sm text-emerald-800">{msg}</p>}

      <h2 className="mt-8 text-xl font-bold">Apps I am testing</h2>
      <div className="mt-4 space-y-4">
        {commitments.map((c) => {
          const day = dayNumber(c.started_on);
          const doneToday = checkins.some((ci) => ci.commitment_id === c.id && ci.checked_on === today());
          const total = checkins.filter((ci) => ci.commitment_id === c.id).length;
          return (
            <div key={c.id} className="rounded-xl border bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold">{appName(c.app_id)}</h3>
                  <p className="text-sm text-neutral-500">Started {c.started_on} · Day {day} of 14 · {total} check-ins so far</p>
                </div>
                {day >= 14 && total >= 14 ? (
                  <span className="rounded bg-emerald-600 px-4 py-2 text-sm text-white">Day 14 complete</span>
                ) : doneToday ? (
                  <span className="rounded bg-neutral-100 px-4 py-2 text-sm">Checked in today</span>
                ) : (
                  <button onClick={() => doCheckIn(c.id)} className="rounded bg-emerald-600 px-4 py-2 text-sm text-white">Check in today (+1 credit)</button>
                )}
              </div>
              <div className="mt-3 h-2 rounded bg-neutral-100"><div className="h-2 rounded bg-emerald-500" style={{ width: Math.min(100, (day / 14) * 100) + "%" }} /></div>
              <p className="mt-2 text-sm"><Link className="underline" href={`/apps/${c.app_id}`}>Open app page and testing links</Link></p>
            </div>
          );
        })}
        {commitments.length === 0 && <p className="text-neutral-500">You have not joined any app yet. <Link className="underline" href="/apps">Browse the app board</Link>.</p>}
      </div>

      <div className="mt-8"><PushSettings /></div>

      <div className="mt-8 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Credits, in short</h2>
        <p className="mt-1 text-sm text-neutral-600">Join an app: +1 credit. Daily check-in: +1 credit. Your first app post is free, later app posts cost 3 credits each. Credits keep the exchange reciprocal, so nobody only takes testers without giving time back.</p>
      </div>
    </InstallGate>
  );
}
