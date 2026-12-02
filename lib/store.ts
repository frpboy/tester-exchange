"use client";
import { getSupabase, isDemoMode } from "./supabase";
import { seedApps, today } from "./demo-data";
import type { AppListing, Checkin, Commitment, Profile } from "./types";

/**
 * Data layer.
 * - Supabase mode: reads/writes Postgres tables defined in supabase/schema.sql.
 * - Demo mode: localStorage only, seeded with Seali + Scrobblix. Nothing leaves the browser.
 *
 * Credits logic (simple, see README):
 * - Joining a commitment: +1 credit
 * - Daily check-in on a commitment: +1 credit (database unique constraint stops double check-ins per day)
 * - Posting an app: first app free, after that 3 credits per app
 */

const K = {
  profile: "te:profile",
  apps: "te:apps",
  commitments: "te:commitments",
  checkins: "te:checkins",
  demoUser: "te:demo-user",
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

export async function getCurrentUserLabel(): Promise<string | null> {
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    return data.session?.user?.email ?? null;
  }
  return getDemoUser();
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
  const isFirst = isDemoMode ? myApps.length === 0 : false; // in Supabase mode the DB trigger / check below is authoritative for the demo rule; see README
  if (!isFirst && !isDemoMode) {
    // Supabase mode: enforce cost in app logic using profile credits
    if (credits < 3) return { ok: false, error: "You need 3 credits to post another app. Test other apps and check in daily to earn credits." };
  }
  if (!isFirst && isDemoMode && credits < 3) {
    return { ok: false, error: "You need 3 credits to post another app. Test other apps and check in daily to earn credits. Your first app is free." };
  }
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: sessionData } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    const { error } = (await sb?.from("apps").insert({ ...app, owner_id: sessionData.session?.user.id })) ?? {};
    if (error) return { ok: false, error: error.message };
    if (!isFirst && profile) await saveProfile({ ...profile, credits: credits - 3 });
    return { ok: true };
  }
  const newApp: AppListing = { ...app, id: "app-" + Date.now(), tester_count: 0, tester_goal: 12, created_at: today() };
  write(K.apps, [newApp, ...myApps]);
  if (!isFirst && profile) await saveProfile({ ...profile, credits: credits - 3 });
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

export async function saveProfile(profile: Profile): Promise<void> {
  write(K.profile, profile);
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: sessionData } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (sessionData.session) {
      await sb?.from("profiles").upsert({ ...profile, id: sessionData.session.user.id });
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

export async function joinApp(appId: string): Promise<Commitment> {
  const existing = await listCommitments();
  const found = existing.find((c) => c.app_id === appId);
  if (found) return found;
  const commitment: Commitment = { id: "c-" + Date.now(), app_id: appId, started_on: today() };
  if (!isDemoMode) {
    const sb = getSupabase();
    const { data: sessionData } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (sessionData.session) {
      const { data } = (await sb?.from("commitments").insert({ app_id: appId, user_id: sessionData.session.user.id, started_on: today() }).select().single()) ?? {};
      if (data) commitment.id = (data as Commitment).id;
    }
  }
  write(K.commitments, [commitment, ...read<Commitment[]>(K.commitments, [])]);
  const profile = await getProfile();
  if (profile) await saveProfile({ ...profile, credits: (profile.credits ?? 0) + 1 });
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
  if (!isDemoMode) {
    const sb = getSupabase();
    const { error } = (await sb?.from("checkins").insert({ commitment_id: commitmentId, checked_on: today() })) ?? {};
    if (error) return { ok: false, message: "Already checked in today, or check-in failed: " + error.message };
  }
  write(K.checkins, [{ id: "ci-" + Date.now(), commitment_id: commitmentId, checked_on: today() }, ...checkins]);
  const profile = await getProfile();
  if (profile) await saveProfile({ ...profile, credits: (profile.credits ?? 0) + 1 });
  return { ok: true, message: "Checked in. +1 credit." };
}
