"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase, isDemoMode } from "@/lib/supabase";
import { setDemoUser } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  async function googleLogin() {
    const sb = getSupabase();
    if (!sb) return;
    const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: site + "/dashboard" } });
    if (error) setMsg(error.message);
  }

  function demoLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!email) { setMsg("Enter your Play Store email for the demo login."); return; }
    setDemoUser(email);
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-bold">Log in</h1>
      {isDemoMode ? (
        <form onSubmit={demoLogin} className="mt-6 rounded-xl border bg-white p-6">
          <p className="rounded bg-amber-100 p-3 text-sm text-amber-900 mb-4">Demo mode login: this is a local demo login only, not real authentication. Configure Supabase to enable Google login.</p>
          <div className="field"><label>Play Store email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button className="w-full rounded bg-neutral-900 py-3 text-white">Continue in demo mode</button>
          {msg && <p className="mt-3 text-sm">{msg}</p>}
        </form>
      ) : (
        <div className="mt-6 rounded-xl border bg-white p-6">
          <button onClick={googleLogin} className="w-full rounded bg-neutral-900 py-3 text-white">Continue with Google</button>
          <p className="mt-3 text-sm text-neutral-600">Use the Google account tied to your Play Store email. After login, complete your profile at <a className="underline" href="/signup">Sign up</a> if you have not yet.</p>
          {msg && <p className="mt-3 text-sm text-red-600">{msg}</p>}
        </div>
      )}
    </div>
  );
}
