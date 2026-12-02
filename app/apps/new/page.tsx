"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import InstallGate from "@/components/InstallGate";
import { createApp, getCurrentUserLabel, getProfile } from "@/lib/store";
import type { Platform } from "@/lib/types";

export default function NewAppPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [credits, setCredits] = useState(0);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ name: "", description: "", platform: "android" as Platform, optin_link: "", google_group_link: "", testflight_link: "", focus_areas: "", package_name: "" });

  useEffect(() => {
    getCurrentUserLabel().then((u) => { if (!u) router.push("/login"); else setReady(true); });
    getProfile().then((p) => setCredits(p?.credits ?? 0));
  }, [router]);

  function set(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await createApp(form);
    if (!res.ok) { setMsg(res.error ?? "Could not post app."); return; }
    router.push("/apps");
  }

  if (!ready) return <p>Checking login...</p>;
  return (
    <InstallGate><div className="mx-auto max-w-xl">
      <h1 className="text-3xl font-bold">Post your app</h1>
      <p className="mt-2 text-neutral-600">Your first app is free. Posting another app costs 3 credits. You earn credits by joining other apps (+1) and checking in daily (+1 per day). Your balance: <strong>{credits} credits</strong></p>
      <form onSubmit={submit} className="mt-6 rounded-xl border bg-white p-6">
        <div className="field"><label>App name</label><input value={form.name} onChange={(e) => set("name", e.target.value)} required /></div>
        <div className="field"><label>Description</label><textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} required /></div>
        <div className="field"><label>Platform</label><select value={form.platform} onChange={(e) => set("platform", e.target.value)}><option value="android">Android</option><option value="ios">iOS</option><option value="both">Both</option></select></div>
        <div className="field"><label>Play closed test opt-in link</label><input placeholder="https://play.google.com/apps/testing/..." value={form.optin_link} onChange={(e) => set("optin_link", e.target.value)} /></div>
        <div className="field"><label>Google Group link</label><input placeholder="https://groups.google.com/g/..." value={form.google_group_link} onChange={(e) => set("google_group_link", e.target.value)} /></div>
        <div className="field"><label>TestFlight link (iOS)</label><input placeholder="https://testflight.apple.com/join/..." value={form.testflight_link} onChange={(e) => set("testflight_link", e.target.value)} /></div>
        <div className="field"><label>What to test / focus areas</label><textarea rows={3} value={form.focus_areas} onChange={(e) => set("focus_areas", e.target.value)} /></div>
        <div className="field"><label>Package name (optional)</label><input placeholder="com.example.app" value={form.package_name} onChange={(e) => set("package_name", e.target.value)} /></div>
        <button className="w-full rounded bg-emerald-600 py-3 text-white font-medium">Post app</button>
        {msg && <p className="mt-3 text-sm text-red-600">{msg}</p>}
      </form>
    </div></InstallGate>
  );
}
