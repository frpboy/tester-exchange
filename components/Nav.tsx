"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase, isDemoMode } from "@/lib/supabase";
import { getDemoUser, setDemoUser } from "@/lib/store";

export default function Nav() {
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => {
    if (!isDemoMode) {
      const sb = getSupabase();
      sb?.auth.getSession().then(({ data }) => setUser(data.session?.user?.email ?? null));
      const { data: sub } = sb?.auth.onAuthStateChange((_e, s) => setUser(s?.user?.email ?? null)) ?? { data: { subscription: { unsubscribe: () => {} } } };
      return () => sub.subscription.unsubscribe();
    }
    setUser(getDemoUser());
  }, []);

  async function logout() {
    if (!isDemoMode) await getSupabase()?.auth.signOut();
    setDemoUser(null);
    setUser(null);
    window.location.href = "/";
  }

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-bold text-lg">TesterCircle</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/apps">App board</Link>
          <Link href="/apps/new">Post your app</Link>
          <Link href="/dashboard">Dashboard</Link>
          {user ? (
            <><span className="hidden sm:inline text-neutral-500">{user}</span><button onClick={logout} className="rounded bg-neutral-900 px-3 py-1.5 text-white">Log out</button></>
          ) : (
            <Link href="/login" className="rounded bg-neutral-900 px-3 py-1.5 text-white">Log in</Link>
          )}
        </nav>
      </div>
      {isDemoMode && (
        <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
          Demo mode: Supabase is not configured, so data is saved only in this browser and login is a local demo login. No real accounts are created.
        </div>
      )}
    </header>
  );
}
