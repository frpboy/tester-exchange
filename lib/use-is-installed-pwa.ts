"use client";
import { useEffect, useState } from "react";

const PREVIEW_KEY = "te:preview";

export function useIsInstalledPWA() {
  const [state, setState] = useState<{ checked: boolean; installed: boolean; bypass: boolean; preview: boolean }>({
    checked: false,
    installed: false,
    bypass: false,
    preview: false,
  });

  useEffect(() => {
    // Dev bypass: set NEXT_PUBLIC_ALLOW_BROWSER_MODE=true in .env.local to use the
    // app interior in a normal browser tab during development. Never set this in production.
    const bypass = process.env.NEXT_PUBLIC_ALLOW_BROWSER_MODE === "true";
    // Temporary preview: set by the "Preview the app in this tab" button on the install
    // gate. Unlocks the app interior in a normal tab without touching real auth.
    const preview = window.localStorage.getItem(PREVIEW_KEY) === "1";
    const mq = window.matchMedia("(display-mode: standalone)");
    const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const installed = mq.matches || iosStandalone || preview;
    setState({ checked: true, installed, bypass, preview });
    const onChange = (e: MediaQueryListEvent) =>
      setState({ checked: true, installed: e.matches || iosStandalone || preview, bypass, preview });
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  return state;
}

/** Turn the temporary browser preview on or off (a local flag only, nothing server side). */
export function setPreviewMode(on: boolean) {
  if (typeof window === "undefined") return;
  if (on) window.localStorage.setItem(PREVIEW_KEY, "1");
  else window.localStorage.removeItem(PREVIEW_KEY);
}
