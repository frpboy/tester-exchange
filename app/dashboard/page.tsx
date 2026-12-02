"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import InstallGate from "@/components/InstallGate";
import FoundingBadge from "@/components/FoundingBadge";
import PushSettings from "@/components/PushSettings";
import StampProgress from "@/components/StampProgress";
import { checkIn, getCurrentUserId, getCurrentUserLabel, getProfile, getReputation, listApps, listCheckins, listCommitments, listRoles } from "@/lib/store";
import { dayNumber, today } from "@/lib/demo-data";
import type { AppListing, Checkin, Commitment, Profile, Reputation, UserRole } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [commitments, setCommitments] = useState<Commitment[]>([]);
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [apps, setApps] = useState<AppListing[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [reputation, setReputation] = useState<Reputation | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  async function load() {
    setProfile(await getProfile());
    setCommitments(await listCommitments());
    setCheckins(await listCheckins());
    setApps(await listApps());
    const id = await getCurrentUserId();
    setUserId(id);
    if (id) {
      setRoles(await listRoles(id));
      setReputation(await getReputation(id));
    }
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
  const myApps = userId ? apps.filter((a) => a.owner_id === userId) : [];
  const badgeRole = roles.some((r) => r.role === "founding_member") ? "founding_member" : roles.some((r) => r.role === "moderator") ? "moderator" : roles.some((r) => r.role === "ambassador") ? "ambassador" : null;

  return (
    <InstallGate>
      <div className="mx-auto max-w-3xl">
        <div className="rule-double pb-5">
          <p className="micro-stamp">Daily home</p>
          <h1 className="mt-2 font-display text-3xl font-bold">My dashboard</h1>
          <p className="mt-2 text-sm text-inksoft">
            {profile ? (
              <>Signed in as <strong>{profile.display_name}</strong> · {profile.credits ?? 0} credits · <Link className="underline" href={`/u/${profile.id ?? userId}`}>my public profile</Link></>
            ) : (
              <>No profile yet. <Link className="underline" href="/signup">Complete your signup profile</Link> to earn credits.</>
            )}
          </p>
        </div>
        {msg && <p className="mt-4 rounded-[2px] border border-stamp/40 bg-cream/60 p-3 text-sm text-ink">{msg}</p>}

        <h2 className="mt-8 font-display text-xl font-bold">My role</h2>
        <div className="paper-card mt-3 p-5">
          {badgeRole ? (
            <div className="flex flex-wrap items-center gap-3">
              <FoundingBadge role={badgeRole} />
              <p className="text-sm text-inksoft">Awarded for helping launches in the first cohort. It is permanent and never expires.</p>
            </div>
          ) : (
            <p className="text-sm text-inksoft">No role on your profile yet. The first cohort earns the permanent Founding Member badge by joining early and helping a launch through.</p>
          )}
          <dl className="mt-4 grid grid-cols-3 gap-3">
            <div className="rounded-[3px] border border-ink/25 bg-cream/40 p-3 text-center">
              <dt className="micro text-ink/55">Apps helped</dt>
              <dd className="mt-1 font-display text-xl font-bold">{reputation?.apps_helped ?? 0}</dd>
            </div>
            <div className="rounded-[3px] border border-ink/25 bg-cream/40 p-3 text-center">
              <dt className="micro text-ink/55">Reliability</dt>
              <dd className="mt-1 font-display text-xl font-bold">{reputation?.checkin_reliability == null ? "—" : `${reputation.checkin_reliability}%`}</dd>
            </div>
            <div className="rounded-[3px] border border-ink/25 bg-cream/40 p-3 text-center">
              <dt className="micro text-ink/55">Feedback given</dt>
              <dd className="mt-1 font-display text-xl font-bold">{reputation?.feedback_given ?? 0}</dd>
            </div>
          </dl>
        </div>

        <h2 className="mt-8 font-display text-xl font-bold">Apps I am testing</h2>
        <div className="mt-3 space-y-4">
          {commitments.map((c) => {
            const day = dayNumber(c.started_on);
            const doneToday = checkins.some((ci) => ci.commitment_id === c.id && ci.checked_on === today());
            const total = checkins.filter((ci) => ci.commitment_id === c.id).length;
            return (
              <div key={c.id} className="paper-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-bold">{appName(c.app_id)}</h3>
                    <p className="text-sm text-inksoft">Started {c.started_on} · Day {day} of 14 · {total} check-ins so far</p>
                  </div>
                  {day >= 14 && total >= 14 ? (
                    <span className="micro-stamp rounded-[2px] border border-stamp px-3 py-2">Day 14 complete</span>
                  ) : doneToday ? (
                    <span className="micro rounded-[2px] border border-ink/30 bg-cream/50 px-3 py-2 text-ink/60">Checked in today</span>
                  ) : (
                    <button onClick={() => doCheckIn(c.id)} className="btn-stamp btn-sm">Check in today (+1)</button>
                  )}
                </div>
                <StampProgress count={total} goal={14} />
                <p className="mt-2 text-sm"><Link className="underline" href={`/apps/${c.app_id}`}>Open app page and testing links</Link></p>
              </div>
            );
          })}
          {commitments.length === 0 && <p className="text-sm text-inksoft">You have not joined any app yet. <Link className="underline" href="/apps">Browse the app board</Link>.</p>}
        </div>

        <h2 className="mt-8 font-display text-xl font-bold">My apps</h2>
        <div className="mt-3 space-y-4">
          {myApps.map((a) => (
            <div key={a.id} className="paper-card flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <h3 className="font-display font-bold">{a.name}</h3>
                <p className="text-sm text-inksoft">{a.tester_count}/{a.tester_goal} testers joined · listed {a.created_at.slice(0, 10)}</p>
              </div>
              <Link href={`/apps/${a.id}`} className="btn-line btn-sm">Open app page</Link>
            </div>
          ))}
          {myApps.length === 0 && (
            <p className="text-sm text-inksoft">No listings yet. Your first app post is free; <Link className="underline" href="/apps/new">post your app</Link>.</p>
          )}
        </div>

        <div className="mt-8"><PushSettings /></div>

        <div className="paper-card mt-8 p-5">
          <h2 className="font-display font-bold">Credits, in short</h2>
          <p className="mt-1 text-sm text-inksoft">Join an app: +1 credit. Daily check-in: +1 credit. Your first app post is free, later app posts cost 3 credits each. Credits keep the exchange reciprocal, so nobody only takes testers without giving time back.</p>
        </div>

        <p className="mt-6 text-center text-sm text-inksoft">Moderators: <Link className="underline" href="/moderation">open the moderation queue</Link></p>
      </div>
    </InstallGate>
  );
}
