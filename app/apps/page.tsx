"use client";
import { useEffect, useState } from "react";
import AppCard from "@/components/AppCard";
import InstallGate from "@/components/InstallGate";
import { listApps } from "@/lib/store";
import type { AppListing } from "@/lib/types";

export default function AppsPage() {
  const [apps, setApps] = useState<AppListing[]>([]);
  const [filter, setFilter] = useState("all");
  useEffect(() => { listApps().then(setApps); }, []);
  const shown = apps.filter((a) => filter === "all" || a.platform === filter || a.platform === "both");
  return (
    <InstallGate><div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Apps needing testers</h1>
        <select className="w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All platforms</option><option value="android">Android</option><option value="ios">iOS</option><option value="both">Android and iOS</option>
        </select>
      </div>
      <p className="mt-2 text-neutral-600">Join an app, install it from its opt-in link, use it for real, and check in daily for 14 days.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {shown.map((a) => <AppCard key={a.id} app={a} />)}
      </div>
      {shown.length === 0 && <p className="mt-8 text-neutral-500">No apps in this filter yet.</p>}
    </div></InstallGate>
  );
}
