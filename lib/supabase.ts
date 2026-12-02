import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Preview mode: set by the install-gate "Preview the app in this tab" button. It forces the
 * same local-only behaviour as demo mode even when Supabase env vars are present, so the whole
 * app can be browsed without an account. In preview nothing is written to the database.
 */
function previewOn(): boolean {
  return typeof window !== "undefined" && window.localStorage.getItem("te:preview") === "1";
}

export const isDemoMode = !url || !anon || previewOn();

export function isInPreviewMode(): boolean {
  return previewOn();
}

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (isDemoMode) return null;
  if (!client) client = createClient(url!, anon!);
  return client;
}
