"use client";
import { getSupabase, isDemoMode } from "./supabase";

const LS_KEY = "te:push-subscription";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export async function getExistingSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function subscribeToPush(): Promise<{ ok: boolean; message: string }> {
  if (!pushSupported()) {
    return { ok: false, message: "Push is not supported in this browser. On iPhone, install the app to your home screen first (iOS 16.4 or newer)." };
  }
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return { ok: false, message: "Notification permission was not granted. You can enable it later in your browser or device settings." };

  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    if (!publicKey) {
      return { ok: false, message: "Notifications are not configured yet on the server (missing VAPID public key). Permission was granted, so try again after setup." };
    }
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
    });
  }

  const json = sub.toJSON();
  const record = {
    endpoint: sub.endpoint,
    keys: { p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" },
  };

  if (!isDemoMode) {
    const sb = getSupabase();
    const { data } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (data.session) {
      const { error } = (await sb?.from("push_subscriptions").upsert(
        { user_id: data.session.user.id, endpoint: record.endpoint, p256dh: record.keys.p256dh, auth: record.keys.auth },
        { onConflict: "endpoint" }
      )) ?? {};
      if (error) return { ok: false, message: "Subscription created in the browser but saving it failed: " + error.message };
    }
  } else {
    window.localStorage.setItem(LS_KEY, JSON.stringify(record));
  }
  return { ok: true, message: "Notifications are on. You will get daily check-in reminders and updates about your apps." };
}

export async function unsubscribeFromPush(): Promise<{ ok: boolean; message: string }> {
  const sub = await getExistingSubscription();
  if (!sub) return { ok: true, message: "Notifications are already off." };
  const endpoint = sub.endpoint;
  await sub.unsubscribe();
  if (!isDemoMode) {
    const sb = getSupabase();
    await sb?.from("push_subscriptions").delete().eq("endpoint", endpoint);
  } else if (typeof window !== "undefined") {
    window.localStorage.removeItem(LS_KEY);
  }
  return { ok: true, message: "Notifications are off." };
}
