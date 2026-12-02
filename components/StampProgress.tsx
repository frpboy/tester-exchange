/**
 * StampProgress: tester-progress marks for the Stamp and Seal design system.
 * A row of stamp-ink dots, one per tester joined, printed in vermillion like
 * a rubber stamp running out; the rest stay as hollow kraft outlines.
 */
export function TesterDots({ count, goal }: { count: number; goal: number }) {
  const filled = Math.max(0, Math.min(count, goal));
  const remaining = Math.max(0, goal - filled);
  const complete = filled >= goal;
  return (
    <div className="flex flex-wrap items-center gap-2" role="status" aria-label={`${filled} of ${goal} testers joined`}>
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: filled }, (_, i) => (
          <span key={`filled-${i}`} className="h-2.5 w-2.5 rounded-full bg-stamp" />
        ))}
        {Array.from({ length: remaining }, (_, i) => (
          <span key={`open-${i}`} className="h-2.5 w-2.5 rounded-full border border-kraftdark bg-transparent" />
        ))}
      </div>
      <span className={`micro text-[10px] ${complete ? "text-stampdark" : "text-ink/50"}`}>
        {filled}/{goal} {complete ? "COMPLETE" : "TESTERS"}
      </span>
    </div>
  );
}

export default TesterDots;
