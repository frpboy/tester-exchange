import Link from "next/link";
import type { AppListing } from "@/lib/types";
import { TesterDots } from "@/components/StampProgress";

export default function AppCard({ app }: { app: AppListing }) {
  return (
    <article className="paper-card relative p-5">
      <span className="micro-stamp absolute right-4 top-4 rotate-3 border border-stamp px-1.5 py-0.5">
        {app.platform}
      </span>
      <p className="micro text-ink/50">Entry · Needs testers</p>
      <h3 className="mt-1.5 pr-16 font-display text-xl font-bold leading-snug">{app.name}</h3>
      <p className="mt-2 line-clamp-3 border-t border-kraft/70 pt-2 text-sm text-inksoft">{app.description}</p>
      <div className="mt-4">
        <TesterDots count={app.tester_count} goal={app.tester_goal} />
      </div>
      <Link href={`/apps/${app.id}`} className="btn-stamp btn-sm mt-5">
        View and test
      </Link>
    </article>
  );
}
