"use client";
import type { ReactNode } from "react";
import { useIsInstalledPWA } from "@/lib/use-is-installed-pwa";

export default function InstallGate({ children }: { children: ReactNode }) {
  const { checked, installed, bypass } = useIsInstalledPWA();

  if (!checked) return <p>Loading...</p>;
  if (installed || bypass) {
    return (
      <>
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
    <div className="mx-auto max-w-xl rounded-xl border bg-white p-6 text-center">
      <h1 className="text-2xl font-bold">Install the app to continue</h1>
      <p className="mt-3 text-neutral-600">
        The tester board, dashboard and daily check-ins live inside the installed app. Installing takes a few seconds,
        gives you daily check-in reminders, and keeps you signed in like a normal app.
      </p>
      <div className="mt-6 space-y-4 text-left">
        <div className="rounded-lg bg-neutral-50 p-4">
          <h2 className="font-semibold">Android (Chrome)</h2>
          <ol className="mt-2 list-decimal pl-5 text-sm text-neutral-700 space-y-1">
            <li>Tap the Chrome menu (three dots, top right).</li>
            <li>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
            <li>Tap Install, then open TesterCircle from your home screen.</li>
          </ol>
        </div>
        <div className="rounded-lg bg-neutral-50 p-4">
          <h2 className="font-semibold">iPhone and iPad (Safari)</h2>
          <ol className="mt-2 list-decimal pl-5 text-sm text-neutral-700 space-y-1">
            <li>Open this site in Safari.</li>
            <li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li>
            <li>Tap Add, then open TesterCircle from your home screen.</li>
          </ol>
          <p className="mt-2 text-sm text-neutral-500">On iOS, notifications only work after Add to Home Screen, and only on iOS 16.4 or newer.</p>
        </div>
        <div className="rounded-lg bg-neutral-50 p-4">
          <h2 className="font-semibold">Desktop (Chrome or Edge)</h2>
          <p className="mt-2 text-sm text-neutral-700">Use the install icon in the address bar, or the browser menu, then Install TesterCircle.</p>
        </div>
      </div>
      <p className="mt-5 text-sm text-neutral-500">
        You can still browse the home page and sign up in this browser tab. Come back here from the installed app to continue.
      </p>
    </div>
  );
}
