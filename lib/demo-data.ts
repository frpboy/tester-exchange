import type { AppListing } from "./types";

export const seedApps: AppListing[] = [
  {
    id: "seali",
    name: "Seali",
    description:
      "Android video and audio downloader, a fork of Seal. Save videos and audio from supported sites for offline use.",
    platform: "android",
    optin_link: "https://play.google.com/apps/testing/com.frpboy.seali.google",
    google_group_link: "https://groups.google.com/g/truebite-testers",
    focus_areas: "Download a video, download audio only, check download history and settings.",
    package_name: "com.frpboy.seali.google",
    tester_count: 0,
    tester_goal: 12,
    created_at: "2026-12-02",
  },
  {
    id: "scrobblix",
    name: "Scrobblix",
    description:
      "Last.fm listening history and scrobble tracker for Windows and Android. See what you listened to, cleanly organised.",
    platform: "both",
    focus_areas: "Connect a Last.fm account, check recent tracks load correctly, report sync issues.",
    tester_count: 0,
    tester_goal: 12,
    created_at: "2026-12-02",
  },
];

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dayNumber(startedOn: string): number {
  const start = new Date(startedOn + "T00:00:00");
  const now = new Date(today() + "T00:00:00");
  const diff = Math.floor((now.getTime() - start.getTime()) / 86400000) + 1;
  return Math.min(Math.max(diff, 1), 14);
}
