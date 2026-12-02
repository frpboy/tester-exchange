import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { configurePush, pushConfigured, sendPush } from "@/lib/push-server";

export const dynamic = "force-dynamic";

/**
 * Daily check-in reminder cron (Vercel Cron, 01:00 UTC = 06:30 IST).
 * For every active commitment (day 1 to 14) with no check-in today:
 * - one reminder per tester per day, listing the apps still owed a check-in;
 * - one owner alert per app per day when a tester has missed 2 or more days in a row,
 *   the ghost-tester flag from the roadmap (missed check-ins flag, owner confirms).
 * Needs SUPABASE_SERVICE_ROLE_KEY and the VAPID keys in env; without them it says so
 * plainly and does nothing, it never pretends a reminder was sent.
 */
function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function dayNumberOf(startedOn: string, today: string): number {
  const diff = Math.floor((new Date(today + "T00:00:00Z").getTime() - new Date(startedOn + "T00:00:00Z").getTime()) / 86400000) + 1;
  return diff;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization") ?? "";
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "SUPABASE_SERVICE_ROLE_KEY is not configured; the reminder job cannot read commitments." }, { status: 503 });
  }
  if (!pushConfigured()) {
    return NextResponse.json({ error: "VAPID keys are not configured; the reminder job cannot send push." }, { status: 503 });
  }
  configurePush();

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const today = todayISO();

  const { data: commitments, error } = await admin
    .from("commitments")
    .select("id, app_id, user_id, started_on")
    .gte("started_on", shiftDays(today, -13));
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const active = (commitments ?? []).filter((c) => {
    const day = dayNumberOf(c.started_on, today);
    return day >= 1 && day <= 14;
  });
  if (active.length === 0) return NextResponse.json({ ok: true, reminders: 0, owner_alerts: 0 });

  const { data: todaysCheckins } = await admin
    .from("checkins")
    .select("commitment_id, checked_on")
    .in("checked_on", [today, shiftDays(today, -1), shiftDays(today, -2)]);

  const checkedToday = new Set((todaysCheckins ?? []).filter((c) => c.checked_on === today).map((c) => c.commitment_id));
  const checkedYesterday = new Set((todaysCheckins ?? []).filter((c) => c.checked_on === shiftDays(today, -1)).map((c) => c.commitment_id));
  const checkedDayBefore = new Set((todaysCheckins ?? []).filter((c) => c.checked_on === shiftDays(today, -2)).map((c) => c.commitment_id));

  const pending = active.filter((c) => !checkedToday.has(c.id));

  // One reminder per tester per day, naming the apps still owed a check-in.
  const byUser = new Map<string, { apps: { name: string; missed: number }[]; userId: string }>();
  const appsById = new Map<string, { name: string; owner_id: string | null }>();
  const { data: appRows } = await admin.from("apps").select("id, name, owner_id");
  for (const a of appRows ?? []) appsById.set(a.id, a);

  const missedByCommitment = (c: { id: string }): number => {
    let streak = 0;
    if (!checkedToday.has(c.id)) streak++;
    if (streak >= 1 && !checkedYesterday.has(c.id)) streak++;
    if (streak >= 2 && !checkedDayBefore.has(c.id)) streak++;
    return streak;
  };

  for (const c of pending) {
    const appInfo = appsById.get(c.app_id);
    const entry = byUser.get(c.user_id) ?? { apps: [] as { name: string; missed: number }[], userId: c.user_id };
    const missed = missedByCommitment(c);
    if (missed === 0) continue; // checked in today after all? skip (defensive)
    entry.apps.push({ name: appInfo?.name ?? "an app", missed });
    byUser.set(c.user_id, entry);
  }

  const { data: subs } = await admin.from("push_subscriptions").select("user_id, endpoint, p256dh, auth");
  const subsByUser = new Map<string, { endpoint: string; p256dh: string; auth: string }[]>();
  for (const s of subs ?? []) {
    const list = subsByUser.get(s.user_id) ?? [];
    list.push(s);
    subsByUser.set(s.user_id, list);
  }

  let reminders = 0;
  let ownerAlerts = 0;
  const deadEndpoints: string[] = [];

  for (const [userId, entry] of byUser) {
    const names = entry.apps.map((a) => a.name).join(", ");
    for (const s of subsByUser.get(userId) ?? []) {
      const res = await sendPush(s, "Time to check in", `Check in today on ${names}. It keeps your 14 days alive and your credits ticking.`, "/dashboard");
      if (res.sent) reminders++;
      if (res.gone) deadEndpoints.push(s.endpoint);
    }

    // Ghost flags to owners: a tester missing 2 days in a row on one of their apps.
    const ownerBuckets = new Map<string, Set<string>>();
    for (const a of entry.apps) {
      const appInfo = Array.from(appsById.values()).find((x) => x.name === a.name);
      const ownerId = appInfo?.owner_id;
      if (!ownerId || ownerId === userId) continue;
      if (a.missed < 2) continue;
      const set = ownerBuckets.get(ownerId) ?? new Set<string>();
      set.add(a.name);
      ownerBuckets.set(ownerId, set);
    }
    for (const [ownerId, namesSet] of ownerBuckets) {
      const list = Array.from(namesSet).join(", ");
      for (const s of subsByUser.get(ownerId) ?? []) {
        const res = await sendPush(s, "A tester went quiet", `${list}: a tester has missed 2 or more daily check-ins. Worth a nudge in your Google Group.`, "/dashboard");
        if (res.sent) ownerAlerts++;
        if (res.gone) deadEndpoints.push(s.endpoint);
      }
    }
  }

  for (const endpoint of deadEndpoints) {
    await admin.from("push_subscriptions").delete().eq("endpoint", endpoint);
  }

  return NextResponse.json({ ok: true, date: today, reminders, owner_alerts: ownerAlerts, dead_subscriptions_removed: deadEndpoints.length });
}

function shiftDays(iso: string, delta: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
