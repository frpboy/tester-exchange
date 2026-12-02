"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import FoundingBadge from "@/components/FoundingBadge";
import { getProfileById, getReputation, listRoles } from "@/lib/store";
import type { Profile, Reputation, UserRole } from "@/lib/types";

/**
 * Public, shareable member profile. Shows the member's role badge and the
 * reputation numbers behind it (apps helped launch, check-in reliability,
 * feedback given), all computed from records, never hand edited.
 * Play email addresses are never shown here, to anyone.
 */
export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [reputation, setReputation] = useState<Reputation | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const id = window.location.pathname.split("/").pop() ?? "";
    getProfileById(id).then((p) => {
      if (!p) { setMissing(true); return; }
      setProfile(p);
      if (p.id) {
        listRoles(p.id).then(setRoles);
        getReputation(p.id).then(setReputation);
      }
    });
  }, []);

  if (missing) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-display text-3xl font-bold">Member not found</h1>
        <p className="mt-3 text-inksoft">This profile does not exist or is not visible. <Link href="/" className="underline">Back to the home page</Link>.</p>
      </main>
    );
  }
  if (!profile) return <p className="p-8 text-sm">Loading...</p>;

  const badgeRole = roles.some((r) => r.role === "founding_member") ? "founding_member" : roles.some((r) => r.role === "moderator") ? "moderator" : roles.some((r) => r.role === "ambassador") ? "ambassador" : null;
  const joined = profile.created_at ? String(profile.created_at).slice(0, 10) : null;

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="paper-card p-6 sm:p-8">
        <div className="rule-double pb-5">
          <p className="micro-stamp">TesterCircle member profile</p>
          <h1 className="mt-3 flex flex-wrap items-center gap-3 font-display text-3xl font-bold">
            {profile.display_name || "TesterCircle member"}
            {badgeRole && <FoundingBadge role={badgeRole} />}
          </h1>
          {joined && <p className="mt-1 text-sm text-inksoft">Member since {joined}</p>}
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[3px] border border-ink/30 bg-cream/40 p-4">
            <dt className="micro text-ink/60">Apps helped launch</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{reputation?.apps_helped ?? "—"}</dd>
          </div>
          <div className="rounded-[3px] border border-ink/30 bg-cream/40 p-4">
            <dt className="micro text-ink/60">Check-in reliability</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{reputation?.checkin_reliability == null ? "—" : `${reputation.checkin_reliability}%`}</dd>
          </div>
          <div className="rounded-[3px] border border-ink/30 bg-cream/40 p-4">
            <dt className="micro text-ink/60">Feedback given</dt>
            <dd className="mt-1 font-display text-2xl font-bold">{reputation?.feedback_given ?? "—"}</dd>
          </div>
        </dl>

        <p className="mt-6 border-t border-kraft/70 pt-4 text-sm text-inksoft">
          These numbers come from testing commitments, daily check-ins and feedback inside TesterCircle. They are computed from records and never hand edited.
        </p>
      </div>
      <p className="mt-6 text-center text-sm"><Link href="/" className="underline">TesterCircle</Link> · free test-for-test exchange, India first</p>
    </main>
  );
}
