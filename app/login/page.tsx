"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase, isDemoMode } from "@/lib/supabase";
import { setDemoUser } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    setDemo(isDemoMode);
  }, []);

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
      <p className="micro-stamp">Returning members</p>
      <h1 className="mt-1 font-display text-4xl font-bold">Log in</h1>
      {demo ? (
        <form onSubmit={demoLogin} className="paper-card mt-6 p-6">
          <p className="mb-4 border border-kraftdark bg-cream p-3 text-sm text-ink">Demo mode login: this is a local demo login only, not real authentication. Configure Supabase to enable Google login.</p>
          <div className="field"><label>Play Store email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button className="btn-ink w-full">Continue in demo mode</button>
          {msg && <p className="mt-3 text-sm">{msg}</p>}
        </form>
      ) : (
        <div className="paper-card mt-6 p-6">
          <button onClick={googleLogin} className="btn-ink w-full">Continue with Google</button>
          <p className="mt-3 text-sm text-inksoft">Use the Google account tied to your Play Store email. After login, complete your profile at <a className="underline" href="/signup">Sign up</a> if you have not yet.</p>
          {msg && <p className="mt-3 text-sm font-medium text-stamp">{msg}</p>}
        </div>
      )}
    </div>
  );
}
