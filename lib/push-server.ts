import webpush from "web-push";

/**
 * Server-side push sending. Used only by the daily reminder cron route, which runs
 * on the server with the service role key. The private VAPID key never reaches the client.
 */
export function pushConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export function configurePush(): void {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@example.com";
  if (!publicKey || !privateKey) throw new Error("VAPID keys are not configured on the server.");
  webpush.setVapidDetails(subject, publicKey, privateKey);
}

export async function sendPush(
  subscription: { endpoint: string; p256dh: string; auth: string },
  title: string,
  body: string,
  url = "/dashboard"
): Promise<{ sent: boolean; gone?: boolean; error?: string }> {
  try {
    await webpush.sendNotification(
      { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
      JSON.stringify({ title, body, url })
    );
    return { sent: true };
  } catch (err) {
    const status = (err as { statusCode?: number }).statusCode;
    // 404/410 mean the subscription is gone: the caller should delete the row.
    if (status === 404 || status === 410) return { sent: false, gone: true };
    const message = err instanceof Error ? err.message : "Push send failed.";
    return { sent: false, error: message };
  }
}
