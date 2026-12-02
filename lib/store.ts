"use client";
import { getSupabase, isDemoMode } from "./supabase";
import { seedApps, today } from "./demo-data";
import type { AppListing, Checkin, Commitment, Feedback, MemberRole, Profile, Report, Reputation, UserRole } from "./types";

/**
 * Data layer.
 * - Supabase mode: reads/writes Postgres tables defined in supabase/schema.sql.
 * - Demo mode: localStorage only, seeded with Seali + Scrobblix. Nothing leaves the browser.
 *
 * Credits logic:
 * - Joining a commitment: +1 credit
 * - Daily check-in on a commitment: +1 credit (database unique constraint stops double check-ins per day)
 * - Posting an app: first app free, after that 3 credits per app
 *
 * In Supabase mode every credit change goes through the server-side Postgres function
 * adjust_credits (security definer), which writes the ledger row and updates the cached
 * balance atomically. Clients cannot write credit_transactions or profiles.credits directly.
 * In demo mode the same rules run locally in the browser.
 */

const K = {
  profile: "te:profile",
  apps: "te:apps",
  commitments: "te:commitments",
  checkins: "te:checkins",
  demoUser: "te:demo-user",
  roles: "te:roles",
  feedback: "te:feedback",
  reports: "te:reports",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const v = window.localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  if (typeof window !== "undefined") window.localStorage.setItem(key, JSON.stringify(value));
}

export function getDemoUser(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(K.demoUser);
}
export function setDemoUser(name: string | null) {
  if (typeof window === "undefined") return;
  if (name) window.localStorage.setItem(K.demoUser, name);
  else window.localStorage.removeItem(K.demoUser);
}

/** The signed-in user's id. Demo mode uses the fixed id "demo-user". */
export async function getCurrentUserId(): Promise<string | null> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    return data.session?.user?.id ?? null;
  }
  return getDemoUser() ? "demo-user" : null;
}

export async function getCurrentUserLabel(): Promise<string | null> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    return data.session?.user?.email ?? null;
  }
  return getDemoUser();
}

/** Change credits through the server-side ledger function (Supabase) or locally (demo). */
async function adjustCredits(delta: number, reason: string, refId?: string): Promise<void> {
  if (isDemoMode) {
    const profile = await getProfile();
    if (profile) await saveProfile({ ...profile, credits: Math.max(0, (profile.credits ?? 0) + delta) });
    return;
  }
  const userId = await getCurrentUserId();
  const sb = getSupabase();
  if (!userId || !sb) return;
  const { error } = await sb.rpc("adjust_credits", { p_user: userId, p_amount: delta, p_reason: reason, p_ref: refId ?? null });
  if (error) console.error("adjust_credits failed:", error.message);
}

export async function listApps(): Promise<AppListing[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data, error } = (await sb?.from("apps").select("*").order("created_at", { ascending: false })) ?? {};
    if (!error && data) {
      // tester_count is derived from commitments
      const { data: commits } = (await sb?.from("commitments").select("app_id")) ?? { data: [] as { app_id: string }[] };
      return (data as AppListing[]).map((a) => ({
        ...a,
        tester_count: (commits ?? []).filter((c) => c.app_id === a.id).length,
      }));
    }
  }
  const custom = read<AppListing[]>(K.apps, []);
  const commitments = read<Commitment[]>(K.commitments, []);
  return [...custom, ...seedApps].map((a) => ({
    ...a,
    tester_count: a.tester_count + commitments.filter((c) => c.app_id === a.id).length,
  }));
}

export async function getApp(id: string): Promise<AppListing | null> {
  const apps = await listApps();
  return apps.find((a) => a.id === id) ?? null;
}

export async function createApp(app: Omit<AppListing, "id" | "tester_count" | "tester_goal" | "created_at">): Promise<{ ok: boolean; error?: string }> {
  const profile = await getProfile();
  const myApps = read<AppListing[]>(K.apps, []);
  const credits = profile?.credits ?? 0;
  let isFirst = myApps.length === 0;
  if (!isDemoMode) {
    const sb = getSupabase();
    const userId = await getCurrentUserId();
    const { count } = (await sb?.from("apps").select("id", { count: "exact", head: true }).eq("owner_id", userId)) ?? { count: 0 };
    isFirst = (count ?? 0) === 0;
  }
  if (!isFirst && credits < 3) {
    return { ok: false, error: "You need 3 credits to post another app. Test other apps and check in daily to earn credits. Your first app is free." };
  }
  if (!isDemoMode) {
    const sb = getSupabase();
    const userId = await getCurrentUserId();
    const { data, error } = (await sb?.from("apps").insert({ ...app, owner_id: userId }).select().single()) ?? {};
    if (error || !data) return { ok: false, error: error?.message ?? "Could not save the app." };
    const appId = (data as AppListing).id;
    if (!isFirst) await adjustCredits(-3, "post_app", appId);
    return { ok: true };
  }
  const newApp: AppListing = { ...app, id: "app-" + Date.now(), tester_count: 0, tester_goal: 12, created_at: today() };
  write(K.apps, [newApp, ...myApps]);
  if (!isFirst) await adjustCredits(-3, "post_app", newApp.id);
  return { ok: true };
}

export async function getProfile(): Promise<Profile | null> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: sessionData } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (!sessionData.session) return read<Profile | null>(K.profile, null);
    const { data } = (await sb?.from("profiles").select("*").eq("id", sessionData.session.user.id).single()) ?? {};
    return (data as Profile) ?? read<Profile | null>(K.profile, null);
  }
  return read<Profile | null>(K.profile, null);
}

export async function getProfileById(id: string): Promise<Profile | null> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.from("profiles").select("id, display_name, platform, device_model, country, state_city, credits, created_at").eq("id", id).single()) ?? {};
    return (data as Profile) ?? null;
  }
  return read<Profile | null>(K.profile, null);
}

export async function saveProfile(profile: Profile): Promise<void> {
  write(K.profile, profile);
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: sessionData } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (sessionData.session) {
      // credits is server-managed (see adjust_credits); strip it before the upsert.
      const { credits: _credits, ...rest } = profile;
      await sb?.from("profiles").upsert({ ...rest, id: sessionData.session.user.id });
    }
  }
}

export async function listCommitments(): Promise<Commitment[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: sessionData } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (sessionData.session) {
      const { data } = (await sb?.from("commitments").select("*").eq("user_id", sessionData.session.user.id)) ?? {};
      if (data) return data as Commitment[];
    }
  }
  return read<Commitment[]>(K.commitments, []);
}

/** Every commitment on one app, with each tester's display name (never their Play email). */
export async function listCommitmentsForApp(appId: string): Promise<{ commitment: Commitment; display_name: string; user_id: string }[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.from("commitments").select("*").eq("app_id", appId).order("started_on")) ?? {};
    const commits = (data as Commitment[]) ?? [];
    const ids = Array.from(new Set(commits.map((c) => c.user_id).filter(Boolean) as string[]));
    const names: Record<string, string> = {};
    if (ids.length) {
      const { data: profs } = (await sb?.from("profiles").select("id, display_name").in("id", ids)) ?? {};
      for (const p of (profs ?? []) as { id: string; display_name: string }[]) names[p.id] = p.display_name;
    }
    return commits.map((c) => ({ commitment: c, display_name: names[c.user_id ?? ""] ?? "Tester", user_id: c.user_id ?? "" }));
  }
  const commits = read<Commitment[]>(K.commitments, []).filter((c) => c.app_id === appId);
  const profile = read<Profile | null>(K.profile, null);
  return commits.map((c) => ({ commitment: c, display_name: profile?.display_name ?? getDemoUser() ?? "Tester", user_id: "demo-user" }));
}

export async function joinApp(appId: string): Promise<Commitment> {
  const existing = await listCommitments();
  const found = existing.find((c) => c.app_id === appId);
  if (found) return found;
  const commitment: Commitment = { id: "c-" + Date.now(), app_id: appId, started_on: today() };
  if (!isDemoMode) {
    const sb = getSupabase();
    const userId = await getCurrentUserId();
    const { data } = (await sb?.from("commitments").insert({ app_id: appId, user_id: userId, started_on: today() }).select().single()) ?? {};
    if (data) commitment.id = (data as Commitment).id;
    commitment.user_id = userId ?? undefined;
  }
  write(K.commitments, [commitment, ...read<Commitment[]>(K.commitments, [])]);
  await adjustCredits(1, "join", commitment.id);
  return commitment;
}

export async function listCheckins(): Promise<Checkin[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.from("checkins").select("*")) ?? {};
    if (data) return data as Checkin[];
  }
  return read<Checkin[]>(K.checkins, []);
}

export async function checkIn(commitmentId: string): Promise<{ ok: boolean; message: string }> {
  const checkins = read<Checkin[]>(K.checkins, []);
  if (checkins.some((c) => c.commitment_id === commitmentId && c.checked_on === today())) {
    return { ok: false, message: "Already checked in today. Come back tomorrow." };
  }
  let checkinId = "ci-" + Date.now();
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data, error } = (await sb?.from("checkins").insert({ commitment_id: commitmentId, checked_on: today() }).select().single()) ?? {};
    if (error || !data) return { ok: false, message: "Already checked in today, or check-in failed: " + (error?.message ?? "unknown error") };
    checkinId = (data as Checkin).id;
  }
  write(K.checkins, [{ id: checkinId, commitment_id: commitmentId, checked_on: today() }, ...checkins]);
  await adjustCredits(1, "checkin", checkinId);
  return { ok: true, message: "Checked in. +1 credit." };
}

// ---- Roles (Founding Member, Ambassador, Moderator) ----

export async function listRoles(userId?: string): Promise<UserRole[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    let q = sb?.from("user_roles").select("*");
    if (userId) q = q?.eq("user_id", userId);
    const { data } = (await q) ?? {};
    return (data as UserRole[]) ?? [];
  }
  const roles = read<UserRole[]>(K.roles, []);
  return userId ? roles.filter((r) => r.user_id === userId) : roles;
}

// ---- Feedback ----

export async function listFeedbackForApp(appId: string): Promise<{ feedback: Feedback; display_name: string }[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.from("feedback").select("*").eq("app_id", appId).order("created_at", { ascending: false })) ?? {};
    const rows = (data as Feedback[]) ?? [];
    const ids = Array.from(new Set(rows.map((r) => r.user_id)));
    const names: Record<string, string> = {};
    if (ids.length) {
      const { data: profs } = (await sb?.from("profiles").select("id, display_name").in("id", ids)) ?? {};
      for (const p of (profs ?? []) as { id: string; display_name: string }[]) names[p.id] = p.display_name;
    }
    return rows.map((f) => ({ feedback: f, display_name: names[f.user_id] ?? "Member" }));
  }
  const rows = read<Feedback[]>(K.feedback, []).filter((f) => f.app_id === appId);
  const profile = read<Profile | null>(K.profile, null);
  return rows.map((f) => ({ feedback: f, display_name: profile?.display_name ?? getDemoUser() ?? "Member" }));
}

export async function addFeedback(appId: string, body: string): Promise<{ ok: boolean; error?: string }> {
  const trimmed = body.trim();
  if (!trimmed) return { ok: false, error: "Write what you tested and what you found first." };
  const fb: Feedback = { id: "fb-" + Date.now(), app_id: appId, user_id: "demo-user", body: trimmed, created_at: new Date().toISOString() };
  if (!isDemoMode) {
    const sb = getSupabase();
    const userId = await getCurrentUserId();
    if (!userId) return { ok: false, error: "Sign in first." };
    const { data, error } = (await sb?.from("feedback").upsert({ app_id: appId, user_id: userId, body: trimmed }, { onConflict: "app_id,user_id" }).select().single()) ?? {};
    if (error) return { ok: false, error: error.message };
    fb.id = (data as Feedback).id;
    fb.user_id = userId;
  }
  const all = read<Feedback[]>(K.feedback, []).filter((f) => !(f.app_id === appId && f.user_id === fb.user_id));
  write(K.feedback, [fb, ...all]);
  return { ok: true };
}

// ---- Reports and moderation ----

export async function submitReport(targetType: "app" | "member", targetId: string, reason: string): Promise<{ ok: boolean; error?: string }> {
  const trimmed = reason.trim();
  if (!trimmed) return { ok: false, error: "Say what is wrong so a moderator can act on it." };
  if (!isDemoMode) {
    const sb = getSupabase();
    const userId = await getCurrentUserId();
    if (!userId) return { ok: false, error: "Sign in first." };
    const { error } = (await sb?.from("reports").insert({ reporter_id: userId, target_type: targetType, target_id: targetId, reason: trimmed })) ?? {};
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const report: Report = { id: "rp-" + Date.now(), reporter_id: "demo-user", target_type: targetType, target_id: targetId, reason: trimmed, status: "open", created_at: new Date().toISOString() };
  write(K.reports, [report, ...read<Report[]>(K.reports, [])]);
  return { ok: true };
}

export async function listReports(): Promise<Report[]> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.from("reports").select("*").eq("status", "open").order("created_at", { ascending: false })) ?? {};
    return (data as Report[]) ?? [];
  }
  return read<Report[]>(K.reports, []).filter((r) => r.status === "open");
}

export async function resolveReport(reportId: string, status: "resolved" | "dismissed", action: string, note: string): Promise<{ ok: boolean; error?: string }> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: report } = (await sb?.from("reports").select("*").eq("id", reportId).single()) ?? {};
    if (!report) return { ok: false, error: "Report not found." };
    const { error } = (await sb?.from("reports").update({ status }).eq("id", reportId)) ?? {};
    if (error) return { ok: false, error: error.message };
    const userId = await getCurrentUserId();
    const { error: auditError } = (await sb?.from("moderator_actions").insert({ moderator_id: userId, action, target_type: (report as Report).target_type, target_id: (report as Report).target_id, note })) ?? {};
    if (auditError) return { ok: false, error: auditError.message };
    return { ok: true };
  }
  const all = read<Report[]>(K.reports, []).map((r) => (r.id === reportId ? { ...r, status } : r));
  write(K.reports, all);
  return { ok: true };
}

// ---- Reputation (computed, never hand edited) ----

/**
 * Reputation numbers for a member, computed from commitments, check-ins and feedback:
 * - apps_helped: distinct apps the member committed to.
 * - checkin_reliability: check-ins made divided by days elapsed on those commitments (0-100, null with no commitments).
 * - feedback_given: feedback the member has written.
 */
export async function getReputation(userId: string): Promise<Reputation> {
  let commitments: Commitment[] = [];
  let checkins: Checkin[] = [];
  let feedbackCount = 0;

  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: commits } = (await sb?.from("commitments").select("*").eq("user_id", userId)) ?? {};
    commitments = (commits as Commitment[]) ?? [];
    const { data: cis } = (await sb?.from("checkins").select("commitment_id, checked_on")) ?? {};
    // RLS limits checkins to the signed-in member's own; for the public profile we
    // count what is readable, and the cron/server side sees everything.
    const readable = (cis as Checkin[]) ?? [];
    const commitmentIds = new Set(commitments.map((c) => c.id));
    checkins = readable.filter((ci) => commitmentIds.has(ci.commitment_id));
    const { count } = (await sb?.from("feedback").select("id", { count: "exact", head: true }).eq("user_id", userId)) ?? { count: 0 };
    feedbackCount = count ?? 0;
  } else {
    commitments = read<Commitment[]>(K.commitments, []);
    checkins = read<Checkin[]>(K.checkins, []);
    feedbackCount = read<Feedback[]>(K.feedback, []).filter((f) => f.user_id === userId).length;
  }

  const appsHelped = new Set(commitments.map((c) => c.app_id)).size;
  const byId = new Map(commitments.map((c) => [c.id, c]));
  let expected = 0;
  for (const ci of checkins) {
    const c = byId.get(ci.commitment_id);
    if (!c) continue;
    const day = Math.min(14, Math.max(1, Math.floor((new Date(ci.checked_on + "T00:00:00").getTime() - new Date(c.started_on + "T00:00:00").getTime()) / 86400000) + 1));
    expected += day;
  }
  const reliability = commitments.length === 0 ? null : expected === 0 ? 0 : Math.round((checkins.length / Math.max(expected, 1)) * 100);

  return {
    apps_helped: appsHelped,
    commitments_total: commitments.length,
    checkin_reliability: reliability,
    feedback_given: feedbackCount,
  };
}
