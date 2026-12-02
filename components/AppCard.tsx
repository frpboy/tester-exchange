import Link from "next/link";
import type { AppListing } from "@/lib/types";

export default function AppCard({ app }: { app: AppListing }) {
  const pct = Math.min(100, Math.round((app.tester_count / app.tester_goal) * 100));
  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg">{app.name}</h3>
        <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs uppercase">{app.platform}</span>
      </div>
      <p className="mt-2 line-clamp-3 text-sm text-neutral-600">{app.description}</p>
      <div className="mt-4">
        <div className="flex justify-between text-xs text-neutral-500"><span>{app.tester_count}/{app.tester_goal} testers</span><span>{pct}%</span></div>
        <div className="mt-1 h-2 rounded bg-neutral-100"><div className="h-2 rounded bg-emerald-500" style={{ width: pct + "%" }} /></div>
      </div>
      <Link href={`/apps/${app.id}`} className="mt-4 inline-block rounded bg-emerald-600 px-4 py-2 text-sm text-white">View and test</Link>
    </div>
  );
}
