"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import InstallGate from "@/components/InstallGate";
import FoundingBadge from "@/components/FoundingBadge";
import StampProgress from "@/components/StampProgress";
import { addFeedback, getApp, getCurrentUserId, getCurrentUserLabel, joinApp, listCommitments, listCommitmentsForApp, listFeedbackForApp, listRoles, submitReport } from "@/lib/store";
import type { AppListing, Feedback, UserRole } from "@/lib/types";

export default function AppDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<AppListing | null>(null);
  const [joined, setJoined] = useState(false);
  const [msg, setMsg] = useState("");
  const [testers, setTesters] = useState<{ commitment: { id: string; started_on: string; user_id?: string }; display_name: string; user_id: string }[]>([]);
  const [feedback, setFeedback] = useState<{ feedback: Feedback; display_name: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [nameBadges, setNameBadges] = useState<Record<string, UserRole[]>>({});

  async function loadAll() {
    const id = params.id;
    const a = await getApp(id);
    setApp(a);
    const cs = await listCommitmentsForApp(id);
    setTesters(cs);
    setFeedback(await listFeedbackForApp(id));
    const ids = Array.from(new Set(cs.map((t) => t.user_id).filter(Boolean)));
    const badges: Record<string, UserRole[]> = {};
    for (const uid of ids) badges[uid] = await listRoles(uid);
    setNameBadges(badges);
  }

  useEffect(() => {
    getApp(params.id).then(setApp);
    loadAll();
    listCommitments().then((cs) => setJoined(cs.some((c) => c.app_id === params.id)));
  }, [params.id]);

  async function join() {
    const user = await getCurrentUserLabel();
    if (!user) { router.push("/login"); return; }
    await joinApp(params.id);
    setJoined(true);
    setMsg("You are now a tester for this app. Install it from the link below, use it today, then check in from your dashboard. +1 credit earned.");
    getApp(params.id).then(setApp);
    loadAll();
  }

  async function sendFeedback() {
    const res = await addFeedback(params.id, draft);
    if (!res.ok) { setMsg(res.error ?? "Could not save the feedback."); return; }
    setDraft("");
    setMsg("Feedback saved. The developer sees it on this page.");
    loadAll();
  }

  async function sendReport() {
    const res = await submitReport("app", params.id, reportReason);
    if (!res.ok) { setMsg(res.error ?? "Could not send the report."); return; }
    setReportOpen(false);
    setReportReason("");
    setMsg("Report sent to the moderation queue. Thank you.");
  }

  if (!app) return <p className="p-8 text-sm">Loading...</p>;

  return (
    <InstallGate><div className="mx-auto max-w-2xl">
      <Link href="/apps" className="text-sm underline">Back to app board</Link>
      <div className="rule-double mt-3 pb-5">
        <h1 className="mt-2 font-display text-3xl font-bold">{app.name}</h1>
        <p className="micro mt-2 text-ink/60">{app.platform} · launch in progress</p>
        <StampProgress count={app.tester_count} goal={app.tester_goal} />
      </div>
      <p className="mt-4 text-inksoft">{app.description}</p>

      {app.focus_areas && <div className="paper-card mt-5 p-5"><h2 className="font-display font-bold">What to test</h2><p className="mt-1 text-sm text-inksoft">{app.focus_areas}</p></div>}

      <div className="paper-card mt-5 space-y-2 p-5">
        <h2 className="font-display font-bold">Testing links</h2>
        {app.google_group_link && <p className="text-sm">Google Group (join first if the opt-in link says you are not a tester): <a className="underline text-stampdark" href={app.google_group_link} target="_blank" rel="noreferrer">{app.google_group_link}</a></p>}
        {app.optin_link && <p className="text-sm">Play closed test opt-in: <a className="underline text-stampdark" href={app.optin_link} target="_blank" rel="noreferrer">{app.optin_link}</a></p>}
        {app.testflight_link && <p className="text-sm">TestFlight: <a className="underline text-stampdark" href={app.testflight_link} target="_blank" rel="noreferrer">{app.testflight_link}</a></p>}
        {!app.optin_link && !app.testflight_link && !app.google_group_link && <p className="text-sm text-inksoft">The developer has not added a testing link yet.</p>}
      </div>

      <div className="paper-card mt-5 p-5">
        <h2 className="font-display font-bold">Early users on this launch</h2>
        <p className="mt-1 text-sm text-inksoft">The people testing this app, by display name. Play email addresses are never shown.</p>
        <ul className="mt-3 space-y-2">
          {testers.map((t) => {
            const role = (nameBadges[t.user_id] ?? []).some((r) => r.role === "founding_member") ? "founding_member" : (nameBadges[t.user_id] ?? []).some((r) => r.role === "moderator") ? "moderator" : (nameBadges[t.user_id] ?? []).some((r) => r.role === "ambassador") ? "ambassador" : null;
            return (
              <li key={t.commitment.id} className="flex flex-wrap items-center gap-2 text-sm">
                <Link className="underline" href={`/u/${t.user_id || ""}`}>{t.display_name}</Link>
                {role && <FoundingBadge role={role} size="sm" />}
                <span className="text-ink/50">testing since {t.commitment.started_on}</span>
              </li>
            );
          })}
          {testers.length === 0 && <li className="text-sm text-inksoft">No testers yet. Be the first early user on this launch.</li>}
        </ul>
      </div>

      {joined ? (
        <div className="paper-card mt-5 p-5">
          <h2 className="font-display font-bold">Your feedback</h2>
          <p className="mt-1 text-sm text-inksoft">What you tried, what worked, what broke or confused you. Honest feedback is the point; no ratings, no review asks.</p>
          <textarea className="mt-3" rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Tried the download flow on Android 14. Worked first try, audio-only download failed with a spinner." />
          <div className="mt-3 flex items-center gap-3">
            <button onClick={sendFeedback} className="btn-stamp btn-sm">Save feedback</button>
            <span className="text-xs text-ink/50">One entry per tester, you can overwrite it.</span>
          </div>
          {feedback.length > 0 && (
            <div className="mt-4 border-t border-kraft/70 pt-3">
              {feedback.map((f) => (
                <div key={f.feedback.id} className="mt-2">
                  <p className="micro text-ink/50">{f.display_name} · {f.feedback.created_at.slice(0, 10)}</p>
                  <p className="text-sm">{f.feedback.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <button onClick={join} className="btn-stamp mt-5">Join as tester</button>
      )}

      <div className="mt-5 text-sm">
        {!reportOpen ? (
          <button className="text-inksoft underline" onClick={() => setReportOpen(true)}>Report this listing</button>
        ) : (
          <div className="paper-card p-4">
            <label htmlFor="report-reason">What is wrong? (broken link, fake listing, spam)</label>
            <textarea id="report-reason" rows={3} value={reportReason} onChange={(e) => setReportReason(e.target.value)} />
            <div className="mt-3 flex gap-3">
              <button onClick={sendReport} className="btn-stamp btn-sm">Send report</button>
              <button onClick={() => setReportOpen(false)} className="btn-line btn-sm">Cancel</button>
            </div>
          </div>
        )}
      </div>

      {msg && <p className="mt-3 rounded-[2px] border border-ink/30 bg-cream/50 p-3 text-sm">{msg}</p>}
      <p className="mt-5 text-sm text-inksoft">Please genuinely use this app. Opting in without using it can cause the developer&apos;s production application to be rejected by Google.</p>
    </div></InstallGate>
  );
}
