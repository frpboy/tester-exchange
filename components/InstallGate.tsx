"use client";
import { useEffect, type ReactNode } from "react";
import { useIsInstalledPWA, setPreviewMode } from "@/lib/use-is-installed-pwa";
import { isDemoMode } from "@/lib/supabase";
import { getDemoUser, setDemoUser } from "@/lib/store";

/** The local demo identity used while browsing in preview mode. */
export const PREVIEW_USER = "preview-tester@local.test";

export default function InstallGate({ children }: { children: ReactNode }) {
  const { checked, installed, bypass, preview } = useIsInstalledPWA();

  // Preview mode in demo mode: sign in with a local demo identity so every page can be
  // browsed without friction. Nothing is stored on a server.
  useEffect(() => {
    if (preview && isDemoMode && !getDemoUser()) setDemoUser(PREVIEW_USER);
  }, [preview]);

  if (!checked) return <p>Loading...</p>;
  if (installed || bypass) {
    return (
      <>
        {preview && (
          <p className="mb-4 rounded-[2px] border border-kraftdark bg-cream p-3 text-sm text-ink">
            Preview mode is on: you are browsing the full app in a normal tab with a local demo login.
            Nothing is stored on a server.{" "}
            <button
              onClick={() => {
                setPreviewMode(false);
                window.location.reload();
              }}
              className="underline"
            >
              Exit preview
            </button>
          </p>
        )}
        {bypass && !installed && (
          <p className="mb-4 rounded bg-blue-100 p-3 text-sm text-blue-900">
            Browser mode bypass is on (NEXT_PUBLIC_ALLOW_BROWSER_MODE=true). This is for development only.
          </p>
        )}
        {children}
      </>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-[3px] border border-ink/60 bg-parchment p-6 text-center shadow-[4px_4px_0_0_#E4D9BE]">
      <h1 className="font-display text-2xl font-bold">Install the app to continue</h1>
      <p className="mt-3 text-inksoft">
        The tester board, dashboard and daily check-ins live inside the installed app. Installing takes a few seconds,
        gives you daily check-in reminders, and keeps you signed in like a normal app.
      </p>
      <div className="mt-4 rounded-[3px] border border-kraft bg-cream/50 p-4 text-left">
        <p className="text-sm text-ink">Just want to look around first? Preview the whole app right here in this tab, no install and no real account needed.</p>
        <button
          onClick={() => {
            setPreviewMode(true);
            window.location.reload();
          }}
          className="btn-ink btn-sm mt-3"
        >
          Preview the app in this tab
        </button>
      </div>
      <div className="mt-6 space-y-4 text-left">
        <div className="rounded-[3px] border border-ink/25 bg-cream/40 p-4">
          <h2 className="font-semibold">Android (Chrome)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink/70">
            <li>Tap the Chrome menu (three dots, top right).</li>
            <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
            <li>Tap Install, then open TesterCircle from your home screen.</li>
          </ol>
        </div>
        <div className="rounded-[3px] border border-ink/25 bg-cream/40 p-4">
          <h2 className="font-semibold">iPhone and iPad (Safari)</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink/70">
            <li>Open this site in Safari.</li>
            <li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li>
            <li>Tap Add, then open TesterCircle from your home screen.</li>
          </ol>
          <p className="mt-2 text-sm text-ink/50">On iOS, notifications only work after Add to Home Screen, and only on iOS 16.4 or newer.</p>
        </div>
        <div className="rounded-[3px] border border-ink/25 bg-cream/40 p-4">
          <h2 className="font-semibold">Desktop (Chrome or Edge)</h2>
          <p className="mt-2 text-sm text-ink/70">Use the install icon in the address bar, or the browser menu, then Install TesterCircle.</p>
        </div>
      </div>
      <p className="mt-5 text-sm text-ink/50">
        You can still browse the home page and sign up in this browser tab. Come back here from the installed app to continue.
      </p>
    </div>
  );
}
