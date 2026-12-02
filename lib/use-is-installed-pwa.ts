"use client";
import { useEffect, useState } from "react";

export function useIsInstalledPWA() {
  const [state, setState] = useState<{ checked: boolean; installed: boolean; bypass: boolean }>({
    checked: false,
    installed: false,
    bypass: false,
  });

  useEffect(() => {
    // Dev bypass: set NEXT_PUBLIC_ALLOW_BROWSER_MODE=true in .env.local to use the
    // app interior in a normal browser tab during development. Never set this in production.
    const bypass = process.env.NEXT_PUBLIC_ALLOW_BROWSER_MODE === "true";
    const mq = window.matchMedia("(display-mode: standalone)");
    const iosStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const installed = mq.matches || iosStandalone;
    setState({ checked: true, installed, bypass });
    const onChange = (e: MediaQueryListEvent) =>
      setState({ checked: true, installed: e.matches || iosStandalone, bypass });
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  return state;
}
