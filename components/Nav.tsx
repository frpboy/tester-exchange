"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getSupabase, isDemoMode, isInPreviewMode } from "@/lib/supabase";
import { getDemoUser, setDemoUser } from "@/lib/store";
import { PREVIEW_USER } from "@/components/InstallGate";

export default function Nav() {
  const [user, setUser] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    setDemo(isDemoMode);
    if (!isDemoMode) {
      const sb = getSupabase();
      sb?.auth.getSession().then(({ data }) => setUser(data.session?.user?.email ?? null));
      const { data: sub } = sb?.auth.onAuthStateChange((_e, s) => setUser(s?.user?.email ?? null)) ?? { data: { subscription: { unsubscribe: () => {} } } };
      return () => sub.subscription.unsubscribe();
    }
    let u = getDemoUser();
    if (!u && isInPreviewMode()) {
      setDemoUser(PREVIEW_USER);
      u = PREVIEW_USER;
    }
    setUser(u);
  }, []);

  async function logout() {
    if (!isDemoMode) await getSupabase()?.auth.signOut();
    setDemoUser(null);
    setUser(null);
    window.location.href = "/";
  }

  const isPreview = user === PREVIEW_USER;
  const linkClass =
    "font-mono text-[11px] font-semibold uppercase tracking-[0.14em] leading-none transition-colors hover:text-stamp sm:text-xs";

  return (
    <header className="border-b border-ink/60 bg-paper">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="whitespace-nowrap font-display text-lg font-bold leading-none">
          TesterCircle
        </Link>
        <nav className="flex min-w-0 items-center gap-3 sm:gap-5">
          <Link href="/apps" className={linkClass}>
            App board
          </Link>
          <Link href="/apps/new" className={linkClass}>
            Post your app
          </Link>
          <Link href="/dashboard" className={linkClass}>
            Dashboard
          </Link>
          {user ? (
            <>
              <span className="hidden max-w-[12rem] truncate text-sm leading-none text-ink/60 md:inline">
                {isPreview ? "Preview mode" : user}
              </span>
              <button onClick={logout} className="btn-stamp btn-sm leading-none">
                Log out
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-stamp btn-sm leading-none">
              Log in
            </Link>
          )}
        </nav>
      </div>
      {demo && (
        <div className="border-t border-kraft bg-cream px-4 py-2 text-center text-sm text-ink">
          Demo mode: data is saved only in this browser and login is a local demo login. No real accounts are created.
        </div>
      )}
    </header>
  );
}
