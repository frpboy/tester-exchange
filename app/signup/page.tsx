"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isDemoMode } from "@/lib/supabase";
import { saveProfile, setDemoUser } from "@/lib/store";
import type { Platform } from "@/lib/types";

export default function SignupPage() {
  const router = useRouter();
  const [demo, setDemo] = useState(false);
  const [form, setForm] = useState({ display_name: "", play_email: "", platform: "android" as Platform, device_model: "", country: "India", state_city: "" });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setDemo(isDemoMode);
  }, []);

  function set(k: string, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.display_name || !form.play_email || !form.device_model) { setMsg("Please fill name, Play Store email and device model."); return; }
    await saveProfile({ ...form, credits: 0 });
    if (isDemoMode) setDemoUser(form.play_email);
    setMsg("Profile saved. Taking you to the app board.");
    setTimeout(() => router.push("/apps"), 600);
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-3xl font-bold">Sign up for TesterCircle</h1>
      <p className="mt-2 text-inksoft">Create your tester profile. Use the Gmail address you use on the Play Store, that is the address developers need for closed testing.</p>
      {demo && <p className="mt-3 rounded-[2px] border border-kraftdark bg-cream p-3 text-sm text-ink">Demo mode: this saves your profile only in this browser. Connect Supabase to save signups in the database.</p>}
      <form onSubmit={submit} className="paper-card mt-6 p-6">
        <div className="field"><label>Display name</label><input value={form.display_name} onChange={(e) => set("display_name", e.target.value)} required /></div>
        <div className="field"><label>Play Store email (Gmail for closed testing)</label><input type="email" value={form.play_email} onChange={(e) => set("play_email", e.target.value)} required /></div>
        <div className="field"><label>Platform</label>
          <select value={form.platform} onChange={(e) => set("platform", e.target.value)}>
            <option value="android">Android</option><option value="ios">iOS</option><option value="both">Both</option>
          </select></div>
        <div className="field"><label>Device model</label><input placeholder="e.g. Samsung Galaxy S23 FE" value={form.device_model} onChange={(e) => set("device_model", e.target.value)} required /></div>
        <div className="field"><label>Country</label><input value={form.country} onChange={(e) => set("country", e.target.value)} /></div>
        <div className="field"><label>State / city (optional)</label><input placeholder="e.g. Kerala, Perinthalmanna" value={form.state_city} onChange={(e) => set("state_city", e.target.value)} /></div>
        <button className="btn-stamp w-full">Save profile and continue</button>
        {msg && <p className="mt-3 text-sm text-inksoft">{msg}</p>}
      </form>
      <div className="paper-card mt-4 p-5">
        <h2 className="font-display font-bold">Notifications, after you install</h2>
        <p className="mt-1 text-sm text-inksoft">
          After installing the app to your home screen, we will ask for notification permission in your dashboard settings, with a clear reason:
          daily check-in reminders, a new tester joining your app, a tester checking in, and Day 14 complete.
          You can turn notifications off any time in the dashboard. On iPhone this only works on iOS 16.4 or newer, from the installed app, not from Safari.
        </p>
      </div>
      <p className="mt-4 text-sm">Already signed up? <a className="underline" href="/login">Log in</a></p>
    </div>
  );
}
