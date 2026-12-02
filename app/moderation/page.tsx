"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import InstallGate from "@/components/InstallGate";
import { getCurrentUserLabel, getCurrentUserId, listReports, listRoles, resolveReport } from "@/lib/store";
import type { Report, UserRole } from "@/lib/types";

/**
 * Moderator queue. Reports come from the reports table; RLS shows moderators
 * everything and ordinary members only their own. Resolving a report writes a
 * moderator_actions audit row, so every decision leaves a trail.
 */
export default function ModerationPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [msg, setMsg] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function load() {
    setReports(await listReports());
  }
  useEffect(() => {
    getCurrentUserLabel().then((u) => setSignedIn(Boolean(u)));
    getCurrentUserId().then((id) => { if (id) listRoles(id).then(setRoles); });
    load();
  }, []);

  const isModerator = roles.some((r) => r.role === "moderator");

  async function act(id: string, status: "resolved" | "dismissed") {
    const res = await resolveReport(id, status, status === "resolved" ? "resolve_report" : "dismiss_report", notes[id] ?? "");
    setMsg(res.ok ? `Report ${status}.` : res.error ?? "Could not save the decision.");
    load();
  }

  return (
    <InstallGate>
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-bold">Moderation queue</h1>
        <p className="mt-2 text-sm text-inksoft">
          {isModerator
            ? "Open reports from the community. Read the reason, check the app or member, then resolve or dismiss. Every decision is written to the audit trail."
            : "Only moderators see and act on every report. Anything you reported yourself shows here, and you can watch its state."}
        </p>
        {!signedIn && <p className="mt-4 text-sm text-inksoft">Sign in first. <Link className="underline" href="/login">Log in</Link>.</p>}
        {msg && <p className="mt-4 rounded-[2px] border border-ink/30 bg-cream/50 p-3 text-sm">{msg}</p>}

        <div className="mt-6 space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="paper-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="micro-stamp">{r.target_type === "app" ? "Listing report" : "Member report"} · {r.created_at.slice(0, 10)}</p>
                <p className="micro text-ink/50">{r.status}</p>
              </div>
              <p className="mt-2 break-all font-mono text-xs text-inksoft">target: {r.target_id}</p>
              <p className="mt-2 text-sm">{r.reason}</p>
              {isModerator && (
                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <div className="grow">
                    <label htmlFor={`note-${r.id}`}>Moderator note (goes to the audit trail)</label>
                    <input id={`note-${r.id}`} value={notes[r.id] ?? ""} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} placeholder="What you checked and what you decided" />
                  </div>
                  <button onClick={() => act(r.id, "resolved")} className="btn-stamp btn-sm">Resolve</button>
                  <button onClick={() => act(r.id, "dismissed")} className="btn-line btn-sm">Dismiss</button>
                </div>
              )}
            </div>
          ))}
          {reports.length === 0 && signedIn && <p className="text-sm text-inksoft">Nothing open right now. Quiet is good.</p>}
        </div>
      </div>
    </InstallGate>
  );
}
