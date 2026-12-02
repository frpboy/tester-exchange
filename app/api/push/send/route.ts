import { NextResponse } from "next/server";
import webpush from "web-push";

/**
 * Server stub for sending a Web Push notification.
 * POST JSON: { subscription: { endpoint, keys: { p256dh, auth } }, title, body, url }
 * In production, load the target user's subscriptions from the push_subscriptions
 * table with a service role client, then call this logic for each one.
 * Returns 501 until VAPID keys are configured. No keys are hard coded.
 */
export async function POST(req: Request) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@example.com";
  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: "VAPID keys are not configured on the server." }, { status: 501 });
  }
  let payload: { subscription?: webpush.PushSubscription; title?: string; body?: string; url?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!payload.subscription?.endpoint || !payload.subscription?.keys?.p256dh || !payload.subscription?.keys?.auth) {
    return NextResponse.json({ error: "A push subscription with endpoint and keys is required." }, { status: 400 });
  }
  webpush.setVapidDetails(subject, publicKey, privateKey);
  try {
    await webpush.sendNotification(
      payload.subscription,
      JSON.stringify({ title: payload.title || "TesterCircle", body: payload.body || "Time for your daily check-in.", url: payload.url || "/dashboard" })
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Push send failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
